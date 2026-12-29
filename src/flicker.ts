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
export const quarter=(x:number,z:number)=>(x>0?1:0)+(z>0?2:0)

// Two switches make one flash. This dwell keeps each group under three
// flashes a second, the usual limit for photosensitive viewers.
export const minDwell=.18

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
