import { passage, reset } from './here'
import { quarter } from './flicker'
import { level } from './level'

// Places where space shifts. One lamp circuit goes out, and in the dark the
// walker is moved to a spot that looks the same. Every rule lets go after a
// few times, so the exit can always be reached; npm test walks it from each room.
//
// Second narrow corridor: going east repeats it. Turning back after that leads
// into the third corridor instead, whose door opens somewhere else.
const z=14, west=8, east=32, again=24, back=12
export const repeats=3
// Pillared hall: it looks the same turned half round. Walking on across the
// middle brings you out where you came in. The next crossing always holds.
const hall={x:-22,z:-24,w:6,d:4}
// Aisle of equal rooms before the exit: going north repeats a room.
const aisle={x0:-36,x1:-32,z:-26}
export const delays=2
// The lamps need a moment to fade before the move, and to stay out after it.
const out=.75, moveAt=.4

type Point={x:number,y:number}

export function warp(){
  let loops=0, delayed=0, holds=false
  let timer=0, move:((pos:Point)=>number)|undefined
  let px=NaN, pz=NaN
  const space={
    // The circuit held out just now, or -1.
    circuit:-1,
    // The page that goes on from here, if any.
    href:'',
    reset(){
      reset()
      loops=delayed=timer=0
      holds=false
      px=pz=NaN
      space.circuit=-1
    },
    // Moves pos (x, and z as y). Returns how far the walker was turned, or
    // undefined if nothing happened.
    update(pos:Point,dt:number){
      let turned:number|undefined
      if(timer>0){
        timer-=dt
        if(move&&timer<=out-moveAt){
          turned=move(pos)
          move=undefined
        }
        if(timer<=0)space.circuit=-1
      }else turned=shift(pos)
      px=pos.x
      pz=pos.y
      return turned
    }
  }
  function go(circuit:number,to:(pos:Point)=>number){
    space.circuit=circuit
    timer=out
    move=to
  }
  const by=(dx:number,dz:number)=>(pos:Point)=>{
    pos.x+=dx
    pos.y+=dz
    return 0
  }
  function shift(pos:Point):number|undefined{
    const {x,y}=pos
    if(level){
      const p=passage(x,y)
      if(!p)return
      if('href' in p)space.href=p.href
      else if(p.blink)go(quarter(x,y),p.move)
      else return p.move(pos)
      return
    }
    if(Math.abs(y-z)>1||x<west||x>east)loops=0
    else if(px<=again&&x>again&&loops<repeats){
      loops++
      go(3,by(-8,0))
    }else if(px>=back&&x<back&&loops){
      loops=0
      go(3,by(0,4))
    }
    const crossed=(px<hall.x)!==(x<hall.x)||(pz<hall.z)!==(y<hall.z)
    if(crossed&&Math.abs(x-hall.x)<hall.w&&Math.abs(y-hall.z)<hall.d){
      if(!holds)go(0,pos=>{
        pos.x=2*hall.x-pos.x
        pos.y=2*hall.z-pos.y
        return Math.PI
      })
      holds=!holds
    }
    if(x>aisle.x0&&x<aisle.x1&&pz>=aisle.z&&y<aisle.z&&delayed<delays){
      delayed++
      go(0,by(0,4))
    }
  }
  return space
}
