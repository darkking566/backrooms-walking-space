import { isMobile } from './device'
import { places } from './here'
import type { Scene } from './kit'
import { level, top } from './level'

// A landmark, as far as its name goes.
type Sight=Pick<Scene,'id'|'zh'|'en'>

const messages={
  zh:{
    ratioAuto:'自動',
    framesOff:'關',
    lookPlain:'一般',lookTape:'錄影帶',
    huntOff:'關',huntOn:'開',
    touch:{bag:'背包',camera:'相機',crouch:'蹲下',mute:'靜音',restart:'重新開始',perf:'效能'},
    rooms:'無盡的黃色房間。',halls:'無盡的混凝土大廳，燈會突然全滅。',roof:'露天的頂層，四周是虛空。',
    touchCanvas:'目標是找到出口。左側搖桿移動，拖曳畫面環顧。',
    canvas:'目標是找到出口。點擊開始，滑鼠環顧。WASD 移動、Shift 跑步、C 蹲下、E 拿起東西、B 打開背包、K 拿起相機、L 相簿、V 切換第一人稱、第三人稱與直播、N 校正臉部正面、R 重新開始、M 靜音、P 效能、H 操作說明、Esc 釋放滑鼠。拖入 VRM 檔可更換角色。',
    title:'貝克潤 ｜ Level ',
    webgpu:'無法啟動 WebGPU。請使用支援 WebGPU 的瀏覽器並開啟硬體加速。',
    lost:'準備畫面時與顯示卡的連線中斷，請重新整理。',
    load:'無法載入場景，請重新整理。'
  },
  en:{
    ratioAuto:'Auto',
    framesOff:'Off',
    lookPlain:'Plain',lookTape:'Video tape',
    huntOff:'Off',huntOn:'On',
    touch:{bag:'Bag',camera:'Camera',crouch:'Crouch',mute:'Mute',restart:'Restart',perf:'Stats'},
    rooms:'Endless yellow rooms. ',halls:'Endless concrete halls, where all the lamps may go out. ',roof:'The open top storey, with the void all round it. ',
    touchCanvas:'Find the exit. Move with the left stick and drag to look around.',
    canvas:'Find the exit. Click to start. Look around with the mouse. Use WASD to move, Shift to run, C to crouch, E to pick things up, B to open the bag, K to raise the camera, L for its album, V to cycle through first-person, third-person and stream modes, N to recenter your face, R to restart, M to mute, P to toggle stats, H to show controls, and Esc to release the mouse. Drop a VRM file to change avatars.',
    title:'Level ',
    webgpu:'WebGPU could not start. Use a WebGPU-capable browser with hardware acceleration enabled.',
    lost:'The graphics context was lost during startup. Reload the page to try again.',
    load:'Could not load the scene. Reload the page to try again.'
  }
}

export type Ending='out'|'fell'|'level1'|'red'|'shock'|'next'|'puddle'|'void'|'level4'|'caught'

export class StartupError extends Error {
  constructor(readonly reason:'webgpu'|'lost',readonly detail='',cause?:unknown){
    super(reason+' '+detail,{cause})
  }
}

export function roomUI(){
  if(isMobile)document.body.classList.add('mobile')
  const byId=(id:string)=>document.getElementById(id)!
  const btnPerf=byId('btnPerf')
  const loading=byId('loading')
  const line=loading.querySelector<HTMLElement>('.line')!
  let failure:StartupError | 'load' | undefined
  let onPerfToggle:(()=>boolean)|undefined

  function localize(){
    const text=document.documentElement.lang.startsWith('zh')?messages.zh:messages.en
    byId('ratioAuto').textContent=text.ratioAuto
    byId('framesOff').textContent=text.framesOff
    byId('lookPlain').textContent=text.lookPlain
    byId('lookTape').textContent=text.lookTape
    byId('huntOff').textContent=text.huntOff
    byId('huntOn').textContent=text.huntOn
    byId('btnBag').setAttribute('aria-label',text.touch.bag)
    byId('btnCamera').setAttribute('aria-label',text.touch.camera)
    byId('btnCrouch').setAttribute('aria-label',text.touch.crouch)
    byId('btnMute').setAttribute('aria-label',text.touch.mute)
    byId('btnRestart').setAttribute('aria-label',text.touch.restart)
    btnPerf.setAttribute('aria-label',text.touch.perf)
    document.querySelector('canvas')!.setAttribute('aria-label',(top?text.roof:level?text.halls:text.rooms)+(isMobile?text.touchCanvas:text.canvas))
    document.title=text.title+level
    if(failure)byId('status').textContent=failure==='load'?text.load:[text[failure.reason],failure.detail].filter(Boolean).join(' ')
  }
  localize()
  window.addEventListener('languagechange',localize)
  const syncPerf=(on:boolean)=>btnPerf.setAttribute('aria-pressed',String(on))
  const togglePerf=()=>{
    const on=onPerfToggle?.()
    if(typeof on==='boolean')syncPerf(on)
  }
  btnPerf.onclick=togglePerf
  const goal=byId('goalDistance'), sight=byId('sight')
  let here:Sight|undefined

  return {
    ready(){
      byId('touchUI').setAttribute('aria-hidden',String(!isMobile))
      document.body.classList.add('ready')
    },
    // Straight-line, in steps of 5 m: a bearing, not a route.
    distance(metres:number){
      const text=String(Math.ceil(metres/5)*5)
      if(goal.textContent!==text)goal.textContent=text
    },
    finish(seconds:number,metres:number,how:Ending){
      byId('endTime').textContent=Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
      byId('endWalked').textContent=String(Math.round(metres))
      document.body.dataset.end=how
      document.body.classList.add('ended')
      byId('again').focus()
    },
    // The name of a landmark, for a few seconds after walking into it.
    place(scene?:Sight,found=0){
      if(scene===here)return
      here=scene
      sight.classList.toggle('on',!!scene)
      if(!scene)return
      byId('sightName').textContent=document.documentElement.lang.startsWith('zh')?scene.zh:scene.en
      byId('sightCount').textContent=found+' / '+places.length
      // Start its fading again.
      sight.style.animation='none'
      void sight.offsetWidth
      sight.style.animation=''
    },
    // What the papers on the Manila Room's table say, while standing over them.
    note(on:boolean){document.body.classList.toggle('reading',on)},
    closeEnd(){document.body.classList.remove('ended')},
    bindPerf(handler:()=>boolean){onPerfToggle=handler},
    syncPerf,
    togglePerf,
    progress(percent:number){
      line.style.setProperty('--progress',String(percent/100))
      line.setAttribute('aria-valuenow',String(Math.round(percent)))
    },
    fail(error:unknown){
      if(failure instanceof StartupError&&failure.reason==='lost')return
      failure=error instanceof StartupError?error:'load'
      loading.classList.add('failed')
      localize()
    }
  }
}
