import * as T from 'three'
import { doorChanger } from './doors'
import { lightMaterials } from './materials'
import { solid } from './build'
import { height, moving } from './here'
import { paint } from './parts'

type Mesh=T.Mesh<T.BufferGeometry,T.Material>

// The pieces of wall that fill the doorways of src/doors.ts.
export function doorWalls(model:T.Group,field:T.Data3DTexture,camera:T.PerspectiveCamera){
  const group=new T.Group()
  if(!moving.length)return {group,held:false,reset(){},update(){}}
  const slab=({x,z,alongX}:typeof moving[number],y1:number,out:number)=>
    [x-(alongX?.75:out),x+(alongX?.75:out),0,y1,z-(alongX?out:.75),z+(alongX?out:.75)] as [number,number,number,number,number,number]
  for(const m of moving)solid(group,paint(0xb9aa7c,.6,0),slab(m,.1,.112),1,1)
  const [first,...rest]=group.children as Mesh[]
  const one=new T.Group()
  one.add(first.clone())
  lightMaterials(one,field)
  for(const m of [first,...rest])m.material=(one.children[0] as Mesh).material
  // The very material of the walls, so the pattern runs on without a seam.
  const paper=(model.children as Mesh[]).find(m=>m.material.userData.paper)!.material
  for(const m of moving)solid(group,paper,slab(m,2.15,.1),2,height)
  // Draw them all while loading, so none has to be set up when it first appears.
  for(const m of group.children)m.frustumCulled=false
  const changer=doorChanger(Math.random,(i,shut)=>{
    group.children[i].visible=group.children[moving.length+i].visible=shut
  })
  return {
    group,
    // Held doors stay as they are.
    held:false,
    reset(){
      changer.reset()
      for(const m of group.children)m.frustumCulled=true
    },
    update(dt:number,x:number,z:number){
      if(this.held)return
      const half=Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov/2))*camera.aspect)
      changer.update(dt,x,z,{x:camera.position.x,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x,half})
    }
  }
}
