import * as T from 'three'
import { float, smoothstep, texture, vec2, vec3 } from 'three/tsl'
import { half, wetness } from './here'
import { surface } from './surface'
import { wetSize } from './wet'

let sheet:T.DataTexture|undefined
// How much water stands at a spot of the floor, how damp it is, and how polished.
export const wetTSL=(p:any):any=>{
  if(!sheet){
    sheet=new T.DataTexture(wetness!,wetSize,wetSize)
    sheet.minFilter=sheet.magFilter=T.LinearFilter
    sheet.needsUpdate=true
  }
  const at:any=texture(sheet,p.xz.add(half).div(half*2) as any).level(float(0)), fine:any=(texture(surface('asphalt_02'),p.xz.mul(.61) as any).level(float(2)) as any).g.sub(.13)
  const deep=at.r.add(fine.mul(.35))
  return vec3(smoothstep(.5,.525,deep),smoothstep(.4,.5,deep).mul(.75).max(smoothstep(.25,.7,at.g.add(fine))),at.b)
}
