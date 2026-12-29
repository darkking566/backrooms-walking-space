import { moving } from './layout'
import { inView } from './view'
import type { View } from './kit'

// Doorways that become plain wall, or open again, while nobody is looking.
// Only doors the maze can do without take part, so the exit stays reachable
// even with every one of them shut; npm test checks that case.
export function doorChanger(rand:()=>number,show:(i:number,shut:boolean)=>void){
  const doors=moving.map(()=>({seen:false,away:0}))
  const set=(i:number,shut:boolean)=>{
    moving[i].wall.off=!shut
    show(i,shut)
  }
  return {
    reset(){
      doors.forEach((d,i)=>{
        d.seen=false
        set(i,false)
      })
    },
    update(dt:number,x:number,z:number,view:View){
      moving.forEach((m,i)=>{
        const d=doors[i]
        if(inView(m,view)){
          // Doors beyond the haze are not worth remembering.
          if(Math.hypot(m.x-view.x,m.z-view.z)<14)d.seen=true
          d.away=0
        }else if(d.seen&&(d.away+=dt)>1&&Math.hypot(m.x-x,m.z-z)>1.3){
          d.seen=false
          if(rand()<.55)set(i,!!m.wall.off)
        }
      })
    }
  }
}
export { inView }
