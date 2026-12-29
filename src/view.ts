import type { View } from './kit'

const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))

// Generous: walls in between are ignored, and looking far up or down sees all.
export function inView(d:{x:number,z:number},v:View){
  const dx=d.x-v.x, dz=d.z-v.z, far=Math.hypot(dx,dz)
  if(far<1.5||Math.abs(v.pitch)>.6)return true
  return Math.abs(wrap(Math.atan2(-dx,-dz)-v.yaw))<v.half+Math.atan(1.2/far)+.12
}
