import * as T from 'three'
import { batchScene } from './batch'
import { box, ball, paint, rod } from './parts'
import { lightMaterials } from './materials'
import { blocked, groundAt, haunts, inManila, movers } from './here'
import { hunter } from './hunt'
import { inView } from './view'
import type { View } from './kit'
import { isMobile } from './device'

// Everything that moves: clock hands, the carousel, floating chairs, and a
// figure that stands far off and is gone before you reach it. It may come after you
// instead, if the player has chosen that: faster than a walk, slower than a run.
const pace=2.6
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
  const person=(colour:number)=>build(g=>{
    const black=paint(colour,1,0)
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
  const figure=await person(0x020202)
  // Friends in the same rooms, for src/together.ts. Phones have no way to invite any.
  const friends:T.Group[]=[]
  if(!isMobile)for(const colour of [0xd9b23a,0x4a86b8,0xc05a4a])friends.push(await person(colour))
  figure.visible=false
  // Draw it all while loading, so nothing has to be set up when it first appears.
  group.traverse(o=>{o.frustumCulled=false})
  figure.visible=true
  let wait=40, seen=0, ready=false
  const way=hunter()
  // How long it has been coming, how far since its last footstep, and when to look for the way again.
  let chasing=0, stride=0, look=0
  const on={step:(_x:number,_z:number)=>{}}
  const vanish=()=>{
    figure.visible=false
    chasing=0
    wait=35+Math.random()*70
  }
  const view:View={x:0,z:0,yaw:0,pitch:0,half:1}
  return {
    group,on,friends,
    loaded(){
      ready=true
      figure.visible=false
      for(const f of friends)f.visible=false
      group.traverse(o=>{o.frustumCulled=true})
    },
    reset(){
      vanish()
      wait=40
    },
    // Tells whether the figure has caught the walker.
    update(dt:number,t:number,x:number,z:number,yaw:number,hunted=false){
      if(!ready)return false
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
        if(chasing&&!hunted)vanish()
        else if(chasing){
          chasing+=dt
          look-=dt
          if(look<=0){
            look=.3
            // It never enters the Manila Room, and gives up after a while.
            if(away>34||chasing>45||inManila(x,z)||!way.seek(figure.position,me)){
              vanish()
              return false
            }
          }
          const {x:x0,z:z0}=figure.position
          way.walk(figure.position,pace*dt)
          figure.position.y=groundAt(figure.position.x,figure.position.z)
          stride+=Math.hypot(figure.position.x-x0,figure.position.z-z0)
          if(stride>.95){
            stride=0
            on.step(figure.position.x,figure.position.z)
          }
          return away<.75
        }else if(hunted&&(away<8.5||seen>1.2)&&away<=34){
          chasing=dt
          look=stride=0
        }else if(away<8.5||away>34||seen>1.2&&!looking)vanish()
      }else if((wait-=dt)<0){
        wait=2
        // On the open top of Level 1 there are none.
        if(!haunts.length)return false
        const h=haunts[Math.floor(Math.random()*haunts.length)], d=Math.hypot(h.x-x,h.z-z)
        if(d<12||d>30||inView(h,view))return false
        // Only where there is a clear line to it once you turn round.
        for(let k=1;k<d*4;k++)if(blocked(x+(h.x-x)*k/(d*4),1.5,z+(h.z-z)*k/(d*4)))return false
        figure.position.set(h.x,0,h.z)
        figure.visible=true
        seen=0
      }
      return false
    }
  }
}
