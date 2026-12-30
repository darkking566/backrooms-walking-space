import * as T from 'three'
import { NodeMaterial, QuadMesh, type WebGPURenderer } from 'three/webgpu'
import {
  Break, Fn, If, Loop, abs, clamp, cos, cross, dot, exp, float, floor, fract, inverseSqrt, ivec2,
  length, mat2, mat3, max, min, mix, normalize, pow, round, sRGBTransferOETF,
  screenCoordinate, select, sin, smoothstep, texture, textureLoad, uniform,
  uv, vec2, vec3, vec4, viewportSize
} from 'three/tsl'
import { hazeTSL } from './probes'
import { airTSL, sun, sunAt } from './sun'
import { wetTSL } from './mirror'
import { gpuReady } from './startup'
import { level, top } from './level'
import type { createAvatar } from './avatar'
import { avatarShadowPass } from './avatarShadow'
import { avatarFade } from './avatarFade'
import { isMobile } from './device'
import { sharper } from './materials'

function makeTarget(useRG11B10:boolean, depthBuffer=false, alpha=false) {
  const rg11=!alpha && useRG11B10
  return new T.RenderTarget(1,1,{
    depthBuffer,samples:0,
    format:rg11?T.RGBFormat:T.RGBAFormat,
    type:rg11?T.UnsignedInt101111Type:T.HalfFloatType
  })
}

// Halton (2, 3) sub-pixel jitter sequence centered in [-0.5, +0.5] px.
function halton(i:number,base:number){
  let sum=0
  for(let f=1/base;i;f/=base){
    sum+=f*(i%base)
    i=Math.floor(i/base)
  }
  return sum
}

