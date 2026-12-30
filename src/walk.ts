import * as T from 'three'
import { obstacles } from './parts'
import { Soundscape } from './audio'
import { warp } from './warp'
import type { doorWalls } from './doorWalls'
import type { satchel } from './bag'
import { carpetAt, exit, groundAt, half, hazardAt, inGlimmer, inWater, manilaTable, pitAt, pitDepth, sceneAt, spawn as start, steep } from './here'
import { level as floor, top } from './level'
import type { alive } from './alive'
import type { photography } from './photo'
import type { Ending, roomUI } from './ui'
import type { createAvatar } from './avatar'
import { chaseCamera } from './chase'
import { StepCycle, paceScale, runSpeed, walkSpeed } from './steps'

const {damp,clamp}=T.MathUtils
const isMovementKey=(code:string)=>/^Key[WASD]$/.test(code)
const isRunKey=(code:string)=>code==='ShiftLeft'||code==='ShiftRight'

function constrain(p:T.Vector2) {
  const r=.248
  p.x=clamp(p.x,r-half,half-r)
  p.y=clamp(p.y,r-half,half-r)
  for(const {x,z,w,d,off} of obstacles){
    if(off)continue
    const dx=p.x-clamp(p.x,x-w,x+w)
    const dz=p.y-clamp(p.y,z-d,z+d)
    const dist=dx*dx+dz*dz
    if(dist>=r*r || dist===0) continue
    const push=r/Math.sqrt(dist)-1
    p.x+=dx*push
    p.y+=dz*push
  }
}

