import * as T from 'three'
import { obstacles } from './parts'
import { ceilingAt } from './layout'

const {clamp,damp,lerp,smoothstep}=T.MathUtils

export function chaseCamera(canvas:HTMLCanvasElement,camera:T.PerspectiveCamera){
  const walls=obstacles.map(o=>({o,box:new T.Box3(
    new T.Vector3(o.x-o.w-.09,0,o.z-o.d-.09),new T.Vector3(o.x+o.w+.09,o.height+.09,o.z+o.d+.09)
  )}))
  const ray=new T.Ray(),hit=new T.Vector3()
  const initial=2.75
  let target=initial,zoom=target,clearance=1
  let framing=.81,view=framing
  let orbitYaw=0,orbitPitch=0,avoidance=0
  let mode:'fps'|'tps'|'stream'='fps'
  let progress=0,blend=0,viewYaw=0
  let startYaw=0,arc=0,turnProgress=1
  let eye=1,height=1.563,roll=0
  // The floor under the walker.
  let level=0
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    const factor=Math.exp(clamp(e.deltaY*.001,-.24,.24))
    if(mode==='stream')framing=clamp(framing*factor,.55,1.75)
    if(mode==='tps')target=clamp(target*factor,1.15,4)
  },{passive:false})

  // Both views cast from the subject towards the lens. The boxes include
  // a margin for the near plane, including when orbiting past a corner.
  function availableDistance(){
    const {origin:pivot,direction:dir}=ray, ceiling=ceilingAt(pivot.x,pivot.z)
    let limit=Infinity
    if(dir.y>0)limit=Math.min(limit,(ceiling-.09-pivot.y)/dir.y)
    if(dir.y<0)limit=Math.min(limit,(level+.18-pivot.y)/dir.y)
    for(const {o,box} of walls){
      if(!o.off&&ray.intersectBox(box,hit))limit=Math.min(limit,hit.distanceTo(pivot))
    }
    return limit
  }

  // In a tight spot, find a clear side shot instead of pushing the avatar
  // away from the wall or zooming into its face.
  function sideShot(yaw:number,pitch:number,radius:number,from:number){
    const side=Math.sign(avoidance || Math.sin(from-yaw)) || 1
    for(let i=0;i<=18;i++){
      const angle=Math.ceil(i/2)*Math.PI/18*(i%2?side:-side)
      ray.direction.setFromSphericalCoords(1,Math.PI/2+pitch,yaw+angle)
      if(availableDistance()>=Math.min(radius,.6))return angle
    }
    return 0
  }

  return {
    get streaming(){return mode==='stream'},
    get firstPerson(){return mode==='fps'},
    nextMode(){
      mode=mode==='fps'?'tps':mode==='tps'?'stream':'fps'
      if(mode!=='tps'){
        startYaw=viewYaw
        turnProgress=arc=0
      }
      document.body.classList.toggle('fps',mode==='fps')
      document.body.classList.toggle('streaming',mode==='stream')
    },
    restart(){
      target=zoom=initial
      clearance=1
      eye=mode==='fps'?1:0
      height=1.563
      roll=0
      progress=blend=arc=avoidance=0
      turnProgress=1
    },
    get blend(){return blend},
    get viewYaw(){return viewYaw},
    orbit(dx:number,dy:number){
      const sensitivity=Math.PI/canvas.clientHeight
      orbitYaw-=dx*sensitivity
      orbitPitch=clamp(orbitPitch-dy*sensitivity,-.95,.85)
    },
    front(){orbitYaw=orbitPitch=0},
    update(dt:number,t:number,root:T.Object3D,yaw:number,pitch:number,crouch:number,
           walk:number,cycle:number,strafe:number,turn:number,ground=0){
      level=ground
      const streaming=mode==='stream'
      // Keep the eye and orbit on one continuous camera path, including
      // when the next switch interrupts an unfinished transition.
      eye=clamp(eye+(mode==='fps'?dt:-dt)/.76,0,1)
      const shift=Math.sin(cycle),bob=-Math.cos(cycle*2),beat=Math.sin(cycle*4)
      const breath=.0039*Math.sin(t*1.74)
      height=damp(height,1.563-.603*crouch+walk*(bob*.026+beat*.004)+breath,39,dt)
      roll=damp(roll,clamp(turn*.087,-.048,.048)-.013*strafe-.014*walk*shift,12,dt)
      zoom=damp(zoom,target,16,dt)
      const focusLift=.28*clamp((2.5-zoom)/1.35,0,1)
      const span=2*Math.tan(T.MathUtils.degToRad(camera.fov*.5))
      view=damp(view,framing,16,dt)
      const depth=view/span+.09
      const rise=1.56-(1.69-view*.37)
      const portraitPitch=orbitPitch-Math.atan2(rise,depth)
      const pivot=ray.origin.copy(root.position)
      // Follow the change in stance, not each individual footfall.
      const portraitHeight=1.69-.059*Math.min(1,walk)
      const portraitYaw=root.rotation.y+orbitYaw
      const portraitRadius=Math.hypot(depth,rise)
      pivot.y=level+portraitHeight-view*.37
      if(streaming){
        const bias=sideShot(portraitYaw,portraitPitch,portraitRadius,yaw)
        avoidance=progress?damp(avoidance,bias,18,dt):bias
      }else if(!progress)avoidance=0

      // The FPS heading may differ from the last TPS view. Start each
      // turn from the actual view, even if the previous orbit was cut short.
      const destination=streaming?portraitYaw+avoidance:yaw
      turnProgress=Math.min(1,turnProgress+dt/.9)
      if(turnProgress===1)viewYaw=destination
      else{
        const delta=destination-startYaw-arc
        arc+=Math.atan2(Math.sin(delta),Math.cos(delta))
        viewYaw=startYaw+arc*smoothstep(turnProgress,0,1)
      }
      progress=clamp(progress+(streaming?dt:-dt)/.9,0,1)
      blend=smoothstep(progress,0,1)
      const fps=smoothstep(eye,0,1)*(1-blend)
      const pivotHeight=lerp(1.045+focusLift,portraitHeight-view*.37,blend)-.32*crouch
      pivot.y=level+lerp(pivotHeight,height,fps)
      const eyePitch=pitch+.134+walk*(bob*.005+.0037*beat)+breath*.41
      camera.rotation.set(lerp(lerp(pitch,portraitPitch,blend),eyePitch,fps),
        viewYaw+fps*(.007*shift*walk+.0014*Math.sin(t*1.22)),fps*(roll+.0018*Math.cos(t*.84)),'YXZ')
      const sway=fps*(walk*.04*shift+.002*Math.sin(t*1.4))
      pivot.x+=Math.cos(yaw)*sway
      pivot.z-=Math.sin(yaw)*sway
      const radius=lerp(zoom,portraitRadius,blend)*(1-fps)
      if(!radius){
        camera.position.copy(pivot)
        clearance=1
        return 0
      }
      ray.direction.set(0,0,1).applyQuaternion(camera.quaternion)
      // Only damp the recovery from occlusion, not the requested zoom.
      clearance=Math.min(damp(clearance,1,9,dt),availableDistance()/radius)
      if(blend && clearance<1){
        pivot.y+=blend*(1-fps)*.37*view*(1-clearance)
        clearance=Math.min(clearance,availableDistance()/radius)
      }
      camera.position.copy(pivot).addScaledVector(ray.direction,radius*clearance)
      // Let the lens clear the head before the avatar starts to appear.
      // A nearby wall can shorten the orbit independently of the switch.
      const reveal=smoothstep(1-fps,.25,.98)
      return Math.min(reveal,smoothstep(radius*clearance,.27,.52))
    }
  }
}
