import { level } from './level'

// Failing lamps. Those in the same quarter of the map share one circuit:
// 0 -x-z, 1 +x-z, 2 -x+z, 3 +x+z. Keep their centres 6 m clear of both
// middle lines. The two wide ones take most of the hall and the office with them.
export const failing=[
  {x:-22,z:-24,r:9},{x:-8,z:-9,r:2.4},{x:7,z:-7,r:2.4},{x:18,z:-20,r:9},
  {x:-20,z:16,r:1.7},{x:-9,z:28,r:2.4},{x:28,z:28,r:2.4},
  // Around the core.
  {x:-56,z:-52,r:6},{x:-42,z:-54,r:3},{x:52,z:-46,r:6},{x:22,z:-40,r:3},{x:-60,z:30,r:6},{x:-14,z:64,r:3},{x:58,z:22,r:5},{x:34,z:62,r:6}
]
export const levels=[1,1,1,1]
// In Level 1 the storerooms alone have a circuit of their own, the second one.
export const quarter=(x:number,z:number)=>level?Number(x>15.9&&x<48&&z<-31.9&&z>-48):(x>0?1:0)+(z>0?2:0)

// Two switches make one flash. This dwell keeps each group under three
// flashes a second, the usual limit for photosensitive viewers.
export const minDwell=.18

// What the dead tubes still give off, so that one can feel one's way in a blackout.
const ember=.07
// Level 1: every circuit at once. The lamps stutter, then stay out for a while,
// and come back by themselves. Reduced motion fades them, without the stutter.
export function blackouts(rand:()=>number,still:boolean,onSwitch:(group:number,level:number)=>void){
  let wait=50+rand()*30, left=0, out=false, target=1
  // The storerooms go out at times of their own, and only ever fade.
  let apart=25+rand()*40, dark=false
  // They also go out while someone passes from one storey to the next.
  return (dt:number,held=-1)=>{
    if((wait-=dt)<=0){
      if(left>0){
        left--
        target=target>.5?.08:.9
        wait=minDwell+rand()**2*.5
        if(!left){
          target=out?0:1
          wait=out?22+rand()*16:80+rand()*70
        }
      }else{
        out=!out
        left=still?0:out?5:4
        target=out?still?0:.3:still?1:.7
        wait=still?out?22+rand()*16:80+rand()*70:minDwell+rand()*.2
      }
      levels.forEach((_,i)=>i===1||onSwitch(i,target))
    }
    if((apart-=dt)<=0){
      dark=!dark
      apart=dark?20+rand()*20:70+rand()*90
    }
    levels.forEach((v,i)=>{levels[i]=i===1?v+((dark?ember:1)-v)*(1-Math.exp(-dt*1.5)):v+(Math.max(held<0?target:0,ember)-v)*(1-Math.exp(-dt*(!still?38:held<0?1.5:9)))})
  }
}

// Level 1: now and then the puddles boil off all at once, and the fog takes a
// while to clear. Returns how thick it is, from 0 to 1.
export function mists(rand:()=>number){
  let wait=70+rand()*60, rising=false, thick=0
  return (dt:number)=>{
    if((wait-=dt)<=0){
      rising=!rising
      wait=rising?22+rand()*14:110+rand()*120
    }
    return thick+=(Number(rising)-thick)*(1-Math.exp(-dt*(rising?.35:.16)))
  }
}

export function flickerer(rand:()=>number,still:boolean,onSwitch:(group:number,level:number)=>void){
  const groups=levels.map((_,i)=>({target:1,wait:2+i*2.5+rand()*3,left:0}))
  // One circuit can be held out from elsewhere, also under reduced motion,
  // where it fades instead of cutting.
  return (dt:number,out=-1)=>{
    groups.forEach((g,i)=>{
      if(i===out)Object.assign(g,{target:1,left:0,wait:1.5})
      if(still||i===out){
        levels[i]+=((i===out?0:1)-levels[i])*(1-Math.exp(-dt*(still?9:38)))
        return
      }
      g.wait-=dt
      if(g.wait<=0){
        if(g.left>0){
          // Stutter, sometimes ending in a few seconds of darkness.
          g.left--
          g.target=g.target>.5?.04+rand()*.3:.75+rand()*.25
          g.wait=minDwell+rand()**2*.45
          if(!g.left){
            const out=rand()<.35
            g.target=out?0:1
            g.wait=out?2+rand()*3.5:5+rand()*11
          }
        }else{
          g.left=3+Math.floor(rand()*6)
          g.target=g.target>.5?.1:.8
          g.wait=minDwell+rand()*.2
        }
        onSwitch(i,g.target)
      }
      levels[i]+=(g.target-levels[i])*(1-Math.exp(-dt*38))
    })
  }
}
