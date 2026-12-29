import * as T from 'three'
import type { WebGPURenderer } from 'three/webgpu'
import { abs, clamp, dot, float, max, select, shadow, texture, uniform, vec2, vec3, vec4 } from 'three/tsl'
import { level, top } from './level'
import { isMobile } from './device'

// Sunlight, for the top of Level 1, and for the courtyard and the garden behind
// it, where it falls in between the pillars of the far wall. Nothing it shines on ever moves, so its shadows
// are drawn once. The bake counts its way off the walls in as well.
// `open` is where the courtyard begins, and what is left there of light and haze: all
// of it would be too much for eyes that come from the halls.
type Sun={dir:[number,number,number],light:[number,number,number],area:[number,number,number,number],reach:number,soft:number,open?:[z:number,share:number]}
export const sun:Sun|undefined=top?{dir:[-.62,.58,-.52],light:[15,13.4,11],area:[-400,400,-400,400],reach:64,soft:0}
  :level?{dir:[.42,.6,1],light:[34,29,14.5],area:[-47.9,-.1,24.1,79.9],reach:40,soft:.2,open:[48,.4]}:undefined
const dir=new T.Vector3(...sun?.dir??[0,1,0]).normalize()
export const sunDir=dir

const size=isMobile?2048:4096
const depth=new T.DepthTexture(size,size,T.FloatType)
depth.name='Sun'
depth.compareFunction=T.GreaterEqualCompare
depth.minFilter=depth.magFilter=T.LinearFilter
const toSun=uniform(new T.Matrix4())

export function castSun(renderer:WebGPURenderer,model:T.Object3D){
  if(!sun)return
  const [x0,x1,z0,z1]=sun.area, {reach}=sun, camera=new T.OrthographicCamera(-reach,reach,reach,-reach,1,190)
  Object.assign(camera,{coordinateSystem:T.WebGPUCoordinateSystem,_reversedDepth:true})
  camera.position.set((x0+x1)/2,0,(z0+z1)/2).addScaledVector(dir,90)
  camera.lookAt((x0+x1)/2,0,(z0+z1)/2)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  toSun.value.set(.5,0,0,.5, 0,.5,0,.5, 0,0,1,0, 0,0,0,1).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
  const scene=new T.Scene(), hidden:T.Object3D[]=[], parent=model.parent
  // What stands for the sky lets the sun through.
  model.traverse(o=>{
    if(o instanceof T.Mesh&&o.visible&&(o.material.userData.finish==='sky'||o.material.transparent)){
      o.visible=false
      hidden.push(o)
    }
  })
  scene.overrideMaterial=(shadow(new T.DirectionalLight()) as any).getShadowMaterial()
  scene.overrideMaterial!.side=T.DoubleSide
  scene.add(model)
  renderer.setRenderTarget(new T.RenderTarget(size,size,{count:0,depthTexture:depth}))
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  parent?.add(model)
  for(const o of hidden)o.visible=true
}

// Whether the sun reaches a point, from 0 to 1.
export const sunAt=(p:any,taps=4):any=>{
  if(!sun)return float(0)
  const s:any=(toSun as any).mul(vec4(p,1)).xyz, at=vec2(s.x,s.y.oneMinus()), map:any=texture(depth)
  const tap=(x:number,y:number)=>map.sample(at.add(vec2(x/size,y/size))).compare(s.z.add(.0002))
  // The map of the top covers more ground, so its steps are coarser: blur them wider.
  const ring=(n:number,r:number)=>Array.from({length:n},(_,i)=>tap(r*Math.cos(i*2*Math.PI/n+.4),r*Math.sin(i*2*Math.PI/n+.4))).reduce((a:any,b:any)=>a.add(b))
  const lit=taps<2?tap(0,0):top?ring(5,.9).add(ring(8,2.1)).div(13):ring(4,1.1).div(4)
  const [x0,x1,z0,z1]=sun.area
  const drawn=max(abs(s.x.sub(.5)),abs(s.y.sub(.5))).lessThan(.499)
  // Past the deck of the top nothing stands in its way.
  if(top)return select(drawn,lit,1)
  return select(p.x.greaterThan(x0).and(p.x.lessThan(x1)).and(p.z.greaterThan(z0)).and(p.z.lessThan(z1)).and(drawn),lit,0)
}
const outside=(p:any,share:number):any=>sun?.open?select(p.z.greaterThan(sun.open[0]).and(p.x.lessThan(0)),share,1):float(1)
// How much the air holds of the light in it.
export const airTSL=(p:any):any=>outside(p,.07)
// What it adds to the light on a surface. Leaves let a little through.
export const sunTSL=(p:any,n:any):any=>sun
  ?vec3(...sun.light).mul(outside(p,sun.open?.[1]??1)).mul(sunAt(p.add(n.mul(top?.08:.04)))).mul(max(clamp(dot(n,vec3(dir.x,dir.y,dir.z)),0,1),sun.soft))
  :vec3(0)
