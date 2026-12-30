import * as T from 'three'
import type { WebGPURenderer } from 'three/webgpu'
import './photo.css'
import { flash } from './flash'
import { ceilingAt, sceneAt } from './here'
import { say } from './items'
import { level, top } from './level'
import type { optics } from './optics'
import { album } from './photoAlbum'
import { apertures, blurring, clamp, controls, flashEnergy, framing, gain, gels, isos, kelvin, lenses, nearest, needed, recipeKeys, recipes, shutters, shutterText, solve, tidy, usual, type Exposure, type Key, type Settings } from './photoKit'
import { photoPanel, reading } from './photoPanel'
import { meterH, meterW, photoLens } from './photoLens'

const storeKey='backrooms.camera'
// What the wheel turns, picked with the number keys.
const dials:Key[]=['focal','aperture','shutter','iso','ec','focus','kelvin','roll']
const samples=8
type Sound='shutter'|'open'|'close'|'beep'|'flash'

export function photography(renderer:WebGPURenderer,camera:T.PerspectiveCamera,film:ReturnType<typeof optics>,avatar?:{light:number,root:T.Object3D}){
  const byId=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E
  const canvas=document.querySelector('canvas')!, panel=byId('photoPanel'), line=byId('photoLine'), box=byId('photoFocus'), told=byId('photoTold'), thumb=byId<HTMLButtonElement>('photoThumb'), graph=byId<HTMLCanvasElement>('photoGraph'), level0=byId('photoLevel')
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let kept:{now?:unknown,banks?:unknown[]}={}
  try{kept=JSON.parse(localStorage.getItem(storeKey)??'{}')??{}}catch{ /* Start with the usual settings. */ }
  const s=tidy(kept.now), banks:(Settings|undefined)[]=[0,1,2].map(i=>kept.banks?.[i]?tidy(kept.banks[i]):undefined)
  let saving=0
  const save=()=>{
    clearTimeout(saving)
    saving=window.setTimeout(()=>{try{localStorage.setItem(storeKey,JSON.stringify({now:s,banks}))}catch{ /* Use this page only. */ }},300)
  }

  const on={sound:(_:Sound)=>{},toggle:(_open:boolean)=>{},album:(_open:boolean)=>{}}
  const sound=(which:Sound)=>{if(s.sound)on.sound(which)}
  let lens:ReturnType<typeof photoLens>|undefined
  let raised=false, open=false, half=false, held=false, dial:Key='focal', plain=camera.fov, settled=true
  let need=7, metered=false, focus=3, aimed=3, reading0=false, lastRead=0, white:[number,number,number]=[1,1,1], clock=0
  const spot=new T.Vector2(.5,.5), frame={x:1,y:1,tall:24,fov:60}
  // Exposures still to come, by how much each is off for bracketing.
  let queue:number[]=[], timer=0, beeps=0, again=0, layer=0
  let now:{e:Exposure,left:number,done:number,energy:number,pulses:number[]}|undefined
  let last:{e:Exposure,data:string}|undefined, review=false
  const anchor=new T.Vector3(), turned=new T.Quaternion(), at=new T.Vector3(), way=new T.Vector3(), tint=new T.Color()

  const book=album({toggle(is){on.album(is)},trouble(){tell({zh:'相簿無法存進瀏覽器；照片只留到關閉頁面為止，請先下載',en:'This browser will not store the album. Photos last until you leave: download them'},9)}})
  let telling=0
  function tell(text:{zh:string,en:string},seconds=2.5){
    told.textContent=say(text)
    clearTimeout(telling)
    telling=window.setTimeout(()=>{told.textContent=''},seconds*1000)
  }

  function set(key:Key,value:Settings[Key]){
    Object.assign(s,{[key]:value})
    if(key==='recipe'){
      for(const k of recipeKeys)Object.assign(s,{[k]:usual[k]})
      Object.assign(s,recipes[s.recipe].set)
    }
    if(key==='lens'||key==='focal'){
      const l=lenses[s.lens as keyof typeof lenses]
      s.focal=clamp(s.focal,l.from,l.to)
    }
    if(key==='layers'||key==='drive')layer=0
    panelUI.refresh()
    save()
  }
  const panelUI=photoPanel(s,set,key=>set(key,usual[key]))

  function lower(){
    if(!raised)return
    stop()
    raised=open=half=held=review=false
    settled=false
    film.develop=undefined
    flash.power=0
    document.body.classList.remove('shooting','photoPanelOpen')
    told.textContent=''
    on.toggle(false)
  }
  function raise(){
    if(raised)return
    lens??=photoLens(renderer,film)
    raised=true
    metered=false
    film.develop=()=>{
      lens!.gather()
      // In the middle of an exposure the frames go to the sensor alone.
      if(!busy)view()
    }
    document.body.classList.add('shooting')
    on.toggle(true)
  }
  function stop(){
    queue=[]
    now=undefined
    timer=again=layer=0
    flash.power=0
    document.body.classList.remove('exposing')
  }
  function toggleReview(yes:boolean){
    review=yes&&!!lens?.held&&!!last
    document.body.classList.toggle('photoReview',review)
    if(yes&&!review)tell({zh:'還沒有可以重新沖洗的照片',en:'There is no shot to develop again yet'})
  }

  // What the lens, the film and the lights are set to just now.
  function dress(e:Exposure,shooting:boolean){
    const l=lens!, glass=lenses[s.lens as keyof typeof lenses], tall=l.height*frame.y
    for(const k of Object.keys(l.set) as (keyof typeof l.set)[])l.set[k].value=Number(s[k])
    if(shooting)l.set.assist.value=0
    l.frame.value.set(frame.x,frame.y)
    l.bend.value=clamp(glass.k+s.distort,-.45,.6)
    l.fringe.value=glass.ca+s.fringe*.012
    l.dim.value=clamp(glass.dim*Math.min(1,glass.widest*1.6/e.N)+s.vignette,-1.5,1.4)
    l.focus.value=focus
    const spread=blurring(s,e.N,focus,frame.tall)*tall
    l.blur.value=spread
    l.widest.value=Math.min(spread*Math.max(1,Math.abs(.3-focus)/.3),tall*.045)
    l.taps.value=shooting?80:40
    l.spot.value.copy(spot)
    l.gain.value=(shooting||s.simulate?gain(e.ev):gain(need-s.ec))*2**s.push
    l.noisy.value=.0065*Math.sqrt(e.iso/100)*s.sensor
    const k=s.wb==='kelvin'?s.kelvin:Number(s.wb), light=kelvin(k||5500), day=kelvin(5500)
    const b:[number,number,number]=s.wb==='auto'?white:k?[day[0]/light[0],1,day[2]/light[2]]:[1,1,1]
    l.balance.value.set(b[0]*(1+.25*s.tint),b[1]*(1-.25*s.tint),b[2]*(1+.25*s.tint))
  }
  let busy=false, live:Exposure=solve(s,7)
  function view(){
    if(review&&last){
      lens!.recall()
      dress(last.e,false)
      // The light it was taken in, whatever the camera is set to now.
      lens!.gain.value=gain(last.e.ev)*2**s.push
      lens!.set.assist.value=0
    }else dress(live,false)
    lens!.seed.value=still?1:Math.floor(clock*24)%97
    lens!.show()
  }

  function light(power:number){
    const spread=T.MathUtils.degToRad(s.spread||Math.min(170,Math.hypot(camera.fov,camera.fov*camera.aspect)*1.05))/2
    camera.getWorldDirection(way)
    at.set(.05,.13,0).applyQuaternion(camera.quaternion).add(camera.position)
    if(s.bounce){
      at.addScaledVector(way,.8)
      at.y=ceilingAt(at.x,at.z)-.15
      way.set(0,-1,0)
      power*=.6
    }
    const [r,g,b]=gels[s.gel as keyof typeof gels]
    flash.aim(at,way,spread,s.bounce,tint.setRGB(r,g,b))
    flash.power=power
  }

  // One frame's share of the exposure, sampled several times over. With a flash, `power` is its
  // brightness over that share. Too bright for the buffers, it is drawn dimmer and counted more often,
  // and the light of the room that this counts too much is taken off again.
  function burst(share:number,power:number){
    const less=power?Math.max(1,power/(20*Math.max(1,focus*focus))):1
    const run=(p:number,weight:number)=>{
      if(p)light(p)
      else flash.power=lamp()
      const toon=avatar?.light
      if(p&&avatar)avatar.light+=p/Math.max(.5,avatar.root.position.distanceToSquared(camera.position))/1.5
      for(let i=0;i<samples;i++){
        film.again()
        lens!.collect(weight/samples,fresh)
        fresh=false
      }
      if(avatar)avatar.light=toon!
    }
    run(power/less,share*less)
    if(less>1)run(0,-(less-1)*share)
    flash.power=lamp()
  }
  const lamp=()=>{
    if(s.flash!=='lamp')return 0
    light(14*s.lamp)
    return flash.power
  }
  let fresh=true

  function begin(bias:number){
    const e=solve(s,need,bias)
    if(s.focusMode==='single'&&!half)focus=aimed
    fresh=layer===0
    review=false
    document.body.classList.remove('photoReview')
    const n=s.flash==='strobe'?s.pulses:1
    now={e,left:e.t,done:0,energy:e.flash?flashEnergy(s,e,focus):0,
      pulses:!e.flash?[]:s.flash==='rear'?[Math.max(0,e.t-.02)]:Array.from({length:n},(_,i)=>i/s.pulseRate).filter(t=>t<e.t||!t)}
    anchor.copy(camera.position)
    turned.copy(camera.quaternion)
    sound(e.t>.12?'open':'shutter')
    if(e.flash)sound('flash')
  }
  function expose(dt:number){
    const x=now!, layers=s.layers
    dress(x.e,true)
    // The first frame is the one just drawn.
    const quick=x.e.t<=Math.max(dt,1/60)*1.5, step=quick?x.e.t:Math.min(dt,x.left), share=step/x.e.t
    const due=x.pulses.filter(t=>t<x.done+step||quick).length
    x.pulses.splice(0,due)
    busy=true
    if(quick||due)burst(share/layers,due?due*x.energy/(x.e.t*share):0)
    else{
      lens!.collect(share/layers,fresh)
      fresh=false
    }
    busy=false
    x.left-=step
    x.done+=step
    if(!quick&&x.left>1e-4){
      document.body.classList.add('exposing')
      if(x.e.t>=1)told.textContent=x.left.toFixed(1)+'"'
      return
    }
    if(x.e.t>.12)sound('close')
    now=undefined
    document.body.classList.remove('exposing')
    if(x.e.t>=1)told.textContent=''
    layer=(layer+1)%layers
    last={e:x.e,data:summary(x.e)}
    if(layer){
      tell({zh:`重複曝光 ${layer} / ${layers}`,en:`Multiple exposure ${layer} / ${layers}`})
      return
    }
    print()
  }
  const summary=(e:Exposure)=>[`${s.focal} mm`,`f/${nearest(apertures,e.N)}`,shutterText(e.t),`ISO ${Math.round(e.iso)}`,s.ec?reading(s,'ec'):'',e.flash?'⚡':'',`${focus.toFixed(1)} m`,reading(s,'recipe')].filter(Boolean).join(' · ')

  // Develops what the sensor holds, and puts the print into the album.
  function print(){
    const l=lens!, e=last!.e
    l.recall()
    dress(e,true)
    l.gain.value=gain(e.ev)*2**s.push
    l.seed.value=Math.floor(Math.random()*97)
    l.show()
    const {width:W,height:H}=canvas, w=Math.round(W*frame.x), h=Math.round(H*frame.y), side=Math.min(w,h)
    const [edge,foot,paper]=({none:[0,0,''],white:[.05,.05,'#f7f6f2'],black:[.05,.05,'#0a0a0a'],instant:[.06,.24,'#f3f0e6'],strip:[.13,.13,'#0b0908']} as Record<string,[number,number,string]>)[s.border]
    const mx=s.border==='strip'?0:side*edge, my=side*edge, sheet=document.createElement('canvas')
    sheet.width=Math.round(w+mx*2)
    sheet.height=Math.round(h+my+side*foot)
    const c=sheet.getContext('2d')!
    if(paper){
      c.fillStyle=paper
      c.fillRect(0,0,sheet.width,sheet.height)
    }
    c.drawImage(canvas,(W-w)/2,(H-h)/2,w,h,mx,my,w,h)
    if(s.border==='strip'){
      c.fillStyle='#e9e4d6'
      const hole=side*.045
      for(let x=hole;x<sheet.width;x+=hole*2)for(const y of [my*.3,sheet.height-my*.3-hole*1.2]){
        c.beginPath()
        c.roundRect(x,y,hole,hole*1.2,hole*.2)
        c.fill()
      }
    }
    if(s.stamp){
      const d=new Date(), two=(n:number)=>String(n).padStart(2,'0')
      c.font=`600 ${Math.round(side*.042)}px "Courier New",monospace`
      c.textAlign='right'
      c.fillStyle='#ff9a3c'
      c.shadowColor='#ff4a10'
      c.shadowBlur=side*.012
      c.fillText(`'${two(d.getFullYear()%100)} ${two(d.getMonth()+1)} ${two(d.getDate())}`,mx+w-side*.05,my+h-side*.05)
    }
    const {data}=last!, place=sceneAt(camera.position.x,camera.position.z)?.scene
    const where=`Level ${level}${top?' ★':''}`+(place?' '+say(place):'')
    sheet.toBlob(blob=>{
      if(!blob)return tell({zh:'照片存不出來，請再拍一次',en:'The photo could not be saved. Try again'})
      const img=thumb.firstElementChild as HTMLImageElement
      if(img.src)URL.revokeObjectURL(img.src)
      img.src=URL.createObjectURL(blob)
      thumb.classList.remove('on')
      void thumb.offsetWidth
      thumb.classList.add('on')
      void book.add({at:Date.now(),blob,place:where,data})
    },'image/'+s.format,.94)
  }

  function press(){
    if(now){
      // Closes the shutter early: the picture is darker for it.
      if(now.done)now.left=0
      return
    }
    if(timer||again){
      timer=again=0
      queue=[]
      told.textContent=''
      return
    }
    held=true
    if(s.drive==='timer2'||s.drive==='timer10'){
      timer=s.drive==='timer2'?2:10
      beeps=timer+1
    }else if(!queue.length)load()
  }
  function load(){
    queue=Array.from({length:s.bracket},(_,i)=>(i-(s.bracket-1)/2)*s.bracketStep)
    if(s.drive==='interval')again=s.every
  }

  async function measure(){
    if(reading0||!lens||clock-lastRead<.1)return
    reading0=true
    lastRead=clock
    try{
      const d=await lens.read()
      if(raised&&!review&&!now)judge(d)
    }catch(error){console.warn(error)}
    finally{reading0=false}
  }
  function judge(d:Float32Array){
    const bins=new Float32Array(64*3), lit:number[]=[]
    let sum=0, total=0, r=0, g=0, b=0
    for(let y=0;y<meterH;y++)for(let x=0;x<meterW;x++){
      const u=(x+.5)/meterW, v=1-(y+.5)/meterH
      if(Math.abs(u-.5)*2>frame.x||Math.abs(v-.5)*2>frame.y)continue
      const i=(y*meterW+x)*4, j=i+meterW*meterH*4
      for(let c=0;c<3;c++)bins[c*64+Math.min(63,Math.floor(clamp(d[i+c],0,1)*64))]++
      const l=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2], cx=(u-.5)/frame.x, cy=(v-.5)/frame.y
      const w=s.meter==='spot'?Number(Math.hypot((u-spot.x)*camera.aspect,v-spot.y)<.05):s.meter==='center'?Math.exp(-(cx*cx+cy*cy)*14)+.04:1
      if(s.meter==='high')lit.push(l)
      sum+=w*Math.log(Math.max(l,1e-5))
      total+=w
      r+=d[j]
      g+=d[j+1]
      b+=d[j+2]
    }
    // Keep the brightest fiftieth just short of white.
    const mean=s.meter==='high'?lit.sort((p,q)=>q-p)[Math.floor(lit.length/50)]*.13:Math.exp(sum/Math.max(total,1e-6))
    const to=clamp(needed(mean),-8,20)
    if(!half||!metered)need=metered?need+(to-need)*.45:to
    // Takes most of a cast away, not all: yellow rooms are yellow.
    const cast=(v:number)=>clamp((g/Math.max(v,1e-6))**.7,.3,4)
    white=[white[0]+(cast(r)-white[0])*.3,1,white[2]+(cast(b)-white[2])*.3]
    aimed=Math.max(d[3],lenses[s.lens as keyof typeof lenses].near)
    metered=true
    if(s.histogram)draw(bins)
    write()
  }
  function draw(bins:Float32Array){
    const c=graph.getContext('2d')!, {width:w,height:h}=graph, most=Math.max(1,...bins.map((v,i)=>i%64&&i%64<63?v:0))
    c.clearRect(0,0,w,h)
    c.globalCompositeOperation='lighter'
    ;['#d33','#3b3','#36e'].forEach((colour,k)=>{
      c.fillStyle=colour
      for(let i=0;i<64;i++){
        const y=Math.min(1,bins[k*64+i]/most)*h
        c.fillRect(i*w/64,h-y,w/64+.5,y)
      }
    })
    c.globalCompositeOperation='source-over'
  }
  function write(){
    const e=live, off=clamp(e.ev-need,-9,9), auto=s.mode!=='M'||!s.iso
    // How far from what the meter asks for: + is brighter.
    const says=(-off>0?'+':'')+(-off).toFixed(1)
    line.textContent=[s.mode,`${shutterText(e.t<.3?nearest(shutters,e.t):e.t)}`,`f/${nearest(apertures,e.N)}`,`ISO ${s.iso||'A '+nearest(isos.slice(1),e.iso)}`,`${auto&&Math.abs(off+s.ec)<.15?'±':'⚠'} ${says}`,`${s.focal}mm`,`${s.focusMode==='manual'?'MF':s.focusMode==='single'?'AF-S':'AF-C'} ${focus>=100?'∞':focus.toFixed(2)+'m'}`,s.wb==='seen'?'':'WB '+reading(s,'wb'),s.flash==='off'?'':'⚡'+reading(s,'flash'),s.drive==='single'?'':reading(s,'drive'),s.bracket>1?'AEB '+s.bracket:'',s.layers>1?s.layers+'×':'',s.nd?'ND'+2**s.nd:'',s.recipe==='standard'?'':reading(s,'recipe')].filter(Boolean).join('  ')
    byId('photoDial').textContent=say({zh:'滾輪：',en:'Wheel: '})+say({zh:controls.get(dial)!.name[0],en:controls.get(dial)!.name[1]})+' '+reading(s,dial)
  }

  function turn(by:number){
    const c=controls.get(dial)!
    if(dial==='focal'){
      const l=lenses[s.lens as keyof typeof lenses]
      if(l.from===l.to)return tell({zh:'這是定焦鏡，不能變焦；按 T 換鏡頭',en:'A prime lens does not zoom. Press T to change lenses'})
      set('focal',clamp(by>0?Math.ceil(s.focal*1.06):Math.floor(s.focal/1.06),l.from,l.to))
    }else if(c.kind==='stops'){
      if(dial==='focus'&&s.focusMode!=='manual')set('focusMode','manual')
      set(dial,c.stops[clamp(c.stops.indexOf(nearest(c.stops,s[dial] as number))+by,0,c.stops.length-1)])
    }else if(c.kind==='range'){
      if(dial==='kelvin')s.wb='kelvin'
      set(dial,clamp((s[dial] as number)+by*c.step,c.min,c.max))
    }
    write()
  }
  // The rings that have no effect in this mode change it to one where they do.
  function choose(i:number){
    dial=dials[i]
    if(dial==='aperture'&&'PS'.includes(s.mode))set('mode',s.mode==='S'?'M':'A')
    if(dial==='shutter'&&'PA'.includes(s.mode))set('mode',s.mode==='A'?'M':'S')
    if(dial==='focus'){
      s.focus=focus
      set('focusMode','manual')
    }
    write()
  }
  function panelOpen(is:boolean){
    open=is
    document.body.classList.toggle('photoPanelOpen',is)
    panel.inert=!is
    if(is){
      if(document.pointerLockElement)document.exitPointerLock()
      ;(panel.querySelector('[aria-selected=true]') as HTMLElement).focus()
    }else{
      toggleReview(false)
      canvas.focus()
    }
  }
  panel.inert=true
  const cycle=(key:Key)=>{
    const c=controls.get(key)!
    if(c.kind!=='choice')return
    set(key,c.of[(c.of.findIndex(([v])=>v===s[key])+1)%c.of.length][0])
    tell({zh:c.name[0]+'：'+reading(s,key),en:c.name[1]+': '+reading(s,key)})
  }

  addEventListener('wheel',e=>{
    if(!raised||e.target!==canvas)return
    e.preventDefault()
    e.stopPropagation()
    if(e.deltaY)turn(e.deltaY<0?1:-1)
  },{passive:false,capture:true})
  canvas.addEventListener('contextmenu',e=>{if(raised)e.preventDefault()})
  // A tap, as against a drag to look round, moves the focus point.
  let down={x:0,y:0,t:0}
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:e.timeStamp}})
  canvas.addEventListener('pointerup',e=>{
    if(!raised||document.pointerLockElement||!open&&e.pointerType!=='touch'||e.button||e.timeStamp-down.t>300||Math.hypot(e.clientX-down.x,e.clientY-down.y)>9)return
    const x=(e.clientX/innerWidth-.5)*2/frame.x, y=(.5-e.clientY/innerHeight)*2/frame.y
    if(Math.max(Math.abs(x),Math.abs(y))<.97)spot.set(x*frame.x/2+.5,y*frame.y/2+.5)
  })
  addEventListener('blur',()=>{held=half=false})
  const shutter=byId('photoShutter')
  shutter.onpointerdown=e=>{
    e.preventDefault()
    shutter.setPointerCapture(e.pointerId)
    press()
  }
  shutter.onpointerup=shutter.onpointercancel=()=>{held=false}
  // From the keyboard, or a screen reader.
  shutter.onclick=e=>{
    if(e.detail)return
    press()
    held=false
  }
  byId('photoSettings').onclick=()=>panelOpen(!open)
  byId('photoClose').onclick=()=>panelOpen(false)
  byId('photoFlash').onclick=()=>cycle('flash')
  byId('photoAway').onclick=lower
  thumb.onclick=byId('photoAlbum').onclick=()=>void book.show()
  byId('photoDevelop').onclick=()=>toggleReview(!review)
  byId('photoReprint').onclick=()=>{if(review)print()}
  byId('photoReset').onclick=()=>{
    Object.assign(s,usual)
    spot.set(.5,.5)
    panelUI.refresh()
    save()
    tell({zh:'已恢復預設',en:'Back to the defaults'})
  }
  document.querySelectorAll<HTMLButtonElement>('[data-bank]').forEach(b=>{
    const [act,n]=b.dataset.bank!.split(' '), i=+n-1
    b.onclick=()=>{
      if(act==='keep'){
        banks[i]={...s}
        save()
        tell({zh:`目前設定已存到 C${n}`,en:`Settings kept in C${n}`})
      }else if(banks[i]){
        Object.assign(s,banks[i])
        panelUI.refresh()
        save()
        tell({zh:`已套用 C${n}`,en:`C${n} in use`})
      }else tell({zh:`C${n} 還是空的`,en:`C${n} is still empty`})
    }
  })

  return {
    on,settings:s,lower,
    toggle(){raised?lower():raise()},
    get raised(){return raised},
    get album(){return book.open},
    get fixed(){return raised&&s.tripod},
    // The longer the lens, the less a turn of the wrist may move it.
    get slow(){return raised?Math.min(1,Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.tan(T.MathUtils.degToRad(plain/2))):1},
    // The usual angle of view, for this window.
    set plain(fov:number){plain=fov},
    // Mouse buttons on the picture. Tells whether the camera made use of it.
    button(e:MouseEvent,locked:boolean){
      if(!raised)return false
      if(open)return true
      if(!locked)return false
      if(e.button===2)half=true
      else if(!e.button)press()
      return true
    },
    release(e:MouseEvent){
      if(e.button===2)half=false
      else held=false
    },
    keyUp(code:string){if(code==='Space')held=false},
    key(e:KeyboardEvent){
      const {code}=e, inside=e.target instanceof Element&&!!e.target.closest('#photoPanel,#photoButtons')
      if(book.open)book.key(code)
      else if(code==='KeyK')raised?lower():raise()
      else if(code==='KeyL')void book.show()
      else if(!raised)return false
      else if(code==='Space'){
        // There it presses the control that has the focus.
        if(inside)return true
        press()
      }else if(code==='KeyT')panelOpen(!open)
      else if(code==='Escape')open?panelOpen(false):lower()
      else if(code==='KeyF')cycle('flash')
      else if(code==='KeyG')cycle('drive')
      else if(code==='KeyX')cycle('assist')
      else if(/^Digit[1-8]$/.test(code))choose(+code[5]-1)
      else if(code==='Equal'||code==='Minus')turn(code==='Equal'?1:-1)
      else return false
      e.preventDefault()
      return true
    },
    // Points the lens, once the walker's eye is where it belongs in this frame.
    aim(dt:number){
      if(!raised){
        if(settled)return
        camera.fov=T.MathUtils.damp(camera.fov,plain,14,dt)
        if(Math.abs(camera.fov-plain)<.05){
          camera.fov=plain
          settled=true
        }
        camera.updateProjectionMatrix()
        return
      }
      clock+=dt
      Object.assign(frame,framing(s,camera.aspect))
      const glass=lenses[s.lens as keyof typeof lenses]
      camera.fov=still||now?frame.fov:T.MathUtils.damp(camera.fov,frame.fov,18,dt)
      camera.updateProjectionMatrix()
      if(s.roll)camera.rotateZ(T.MathUtils.degToRad(-s.roll))
      if(!s.tripod&&!still){
        const shake=s.steady?.00025:.0016
        camera.rotateX(shake*(Math.sin(clock*9.1)+.6*Math.sin(clock*23.7)))
        camera.rotateY(shake*(Math.sin(clock*7.3+1)+.6*Math.sin(clock*19.9)))
      }
      if(now&&s.tripod){
        camera.position.copy(anchor)
        camera.quaternion.copy(turned)
      }
      camera.updateMatrixWorld()
      if(s.focusMode==='manual')focus=Math.max(s.focus,glass.near)
      // It takes longer to find something in the dark.
      else if(!now&&(s.focusMode==='auto'?!half:half)){
        focus=T.MathUtils.damp(focus,aimed,need<2?4:11,dt)
        if(Math.abs(focus-aimed)<aimed*.004)focus=aimed
      }
      live=solve(s,need)
      const e=now?.e??live
      film.parts.shutter.value.set(1,e.t,60)
      lamp()||(flash.power=0)
      // Where the frame is on the screen, and what stands in it.
      const root=document.documentElement.style
      root.setProperty('--fw',frame.x*100+'vw')
      root.setProperty('--fh',frame.y*100+'vh')
      box.style.left=spot.x*100+'%'
      box.style.top=(1-spot.y)*100+'%'
      box.classList.toggle('sharp',Math.abs(focus-aimed)<aimed*.05)
      level0.style.transform=`rotate(${s.roll}deg)`
      document.body.dataset.grid=s.grid
      document.body.classList.toggle('photoHist',s.histogram)
    },
    // After the frame has been drawn: whatever is to be taken from it.
    after(dt:number){
      if(!raised)return
      if(timer){
        timer=Math.max(0,timer-dt)
        if(Math.ceil(timer)<beeps){
          beeps=Math.ceil(timer)
          told.textContent=beeps?String(beeps):''
          if(beeps)sound('beep')
        }
        if(!timer)load()
      }
      if(again&&!queue.length&&!now&&(again-=dt)<=0)load()
      if(!now&&!queue.length&&held&&s.drive==='burst')load()
      if(!now&&queue.length&&metered)begin(queue.shift()!)
      if(now)expose(dt)
      else if(!review)void measure()
    }
  }
}
