import * as T from 'three'
import type { Room } from 'trystero'
import { groundAt, half } from './here'
import { level, top } from './level'

// Friends in the same rooms, browser to browser. Nothing is contacted before the
// player asks for it: whoever is in the room can see their address.
const key='backrooms.room', named=/^#room=([0-9a-f]{16})$/
type Friend={body:T.Object3D,x:number,z:number,yaw:number,stride:number}

export function together(bodies:T.Object3D[],doors:{held:boolean,reset():void},step:(x:number,z:number)=>void){
  const button=document.getElementById('together') as HTMLButtonElement, count=document.getElementById('togetherCount')!
  const friends=new Map<string,Friend>()
  let room:Room|undefined, send:((at:number[])=>void)|undefined, due=0
  let id=named.exec(location.hash)?.[1]??''
  const show=()=>{
    document.body.dataset.room=room?'joined':id?'asked':''
    count.textContent=String(friends.size+1)
  }
  const drop=(peer:string)=>{
    const friend=friends.get(peer)
    if(!friend)return
    friend.body.visible=false
    friends.delete(peer)
    show()
  }
  const keep=(value:string)=>{
    try {value?sessionStorage.setItem(key,value):sessionStorage.removeItem(key)} catch { /* This page only. */ }
  }
  async function join(){
    button.disabled=true
    try {
      const {joinRoom}=await import('trystero')
      const joined=joinRoom({appId:'endless-rooms-01',identity:'none',maxUsers:bodies.length+1},id+'-'+level+(top?'top':''))
      const at=joined.makeAction<number[]>('at')
      at.onMessage((data,{peerId})=>{
        // It comes from someone else's browser, so it may be anything.
        if(!Array.isArray(data)||data.length!==3||!data.every(Number.isFinite)||Math.max(Math.abs(data[0]),Math.abs(data[1]))>half)return
        const [x,z,yaw]=data
        let friend=friends.get(peerId)
        if(!friend){
          const body=bodies.find(b=>!b.visible)
          if(!body)return
          friend={body,x,z,yaw,stride:0}
          friends.set(peerId,friend)
          body.position.set(x,groundAt(x,z),z)
          body.visible=true
          show()
        }
        Object.assign(friend,{x,z,yaw})
      })
      joined.onPeerLeave(({peerId})=>drop(peerId))
      joined.onError(error=>console.warn(error))
      room=joined
      send=data=>{if(Object.keys(joined.getPeers()).length)void at.send(data).catch(()=>{})}
      // Each player's doors change by themselves, and friends would walk through walls.
      doors.reset()
      doors.held=true
      keep(id)
      history.replaceState(null,'','#room='+id)
    } catch(error) {
      console.warn(error)
    }
    button.disabled=false
    show()
  }
  function leave(){
    void room?.leave()
    room=send=undefined
    for(const peer of [...friends.keys()])drop(peer)
    doors.held=false
    id=''
    keep('')
    history.replaceState(null,'',location.pathname+location.search)
    show()
  }
  button.onclick=()=>{
    if(room)return leave()
    if(!id){
      id=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
      history.replaceState(null,'','#room='+id)
      // It is in the address bar as well.
      void navigator.clipboard?.writeText(location.href).catch(()=>{})
    }
    void join()
  }
  // Already joined in this tab, before going on to another level.
  try {
    const kept=sessionStorage.getItem(key)
    if(kept&&named.test('#room='+kept)&&(!id||id===kept)){
      id=kept
      void join()
    }
  } catch { /* Storage may be blocked. */ }
  show()
  return (dt:number,me:{x:number,z:number,yaw:number})=>{
    if(!room)return
    if((due-=dt)<0){
      due=.1
      send?.([me.x,me.z,me.yaw].map(v=>Math.round(v*1000)/1000))
    }
    for(const f of friends.values()){
      const {position:p,rotation}=f.body, {x,z}=p
      // Space moved them, or they started again.
      const k=Math.hypot(f.x-x,f.z-z)>4?1:1-Math.exp(-10*dt)
      p.x+=(f.x-x)*k
      p.z+=(f.z-z)*k
      p.y=groundAt(p.x,p.z)
      rotation.y+=Math.atan2(Math.sin(f.yaw-rotation.y),Math.cos(f.yaw-rotation.y))*k
      if(k<1&&(f.stride+=Math.hypot(p.x-x,p.z-z))>.75){
        f.stride=0
        step(p.x,p.z)
      }
    }
  }
}
