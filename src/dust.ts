import * as T from 'three'
import { NodeMaterial } from 'three/webgpu'
import {
  Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp,
  cos, float, instanceIndex, length, max, mod, positionGeometry,
  sin, smoothstep, uniform, uv, varyingProperty, vec3, vec4, viewportSize
} from 'three/tsl'
import { random } from './parts'
import { hazeTSL } from './probes'
import { speckTSL } from './flash'

// The specks fill a square that travels with the camera, wide enough that they
// have faded out before they are carried over from one side to the other.
const reach=12
// Airborne specks brighten under live panels and vanish in the dark.
export function dust(scene:T.Scene,probes:T.Data3DTexture){
  const rand=random(4338)
  const count=reach*reach*9
  const points=new Float32Array(count*3)
  for(let i=0;i<count;i++) {
    points.set([(rand()*2-1)*reach,rand()*2.4+.13,(rand()*2-1)*reach],i*3)
  }
  const plane=new T.PlaneGeometry(1,1)
  const geometry=new T.InstancedBufferGeometry()
  geometry.index=plane.index
  geometry.attributes={position:plane.attributes.position,uv:plane.attributes.uv}
  geometry.setAttribute('origin',new T.InstancedBufferAttribute(points,3))
  geometry.instanceCount=count

  const seconds=uniform(0)
  const vLight=varyingProperty('float','vDustLight')

  const material=new NodeMaterial()
  material.transparent=true
  material.depthWrite=false
  material.blending=T.AdditiveBlending
  material.fog=false
  material.vertexNode=Fn(()=>{
    const own=attribute('origin','vec3')
    const around=(v:any,eye:any)=>mod(v.sub(eye).add(reach),reach*2).sub(reach).add(eye)
    const origin=vec3(around(own.x,cameraPosition.x),own.y,around(own.z,cameraPosition.z))
    const id=float(instanceIndex)
    const t=seconds.mul(.45).add(id.mul(2.684))
    const p=origin.add(vec3(cos(t).mul(.22),sin(t.mul(1.5)).mul(.092),sin(t.mul(.57)).mul(.46)))
    const v=p.sub(cameraPosition)
    const d=length(v)
    vLight.assign(hazeTSL(probes,p).g.mul(.3).add(speckTSL(p).mul(.05)).mul(smoothstep(3,10,d).oneMinus()).mul(smoothstep(.15,1.15,d)).mul(float(.7).add(sin(t.mul(5)).mul(.3))))
    const pointSize=clamp(float(3.6).div(max(.15,d)),1.3,6)
    const clip=cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(p,1)))
    const offset=positionGeometry.xy.mul(pointSize).mul(2).div(viewportSize).mul(clip.w)
    return vec4(clip.xy.add(offset),clip.z,clip.w)
  })()
  material.fragmentNode=Fn(()=>{
    const glow=smoothstep(0,.5,length(uv().sub(.5))).oneMinus()
    const alpha:any=glow.mul(vLight)
    return vec4(1,.821,.59,alpha)
  })()
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  scene.add(mesh)
  return (t:number)=>{seconds.value=t}
}
