import * as T from 'three'
import { Fn, If, clamp, dot, float, max, min, normalView, normalize, positionViewDirection, positionWorld, pow, roughness, smoothstep, cameraWorldMatrix, uniform, vec3 } from 'three/tsl'

// The light of the camera's flash, or of its lamp. It sits by the lens, so all that
// the lens sees is lit by it, and it needs no shadows.
// shortcut: light off the ceiling passes through walls, give it a shadow map if that shows
const colour:any=uniform(new T.Color(0,0,0)), power=uniform(0), from=uniform(new T.Vector3()), facing=uniform(new T.Vector3(0,0,-1))
const edge=uniform(.5), soft=uniform(0)

export const flash={
  get power(){return power.value},
  set power(p:number){power.value=p},
  aim(position:T.Vector3,direction:T.Vector3,spread:number,bounced:boolean,tint:T.Color){
    from.value.copy(position)
    facing.value.copy(direction)
    edge.value=Math.cos(spread)
    soft.value=Number(bounced)
    colour.value.copy(tint)
  }
}

// What arrives at a point, before the angle of the surface: towards the light in xyz, how much in w.
const arrives=(p:any)=>{
  const to:any=from.sub(p), far:any=max(dot(to,to),.02), way:any=normalize(to)
  const cone:any=smoothstep(edge.sub(.12),edge.add(.06),dot(way.negate(),facing)).max(soft)
  return {way,much:min(power.mul(cone).div(far.add(soft.mul(1.5))),2e4)}
}
export const flashTSL=(p:any,n:any):any=>Fn(()=>{
  const out=vec3(0).toVar()
  If(power.greaterThan(0),()=>{
    const {way,much}=arrives(p)
    out.assign(vec3(colour).mul(much).mul(max(dot(n,way),soft.mul(.12))))
  })
  return out
})()
// Its image in whatever shines, as light arriving along the mirrored line of sight.
export const glintTSL=():any=>Fn(()=>{
  const out=vec3(0).toVar()
  If(power.greaterThan(0),()=>{
    const {way,much}=arrives(positionWorld)
    const tight:any=clamp(float(2).div(pow(max(roughness,.05),4)),1,400)
    const seen:any=(positionViewDirection as any).negate().reflect(normalView).transformDirection(cameraWorldMatrix)
    out.assign(vec3(colour).mul(much).mul(pow(max(dot(seen,way),0),tight)).mul(tight.add(1).div(2*Math.PI)).min(2e4))
  })
  return out
})()
// Specks in the air near the lens.
export const speckTSL=(p:any):any=>arrives(p).much
export const flashColour=vec3(colour).mul(power)
