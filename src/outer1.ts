import { random } from './parts'
import { grand } from './grand1'
import { rooms } from './rooms1'
import { nooks } from './nooks1'
import { doorsOf, turnTo, type Place } from './plot'
import type { Scene, Side } from './kit'

// The land around the old map of Level 1: where its landmarks lie, and how the
// rooms between them join. Rooms are counted as in src/level1.ts, so the old map
// is 0 to 23 and this goes from -8 to 31. Nothing here is built yet.
export const old=24, margin=8, first=-margin, last=old+margin
const cell=4, core=old*cell/2, plain=-1
export type District='yard'|'frame'|'quarter'|'drains'
export type Way={axis:'v'|'h',l:number,k:number,door?:boolean}
// Openings in the outer wall of the old map.
export const gates:Way[]=[
  {axis:'v',l:0,k:5,door:true},{axis:'v',l:0,k:11},{axis:'v',l:0,k:15,door:true},
  {axis:'h',l:0,k:3,door:true},{axis:'h',l:0,k:12,door:true},{axis:'h',l:0,k:22},
  {axis:'v',l:24,k:2},{axis:'v',l:24,k:11},{axis:'h',l:24,k:3},{axis:'h',l:24,k:6},{axis:'h',l:24,k:14},{axis:'h',l:24,k:19}
]
// The last stretch of the pipes, on to the outer wall and Level 2.
export const mains=[24,22,32,24]
const chance=random(1999)
const owner=Array.from({length:last-first},()=>new Array<number>(last-first).fill(plain))
const around=(i:number,j:number)=>[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]
const get=(i:number,j:number)=>owner[i-first]?.[j-first]
const taken=(i0:number,j0:number,i1:number,j1:number,by:number)=>{for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++)owner[i-first][j-first]=by}
taken(0,0,old,old,-2)
taken(mains[0],mains[1],mains[2],mains[3],-4)
export const isPlain=(i:number,j:number)=>get(i,j)===plain
export const districtAt=(i:number,j:number):District=>j<0?'yard':i>=old?'frame':j>=old?'drains':'quarter'

export const places:Place[]=[]
// Rooms right outside a way in. Nothing may be put there.
export const fronts=new Set<string>()
for(const {axis,l,k} of gates){
  const [i,j]=axis==='v'?[l?l:-1,k]:[k,l?l:-1]
  fronts.add(i+','+j)
}
const doorway=(p:Place,side:Side,k:number)=>{
  const W=p.scene.w*2, D=p.scene.d*2, along=k*cell+2, [ox,oz]={f:[0,1],b:[0,-1],l:[-1,0],r:[1,0]}[side]
  const [x,z]=turnTo(p,side==='l'?-W:side==='r'?W:along-W,side==='f'?D:side==='b'?-D:along-D)
  const [fx,fz]=turnTo({...p,x,z},ox*2,oz*2), bin=(v:number)=>Math.floor((v+core)/cell), upright=(x+core)%cell===0
  return {out:[bin(fx),bin(fz)],way:{axis:upright?'v':'h',l:Math.round(((upright?x:z)+core)/cell),k:bin(upright?z:x)} as Way}
}
const settle=(scene:Scene,i:number,j:number,quarter:number):Place=>{
  const w=quarter%2?scene.d:scene.w, d=quarter%2?scene.w:scene.d
  return {scene,i,j,w,d,quarter,x:(i+w/2)*cell-core,z:(j+d/2)*cell-core,h:scene.h??4}
}
const put=(p:Place)=>{
  taken(p.i,p.j,p.i+p.w,p.j+p.d,places.length)
  places.push(p)
  for(const [side,k] of doorsOf(p.scene)){
    const {out:[i,j]}=doorway(p,side,k)
    if(isPlain(i,j))fronts.add(i+','+j)
  }
}
// How many pieces the rooms in between fall into. The pipes and the courtyard
// part them in two, each with gates of its own; nothing else may part them further.
const pieces=()=>{
  const seen=new Set<string>()
  let count=0
  for(let i=first;i<last;i++)for(let j=first;j<last;j++){
    if(!isPlain(i,j)||seen.has(i+','+j))continue
    count++
    const queue=[[i,j]]
    seen.add(i+','+j)
    for(const [p,q] of queue)for(const [a,b] of around(p,q))if(isPlain(a,b)&&!seen.has(a+','+b)){seen.add(a+','+b);queue.push([a,b])}
  }
  return count
}
// The courtyard has its place: the sun falls through it into the garden.
const scenes=[...grand,...rooms,...nooks], yard=scenes.find(s=>s.id==='court')
if(yard)put(settle(yard,0,old,0))
const whole=pieces()
// The best spot for a landmark. A lane is left between the larger ones as long as
// there is room for it.
function spotFor(scene:Scene,lane:boolean){
  const big=scene.w*scene.d>1, high=(scene.h??4)>6
  const spots:{p:Place,score:number}[]=[]
  for(const quarter of [0,1,2,3]){
    const w=quarter%2?scene.d:scene.w, d=quarter%2?scene.w:scene.d
    for(let i=first;i+w<=last;i++)for(let j=first;j+d<=last;j++){
      let free=true, close=0
      for(let a=i-1;free&&a<=i+w;a++)for(let b=j-1;b<=j+d;b++){
        const inside=a>=i&&a<i+w&&b>=j&&b<j+d, who=get(a,b)
        if(inside?who!==plain||fronts.has(a+','+b):lane&&who!==undefined&&who>=0){free=false;break}
        if(!inside&&who!==plain)close++
      }
      if(!free)continue
      const p=settle(scene,i,j,quarter)
      if(!doorsOf(scene).every(([side,k])=>{const [a,b]=doorway(p,side,k).out;return isPlain(a,b)}))continue
      // High halls keep away from each other, the rest fill up what is left.
      const apart=Math.min(30,...places.filter(q=>q.h>6).map(q=>Math.hypot(q.x-p.x,q.z-p.z)/cell))
      spots.push({p,score:(high?apart*.5+close*.35:big?close*.4:0)+chance()*(big?3:1)})
    }
  }
  return spots.sort((a,b)=>b.score-a.score).find(({p})=>{
    taken(p.i,p.j,p.i+p.w,p.j+p.d,999)
    const ok=pieces()===whole
    taken(p.i,p.j,p.i+p.w,p.j+p.d,plain)
    return ok
  })?.p
}
for(const scene of scenes.filter(s=>s!==yard).sort((a,b)=>b.w*b.d-a.w*a.d)){
  const p=scene.w*scene.d>1&&spotFor(scene,true)||spotFor(scene,false)
  if(!p)throw Error('No room left for '+scene.id)
  put(p)
}
export const placeAt=(i:number,j:number):Place|undefined=>places[get(i,j)]

