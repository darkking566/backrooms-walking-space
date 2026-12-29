import * as T from 'three'
import { carton, items, say, type ItemId } from './items'
import { blocked, boxTop, finds, lamps } from './layout'
import { levels } from './flicker'
import { lightMaterials } from './materials'
import type { createStage } from './stage'

const reach=1.75

// Things lying about, looking at them up close, and the bag they go into.
export function satchel(camera:T.PerspectiveCamera,field:T.Data3DTexture,stage:Awaited<ReturnType<typeof createStage>>){
  const group=new T.Group()
  const lying=finds.map(f=>{
    if(f.y===boxTop){
      const under=new T.Group()
      under.position.set(f.x,0,f.z)
      under.rotation.y=f.turn/6
      carton(under)
      group.add(under)
    }
    const g=items[f.id].build()
    g.position.set(f.x,f.y,f.z)
    g.rotation.y=f.turn
    group.add(g)
    const seen:T.Object3D[]=[]
    g.traverse(o=>{if(o instanceof T.Mesh&&(o.material as T.Material).transparent)seen.push(o)})
    for(const o of seen)o.removeFromParent()
    return g
  })
  lightMaterials(group,field)
  // Draw them all while loading, so none has to be set up when it first appears.
  // Phones drop the vertices once uploaded, so nothing here may share them.
  group.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    o.geometry=o.geometry.clone()
    o.frustumCulled=false
  })

  const byId=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E
  const dialog=byId<HTMLDialogElement>('bag'), slots=byId('bagSlots'), prompt=byId<HTMLButtonElement>('pick')
  const keep=byId<HTMLButtonElement>('bagKeep'), back=byId<HTMLButtonElement>('bagBack')
  let mode:'shut'|'found'|'bag'|'held'='shut'
  let packed:ItemId[]=[], near:typeof finds[number]|undefined, shown:ItemId|undefined
  const from=new T.Vector3(), spot=new T.Vector3(), ahead=new T.Vector3()
  const keys=new Set<string>(), fingers=new Map<number,{x:number,y:number}>()
  const color=new T.Color(), sum=new T.Color(), tint=[new T.Color(0xfff2d2),new T.Color(0xff9560),new T.Color(0xff5030)], warm=new T.Color(0xffdcae)
  const on={toggle:(_open:boolean)=>{},tap(){},rustle(){}}
  const world=(id:ItemId)=>lying[finds.findIndex(f=>f.id===id)]

  function enter(next:typeof mode){
    const was=mode
    mode=next
    dialog.dataset.mode=next
    document.body.classList.toggle('bagOpen',next!=='shut')
    keys.clear()
    fingers.clear()
    if(next==='shut')dialog.close()
    else if(!dialog.open)dialog.showModal()
    if((was==='shut')!==(next==='shut'))on.toggle(next!=='shut')
  }
  function describe(id:ItemId){
    shown=id
    byId('itemName').textContent=say(items[id].name)
    byId('itemText').textContent=say(items[id].text)
    byId('bagTag').scrollTop=0
  }
  function take(){
    if(!near||mode!=='shut')return
    const {id}=near
    world(id).visible=false
    prompt.classList.remove('on')
    stage.hold(id,from)
    describe(id)
    enter('found')
    keep.focus()
    on.tap()
  }
  function stow(){
    if(mode!=='found'||!shown)return
    packed.push(shown)
    stage.release()
    enter('shut')
    on.rustle()
  }
  function leave(){
    if(mode==='found'&&shown){
      world(shown).visible=true
      stage.release()
      enter('shut')
      on.tap()
    }else if(mode==='held')unpack(shown)
    else if(mode==='bag'){
      stage.show(false,packed)
      enter('shut')
      on.rustle()
    }
  }
  function unpack(focus?:ItemId){
    if(mode==='held')stage.release()
    else on.rustle()
    stage.show(true,packed)
    enter('bag')
    dialog.dataset.empty=String(!packed.length)
    slots.replaceChildren(...packed.map((id,i)=>{
      const b=document.createElement('button'), name=document.createElement('span')
      b.type='button'
      name.textContent=say(items[id].name)
      b.append(name)
      b.onclick=()=>{
        stage.hold(id)
        describe(id)
        enter('held')
        back.focus()
        on.tap()
      }
      b.onpointerenter=b.onfocus=()=>stage.hover(i)
      b.onpointerleave=b.onblur=()=>stage.hover(-1)
      return b
    }))
    place()
    ;((slots.children[Math.max(0,packed.indexOf(focus!))] as HTMLElement)??back).focus()
  }
  function place(){
    stage.slots().forEach(({x,y,w,h},i)=>{
      const b=slots.children[i] as HTMLElement
      b.style.cssText=`left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`
    })
  }
  const looking=()=>mode==='found'||mode==='held'

  prompt.onclick=take
  keep.onclick=stow
  back.onclick=leave
  dialog.addEventListener('cancel',e=>{e.preventDefault();leave()})
  // The browser may insist on closing it; follow along.
  dialog.addEventListener('close',()=>{
    if(dialog.open)return
    if(mode==='held'){
      stage.release()
      mode='bag'
    }
    if(mode!=='shut')leave()
  })
  dialog.addEventListener('pointerdown',e=>{
    if(!looking()||(e.target as Element).closest('button,#bagTag'))return
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    dialog.setPointerCapture(e.pointerId)
    stage.coast(false)
  })
  dialog.addEventListener('pointermove',e=>{
    const last=fingers.get(e.pointerId)
    if(!last)return
    const dx=e.clientX-last.x, dy=e.clientY-last.y
    const [other]=[...fingers].filter(([id])=>id!==e.pointerId).map(([,p])=>p)
    if(other){
      const before=Math.hypot(last.x-other.x,last.y-other.y)
      stage.zoom(Math.hypot(e.clientX-other.x,e.clientY-other.y)/Math.max(1,before))
      stage.coast(false)
    }else{
      const k=Math.PI*1.15/Math.min(innerWidth,innerHeight)
      stage.rotate(dx*k,dy*k)
    }
    last.x=e.clientX
    last.y=e.clientY
    moved=performance.now()
  })
  let moved=0
  const lift=(e:PointerEvent)=>{
    if(fingers.delete(e.pointerId)&&performance.now()-moved>60)stage.coast(false)
  }
  dialog.addEventListener('pointerup',lift)
  dialog.addEventListener('pointercancel',lift)
  dialog.addEventListener('dblclick',e=>{if(looking()&&!(e.target as Element).closest('button,#bagTag'))stage.front()})
  dialog.addEventListener('wheel',e=>{
    if(!looking()||(e.target as Element).closest('#bagTag'))return
    e.preventDefault()
    stage.zoom(Math.exp(clamp(-e.deltaY*.001)))
  },{passive:false})
  const clamp=(v:number)=>T.MathUtils.clamp(v,-.24,.24)
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',()=>keys.clear())
  addEventListener('languagechange',()=>{if(looking()&&shown)describe(shown)})

  // Is anything within reach and in view? Small things need no exact aim.
  function search(x:number,z:number){
    near=undefined
    let best=.93
    camera.getWorldDirection(ahead)
    for(const [i,f] of finds.entries()){
      if(!lying[i].visible||Math.hypot(f.x-x,f.z-z)>reach)continue
      spot.set(f.x,f.y+.03,f.z).sub(camera.position)
      const aim=spot.normalize().dot(ahead)
      if(aim<best||[1,2,3,4,5,6,7].some(k=>blocked(x+(f.x-x)*k/8,1,z+(f.z-z)*k/8)))continue
      best=aim
      near=f
    }
    prompt.classList.toggle('on',!!near)
    if(!near)return
    from.set(near.x,near.y+.03,near.z).project(camera)
    // The film pass widens the picture a little.
    prompt.style.transform=`translate(${((from.x/.935+1)/2*innerWidth).toFixed(1)}px,${((1-from.y/.935)/2*innerHeight).toFixed(1)}px)`
  }

  return {
    group,on,
    get open(){return mode!=='shut'},
    // Returns whether the key was meant for the things or the bag.
    key(e:KeyboardEvent){
      const {code}=e
      if(mode==='shut'){
        if(code==='KeyE'&&near)take()
        else if(code==='KeyB')unpack()
        else return false
        e.preventDefault()
        return true
      }
      if(code==='KeyM')return false
      if(code==='Escape'||code==='KeyB'&&mode!=='found'||code==='KeyE'&&mode==='held')leave()
      else if(code==='KeyE'&&mode==='found')stow()
      else if(code.startsWith('Arrow')&&mode==='bag'){
        const all=[...slots.children] as HTMLElement[], wide=innerWidth<innerHeight?2:5
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-wide,ArrowDown:wide}[code]!
        all[all.indexOf(document.activeElement as HTMLElement)+step]?.focus()
      }else if(looking()&&/^(Arrow\w+|Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(code))keys.add(code)
      else return true
      e.preventDefault()
      return true
    },
    toggle(){mode==='shut'?unpack():leave()},
    reset(){
      if(mode==='held')stage.release()
      if(mode!=='shut'){
        stage.show(false,[])
        enter('shut')
      }
      packed=[]
      for(const g of lying)g.visible=true
    },
    // Everything has been drawn once: from now on only what is in view.
    loaded(){group.traverse(o=>{o.frustumCulled=true})},
    update(dt:number,x:number,z:number,able:boolean){
      if(mode!=='shut'){
        const down=(code:string)=>Number(keys.has(code))
        const dx=down('ArrowRight')-down('ArrowLeft'), dy=down('ArrowDown')-down('ArrowUp')
        if(dx||dy)stage.rotate(dx*dt*2.4,dy*dt*2.4)
        const grow=down('Equal')+down('NumpadAdd')-down('Minus')-down('NumpadSubtract')
        if(grow)stage.zoom(Math.exp(grow*dt*1.3))
        // Hold it in the light of the lamps around, flicker and all.
        sum.setRGB(0,0,0)
        for(const l of lamps){
          const d=(l.x-x)**2+(l.z-z)**2
          if(d>36||!l.on)continue
          sum.add(color.copy(l.warm?warm:tint[l.red??0]).multiplyScalar((l.group<0?1:levels[l.group])/(1+d*.5)**1.5))
        }
        const power=Math.max(sum.r,.0001)
        stage.light(color.copy(sum).multiplyScalar(1/power).lerp(tint[0],power<.1?.8:0),.3+.7*Math.min(1,power/.7))
      }else if(able)search(x,z)
      else{
        near=undefined
        prompt.classList.remove('on')
      }
      stage.draw(dt,fingers.size>0)
      if(mode==='bag')place()
    }
  }
}