export function optics(renderer:WebGPURenderer,camera:T.PerspectiveCamera,scene:T.Scene,probes:T.Data3DTexture,avatar?:ReturnType<typeof createAvatar>) {
  const useRG11B10=renderer.hasFeature('rg11b10ufloat-renderable')
  const frame=makeTarget(useRG11B10,true,true)
  frame.depthTexture=new T.DepthTexture(1,1,T.FloatType)
  // Level 1: the same picture with what stands on its floor mirrored in the water.
  const mirrored=level&&!top?makeTarget(useRG11B10):undefined
  const taaHistory=[makeTarget(useRG11B10),makeTarget(useRG11B10)]
  // Resolve scene depth once into a 1x R32F linear view-depth buffer (-p.z)
  // so AO, SSR, TRAA, shafts and motion blur share one format and skip per-tap unprojection.
  const linearZ=new T.RenderTarget(1,1,{
    depthBuffer:false,samples:0,format:T.RedFormat,type:T.FloatType,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  // Half-resolution AO target storing [ao, linearZ] for depth-aware bilateral upsampling.
  const aoRT=new T.RenderTarget(1,1,{
    depthBuffer:false,samples:0,format:T.RGFormat,type:T.HalfFloatType,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  // Quarter-resolution volumetric shafts target storing [shaftRGB, linearZ] for bilateral upsampling.
  const rays=new T.RenderTarget(1,1,{
    depthBuffer:false,samples:0,format:T.RGBAFormat,type:T.HalfFloatType,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  const blur=Array.from({length:5},()=>makeTarget(useRG11B10))
  const px=uniform(new T.Vector2())
  const res=uniform(new T.Vector2(1,1))
  const maxCoord=uniform(new T.Vector2(0,0))
  const aoRes=uniform(new T.Vector2(1,1))
  const aoMaxCoord=uniform(new T.Vector2(0,0))
  const raysRes=uniform(new T.Vector2(1,1))
  const raysMaxCoord=uniform(new T.Vector2(0,0))
  const projScale=uniform(new T.Vector2(1,1))
  const unproject=uniform(camera.projectionMatrixInverse)
  const jitterNDC=uniform(new T.Vector2(0,0))
  const taaResetU=uniform(1)
  // The kept picture may be finer than what is drawn. The jitter in drawn pixels, y down.
  const keptRes=uniform(new T.Vector2(1,1)), jitterPx=uniform(new T.Vector2())
  // The lens as it stood for the last full frame, from which in-between frames are worked out.
  const drawnFrom=new T.Matrix4(), drawnVP=new T.Matrix4()
  const cameraWorld=uniform(drawnFrom), toNow=uniform(new T.Matrix4()), between=uniform(0), grainU=uniform(0)
  const player=avatar?.root
  const drawAvatarShadow=avatar && avatarShadowPass(renderer,avatar)
  const fade=player && avatarFade(renderer,camera,player)

  const downTexel=uniform(new T.Vector2())
  const downFrame=texture(frame.texture)

  const currentVP=new T.Matrix4()
  const hasMotionU=uniform(1)

  const previous=new T.Matrix4()
  const timeU=uniform(0)
  const motionU=uniform(0)
  const exposureU=uniform(1.08)
  // The shutter: at most this share of the way between two frames, seconds open, and pixels of blur.
  const plainShutter=[.72,.006,11] as const, shutterU=uniform(new T.Vector3(...plainShutter))
  // How thick the fog of Level 1 is just now: what it hides has no dark corners.
  const veilU=uniform(0)
  const upU=uniform(new T.Vector3())
  const previousView=uniform(previous)
  const deltaU=uniform(0)

  const rtUV=(u:any)=>vec2(u.x,u.y.oneMinus())
  const stNode=()=>vec2(uv().x,uv().y.oneMinus())
  const fragCoord=()=>vec2(screenCoordinate.x,viewportSize.y.sub(screenCoordinate.y))
  const noise=(p:any)=>fract(fract(dot(p,vec2(.06711056,.00583715))).mul(52.9829189))

  const readLinearZ=(u:any)=>{
    const c=clamp(floor(vec2(u.x,u.y.oneMinus()).mul(res)),vec2(0),maxCoord)
    return textureLoad(linearZ.texture,ivec2(c)).r
  }

  const point=Fn(([u]:[any])=>{
    const d=readLinearZ(u)
    return vec3(u.mul(2).sub(1).mul(projScale).mul(d),d.negate())
  })

  const ambientOcclusion=Fn(([u,p]:[any,any])=>{
    const out=float(1).toVar()
    const pz=p.z.negate()
    If(pz.lessThanEqual(40),()=>{
      const c0=floor(vec2(u.x,u.y.oneMinus()).mul(res)).toVar()
      const baseProj=u.mul(2).sub(1).mul(projScale).toVar()
      const projStep=px.mul(2).mul(projScale).toVar()
      const tapDelta=(off:any)=>{
        const cc=clamp(c0.add(vec2(off.x,off.y.negate())),vec2(0),maxCoord)
        const z=textureLoad(linearZ.texture,ivec2(cc)).r
        return vec3(baseProj.add(off.mul(projStep)).mul(z).sub(p.xy),pz.sub(z))
      }
      const a=tapDelta(vec2(1,0))
      const b=tapDelta(vec2(-1,0)).negate()
      const c=tapDelta(vec2(0,1))
      const d=tapDelta(vec2(0,-1)).negate()
      const dx=select(abs(a.z).lessThan(abs(b.z)),a,b)
      const dy=select(abs(c.z).lessThan(abs(d.z)),c,d)
      // Materialize before the loop so TSL doesn't emit the four normal
      // reconstruction taps inside every horizon sample.
      const normal=normalize(cross(dx,dy)).toVar()
      const angle=noise(fragCoord()).mul(6.283)
      const dir=vec2(cos(angle),sin(angle)).toVar()
      const occ=float(0).toVar()
      const rScaled=min(128,float(.38).div(pz.mul(px.y))).mul(1/324).toVar()
      const turn=mat2(-.73737,.67549,-.67549,-.73737)
      Loop(18,({i})=>{
        const t=float(i).add(.5)
        const off=round(dir.mul(float(1.5).add(rScaled.mul(t).mul(t))))
        const v=tapDelta(off)
        const dist2=dot(v,v)
        const horizon=max(0,dot(normal,v).mul(inverseSqrt(max(dist2,1e-8))).sub(.075))
        occ.addAssign(horizon.mul(max(0,float(1).sub(dist2.mul(3)))))
        dir.assign(turn.mul(dir))
      })
      const ao=clamp(float(1).sub(occ.mul(.128)),.34,1)
      const world=cameraWorld.mul(vec4(p,1)).xyz
      out.assign(avatar?mix(ao,1,avatar.softenOcclusion(world,.85,.78)):ao)
    })
    return out
  })

  const sampleBilateralAO=Fn(([u,pz]:[any,any])=>{
    const f=vec2(u.x,u.y.oneMinus()).mul(aoRes).sub(.5)
    const base=floor(f)
    const frac=clamp(f.sub(base),vec2(0),vec2(1))
    const invDepth=float(1).div(max(pz,.15))
    const sumAO=float(0).toVar()
    const sumW=float(0).toVar()
    const accum=(ox:number,oy:number,sw:any)=>{
      const ic=ivec2(clamp(base.add(vec2(ox,oy)),vec2(0),aoMaxCoord))
      const s=textureLoad(aoRT.texture,ic)
      const dz=abs(s.g.sub(pz)).mul(invDepth)
      const w=sw.div(float(.002).add(dz.mul(dz).mul(180)))
      sumAO.addAssign(s.r.mul(w))
      sumW.addAssign(w)
    }
    const fx=frac.x, fy=frac.y, ifx=fx.oneMinus(), ify=fy.oneMinus()
    accum(0,0,ifx.mul(ify))
    accum(1,0,fx.mul(ify))
    accum(0,1,ifx.mul(fy))
    accum(1,1,fx.mul(fy))
    return sumAO.div(sumW)
  })

  const contact=Fn(([pixel,u,p]:[any,any,any])=>{
    const luma=dot(pixel,vec3(.33))
    const out=pixel.toVar()
    const pz=p.z.negate()
    If(luma.lessThan(1).and(pz.lessThanEqual(40)),()=>{
      const veil=pz.mul(veilU), ao=level?mix(float(1),sampleBilateralAO(u,pz),exp(veil.mul(veil).negate())):sampleBilateralAO(u,pz)
      out.assign(pixel.mul(mix(ao,1,smoothstep(.35,1,luma))))
    })
    return out
  })

  function quad(fragmentNode:any) {
    const material=new NodeMaterial()
    material.depthTest=false
    material.depthWrite=false
    material.fog=false
    material.fragmentNode=fragmentNode
    return new QuadMesh(material)
  }

  const lod0=float(0)
  const sceneRaw=texture(frame.texture)
  // Linearise scene depth once into a 1x R32F texture (-viewZ).
  const resolveZ=quad(Fn(()=>{
    const z=texture(frame.depthTexture!,uv()).r
    const h=unproject.mul(vec4(0,0,z,1))
    return vec4(h.z.negate().div(h.w),0,0,1)
  })())

  // Half-resolution 18-tap horizon AO pass storing [ao, linearZ].
  const aoPass=quad(Fn(()=>{
    const u=stNode()
    const p=point(u)
    const ao=ambientOcclusion(u,p)
    return vec4(ao,p.z.negate(),0,1)
  })())

  // Haze lit by the baked light field, so the air glows under live panels.
  const volume=quad(Fn(()=>{
    const p=point(stNode())
    const len=length(p)
    const d=min(24,len)
    const eye=cameraWorld.mul(vec4(0,0,0,1)).xyz
    const stride=mat3(cameraWorld).mul(p.div(max(len,.0001))).mul(d.div(16))
    const at=eye.add(stride.mul(noise(fragCoord()))).toVar()
    const lit=vec3(0).toVar()
    Loop(16,()=>{
      lit.addAssign(sun?.open?hazeTSL(probes,at).mul(airTSL(at)):hazeTSL(probes,at))
      at.addAssign(stride)
    })
    // Shafts of sunlight, where it comes in between the pillars. Their edges are hard: more steps.
    if(sun&&!top){
      const fine=stride.div(4), spot=eye.add(fine.mul(noise(fragCoord().add(fract(timeU.mul(7)).mul(91))))).toVar(), rays=float(0).toVar()
      Loop(64,()=>{
        rays.addAssign(sunAt(spot,1).mul(airTSL(spot)))
        spot.addAssign(fine)
      })
      lit.addAssign(vec3(...sun.light).mul(rays.mul(.02)))
    }
    return vec4(lit.div(16).mul(d).mul(top?.0012:.0085),p.z.negate())
  })())

  // Water on the floor: follow the mirrored line of sight through the depths of
  // the picture. Where it leads out of the picture, the light in the air there
  // stands in for whatever it would meet.
  const mirrorPass=mirrored&&quad(Fn(()=>{
    const u=stNode(), p=point(u).toVar(), out=texture(frame.texture,uv()).level(lod0).rgb.toVar()
    const world=cameraWorld.mul(vec4(p,1)).xyz.toVar()
    If(abs(world.y).lessThan(.012).and(p.z.greaterThan(-60)),()=>{
      const wet=wetTSL(world).toVar()
      const share=max(wet.x,wet.y.mul(.2).max(wet.z)).toVar()
      If(share.greaterThan(.02),()=>{
        // Water ripples a little; a polished floor scatters more, evened out over a few frames.
        const sway=wet.x.mul(.006).add(wet.x.oneMinus().mul(.05)).mul(vec2(noise(fragCoord().add(fract(timeU.mul(7)).mul(91))).sub(.5),noise(fragCoord().yx.add(fract(timeU.mul(5)).mul(57))).sub(.5)))
        const n=normalize(upU.add(vec3(sway,0))), eye=normalize(p), cosine=max(0,dot(eye,n).negate())
        const ray=eye.add(n.mul(cosine.mul(2))).toVar(), t=float(.06).toVar(), before=float(0).toVar(), hit=float(0).toVar(), spot=vec2(0).toVar()
        const jump=float(1.1).add(noise(fragCoord().add(fract(timeU.mul(11)).mul(33))).mul(.06))
        const seen=(at:any)=>{
          const q=p.add(ray.mul(at))
          return vec3(q.xy.div(q.z.negate()).div(projScale).mul(.5).add(.5),q.z.negate())
        }
        Loop(56,()=>{
          const s=seen(t).toVar()
          If(s.z.lessThan(.05).or(s.x.lessThan(0)).or(s.x.greaterThan(1)).or(s.y.lessThan(0)).or(s.y.greaterThan(1)),()=>{Break()})
          const behind=s.z.sub(readLinearZ(s.xy))
          If(behind.greaterThan(.02).and(behind.lessThan(t.sub(before).mul(1.6).add(.25))),()=>{
            hit.assign(1)
            Break()
          })
          before.assign(t)
          t.assign(t.mul(jump).add(.03))
        })
        If(hit.greaterThan(.5),()=>{
          Loop(5,()=>{
            const middle=before.add(t).mul(.5), s=seen(middle).toVar()
            If(s.z.greaterThan(readLinearZ(s.xy).add(.01)),()=>{t.assign(middle)}).Else(()=>{before.assign(middle)})
          })
          spot.assign(seen(t).xy)
          const rim=min(min(spot.x,spot.x.oneMinus()),min(spot.y,spot.y.oneMinus()))
          hit.assign(smoothstep(0,.06,rim))
        })
        const far=world.add(mat3(cameraWorld).mul(ray).mul(3)), air=hazeTSL(probes,vec3(far.x,min(far.y,2.6),far.z)).mul(.5)
        const image=mix(air,min(sceneRaw.sample(rtUV(spot)).level(lod0).rgb,vec3(mix(float(1.6),12,wet.x))),hit)
        const fresnel=float(.05).add(pow(cosine.oneMinus(),3.2).mul(.95))
        out.assign(mix(out,image,share.mul(fresnel).mul(exp(p.z.mul(veilU).mul(p.z.mul(veilU)).negate()))))
      })
    })
    return vec4(out,1)
  })())

  // Bloom downsample passes (separate first-stage threshold to avoid per-tap branch on levels 1..4)
  const makeBlur=(threshold:boolean)=>quad(Fn(()=>{
    const baseUV=uv()
    const tap=(offset:any)=>{
      const raw=downFrame.sample(baseUV.add(offset.mul(downTexel))).level(lod0).rgb
      return threshold?max(min(raw,vec3(9)).sub(.69),vec3(0)):raw
    }
    const total=tap(vec2(0)).mul(4).toVar()
    for(const [dx,dy] of [[1,-1],[1,1],[-1,-1],[-1,1]]){
      total.addAssign(tap(vec2(dx*.95,dy*.95)).mul(2).add(tap(vec2(dx*2.16,dy*2.16))))
    }
    return vec4(total.div(16),1)
  })())
  const blurFirst=makeBlur(true)
  const blurNext=makeBlur(false)

  const sceneHDR=texture(frame.texture)
  const taaCurTex=texture(frame.texture)
  const taaHistTex=texture(taaHistory[0].texture)
  const blurTex=blur.map(rt=>texture(rt.texture))

  // Use the same object motion for history lookup and shutter blur.
  const previousClip=Fn(([world]:[any])=>{
    const prior=avatar?avatar.previousPosition(world):world
    return previousView.mul(vec4(prior,1))
  })

  // TRAA resolve pass: 3x3 closest-depth dilation + object velocity +
  // 5-tap Catmull-Rom history + Reinhard/YCoCg variance clipping.
  const toYCoCg=(c:any)=>{
    const co=c.r.sub(c.b)
    const t=c.b.add(co.mul(.5))
    const cg=c.g.sub(t)
    const y=t.add(cg.mul(.5))
    return vec3(y,co,cg)
  }
  const fromYCoCg=(ycc:any)=>{
    const t=ycc.x.sub(ycc.z.mul(.5))
    const g=ycc.z.add(t)
    const b=t.sub(ycc.y.mul(.5))
    const r=b.add(ycc.y)
    return max(vec3(r,g,b),vec3(0))
  }
  const tonemapTAA=(c:any)=>{
    const l=dot(c,vec3(.2126,.7152,.0722))
    return c.div(float(1).add(max(l,0)))
  }
  const untonemapTAA=(c:any)=>{
    const l=dot(c,vec3(.2126,.7152,.0722))
    return c.div(max(float(1).sub(l),.001))
  }
  const sampleHistoryCatmullRom=(uvRT:any)=>{
    const pos=uvRT.mul(keptRes), px=keptRes.reciprocal()
    const tc1=floor(pos.sub(.5)).add(.5)
    const f=pos.sub(tc1)
    const f2=f.mul(f), f3=f2.mul(f)
    const w0=f2.sub(f3.mul(.5)).sub(f.mul(.5))
    const w1=f3.mul(1.5).sub(f2.mul(2.5)).add(1)
    const w3=f3.mul(.5).sub(f.mul(.5))
    const w2=float(1).sub(w0).sub(w1).sub(w3)
    const w12=w1.add(w2)
    const tc0=tc1.sub(1).mul(px)
    const tc3=tc1.add(2).mul(px)
    const tc12=tc1.add(w2.div(w12)).mul(px)
    const s0=taaHistTex.sample(vec2(tc12.x,tc0.y)).level(lod0).rgb.mul(w12.x.mul(w0.y))
    const s1=taaHistTex.sample(vec2(tc0.x,tc12.y)).level(lod0).rgb.mul(w0.x.mul(w12.y))
    const s2=taaHistTex.sample(vec2(tc12.x,tc12.y)).level(lod0).rgb.mul(w12.x.mul(w12.y))
    const s3=taaHistTex.sample(vec2(tc3.x,tc12.y)).level(lod0).rgb.mul(w3.x.mul(w12.y))
    const s4=taaHistTex.sample(vec2(tc12.x,tc3.y)).level(lod0).rgb.mul(w12.x.mul(w3.y))
    const norm=w12.x.mul(w0.y).add(w0.x.mul(w12.y)).add(w12.x.mul(w12.y)).add(w3.x.mul(w12.y)).add(w12.x.mul(w3.y))
    return max(s0.add(s1).add(s2).add(s3).add(s4).div(norm),vec3(0))
  }
  const taaPass=quad(Fn(()=>{
    const u=stNode()
    const c0=clamp(floor(vec2(u.x,u.y.oneMinus()).mul(res)),vec2(0),maxCoord)
    const loadCur=(ic:any)=>taaCurTex.sample(vec2(ic).add(.5).mul(px)).level(lod0).rgb
    const centerRaw=loadCur(c0)
    const out=centerRaw.toVar()
    If(taaResetU.lessThan(.5),()=>{
      const m1=vec3(0).toVar()
      const m2=vec3(0).toVar()
      const bestD=float(1e9).toVar()
      const bestOff=vec2(0).toVar()
      for(let oy=-1;oy<=1;oy++){
        for(let ox=-1;ox<=1;ox++){
          const c=clamp(c0.add(vec2(ox,oy)),vec2(0),maxCoord)
          const d=textureLoad(linearZ.texture,ivec2(c)).r
          If(d.lessThan(bestD),()=>{
            bestD.assign(d)
            bestOff.assign(vec2(ox,-oy))
          })
          const cYCC=toYCoCg(tonemapTAA(loadCur(c)))
          m1.addAssign(cYCC)
          m2.addAssign(cYCC.mul(cYCC))
        }
      }
      const mean=m1.div(9)
      const sigma=pow(max(m2.div(9).sub(mean.mul(mean)),vec3(0)),vec3(.5))
      const cMin=mean.sub(sigma.mul(1.25))
      const cMax=mean.add(sigma.mul(1.25))

      const dilatedU=u.add(bestOff.mul(px))
      const ndcUnj=dilatedU.mul(2).sub(1).sub(jitterNDC)
      const pView=vec3(ndcUnj.mul(projScale).mul(bestD),bestD.negate())
      const before=previousClip(cameraWorld.mul(vec4(pView,1)).xyz)
      const prevUVHit=before.xy.div(max(before.w,.0001)).mul(.5).add(.5)
      const jitterUV=jitterNDC.mul(.5)
      const vel=dilatedU.sub(jitterUV).sub(prevUVHit)
      const histUV=u.sub(vel)
      const inBounds=histUV.x.greaterThan(0).and(histUV.y.greaterThan(0)).and(histUV.x.lessThan(1)).and(histUV.y.lessThan(1)).and(before.w.greaterThan(.01))
      If(inBounds,()=>{
        const histRGB=sampleHistoryCatmullRom(rtUV(histUV))
        const histYCC=clamp(toYCoCg(tonemapTAA(histRGB)),cMin,cMax)
        const curYCC=toYCoCg(tonemapTAA(centerRaw))
        const motionPx=length(vel.div(px))
        const alpha=mix(.08,.22,clamp(motionPx.mul(.25),0,1))
        const blended=mix(histYCC,curYCC,alpha)
        out.assign(untonemapTAA(fromYCoCg(blended)))
      })
    })
    return vec4(out,1)
  })())

  // The same, but onto a finer grid than was drawn: each frame's samples fall elsewhere
  // in it, and count for as much as they lie near a pixel's middle.
  const finerPass=quad(Fn(()=>{
    const u=stNode(), at=vec2(u.x,u.y.oneMinus()).mul(res), ratio=keptRes.x.div(res.x)
    const c0=at.sub(.5).sub(jitterPx).round().toVar()
    const sum=vec3(0).toVar(), weight=float(0).toVar(), nearest=float(0).toVar()
    const m1=vec3(0).toVar(), m2=vec3(0).toVar(), bestD=float(1e9).toVar(), best=vec2(0).toVar()
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      const c=clamp(c0.add(vec2(x,y)),vec2(0),maxCoord), middle=c.add(.5).add(jitterPx).toVar()
      const d=textureLoad(linearZ.texture,ivec2(c)).r
      If(d.lessThan(bestD),()=>{
        bestD.assign(d)
        best.assign(middle)
      })
      const off=middle.sub(at).mul(ratio), w=exp(dot(off,off).mul(-1.1)).toVar()
      const raw=tonemapTAA(taaCurTex.sample(c.add(.5).mul(px)).level(lod0).rgb).toVar(), cYCC=toYCoCg(raw)
      sum.addAssign(raw.mul(w))
      weight.addAssign(w)
      nearest.assign(max(nearest,w))
      m1.addAssign(cYCC)
      m2.addAssign(cYCC.mul(cYCC))
    }
    const now=sum.div(max(weight,1e-4)).toVar(), out=now.toVar()
    If(taaResetU.lessThan(.5),()=>{
      const mean=m1.div(9), sigma=pow(max(m2.div(9).sub(mean.mul(mean)),vec3(0)),vec3(.5)).mul(1.25)
      const bestU=rtUV(best.mul(px)).toVar()
      const before=previousClip(cameraWorld.mul(vec4(bestU.mul(2).sub(1).mul(projScale).mul(bestD),bestD.negate(),1)).xyz)
      const vel=bestU.sub(before.xy.div(max(before.w,.0001)).mul(.5).add(.5)), was=u.sub(vel)
      If(was.x.greaterThan(0).and(was.y.greaterThan(0)).and(was.x.lessThan(1)).and(was.y.lessThan(1)).and(before.w.greaterThan(.01)),()=>{
        const kept=clamp(toYCoCg(tonemapTAA(sampleHistoryCatmullRom(rtUV(was)))),mean.sub(sigma),mean.add(sigma))
        const alpha=mix(.1,.24,clamp(length(vel.mul(keptRes)).mul(.25),0,1)).mul(nearest)
        out.assign(fromYCoCg(mix(kept,toYCoCg(now),alpha)))
      })
    })
    return vec4(untonemapTAA(out),1)
  })())

  const sampleBilateralVolume=Fn(([u,pz]:[any,any])=>{
    const f=vec2(u.x,u.y.oneMinus()).mul(raysRes).sub(.5)
    const base=floor(f)
    const frac=clamp(f.sub(base),vec2(0),vec2(1))
    const invDepth=float(1).div(max(pz,.5))
    const sumRGB=vec3(0).toVar()
    const sumW=float(0).toVar()
    const accum=(ox:number,oy:number,sw:any)=>{
      const ic=ivec2(clamp(base.add(vec2(ox,oy)),vec2(0),raysMaxCoord))
      const s=textureLoad(rays.texture,ic)
      const dz=abs(s.a.sub(pz)).mul(invDepth)
      const w=sw.div(float(.004).add(dz.mul(dz).mul(120)))
      sumRGB.addAssign(s.rgb.mul(w))
      sumW.addAssign(w)
    }
    const fx=frac.x, fy=frac.y, ifx=fx.oneMinus(), ify=fy.oneMinus()
    accum(0,0,ifx.mul(ify))
    accum(1,0,fx.mul(ify))
    accum(0,1,ifx.mul(fy))
    accum(1,1,fx.mul(fy))
    return sumRGB.div(sumW)
  })

  // Camera film pass
  const expose=Fn(([u,pos,center]:[any,any,any])=>{
    const before=previousClip(cameraWorld.mul(vec4(pos,1)).xyz)
    const velocity=u.sub(before.xy.div(before.w).mul(.5).add(.5))
    const smear=velocity.mul(min(shutterU.x,shutterU.y.div(max(.001,deltaU)))).toVar()
    const extent=length(smear.div(px))
    const out=center.toVar()
    If(extent.greaterThanEqual(1).and(before.w.greaterThanEqual(.01)),()=>{
      smear.mulAssign(min(1,shutterU.z.div(extent)))
      const sum=vec3(0).toVar()
      const n=float(0).toVar()
      const invPosZ=float(1).div(pos.z.negate())
      Loop(7,({i})=>{
        const q=u.add(smear.mul(float(i).sub(3).mul(.16667)))
        const w=smoothstep(.01,.15,abs(readLinearZ(q).mul(invPosZ).sub(1))).oneMinus()
        sum.addAssign(sceneHDR.sample(rtUV(q)).level(lod0).rgb.mul(w))
        n.addAssign(w)
      })
      out.assign(mix(center,sum.div(max(n,1)),smoothstep(1,3.5,extent).mul(.76)))
    })
    return out
  })

  const shoulder=Fn(([xIn]:[any])=>{
    const x0=max(xIn.sub(.004),vec3(0))
    const y=dot(x0,vec3(.24,.68,.08))
    const x=mix(x0,vec3(y),smoothstep(1,4,y).mul(.09))
    const f=x.mul(x.mul(2.46).add(.04)).div(x.mul(x.mul(2.43).add(.76)).add(.147))
    return clamp(f,0,1)
  })

  // An old video tape: its lines waver, a band of noise creeps up it, colours run
  // to the right and the picture is soft and washed out.
  const tapeU=uniform(0), still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const line=()=>floor(stNode().y.mul(480)), beat=()=>still?float(0):floor(grainU.mul(30))
  const band=()=>still?float(0):smoothstep(.035,0,abs(fract(stNode().y.sub(grainU.mul(.06))).sub(.5)))
  const tapeWarp=()=>noise(vec2(line(),beat())).sub(.5).mul(float(.0007).add(band().mul(.012)))
    .add(sin(stNode().y.mul(9).add(still?0:grainU.mul(1.3))).mul(.0006))
  const tapeColour=(pixel:any,u:any)=>{
    const run=vec3(0).toVar(), soft=vec3(0).toVar()
    Loop(8,({i})=>{
      const c=min(sceneHDR.sample(rtUV(u.sub(vec2(float(i).mul(.0017),0)))).level(lod0).rgb,vec3(4)).toVar()
      run.addAssign(c)
      If(i.lessThan(2),()=>{soft.addAssign(c)})
    })
    const weigh=vec3(.3,.59,.11), bright=mix(dot(pixel,weigh),dot(soft.mul(.5),weigh),.6)
    return run.mul(bright.div(max(dot(run,weigh),.0001)))
  }
  const tapeFinish=(rgb:any)=>{
    const speck=noise(vec2(floor(stNode().x.mul(210)),line().add(beat().mul(7)))).sub(.5)
    const streak=smoothstep(.93,1,noise(vec2(floor(stNode().x.mul(40)).add(beat().mul(3)),line()))).mul(band())
    const lines=sin(stNode().y.mul(480*Math.PI*2)).mul(.018)
    return rgb.mul(.9).add(vec3(.045,.04,.055)).add(speck.mul(float(.05).add(band().mul(.16)))).add(streak.mul(.45)).add(lines)
  }

  const film=quad(Fn(()=>{
    const st=stNode()
    const lens=st.mul(2).sub(1)
    const r2=dot(lens,lens)
    const warped=lens.mul(float(.935).add(r2.mul(.032)))
    const u=warped.mul(.5).add(.5).toVar()
    If(tapeU.greaterThan(.5),()=>{u.x.addAssign(tapeWarp())})
    // In-between frame: find where each pixel stood in the last full one.
    If(between.greaterThan(.5),()=>{
      const want=u.toVar()
      Loop(5,()=>{
        const clip=toNow.mul(vec4(point(u),1))
        u.addAssign(want.sub(clip.xy.div(max(clip.w,.0001)).mul(.5).add(.5)))
      })
    })
    const ca=warped.mul(r2).mul(float(.00037).add(motionU.mul(.00014))).toVar()
    const uvRT=rtUV(u)
    const centerSample=sceneHDR.sample(uvRT).level(lod0)
    const pixel=vec3(
      sceneHDR.sample(rtUV(u.add(ca))).level(lod0).r,
      centerSample.g,
      sceneHDR.sample(rtUV(u.sub(ca))).level(lod0).b
    ).toVar()
    const p=point(u).toVar()
    If(hasMotionU.greaterThan(.5),()=>{pixel.assign(expose(u,p,pixel))})
    If(tapeU.greaterThan(.5),()=>{pixel.assign(tapeColour(pixel,u))})
    pixel.assign(contact(pixel,u,p))
    const flare=blurTex[0].sample(uvRT).level(lod0).rgb.mul(.25)
      .add(blurTex[1].sample(uvRT).level(lod0).rgb.mul(.23))
      .add(blurTex[2].sample(uvRT).level(lod0).rgb.mul(.22))
      .add(blurTex[3].sample(uvRT).level(lod0).rgb.mul(.3))
      .add(blurTex[4].sample(uvRT).level(lod0).rgb.mul(.35))
    const beam=sampleBilateralVolume(u,p.z.negate())
    pixel.addAssign(flare.mul(.105).add(beam))
    pixel.mulAssign(float(1).sub(r2.mul(.204)))
    const tone=shoulder(pixel.mul(exposureU)).toVar()
    const luma=dot(tone,vec3(.23,.69,.08))
    tone.assign(mix(vec3(luma),tone,.9))
    tone.addAssign(vec3(.004,.005,.003).mul(smoothstep(0,.32,luma).oneMinus()))
    const linearOut=max(tone,vec3(0))
    const encoded:any=sRGBTransferOETF(linearOut)
    const grain=noise(fragCoord().add(fract(grainU.mul(13)).mul(243))).sub(.5)
    const finalRGB=encoded.add(grain.mul(float(.025).sub(luma.mul(.012)))).toVar()
    If(tapeU.greaterThan(.5),()=>{finalRGB.assign(tapeFinish(finalRGB))})
    return vec4(finalRGB,1)
  })())

  let taaIndex=0, taaFrame=0, resetTAA=true
  // The walker's own camera takes over the last step while it is held up.
  let develop:(()=>void)|undefined

  function renderWorld() {
    drawnFrom.copy(camera.matrixWorld)
    drawAvatarShadow?.()
    // During a fade, leave the VRM in its shadow scene until the
    // unobstructed room has been drawn from this same viewpoint.
    const fading=avatar && player?.visible && fade && avatar.opacity<1 && !develop
    if(player && !fading)scene.add(player)
    const pe=camera.projectionMatrix.elements
    projScale.value.set(camera.projectionMatrixInverse.elements[0],camera.projectionMatrixInverse.elements[5])
    currentVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    hasMotionU.value=currentVP.equals(previous)?0:1
    const ratio=keptRes.value.x/res.value.x, step=taaFrame++%Math.ceil(8*ratio*ratio)+1
    const hx=.5-halton(step,2), hy=.5-halton(step,3)
    jitterPx.value.set(hx,-hy)
    sharper.value=ratio>1?-Math.log2(ratio)-1:0
    const jx=hx*2*px.value.x, jy=hy*2*px.value.y
    jitterNDC.value.set(jx,jy)
    pe[8]=jx; pe[9]=jy
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    pe[8]=0; pe[9]=0
    if(fading){
      // Finish the unobstructed background before the VRM changes depth,
      // so even AO and haze fade with the character.
      finish(fade.background)
      scene.add(player)
      pe[8]=jx; pe[9]=jy
      renderer.setRenderTarget(frame)
      try{fade.drawPlayer(scene)}finally{pe[8]=0; pe[9]=0}
    }
    finish(null)
    if(fading)fade.composite(avatar.opacity)
  }

  function finish(output:T.RenderTarget|null){
    renderer.setRenderTarget(linearZ)
    resolveZ.render(renderer)
    renderer.setRenderTarget(aoRT)
    veilU.value=(scene.fog as T.FogExp2).density
    aoPass.render(renderer)
    renderer.setRenderTarget(rays)
    volume.render(renderer)
    let radiance=frame
    if(mirrorPass){
      upU.value.set(0,1,0).transformDirection(camera.matrixWorldInverse)
      renderer.setRenderTarget(mirrored!)
      mirrorPass.render(renderer)
      radiance=mirrored!
    }
    if(output===null){
      const histDst=taaHistory[1-taaIndex]
      taaCurTex.value=radiance.texture
      taaHistTex.value=taaHistory[taaIndex].texture
      taaResetU.value=resetTAA?1:0
      resetTAA=false
      renderer.setRenderTarget(histDst)
      ;(keptRes.value.x>res.value.x?finerPass:taaPass).render(renderer)
      taaIndex=1-taaIndex
      radiance=histDst
    }
    sceneHDR.value=radiance.texture
    let src=radiance
    for(const rt of blur) {
      downTexel.value.set(1/src.width,1/src.height)
      downFrame.value=src.texture
      renderer.setRenderTarget(rt)
      ;(src===radiance?blurFirst:blurNext).render(renderer)
      src=rt
    }
    if(develop&&output===null)return develop()
    renderer.setRenderTarget(output)
    film.render(renderer)
  }

  return {
    // What src/photoLens.ts needs to make its own picture of a frame.
    parts:{point,expose,contact,readLinearZ,quad,haze:sampleBilateralVolume,scene:sceneHDR,glow:blurTex,size:keptRes,moving:hasMotionU,shutter:shutterU,veil:veilU,shoulder},
    set develop(fn:(()=>void)|undefined){
      develop=fn
      if(!fn)shutterU.value.set(...plainShutter)
    },
    // The same moment once more, sampled elsewhere within each pixel.
    again(){
      const t=timeU.value
      timeU.value=t+.013*(taaFrame%16+1)
      resetTAA=true
      renderWorld()
      timeU.value=t
    },
    set tape(on:boolean){tapeU.value=Number(on)},
    // How many pixels are drawn; the canvas may have more.
    get drawn(){return `${res.value.x}×${res.value.y}`},
    resize(w:number,h:number,scale:number,out=scale) {
      const width=Math.ceil(w*scale), height=Math.ceil(h*scale)
      // Not tried on phones.
      const finer=!isMobile&&out>scale*1.05
      const outW=finer?Math.ceil(w*out):width, outH=finer?Math.ceil(h*out):height
      renderer.setSize(outW,outH,false)
      keptRes.value.set(outW,outH)
      px.value.set(1/width,1/height)
      res.value.set(width,height)
      maxCoord.value.set(width-1,height-1)
      const aoW=Math.ceil(width/2), aoH=Math.ceil(height/2)
      aoRes.value.set(aoW,aoH)
      aoMaxCoord.value.set(aoW-1,aoH-1)
      aoRT.setSize(aoW,aoH)
      for(const rt of [frame,linearZ,...mirrored?[mirrored]:[]])rt.setSize(width,height)
      for(const rt of taaHistory)rt.setSize(outW,outH)
      fade?.background.setSize(outW,outH)
      resetTAA=true
      const raysW=Math.ceil(width/4), raysH=Math.ceil(height/4)
      raysRes.value.set(raysW,raysH)
      raysMaxCoord.value.set(raysW-1,raysH-1)
      rays.setSize(raysW,raysH)
      blur.forEach((rt,i)=>rt.setSize(Math.max(1,width>>(i+1)),Math.max(1,height>>(i+1))))
    },
    async prepare(){
      renderer.setRenderTarget(frame)
      // Warm up the VRM shaders even though the initial FPS view hides it.
      const visible=player?.visible
      if(player){
        player.visible=true
        scene.add(player)
      }
      await renderer.compileAsync(scene,camera)
      if(player)player.visible=!!visible
      renderer.setRenderTarget(null)
      renderWorld()
      // Prime the fade target and its output format during loading.
      if(fade){
        renderer.setRenderTarget(fade.background)
        film.render(renderer)
        renderer.setRenderTarget(null)
        fade.composite(1)
      }
      drawnVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      await gpuReady(renderer)
    },
    // Sets the avatar up for drawing, without holding up the frames meanwhile.
    async warm(){
      if(!player)return
      player.visible=true
      player.updateMatrixWorld(true)
      renderer.setRenderTarget(frame)
      const compiled=renderer.compileAsync(player,camera,scene)
      renderer.setRenderTarget(null)
      player.visible=false
      await compiled
    },
    draw(t:number,motion:number){
      deltaU.value=t-timeU.value
      timeU.value=grainU.value=t
      motionU.value=motion
      previous.copy(drawnVP)
      renderWorld()
      drawnVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    },
    // Shows the last full frame as seen from where the lens is now. False if that is no use:
    // the avatar moves by itself, and after a jump too much is missing.
    between(t:number){
      const a=drawnFrom.elements, b=camera.matrixWorld.elements
      const moved=Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14]), facing=a[8]*b[8]+a[9]*b[9]+a[10]*b[10]
      if(develop||resetTAA||player?.visible||moved>.25||facing<Math.cos(.14))return false
      toNow.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(drawnFrom)
      grainU.value=t
      between.value=1
      renderer.setRenderTarget(null)
      film.render(renderer)
      between.value=0
      return true
    }
  }
}