export function walker(canvas:HTMLCanvasElement, camera:T.PerspectiveCamera, ui:ReturnType<typeof roomUI>,doors:ReturnType<typeof doorWalls>,bag:ReturnType<typeof satchel>,moving:Awaited<ReturnType<typeof alive>>,photo:ReturnType<typeof photography>,avatar?:ReturnType<typeof createAvatar>) {
  const chase=chaseCamera(canvas,camera)
  const cam=avatar?.cam
  const player=avatar?.root??new T.Object3D()
  const pos=new T.Vector2(start.x,start.z)
  let heldYaw:number|undefined
  const velocity=new T.Vector2(),origin=new T.Vector2()
  const target=new T.Vector2()
  const last=new T.Vector2()
  const keys=new Set<string>()
  const audio=new Soundscape()
  const space=warp()
  const help=(show:boolean)=>document.body.classList.toggle('help',show)
  let pitch=start.pitch,yaw=start.yaw,facing=yaw
  const steps=new StepCycle()
  let aim=yaw,tilt=pitch,crouch=0
  let dragging=false, crouchToggle=false
  let lookPointerId:number|null=null, lookX=0, lookY=0
  let stickPointerId:number|null=null, stickX=0, stickY=0
  let running=false,fetching=false
  let hunted=false,done=false,leaving=false,time=0,walked=0
  // The pit being fallen into. With reduced motion the screen just goes dark.
  let pit:ReturnType<typeof pitAt>,falling=0,level=groundAt(start.x,start.z)
  const found=new Set<string>()
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const stick=document.getElementById('stick')
  const stickKnob=document.getElementById('stickKnob')
  const btnCrouch=document.getElementById('btnCrouch')
  const btnMute=document.getElementById('btnMute')
  const btnRestart=document.getElementById('btnRestart')
  function resetStick(){
    stickPointerId=null
    stickX=0; stickY=0
    stick?.classList.remove('active')
    if(stickKnob)stickKnob.style.transform=''
  }
  function updateStick(clientX:number,clientY:number){
    if(!stick||!stickKnob)return
    const rect=stick.getBoundingClientRect()
    const radius=rect.width*.34
    const dx=clientX-(rect.left+rect.width*.5)
    const dy=clientY-(rect.top+rect.height*.5)
    const dist=Math.hypot(dx,dy)
    const clamped=Math.min(dist,radius)
    const nx=dist>0?dx/dist:0, ny=dist>0?dy/dist:0
    const mag=clamped/radius
    stickKnob.style.transform=`translate(${(nx*clamped).toFixed(1)}px,${(ny*clamped).toFixed(1)}px)`
    if(mag<.08){stickX=0;stickY=0}
    else{
      const scaled=(mag-.08)/.92
      stickX=nx*scaled
      stickY=-ny*scaled
    }
  }
  function move(dx:number,dy:number) {
    const k=.00192*photo.slow
    aim-=clamp(dx,-350,350)*k
    tilt=clamp(tilt-clamp(dy,-350,350)*k,-1.08,.42)
  }
  const locked=()=>document.pointerLockElement===canvas
  function begin(){
    running=true
    audio.start()
    if(!chase.streaming)help(false)
  }
  function resetPointer(){
    dragging=false
    if(lookPointerId!==null && canvas.hasPointerCapture(lookPointerId))canvas.releasePointerCapture(lookPointerId)
    lookPointerId=null
    resetStick()
  }
  function clear(){
    resetPointer()
    keys.clear()
    heldYaw=undefined
    velocity.set(0,0)
  }
  // Both hands and the mouse belong to the bag while it is open.
  let hadLock=false
  moving.on.step=(x,z)=>audio.tread(x,z)
  bag.on.tap=()=>audio.tap()
  bag.on.rustle=()=>audio.rustle()
  photo.on.sound=which=>audio.camera(which)
  photo.on.toggle=up=>{
    begin()
    if(!up)help(!locked())
  }
  let shotLock=false
  photo.on.album=open=>{
    clear()
    if(open){
      shotLock=locked()
      help(false)
      if(shotLock)document.exitPointerLock()
      return
    }
    canvas.focus()
    help(!locked()&&!photo.raised)
    if(shotLock)try {void canvas.requestPointerLock?.()?.catch(()=>{})} catch { /* click again */ }
  }
  bag.on.toggle=open=>{
    if(open)photo.lower()
    begin()
    clear()
    if(open){
      hadLock=locked()
      ui.note(false)
      help(false)
      if(hadLock)document.exitPointerLock()
      return
    }
    canvas.focus()
    help(!locked())
    if(hadLock)try {void canvas.requestPointerLock?.()?.catch(()=>{})} catch { /* click again */ }
  }
  function finish(how:Ending){
    done=true
    photo.lower()
    clear()
    if(locked())document.exitPointerLock()
    if(how==='out')audio.door()
    ui.finish(time,walked,how)
  }
  function restart(){
    bag.reset()
    photo.lower()
    pos.set(start.x,start.z)
    aim=yaw=start.yaw
    tilt=pitch=start.pitch
    facing=yaw
    chase.restart()
    avatar?.restart()
    steps.reset()
    space.reset()
    crouch=0
    crouchToggle=false
    btnCrouch?.setAttribute('aria-pressed','false')
    begin()
    clear()
    if(done){
      ui.closeEnd()
      help(!locked())
      canvas.focus()
    }
    done=false
    pit=undefined
    time=walked=falling=0
    level=groundAt(start.x,start.z)
    found.clear()
    ui.place()
    moving.reset()
    ui.note(false)
    doors.reset()
  }
  function nextMode(){
    if(!cam||!avatar)return
    // The avatar comes first. More presses meanwhile change nothing.
    if(!avatar.loaded){
      if(!fetching)void avatar.start().then(nextMode)
      fetching=true
      return
    }
    chase.nextMode()
    if(chase.streaming)photo.lower()
    help(!locked() || chase.streaming)
    // FPS and TPS share the same movement axes and pointer lock.
    if(!chase.firstPerson && !chase.streaming)return
    resetPointer()
    // Keep the same world-space movement while the camera swings around.
    // A new WASD combination takes its bearing from the camera again.
    for(const code of keys)if(!isMovementKey(code) && !isRunKey(code))keys.delete(code)
    if([...keys].some(isMovementKey))heldYaw??=chase.viewYaw
    else velocity.set(0,0)
    // Stop steering without snapping the pose, spring bones or camera.
    steps.turn=0
    if(chase.streaming){
      if(locked())document.exitPointerLock()
      void cam.start()
    }else{
      cam.stop()
      // Keep the avatar still and bring the FPS view to its heading.
      aim=yaw=facing
    }
  }
  document.getElementById('mode')!.onclick=nextMode
  window.addEventListener('pagehide',()=>{if(chase.streaming)nextMode()})
  document.addEventListener('pointerlockchange',()=>{
    if(chase.streaming || locked())resetPointer()
    else clear()
    if(chase.streaming && locked())document.exitPointerLock()
    help(!locked()&&!bag.open&&!photo.raised&&!photo.album)
  })
  window.addEventListener('blur',()=>{clear();audio.pause()})
  window.addEventListener('focus',()=>{if(running)audio.start()})
  canvas.addEventListener('pointerdown',event=>{
    if(!document.body.classList.contains('ready'))return
    if(chase.streaming || event.pointerType==='touch'){
      if(chase.streaming){
        if(event.pointerType!=='mouse'||event.button!==0)return
        canvas.focus()
      }else begin()
      if(lookPointerId===null){
        lookPointerId=event.pointerId
        lookX=event.clientX
        lookY=event.clientY
        try { canvas.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      }
      return
    }
    if(photo.button(event,locked())||event.button!==0)return
    dragging=true
    begin()
    canvas.focus()
    if(!locked()) {
      // Drag and arrow-key look remain usable in embedded browser windows.
      try {void canvas.requestPointerLock?.()?.catch(()=>{})} catch { /* drag */ }
    }
  })
  canvas.addEventListener('pointermove',event=>{
    if(event.pointerId===lookPointerId){
      const dx=event.clientX-lookX, dy=event.clientY-lookY
      lookX=event.clientX; lookY=event.clientY
      if(chase.streaming)chase.orbit(dx,dy)
      else move(dx*1.45,dy*1.45)
    }
  })
  const endLook=(event:PointerEvent)=>{
    if(event.pointerId===lookPointerId)lookPointerId=null
  }
  canvas.addEventListener('pointerup',endLook)
  canvas.addEventListener('pointercancel',endLook)
  canvas.addEventListener('lostpointercapture',endLook)
  canvas.addEventListener('dblclick',()=>{if(chase.streaming)chase.front()})
  // iOS Safari reliably unlocks AudioContext on touchend as well as pointerdown.
  canvas.addEventListener('touchend',()=>{if(running)audio.start()},{passive:true})

  if(stick){
    stick.addEventListener('pointerdown',event=>{
      if(!document.body.classList.contains('ready') || stickPointerId!==null)return
      event.stopPropagation()
      begin()
      stickPointerId=event.pointerId
      stick.classList.add('active')
      try { stick.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      updateStick(event.clientX,event.clientY)
    })
    stick.addEventListener('pointermove',event=>{
      if(event.pointerId!==stickPointerId)return
      event.stopPropagation()
      updateStick(event.clientX,event.clientY)
    })
    const endStick=(event:PointerEvent)=>{
      if(event.pointerId===stickPointerId)resetStick()
    }
    stick.addEventListener('pointerup',endStick)
    stick.addEventListener('pointercancel',endStick)
  }

  // While one button is down, others arrive as mouse events only.
  window.addEventListener('mouseup',e=>photo.release(e))
  window.addEventListener('pointerup',()=>{dragging=false})
  window.addEventListener('mousemove',e=>{
    if(!chase.streaming && (locked()||dragging))move(e.movementX,e.movementY)
  })
  btnCrouch?.addEventListener('click',()=>{
    begin()
    crouchToggle=!crouchToggle
    btnCrouch.setAttribute('aria-pressed',String(crouchToggle))
  })
  btnMute?.addEventListener('click',()=>{
    begin()
    const muted=audio.toggle()
    btnMute.setAttribute('aria-pressed',String(muted))
  })
  btnRestart?.addEventListener('click',restart)
  document.getElementById('btnCamera')!.onclick=()=>{if(!pit&&!done&&!chase.streaming)photo.toggle()}
  document.getElementById('btnBag')!.onclick=()=>{if(!pit&&!done)bag.toggle()}
  document.getElementById('again')!.onclick=restart
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||!document.body.classList.contains('ready'))return
    if((e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) && e.code.startsWith('Arrow'))return
    if(e.code==='KeyH'){document.body.classList.toggle('help'); return}
    if(e.code==='KeyM'){const muted=audio.toggle();btnMute?.setAttribute('aria-pressed',String(muted));return}
    if(done){if(e.code==='KeyR')restart();return}
    if((bag.open||!chase.streaming&&!pit&&!photo.album)&&bag.key(e))return
    if((photo.album||!chase.streaming&&!pit)&&photo.key(e))return
    if(photo.album)return
    if(e.code==='KeyP'){ui.togglePerf();return}
    if(e.code==='Escape'){clear();help(true);return}
    if(e.code==='KeyV'){nextMode();return}
    const {streaming}=chase
    if(streaming && e.code==='KeyN'){cam?.recenter();return}
    if(!streaming && e.code==='KeyR'){restart();return}
    const lookOrCrouch=!streaming && /^(KeyC|Arrow(Up|Down|Left|Right))$/.test(e.code)
    if(!isMovementKey(e.code) && !isRunKey(e.code) && !lookOrCrouch)return
    e.preventDefault()
    if(isMovementKey(e.code))heldYaw=undefined
    keys.add(e.code)
    begin()
  })
  window.addEventListener('keyup',e=>{
    photo.keyUp(e.code)
    if(keys.delete(e.code) && isMovementKey(e.code))heldYaw=undefined
  })
  const down=(code:string)=>Number(keys.has(code))
  function update(dt:number,t:number){
    const {streaming}=chase
    move(857*dt*(down('ArrowRight')-down('ArrowLeft')),631*dt*(down('ArrowDown')-down('ArrowUp')))
    const strafe=clamp(down('KeyD')-down('KeyA')+stickX,-1,1)
    const forward=clamp(down('KeyW')-down('KeyS')+stickY,-1,1)
    const stickMag=Math.hypot(stickX,stickY)
    yaw=damp(yaw,aim,26,dt)
    pitch=damp(pitch,tilt,25,dt)
    crouch=damp(crouch,streaming?0:Math.max(down('KeyC'),crouchToggle?1:0),10,dt)
    const fast=down('ShiftLeft')||down('ShiftRight')||stickMag>.85
    const carpet=carpetAt(pos.x,pos.y)
    const pace=(fast?runSpeed:walkSpeed)*(1-crouch*.58)*(1-.35*carpet.thick)
    const moveScale=Math.min(1,Math.hypot(strafe,forward))
    const viewYaw=heldYaw??(streaming?chase.viewYaw:yaw)
    const sin=Math.sin(viewYaw),cos=Math.cos(viewYaw)
    target.set(strafe*cos-forward*sin,-forward*cos-strafe*sin)
    if(pit||photo.fixed)target.set(0,0)
    if(target.lengthSq()>0)target.normalize().multiplyScalar(pace*moveScale)
    // Brake for tight cuts, then accelerate out of the planted step.
    // Retain side/back steps across a switch without forcing a U-turn.
    const fixedFacing=streaming || heldYaw!==undefined
    let rotation=0,brake=0
    if(fixedFacing){
      if(target.lengthSq()){
        const lateral=(target.y*Math.sin(facing)-target.x*Math.cos(facing))/target.length()
        target.multiplyScalar(paceScale(lateral))
      }
      steps.steer(dt,0)
    }else{
      const desired=target.lengthSq()?Math.atan2(-target.x,-target.y)-facing:0
      const angle=Math.atan2(Math.sin(desired),Math.cos(desired))
      rotation=steps.steer(dt,angle)
      facing+=rotation
      if(!chase.firstPerson)brake=T.MathUtils.smoothstep(Math.abs(angle),.38,1.92)
      target.multiplyScalar(1-.96*brake)
    }
    velocity.lerp(target,1-Math.exp(-dt*(target.lengthSq()?10+2*brake:14)))
    last.copy(pos)
    pos.addScaledVector(velocity,dt)
    if(velocity.lengthSq()>0)constrain(pos)
    // The side of a stair or a landing is a wall. Slide along it.
    if(steep(last.x,last.y,pos.x,pos.y)){
      if(!steep(last.x,last.y,pos.x,last.y))pos.y=last.y
      else if(!steep(last.x,last.y,last.x,pos.y))pos.x=last.x
      else pos.copy(last)
    }
    if(!pit&&!done){
      pit=pitAt(pos.x,pos.y)
      if(pit){
        photo.lower()
        audio.fall()
      }
    }
    if(pit){
      falling+=dt
      const r=pit.r-.3
      pos.x=damp(pos.x,clamp(pos.x,pit.x-r,pit.x+r),12,dt)
      pos.y=damp(pos.y,clamp(pos.y,pit.z-r,pit.z+r),12,dt)
    }
    const drop=still?0:Math.min(pitDepth-1,4.9*falling*falling)
    const traveled=pos.distanceTo(last)
    const speed=traveled/Math.max(.0001,dt)
    const left=Math.hypot(pos.x-exit.x,pos.y-exit.z)
    ui.distance(left)
    if(running&&!done){
      time+=dt
      walked+=traveled
      const dx=manilaTable.x-pos.x, dz=manilaTable.z-pos.y
      ui.note(!bag.open&&Math.hypot(dx,dz)<1.8
        &&dx*-Math.sin(chase.viewYaw)+dz*-Math.cos(chase.viewYaw)>.5*Math.hypot(dx,dz))
      const place=sceneAt(pos.x,pos.y)?.scene
      if(place)found.add(place.id)
      ui.place(place,found.size)
      const danger=hazardAt(pos.x,pos.y)
      if(danger)finish(danger.how)
      else if(left<.9)finish(top?'level4':floor?'next':'out')
      else if(inGlimmer(pos.x,pos.y))finish('level1')
      else if(pit&&(still||drop===pitDepth-1))finish(top?'void':floor?'puddle':'fell')
    }
    if(fixedFacing && traveled>.00001)steps.direction=Math.atan2(pos.x-last.x,pos.y-last.y)-(facing+Math.PI)
    else if(!fixedFacing && moveScale)steps.direction=0
    if(steps.advance(dt,traveled,speed,crouch,rotation)&&!pit){
      audio.step(Math.max(speed,Math.abs(steps.turn)),carpet,inWater(pos.x,pos.y))
    }
    const held=space.circuit, turned=space.update(pos,dt)
    if(turned!==undefined){
      avatar?.restart()
      level=groundAt(pos.x,pos.y)
    }
    if(space.href&&!leaving){
      leaving=true
      location.search=space.href
    }
    if(turned){
      aim+=turned
      yaw+=turned
      facing+=turned
      if(heldYaw!==undefined)heldYaw+=turned
      velocity.rotateAround(origin,turned)
    }
    if(space.circuit!==held)audio.buzz(Math.max(held,space.circuit),space.circuit<0?1:0)
    const {weight}=steps
    // Seen from outside, the avatar drops away from the camera.
    level=damp(level,groundAt(pos.x,pos.y),15,dt)
    player.position.set(pos.x,level-(chase.firstPerson?0:drop),pos.y)
    player.rotation.y=facing+Math.PI
    const motion=weight+.39*steps.run
    const opacity=chase.update(dt,t,player,yaw,pitch,crouch,motion,steps.cycle,strafe,yaw-aim,level)
    if(chase.firstPerson)camera.position.y-=drop
    doors.update(dt,pos.x,pos.y)
    if(moving.update(dt,t,pos.x,pos.y,chase.viewYaw,hunted&&running&&!done&&!pit))finish('caught')
    camera.updateMatrixWorld()
    bag.update(dt,pos.x,pos.y,!done&&!pit&&!chase.streaming&&!photo.raised)
    audio.position(pos.x,pos.y,chase.viewYaw)
    const blend=chase.blend
    if(avatar){
      avatar.opacity=opacity
      avatar.update(dt,t,steps,crouch,blend>0?{
        capture:avatar.cam.capture,lens:camera.position,blend
      }:undefined)
    }
    return motion
  }
  return {update,get at(){return {x:pos.x,z:pos.y,yaw:facing}},tread:audio.tread.bind(audio),set hunted(on:boolean){hunted=on},buzz:audio.buzz.bind(audio),heldOut:()=>space.circuit}
}