// Ways between the rooms: a tree that reaches them all, and whatever else the
// manner of each district allows.
export type Edge='open'|'gate'|'door'|'stub'|'wall'|'low'
const manners:Record<District,[tree:[Edge,number][],other:[Edge,number][]]>={
  yard:[[['open',.86],['gate',.14]],[['open',.6],['stub',.12],['wall',.16],['low',.12]]],
  frame:[[['open',.6],['gate',.25],['stub',.15]],[['wall',.3],['stub',.24],['low',.16],['open',.3]]],
  quarter:[[['door',.4],['gate',.45],['open',.15]],[['wall',.72],['door',.18],['gate',.1]]],
  drains:[[['gate',.55],['open',.45]],[['wall',.45],['gate',.25],['open',.3]]]
}
const pick=(choices:[Edge,number][]):Edge=>{
  let r=chance()
  for(const [kind,p] of choices)if((r-=p)<0)return kind
  return choices[0][0]
}
const links=new Set<string>(), key=(axis:string,l:number,k:number)=>axis+l+','+k
const reached=new Set<string>()
for(let i0=first;i0<last;i0++)for(let j0=first;j0<last;j0++){
  if(!isPlain(i0,j0)||reached.has(i0+','+j0))continue
  const trail=[[i0,j0]]
  reached.add(i0+','+j0)
  while(trail.length){
    const [i,j]=trail[trail.length-1], next=around(i,j).filter(([a,b])=>isPlain(a,b)&&!reached.has(a+','+b))
    if(!next.length){trail.pop();continue}
    const [a,b]=next[Math.floor(chance()*next.length)]
    reached.add(a+','+b)
    links.add(a===i?key('h',Math.max(b,j),i):key('v',Math.max(a,i),j))
    trail.push([a,b])
  }
}
export const entries=new Map<string,{way:Way,p:Place}>()
for(const p of places)for(const [side,k] of doorsOf(p.scene)){
  const {way,out}=doorway(p,side,k)
  // Those into the old map are among the gates.
  if(isPlain(out[0],out[1]))entries.set(key(way.axis,way.l,way.k),{way,p})
}
export const edges=new Map<string,Way&{edge:Edge}>()
for(let l=first;l<=last;l++)for(let k=first;k<last;k++)for(const axis of ['v','h'] as const){
  const [a,b]=axis==='v'?[[l-1,k],[l,k]]:[[k,l-1],[k,l]], A=get(a[0],a[1]), B=get(b[0],b[1])
  // Within the old map and along its outline, src/level1.ts has the say.
  if(A===-2||B===-2||A===undefined&&B===undefined)continue
  if(A===B&&A!==plain)continue
  const name=key(axis,l,k), entry=entries.get(name)
  const edge:Edge=A===undefined||B===undefined?'wall':entry?entry.p.scene.arch?'gate':'door':A!==plain||B!==plain?'wall':pick(manners[districtAt(b[0],b[1])][links.has(name)?0:1])
  if(edge!=='open')edges.set(name,{axis,l,k,edge})
}
export const edgeAt=(axis:'v'|'h',l:number,k:number)=>edges.get(key(axis,l,k))?.edge??'open'
