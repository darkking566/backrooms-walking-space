import * as T from 'three'
import { batchScene } from './batch'
import { box, ball, paint, rod } from './parts'
import { lightMaterials } from './materials'
import { blocked, haunts, movers } from './here'
import { inView } from './view'
import type { View } from './kit'

// Everything that moves: clock hands, the carousel, floating chairs, and a
// figure that stands far off and is gone before you reach it.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches

export async function alive(field:T.Data3DTexture,camera:T.PerspectiveCamera){
  const group=new T.Group()
  const build=async(make:(g:T.Group)=>void)=>{
    const raw=new T.Group(), root=new T.Group()
    make(raw)
    const model=await batchScene(raw)
    lightMaterials(model,field)
    root.add(model)
    group.add(root)
    return root
  }
  const parts:{g:T.Group,m:typeof movers[number],reach:number}[]=[]
  for(const m of movers){
    const g=await build(m.make)
    g.position.set(m.x,m.y,m.z)
    g.rotation.y=m.turn
    parts.push({g,m,reach:new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()).radius+45})
  }
  const figure=await build(g=>{
    const black=paint(0x020202,1,0)
    ball(g,black,0,2.02,0,.1,.15,.11)
    rod(g,black,0,1.75,0,0,1.92,0,.045)
    ball(g,black,0,1.45,0,.19,.4,.11)
    rod(g,black,0,.95,0,0,1.3,0,.12)
    for(const s of [-1,1]){
      rod(g,black,s*.2,1.72,0,s*.27,1.2,.02,.036)
      rod(g,black,s*.27,1.2,.02,s*.24,.62,.05,.028)
      rod(g,black,s*.08,1,0,s*.1,0,0,.055)
    }
    box(g,black,0,1.72,0,.4,.07,.12)
  })
  figure.visible=false
  // Draw it all while loading, so nothing has to be set up when it first appears.
  group.traverse(o=>{o.frustumCulled=false})
  figure.visible=true
  let wait=40, seen=0, ready=false
  const view:View={x:0,z:0,yaw:0,pitch:0,half:1}
  return {
    group,
    loaded(){
      ready=true
      figure.visible=false
      group.traverse(o=>{o.frustumCulled=true})
    },
    reset(){
      figure.visible=false
      wait=40
    },
    update(dt:number,t:number,x:number,z:number,yaw:number){
      if(!ready)return
      const me={x,z}
      Object.assign(view,{x:camera.position.x,z:camera.position.z,yaw,pitch:camera.rotation.x,half:Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov/2))*camera.aspect)})
      for(const {g,m,reach} of parts){
        g.visible=Math.hypot(m.x-x,m.z-z)<reach
        // Swinging and drifting stop under reduced motion; the rest is still told where you are.
        if(g.visible)m.update(g,still?0:t,me,view,dt)
      }
      if(figure.visible){
        const away=Math.hypot(figure.position.x-x,figure.position.z-z), looking=inView(figure.position,view)
        if(looking)seen+=dt
        figure.rotation.y=Math.atan2(x-figure.position.x,z-figure.position.z)
        if(away<8.5||away>34||seen>1.2&&!looking){
          figure.visible=false
          wait=35+Math.random()*70
        }
      }else if((wait-=dt)<0){
        wait=2
        // On the open top of Level 1 there are none.
        if(!haunts.length)return
        const h=haunts[Math.floor(Math.random()*haunts.length)], d=Math.hypot(h.x-x,h.z-z)
        if(d<12||d>30||inView(h,view))return
        // Only where there is a clear line to it once you turn round.
        for(let k=1;k<d*4;k++)if(blocked(x+(h.x-x)*k/(d*4),1.5,z+(h.z-z)*k/(d*4)))return
        figure.position.set(h.x,0,h.z)
        figure.visible=true
        seen=0
      }
    }
  }
}
