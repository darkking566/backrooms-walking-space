import * as T from 'three'
import type { QuadMesh, WebGPURenderer } from 'three/webgpu'
import { Fn, If, Loop, abs, clamp, cos, dot, exp, float, floor, fract, hash, ivec2, length, max, min, mix, mod, pow, sRGBTransferOETF, screenCoordinate, select, sin, smoothstep, texture, textureLoad, uniform, uv, vec2, vec3, vec4, viewportSize } from 'three/tsl'
import type { optics } from './optics'
import { flashColour } from './flash'

export const meterW=96, meterH=54
const plain=['mist','star','contrast','highlights','shadows','whites','blacks','mid','saturation','vibrance','hue','red','green','blue','shadowHue','shadowTint','highHue','highTint','fade','sharp','nr','grain','grainSize','glow','halation','leak','posterize','invert','assist','points','anamorphic','blades','tint'] as const

// The picture of the walker's camera: from the light of a frame, through the lens, onto the
// sensor for as long as the shutter is open, and through the darkroom.
export function photoLens(renderer:WebGPURenderer,film:ReturnType<typeof optics>){
  const {point,expose,contact,readLinearZ,quad,haze,scene,glow,size,moving,veil,shoulder}=film.parts as any
  const target=(type:T.TextureDataType,filter:T.MagnificationTextureFilter=T.LinearFilter,w=1,h=1)=>new T.RenderTarget(w,h,{depthBuffer:false,samples:0,format:T.RGBAFormat,type,minFilter:filter,magFilter:filter})
  const lit=target(T.HalfFloatType), shot=target(T.HalfFloatType), sums=[target(T.FloatType,T.NearestFilter),target(T.FloatType,T.NearestFilter)]
  const meter=target(T.FloatType,T.NearestFilter,meterW,meterH*2)

  const set=Object.fromEntries(plain.map(k=>[k,uniform(0)])) as Record<typeof plain[number],any>
  const frame=uniform(new T.Vector2(1,1)), bend=uniform(0), fringe=uniform(0), dim=uniform(0)
  const focus=uniform(3), blur=uniform(0), widest=uniform(0), taps=uniform(32,'int'), spin=uniform(0)
  const gain=uniform(1), balance=uniform(new T.Vector3(1,1,1)), noisy=uniform(0), seed=uniform(0), spot=uniform(new T.Vector2(.5,.5)), weight=uniform(0), kept=uniform(0)

  const stNode=():any=>vec2(uv().x,uv().y.oneMinus())
  const flip=(u:any)=>vec2(u.x,u.y.oneMinus())
  const pixel=():any=>vec2(screenCoordinate.x,viewportSize.y.sub(screenCoordinate.y))
  const level0=(t:any,u:any)=>t.sample(flip(u)).level(float(0)).rgb
  const grey=vec3(.2126,.7152,.0722)
  // Where in the picture: 0 in the middle, 1 in the corners.
  const place=(st:any):any=>st.mul(2).sub(1).div(frame)

  const compose=quad(Fn(()=>{
    const u=stNode(), q=place(u), ca=q.mul(dot(q,q)).mul(frame).mul(fringe)
    const out=vec3(level0(scene,u.add(ca)).r,level0(scene,u).g,level0(scene,u.sub(ca)).b).toVar(), p=point(u).toVar()
    If(moving.greaterThan(.5),()=>{out.assign(expose(u,p,out))})
    out.assign(contact(out,u,p))
    // Mist throws the flash straight back.
    out.addAssign(haze(u,p.z.negate()).add(flashColour.mul(veil).mul(.02)))
    return vec4((clamp as any)(out,0,6e4),1)
  })())

  const litTex=texture(lit.texture)
  const softness=(z:any)=>min(abs(z.sub(focus)).div(max(z,.05)).mul(blur),widest)
  const lens=quad(Fn(()=>{
    const q=place(stNode()), far=dot(q,q).mul(.5)
    const u=q.mul(bend.max(0).oneMinus().add(bend.mul(far))).mul(frame).mul(.5).add(.5).toVar()
    const out:any=level0(litTex,u).toVar()
    If(widest.greaterThan(.6),()=>{
      const z=readLinearZ(u).toVar(), own=softness(z).toVar(), radius=own.toVar(), step:any=(size as any).reciprocal()
      const turn=fract(fract(dot(pixel(),vec2(.06711056,.00583715))).mul(52.9829189)).add(spin).mul(6.2832).toVar()
      // Something blurred in front spreads over what lies behind it.
      Loop(16,({i})=>{
        const a:any=turn.add(float(i).mul(2.39996)), r=float(i).add(.5).div(16).sqrt().mul(widest), near=readLinearZ(u.add((vec2 as any)(cos(a),sin(a)).mul(r).mul(step))), s=softness(near)
        If(near.lessThan(z).and(s.greaterThan(r)),()=>{radius.assign(max(radius,s))})
      })
      If(radius.greaterThan(.6),()=>{
        const total=float(1).toVar()
        Loop(taps,({i})=>{
          const a:any=turn.add(float(i).mul(2.39996)), r=float(i).add(fract(turn.mul(1.93))).div(float(taps)).sqrt().mul(radius)
          // Straight edges between the blades.
          const part=float(6.2832).div(max(set.blades,3)), cut=select(set.blades.greaterThan(2),cos(part.mul(.5)).div(cos(mod(a,part).sub(part.mul(.5)))),float(1))
          const at=u.add((vec2 as any)(cos(a).mul(set.anamorphic.mul(.55).oneMinus()),sin(a)).mul(r).mul(cut).mul(step))
          const zz=readLinearZ(at), s=softness(zz).toVar()
          If(zz.greaterThan(z),()=>{s.assign(min(s,own.mul(2)))})
          out.addAssign(mix(out.div(total),level0(litTex,at),smoothstep(r.sub(.5),r.add(.5),s)))
          total.addAssign(1)
        })
        out.divAssign(total)
      })
    })
    const wide=[.25,.23,.22,.3,.35].reduce((sum:any,k,i)=>sum.add(level0(glow[i],u).mul(k)),vec3(0) as any).toVar()
    out.addAssign(wide.mul(set.glow.mul(.105)))
    out.addAssign(wide.mul(vec3(1,.22,.05)).mul(set.halation.mul(.45)))
    out.assign(mix(out,out.mul(.7).add(wide.mul(.8)),set.mist))
    If(set.star.greaterThan(0),()=>{
      const rays=vec3(0).toVar(), off=fract(fract(dot(pixel(),vec2(.06711056,.00583715))).mul(52.9829189)).add(spin).fract().toVar()
      Loop(set.points.toInt(),({i})=>{
        const a:any=float(i).div(set.points).mul(Math.PI).add(.35), way=(vec2 as any)(cos(a),sin(a).mul(size.x.div(size.y))).toVar()
        Loop(24,({i:j}:any)=>{
          const k=float(j).sub(12).add(off)
          rays.addAssign(level0(glow[1],u.add(way.mul(k.mul(.0065)))).mul(exp(abs(k).mul(-.28))))
        })
      })
      out.addAssign(rays.mul(set.star.mul(.16)))
    })
    out.mulAssign(max(float(1).sub(dim.mul(far)),0))
    return vec4((clamp as any)(out,0,6e4),1)
  })())

  const shotTex=texture(shot.texture), sumTex=texture(sums[0].texture)
  const texel=()=>ivec2(floor(screenCoordinate.xy))
  const add=quad(Fn(()=>vec4(textureLoad(sumTex,texel()).rgb.mul(kept).add(textureLoad(shotTex,texel()).rgb.mul(weight)),1))())
  const recall=quad(Fn(()=>vec4(clamp(textureLoad(sumTex,texel()).rgb,0,6e4),1))())

  const wheel=(degrees:any)=>cos(degrees.div(360).add(vec3(0,-1/3,1/3)).mul(2*Math.PI)).mul(.5)
  const develop=(st:any,rough:boolean)=>{
    const step:any=(size as any).reciprocal(), raw=level0(shotTex,st).toVar()
    const around=level0(shotTex,st.add(vec2(step.x,0))).add(level0(shotTex,st.sub(vec2(step.x,0)))).add(level0(shotTex,st.add(vec2(0,step.y)))).add(level0(shotTex,st.sub(vec2(0,step.y)))).mul(.25).toVar()
    const crisp=set.sharp.mul(1.6).sub(set.nr.mul(.4)).max(-1)
    const light=clamp(raw.add(raw.sub(around).mul(crisp)),min(raw,around).mul(.6),max(raw,around).mul(1.5)).mul(gain).mul(balance).toVar()
    const speck=(k:number,coarse:any)=>{
      const at:any=(floor as any)(pixel().div(coarse))
      return hash(at.x.add(at.y.mul(8192)).add(seed.mul(977)).add(k*7919)).add(hash(at.x.add(at.y.mul(8192)).add(seed.mul(977)).add(k*7919+3571))).sub(1)
    }
    if(!rough){
      const common=speck(1,float(1)), own=vec3(speck(2,float(1)),speck(3,float(1)),speck(4,float(1)))
      light.addAssign(mix(vec3(common),own,.45).mul(noisy).mul(set.nr.mul(.85).oneMinus()).mul(light.max(0).sqrt().add(.07)))
    }
    const q=place(st)
    const leak:any=(exp as any)(q.x.add(1).mul(-2.6)).mul(sin(q.y.mul(2.3).add(seed.mul(1.7))).mul(.5).add(.5)).add((exp as any)(q.x.oneMinus().mul(-4)).mul(sin(q.y.mul(3.1).add(seed.mul(2.9))).mul(.5).add(.5)))
    light.addAssign(vec3(1,.3,.06).mul(leak).mul(set.leak.mul(.7)))
    const c=(sRGBTransferOETF(max(shoulder(light),vec3(0)) as any) as any).toVar()
    const l=dot(c,grey).toVar()
    c.mulAssign(set.shadows.mul(smoothstep(.05,.6,l).oneMinus()).mul(.9).add(set.highlights.mul(smoothstep(.4,1,l)).mul(.35)).add(1))
    c.assign(c.mul(set.whites.mul(.3).add(1)).add(c.oneMinus().max(0).mul(set.blacks.mul(.14))))
    c.assign(pow(clamp(c,0,1),exp(set.mid.mul(-.7))))
    // A curve through the middle: steeper there, but never past black or white.
    const bent=mix(c,c.mul(c).mul(float(3).sub(c.mul(2))),set.contrast.max(0).mul(1.4))
    c.assign(clamp(mix(bent,vec3(.45),set.contrast.min(0).mul(-.6)),0,1))
    c.mulAssign(vec3(set.red,set.green,set.blue).add(1))
    const y=dot(c,grey).toVar(), pale=max(c.r,max(c.g,c.b)).sub(min(c.r,min(c.g,c.b))).oneMinus()
    c.assign(mix(vec3(y),c,max(set.saturation.add(1).mul(set.vibrance.mul(pale).add(1)),0)))
    const turned=set.hue.mul(Math.PI/180), axis=vec3(.57735)
    c.assign(c.mul(cos(turned)).add(axis.cross(c).mul(sin(turned))).add(axis.mul(dot(axis,c)).mul(cos(turned).oneMinus())))
    c.addAssign(wheel(set.shadowHue).mul(set.shadowTint).mul(.45).mul(smoothstep(0,.65,y).oneMinus()))
    c.addAssign(wheel(set.highHue).mul(set.highTint).mul(.35).mul(smoothstep(.3,.95,y)))
    c.assign(c.mul(set.fade.mul(.24).oneMinus()).add(set.fade.mul(.13)))
    c.assign(clamp(c,0,1))
    If(set.posterize.greaterThan(0),()=>{
      const n=float(16).sub(set.posterize)
      c.assign(floor(c.mul(n).add(.5)).div(n))
    })
    c.assign(mix(c,c.oneMinus(),set.invert))
    if(!rough)c.addAssign(speck(9,set.grainSize).mul(set.grain).mul(.16).mul(y.sub(.5).abs().mul(-1.1).add(1)))
    return {c,y,light,around,raw}
  }
  const finish=quad(Fn(()=>{
    const {c,light,around,raw}=develop(stNode(),false), at=pixel()
    If(set.assist.greaterThan(.5),()=>{
      const l=dot(c,grey)
      If(set.assist.lessThan(1.5),()=>{
        const stripe=fract(at.x.add(at.y).sub(seed.mul(9)).div(14)).greaterThan(.5)
        c.assign(select(max(c.r,max(c.g,c.b)).greaterThan(.975).and(stripe),vec3(.05),c))
      }).ElseIf(set.assist.lessThan(2.5),()=>{
        const edge=length(raw.sub(around)).div(length(around).add(.03/1.7))
        c.assign(mix(vec3(l),vec3(1,.12,.1),smoothstep(.1,.2,edge)))
      }).Else(()=>{
        // Under, dark, just below middle, middle, skin, bright, nearly gone, gone.
        const bands:[number,number,number,number][]=[[.03,.35,0,.6],[.14,0,.25,.9],[.36,.3,.3,.3],[.44,.15,.7,.2],[.56,.5,.5,.5],[.64,.95,.55,.6],[.86,.72,.72,.72],[.96,.95,.85,.1]]
        c.assign(bands.reduceRight((rest:any,[to,r,g,b])=>select(l.lessThan(to),vec3(r,g,b),rest),vec3(1,.08,.05)))
      })
    })
    // Keeps the compiler from warning about what only some branches read.
    return vec4(c.add(light.mul(0)),1)
  })())

  // Above: the picture as developed, for the histogram. Below: the light itself, and how far off the focus point is.
  const measure=quad(Fn(()=>{
    const at:any=floor(screenCoordinate.xy as any), below=at.y.greaterThanEqual(meterH), st=flip(vec2(at.x.add(.5).div(meterW),mod(at.y,meterH).add(.5).div(meterH)))
    const {c,raw}=develop(st,true)
    const near=[[0,0],[.006,0],[-.006,0],[0,.01],[0,-.01]].reduce((z:any,[x,y])=>min(z,readLinearZ(spot.add(vec2(x,y)))),float(1e4))
    return vec4(select(below,raw,c),near)
  })())

  let sized='', current=0, light=0, held=0
  const fit=()=>{
    const {x,y}=size.value
    if(sized===x+'x'+y)return
    sized=x+'x'+y
    for(const t of [lit,shot])t.setSize(x,y)
    for(const t of sums)t.setSize(x,y)
    held=0
  }
  const draw=(q:QuadMesh,to:T.RenderTarget|null)=>{
    renderer.setRenderTarget(to)
    q.render(renderer)
  }
  return {
    set,frame,bend,fringe,dim,focus,blur,widest,taps,gain,balance,noisy,seed,spot,
    get height(){return size.value.y},
    // How much light the sensor still holds from the last picture; 0 if there is none.
    get held(){return held},
    // The light of the frame just drawn, on its way to the sensor.
    gather(){
      fit()
      // Not by the golden ratio: the taps are laid out by it, and would fall where they fell before.
      spin.value=(++light*.7549)%1
      draw(compose,lit)
      draw(lens,shot)
    },
    show(){draw(finish,null)},
    // Lets the sensor collect the frame just gathered. Weights over a whole exposure add up to 1.
    collect(share:number,fresh:boolean){
      if(fresh)held=0
      kept.value=fresh?0:1
      sumTex.value=sums[current].texture
      weight.value=share
      current=1-current
      draw(add,sums[current])
      held+=share
    },
    recall(){
      sumTex.value=sums[current].texture
      draw(recall,shot)
    },
    async read(){
      draw(measure,meter)
      renderer.setRenderTarget(null)
      return await renderer.readRenderTargetPixelsAsync(meter,0,0,meterW,meterH*2) as Float32Array
    }
  }
}
