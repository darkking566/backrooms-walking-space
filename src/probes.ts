import * as T from 'three'
import { Fn, clamp, exp, float, floor, ivec2, min, mix, renderGroup, select, smoothstep, step, texture3D, textureLoad, uniform, vec2, vec3 } from 'three/tsl'
import { levels, quarter } from './flicker'
import { blocked, half } from './layout'

// Baked irradiance: six directional lobes per probe, side by side along X.
// Alpha holds the green light of the failing lamps alone, scaled at run time.
// Six rows fill an ordinary room. Three wider ones above serve the high halls.
export const cells=new T.Vector3(half*4,9,half*4)
export const origin=new T.Vector3(.25-half,.125,.25-half)
export const pitch=.5
const top=2.625, wide=3.1
export const rowHeight=(k:number)=>k<6?origin.y+k*pitch:top+(k-5)*wide
const rowTSL=(y:any)=>select(y.lessThan(top),y.sub(origin.y).div(pitch),y.sub(top).div(wide).add(5))

export async function loadProbes(){
  const response=await fetch(import.meta.env.BASE_URL+'roomlight.bin')
  if(!response.ok||!response.body)throw Error('Could not read the baked light')
  const data=new Uint16Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  if(data.length!==cells.x*cells.y*cells.z*24)throw Error('Could not read the baked light')
  const light=new T.Data3DTexture(data,cells.x*6,cells.y,cells.z)
  light.format=T.RGBAFormat
  light.type=T.HalfFloatType
  light.minFilter=light.magFilter=T.LinearFilter
  light.needsUpdate=true
  return light
}

const flicker=uniform(new T.Vector4(1,1,1,1)).setGroup(renderGroup)
export const syncFlicker=()=>{flicker.value.fromArray(levels)}
const tint=[1.28,1,.52]
// Blend across the middle of the map, where neither group's light reaches.
export const flickerTSL=(p:any)=>{
  const x=smoothstep(-1.5,1.5,p.x)
  return mix(mix(flicker.x,flicker.y,x),mix(flicker.z,flicker.w,x),smoothstep(-1.5,1.5,p.z))
}

const lobe=(field:T.Data3DTexture,p:any,face:any)=>{
  const size=vec3(cells.x,cells.y,cells.z)
  const at=clamp(vec3(p.x.sub(origin.x).div(pitch),rowTSL(p.y),p.z.sub(origin.z).div(pitch)),vec3(0),size.sub(1)).add(.5).div(size)
  const light=texture3D(field,vec3(float(face).add(at.x).div(6),at.y,at.z)).level(float(0))
  return light.rgb.add(vec3(...tint as [number,number,number]).mul(light.a).mul(flickerTSL(p)))
}

// Which neighbouring probes have a wall midway between them: towards +x and
// +z at standing height, then the same two above the doorways.
let barriers:T.DataTexture|undefined
export function barrierMap(){
  if(barriers)return barriers
  const data=new Uint8Array(cells.x*cells.z*4)
  for(let k=0;k<cells.z;k++)for(let i=0;i<cells.x;i++){
    const x=origin.x+i*pitch, z=origin.z+k*pitch
    ;[1,2.4].forEach((y,above)=>{
      const at=(k*cells.x+i)*4+above*2
      data[at]=blocked(x+pitch/2,y,z)?255:0
      data[at+1]=blocked(x,y,z+pitch/2)?255:0
    })
  }
  barriers=new T.DataTexture(data,cells.x,cells.z)
  barriers.needsUpdate=true
  return barriers
}

export const irradianceTSL=(field:T.Data3DTexture,p:any,n:any)=>Fn(()=>{
  // Step off the surface so the lookup stays on its own side of a wall.
  const q=p.add(n.mul(.185)).toVar()
  // Filter the two rows of probes separately. Where a wall runs between two
  // probes, take the one on this side instead of blending across it.
  const start=vec3(origin.x,origin.y,origin.z)
  const g=clamp(q.sub(start).div(pitch).xz,vec2(0),vec2(cells.x-1)).toVar()
  const c=min(floor(g),vec2(cells.x-2)).toVar()
  const f=g.sub(c).toVar()
  const wall=(i:number,k:number):any=>{
    const m=textureLoad(barrierMap(),ivec2(c.add(vec2(i,k))))
    return select(q.y.greaterThan(2.15),m.ba,m.rg)
  }
  const near=wall(0,0).toVar()
  const own=step(vec2(.5),f).toVar()
  const x0=mix(f.x,own.x,near.x), x1=mix(f.x,own.x,wall(0,1).x)
  const z=mix(mix(f.y,own.y,near.y),mix(f.y,own.y,wall(1,0).y),mix(x0,x1,own.y)).toVar()
  const row=(x:any,k:number)=>{
    const at=c.add(vec2(x,k)).mul(pitch)
    return vec3(at.x.add(start.x),q.y,at.y.add(start.z)).toVar()
  }
  const a=row(x0,0), b=row(x1,1)
  const w=n.mul(n)
  const sample=(face:any)=>mix(lobe(field,a,face),lobe(field,b,face),z)
  return sample(select(n.x.greaterThanEqual(0),float(0),float(1))).mul(w.x)
    .add(sample(select(n.y.greaterThanEqual(0),float(2),float(3))).mul(w.y))
    .add(sample(select(n.z.greaterThanEqual(0),float(4),float(5))).mul(w.z)).mul(Math.PI)
})()

// Where the baked light no longer holds. The grid ends at the floor: down in
// the pits, light dies out within a few steps.
const sink=1.3
export const dimTSL=(p:any):any=>exp(min(p.y,0).mul(sink))
export const dimming=(y:number)=>Math.exp(Math.min(y,0)*sink)

export const hazeTSL=(field:T.Data3DTexture,p:any)=>lobe(field,p,2).add(lobe(field,p,3)).mul(.5).mul(dimTSL(p))

// Brightness around the avatar, for its separate toon lights.
export function brightness(field:T.Data3DTexture,x:number,z:number){
  const data=field.image.data as unknown as Uint16Array
  const i=T.MathUtils.clamp(Math.round((x-origin.x)/pitch),0,cells.x-1)
  const k=T.MathUtils.clamp(Math.round((z-origin.z)/pitch),0,cells.z-1)
  const level=levels[quarter(x,z)]
  let sum=0
  for(let face=0;face<6;face++){
    const at=((k*cells.y+2)*cells.x*6+face*cells.x+i)*4
    sum+=T.DataUtils.fromHalfFloat(data[at+1])+level*T.DataUtils.fromHalfFloat(data[at+3])
  }
  return sum/6
}
