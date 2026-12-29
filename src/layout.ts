import * as T from 'three'
import { block, random } from './parts'
import { failing, quarter } from './flicker'
import { grand } from './grand'
import { rooms } from './rooms'
import { nooks } from './nooks'
import { scraps } from './scraps'
import type { Kit, Mover, Passage, Scene, Side, SoundKind } from './kit'

// One seeded floor of rooms. Walls lie on whole and half metres, midway
// between light probes, so baked light doesn't leak through them.
// The old core reaches 36 m from the middle. The land around it holds the
// landmarks of grand.ts, rooms.ts and nooks.ts, with more maze between them.
export const height=2.75, half=80
const cell=4, core=36, n=core*2/cell, N=half*2/cell, shift=(N-n)/2, thick=.1
export type Slab=[x0:number,x1:number,y0:number,y1:number,z0:number,z1:number]
export const walls:Slab[]=[]
export const lamps:{x:number,z:number,on:boolean,group:number,warm?:boolean,red?:number,y?:number}[]=[]
export const spawn={x:2,z:2,yaw:0,pitch:-.03}

const rand=random(2417)
// Special areas, in rooms: from (i0,j0) up to but not including (i1,j1).
// Everything else is the ordinary maze of 4 m rooms.
type Zone='hall'|'office'|'columns'|'corridor'
const zones:[Zone,number,number,number,number][]=[
  ['hall',1,1,6,5],['office',11,2,16,6],['columns',2,11,6,15],['corridor',11,11,17,15]
]
const zoneAt=(i:number,j:number)=>zones.find(([,i0,j0,i1,j1])=>i>=i0&&i<i1&&j>=j0&&j<j1)
type Edge='open'|'door'|'stub'|'wall'|'low'|'arch'|'niche'
const pick=(choices:[Edge,number][]):Edge=>{
  let r=rand()
  for(const [kind,p] of choices)if((r-=p)<0)return kind
  return choices[0][0]
}

// A spanning tree of passages keeps every room reachable.
const tree=new Set<string>()
const seen=new Set([n/2+','+n/2])
const stack=[[n/2,n/2]]
while(stack.length){
  const [i,j]=stack[stack.length-1]
  const next=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&!seen.has(a+','+b))
  if(!next.length){stack.pop();continue}
  const [a,b]=next[Math.floor(rand()*next.length)]
  seen.add(a+','+b)
  tree.add(a===i?`h${i},${Math.max(b,j)}`:`v${Math.max(a,i)},${j}`)
  stack.push([a,b])
}

// Areas remodelled after the maze is drawn, so the rest of it stays the same.
type Area=[i0:number,j0:number,i1:number,j1:number]
const arcade:Area=[2,6,6,9], blackout:Area=[11,15,15,18], manilaRoom:Area=[6,11,8,13]
// Doorways in the outer wall of the core, and a second blackout, in rooms of the whole map.
const gates=['v0,0','v0,8','v0,16','h8,0','h14,0','v18,3','v18,9','v18,16','h3,18','h9,18','h16,18']
const outerDark:Area=[0,34,4,40]
const within=([i0,j0,i1,j1]:Area,[i,j]:number[])=>i>=i0&&i<i1&&j>=j0&&j<j1
const centre=(i:number)=>(i+.5)*cell-core
// The Manila Room: 8 m square inside thick walls, with a wooden door in each.
export const manila={x:(manilaRoom[0]+manilaRoom[2])*cell/2-core,z:(manilaRoom[1]+manilaRoom[3])*cell/2-core}
export const manilaTable={x:manila.x-1,z:manila.z+.8}
export const manilaWalls=new Set<Slab>()
const manilaDepth=.5
// The middle of each doorway on the grid line, and the way out of the room.
export const manilaDoors:{x:number,z:number,nx:number,nz:number}[]=[]
const manilaEntries=['h7,11','v8,11','h6,13','v6,12']
const fromManila=(x:number,z:number)=>Math.max(Math.abs(x-manila.x),Math.abs(z-manila.z))
// 1 inside, fading to 0 six metres from its walls.
export const nearManila=(x:number,z:number)=>Math.min(1,Math.max(0,1-(fromManila(x,z)-cell-manilaDepth)/6))
// Outside its east door, a stretch of wall that glimmers: the way to Level 1.
export const glimmer={x:-thick,z:10,nx:-1,nz:0,w:2.6}
export const inGlimmer=(x:number,z:number)=>Math.abs(z-glimmer.z)<.9&&x<glimmer.x&&glimmer.x-x<.36
export const isDark=(x:number,z:number)=>within(blackout,[(x+core)/cell,(z+core)/cell])||within(outerDark,[(x+half)/cell,(z+half)/cell])
// Where src/warp.ts moves the walker: two corridors sealed along their sides,
// the pillared hall, and an aisle of equal rooms before the exit. Every lamp
// there is on a failing circuit, so they can go black.
const shifting:Area[]=[[11,12,17,14],[1,1,6,5],[0,1,1,5]]
// Square holes in the floor, at the corners where the rooms of this area meet.
const pitArea:Area=[12,6,17,10]
export const pitDepth=6
export const pits:{x:number,z:number,r:number}[]=[]
for(let i=pitArea[0]+1;i<pitArea[2];i++)for(let j=pitArea[1]+1;j<pitArea[3];j++)
  pits.push({x:i*cell-core,z:j*cell-core,r:1.15})
export const pitAt=(x:number,z:number,margin=0)=>pits.find(p=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z))<p.r+margin)
// Signs of a Red Room by the north wall: 1 around its centre, 0 from 10 m away.
export const redSign={x:centre(8),z:centre(1)}
export const redness=(x:number,z:number)=>Math.min(1,Math.max(0,(10-Math.hypot(x-redSign.x,z-redSign.z))/6))
export const inManila=(x:number,z:number)=>fromManila(x,z)<cell-.03
// The carpet: dry and short in the pillared hall, thick around the arches and
// near the Red Room, damp everywhere else. As [x0,x1,z0,z1], with soft edges.
const area=([i0,j0,i1,j1]:Area)=>[i0*cell-core,i1*cell-core,j0*cell-core,j1*cell-core]
export const dryCarpet=area([1,1,6,5]), thickCarpet=area(arcade)
const inside=([x0,x1,z0,z1]:number[],x:number,z:number)=>
  Math.min(1,Math.max(0,.5+Math.min(x-x0,x1-x,z-z0,z1-z)))
export const carpetAt=(x:number,z:number)=>({
  wood:fromManila(x,z)<cell+manilaDepth,wet:1-inside(dryCarpet,x,z),thick:Math.max(inside(thickCarpet,x,z),redness(x,z)),sticky:redness(x,z)
})
export const loopChair={x:21.5,z:14.6}
const patched=new Map<string,Edge>([
  ['v11,12','door'],['v17,12','door'],['v11,13','door'],['h10,13','wall'],['v10,13','arch'],['h10,14','arch']
])
for(let i=11;i<17;i++)for(const line of [12,13])patched.set(`h${i},${line}`,'wall')
for(let j=1;j<5;j++)patched.set(`v1,${j}`,'wall')
for(let line=1;line<6;line++)patched.set(`h0,${line}`,'door')
const odds=random(5)
function remodel(edge:Edge,key:string,a:number[],b:number[]):Edge{
  if(patched.has(key))return patched.get(key)!
  if(within(manilaRoom,a)&&within(manilaRoom,b))return 'open'
  if(within(manilaRoom,a)||within(manilaRoom,b))return manilaEntries.includes(key)?'door':'wall'
  if(within(arcade,a)&&within(arcade,b))return tree.has(key)||odds()<.35?'arch':'niche'
  if(within(pitArea,a)&&within(pitArea,b))return 'open'
  // Light only gets into the blackout through doorways.
  if(within(blackout,a)!==within(blackout,b)&&edge!=='wall')return 'door'
  return edge
}
// Round heads of the arches: centre, springing height, radius.
export const arches:{x:number,y:number,z:number,r:number,alongX:boolean}[]=[]

// Doorways that src/doors.ts may shut: centre, direction, and what then blocks them.
export const moving:{x:number,z:number,alongX:boolean,wall:ReturnType<typeof block>}[]=[]

const bin=(v:number)=>Math.floor((v+half)/cell)
const near=new Map<number,Slab[]>()
function wall(x0:number,x1:number,z0:number,z1:number,y0=0,y1=height){
  const slab:Slab=[x0,x1,y0,y1,z0,z1]
  walls.push(slab)
  for(let i=bin(x0-.01);i<=bin(x1+.01);i++)for(let j=bin(z0-.01);j<=bin(z1+.01);j++){
    const key=i*1000+j, list=near.get(key)
    list?list.push(slab):near.set(key,[slab])
  }
  if(!y0)block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y1)
}
const edges=new Map<string,Edge>()
for(let line=0;line<=n;line++)for(let k=0;k<n;k++)for(const axis of ['v','h']){
  const key=axis==='v'?`v${line},${k}`:`h${k},${line}`
  const here=axis==='v'?zoneAt(line,k):zoneAt(k,line)
  const inside=here&&here===(axis==='v'?zoneAt(line-1,k):zoneAt(k,line-1))?here[0]:undefined
  // Corridors run along x between two metres of solid wall.
  const deep=inside==='corridor'&&axis==='h'
  let edge:Edge=line===0||line===n?gates.includes(key)?'door':'wall'
    : deep ? tree.has(key)||rand()<.12?'door':'wall'
    : inside==='office' ? rand()<.8?'low':'open'
    : inside ? 'open'
    : tree.has(key) ? pick([['open',.5],['door',.3],['stub',.2]])
    : pick([['wall',.42],['open',.26],['stub',.18],['door',.14]])
  const nearSide=edge==='stub'&&rand()<.5
  if(line>0&&line<n)edge=axis==='v'?remodel(edge,key,[line-1,k],[line,k]):remodel(edge,key,[k,line-1],[k,line])
  edges.set(key,edge)
  if(edge==='open')continue
  const at=line*cell-core, from=k*cell-core, t=deep?1:thick
  const [i0,j0,i1,j1]=manilaRoom, [first,last]=axis==='v'?[j0,j1]:[i0,i1]
  if(k>=first&&k<last&&(axis==='v'?[i0,i1]:[j0,j1]).includes(line)){
    // Its walls thicken outwards, away from the room.
    const out=line===(axis==='v'?i0:j0)?-1:1
    const lo=at-(out<0?manilaDepth:thick), hi=at+(out>0?manilaDepth:thick)
    const a=from-(k===first?manilaDepth:thick), b=from+cell+(k===last-1?manilaDepth:thick)
    const put=(a:number,b:number,y0=0)=>{
      axis==='v'?wall(lo,hi,a,b,y0):wall(a,b,lo,hi,y0)
      manilaWalls.add(walls[walls.length-1])
    }
    if(edge==='wall')put(a,b)
    else{
      put(a,from+1.4)
      put(from+2.6,b)
      put(from+1.4,from+2.6,2.15)
      const door={x:axis==='v'?at:from+2,z:axis==='v'?from+2:at,nx:axis==='v'?out:0,nz:axis==='v'?0:out}
      manilaDoors.push(door)
      // The leaf stands open at a right angle, outside.
      const {nx,nz}=door, x=door.x+nz*.57+nx*1.05, z=door.z-nx*.57+nz*1.05
      block(x,z,nx?1.1:.06,nx?.06:1.1,2.1)
    }
    continue
  }
  raise(axis,at,from,edge,nearSide,t)
  if(edge==='door'){
    const sides=axis==='v'?[[line-1,k],[line,k]]:[[k,line-1],[k,line]]
    if(!deep&&!tree.has(key)&&!gates.includes(key)&&![...shifting,arcade,blackout,manilaRoom].some(a=>sides.some(s=>within(a,s))))movable(axis,at,from,t)
  }
}
// One side of a room, along a grid line, from one crossing to the next.
function raise(axis:string,at:number,from:number,edge:Edge,nearSide:boolean,t=thick){
  const put=(a:number,b:number,y0=0,y1=height)=>axis==='v'
    ? wall(at-t,at+t,from+a,from+b,y0,y1)
    : wall(from+a,from+b,at-t,at+t,y0,y1)
  if(edge==='wall')put(-thick,cell+thick)
  if(edge==='stub')nearSide?put(-thick,1.5):put(2.5,cell+thick)
  if(edge==='low')put(-thick,2.5,0,1.4)
  if(edge==='door'){
    put(-thick,1.25)
    put(2.75,cell+thick)
    put(1.25,2.75,2.15)
  }
  const arch=(mid:number,r:number)=>{
    put(mid-r,mid+r,2.15)
    arches.push(axis==='v'?{x:at,y:2.15-r,z:from+mid,r,alongX:false}:{x:from+mid,y:2.15-r,z:at,r,alongX:true})
  }
  if(edge==='arch'){
    put(-thick,1.2)
    put(2.8,cell+thick)
    arch(2,.8)
  }
  // Two arched holes with a ledge to sit on.
  if(edge==='niche'){
    put(-thick,.65)
    put(1.55,2.45)
    put(3.35,cell+thick)
    for(const mid of [1.1,2.9]){
      put(mid-.45,mid+.45,0,.45)
      arch(mid,.45)
    }
  }
}
function movable(axis:string,at:number,from:number,t=thick){
  const x=axis==='v'?at:from+2, z=axis==='v'?from+2:at, alongX=axis==='h'
  const shut=block(x,z,alongX?1.5:2*t,alongX?2*t:1.5,2.15)
  shut.off=true
  moving.push({x,z,alongX,wall:shut})
}
const column=(x:number,z:number)=>wall(x-.2,x+.2,z-.2,z+.2)
// Columns stand where four rooms merge into one hall.
for(let i=1;i<n;i++)for(let j=1;j<n;j++){
  const open=[`v${i},${j}`,`v${i},${j-1}`,`h${i},${j}`,`h${i-1},${j}`].every(k=>edges.get(k)==='open')
  if(open&&zoneAt(i,j)?.[0]!=='office'&&!within(manilaRoom,[i,j])&&!pitAt(i*cell-core,j*cell-core))column(i*cell-core,j*cell-core)
}
// The column field has extra ones between, leaving the room centres clear.
for(const [kind,i0,j0,i1,j1] of zones)if(kind==='columns')
  for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){
    if(j>j0)column(i*cell-core+2,j*cell-core)
    if(i>i0)column(i*cell-core,j*cell-core+2)
  }

// Does a wall stand at this point? Ends count, so light can't slip past them.
export const blocked=(x:number,y:number,z:number)=>!!near.get(bin(x)*1000+bin(z))?.some(([x0,x1,y0,y1,z0,z1])=>
  x>=x0&&x<=x1&&y>=y0&&y<=y1&&z>=z0&&z<=z1)

// The edge room of a square of rooms that takes the longest to walk to.
function farthest(edges:Map<string,Edge>,n:number){
  let far=[0,0]
  const queue=[[n/2,n/2]], visited=new Set([n/2+','+n/2])
  for(const [i,j] of queue){
    if(i===0||j===0||i===n-1||j===n-1)far=[i,j]
    for(const [a,b,key] of [[i+1,j,`v${i+1},${j}`],[i-1,j,`v${i},${j}`],[i,j+1,`h${i},${j+1}`],[i,j-1,`h${i},${j}`]] as [number,number,string][])
      if(a>=0&&b>=0&&a<n&&b<n&&!['wall','niche'].includes(edges.get(key)!)&&!visited.has(a+','+b)){
        visited.add(a+','+b)
        queue.push([a,b])
      }
  }
  return far
}
// The corner of the core that takes the longest to reach has lost its power.
const remote=farthest(edges,n)

const outages=[{x:-20,z:16,r:7},{x:29,z:-30,r:6},{x:-6,z:-16,r:5},{x:14,z:31,r:5},{x:remote[0]*cell+2-core,z:remote[1]*cell+2-core,r:5}]
for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const narrow=zoneAt(i,j)?.[0]==='corridor'
  for(const dx of narrow?[1]:[1,3])for(const dz of narrow?[1.75]:[1.25,2.75]){
    const x=i*cell-core+dx, z=j*cell-core+dz
    // Some stretches have lost power, and single tubes fail elsewhere.
    const dead=outages.some(o=>Math.hypot(x-o.x,z-o.z)<o.r)
    const on=rand()>(dead?.94:.12)
    const group=shifting.some(area=>within(area,[i,j]))||failing.some(f=>Math.hypot(x-f.x,z-f.z)<f.r)?quarter(x,z):-1
    const near=redness(x,z), red=near>.7?2:near>.2?1:0
    if(!within(manilaRoom,[i,j]))lamps.push({x,z,on:(on||group>=0||red===2)&&!isDark(x,z),group,red})
  }
}
// The Manila Room: small round lamps over an eight-sided table and two chairs.
for(const dx of [-2.5,0,2.5])for(const dz of [-2.5,0,2.5])lamps.push({x:manila.x+dx,z:manila.z+dz,on:true,group:-1,warm:true})
block(manilaTable.x,manilaTable.z,1.2,1.2,.8)
export const manilaChairs=[{x:manilaTable.x-.2,z:manilaTable.z-1.05},{x:manilaTable.x+1.35,z:manilaTable.z+.75}]
block(manilaChairs[0].x,manilaChairs[0].z,.44,.44,.9)
block(manilaChairs[1].x,manilaChairs[1].z,.9,.5,.45)
block(loopChair.x,loopChair.z,.5,.5,.9)

// ---- The land around the core. Rooms are counted from the corner of the whole map.
type Place={scene:Scene,i:number,j:number,w:number,d:number,quarter:number,x:number,z:number,h:number}
const chanceOf=random(90210)
const owner=Array.from({length:N},()=>new Array<number>(N).fill(-1))
for(let i=0;i<n;i++)for(let j=0;j<n;j++)owner[i+shift][j+shift]=-2
for(let i=outerDark[0];i<outerDark[2];i++)for(let j=outerDark[1];j<outerDark[3];j++)owner[i][j]=-3
const scenes=[...grand,...rooms,...nooks]
export const places:Place[]=[]
// The largest first. A ring of ordinary rooms stays free around each, which
// keeps the maze between them in one piece.
for(const scene of [...scenes].sort((a,b)=>b.w*b.d-a.w*a.d)){
  const spots:[i:number,j:number,quarter:number][]=[]
  for(const quarter of [0,1,2,3]){
    const w=quarter%2?scene.d:scene.w, d=quarter%2?scene.w:scene.d
    for(let i=1;i+w<N;i++)for(let j=1;j+d<N;j++){
      let free=true
      for(let a=i-1;free&&a<=i+w;a++)for(let b=j-1;b<=j+d;b++)if(owner[a][b]!==-1){free=false;break}
      if(free)spots.push([i,j,quarter])
    }
  }
  if(!spots.length)throw Error('No room left for '+scene.id)
  // The great halls keep their distance from each other.
  const lonely=([i,j]:number[])=>Math.min(24,...places.filter(p=>p.scene.h&&p.scene.h>5.5).map(p=>Math.hypot(p.i-i,p.j-j)))
  let [i,j,turn]=spots[Math.floor(chanceOf()*spots.length)]
  if(scene.h&&scene.h>5.5)for(let k=0;k<12;k++){
    const other=spots[Math.floor(chanceOf()*spots.length)]
    if(lonely(other)>lonely([i,j]))[i,j,turn]=other
  }
  const w=turn%2?scene.d:scene.w, d=turn%2?scene.w:scene.d
  for(let a=i;a<i+w;a++)for(let b=j;b<j+d;b++)owner[a][b]=places.length
  places.push({scene,i,j,w,d,quarter:turn,x:(i+w/2)*cell-half,z:(j+d/2)*cell-half,h:scene.h??height})
}
// From a landmark's own axes to the map's, and which landmark a point is in.
const turnTo=(p:Place,x:number,z:number)=>{
  const c=[1,0,-1,0][p.quarter], s=[0,1,0,-1][p.quarter]
  return [p.x+x*c+z*s,p.z-x*s+z*c]
}
export const sceneAt=(x:number,z:number):Place|undefined=>places[owner[bin(x)]?.[bin(z)]]
// The ceiling over the walker, for the camera behind: low until the high part is clear of it.
export const ceilingAt=(x:number,z:number)=>{
  const p=sceneAt(x,z)
  return p&&Math.abs(x-p.x)<p.w*2-4.2&&Math.abs(z-p.z)<p.d*2-4.2?p.h:height
}

const entries=new Map<string,Edge>()
for(const p of places)for(const [side,k] of p.scene.doors??[['f',(p.scene.w-1)>>1]] as [Side,number][]){
  const W=p.scene.w*2, D=p.scene.d*2, along=k*cell+2
  const [x,z]=turnTo(p,side==='l'?-W:side==='r'?W:along-W,side==='f'?D:side==='b'?-D:along-D)
  entries.set((x+half)%cell===0?`v${(x+half)/cell},${bin(z)}`:`h${bin(x)},${(z+half)/cell}`,p.scene.arch?'arch':'door')
}
// A second spanning tree, through the ordinary rooms only.
const links=new Set<string>(), reached=new Set(['0,0']), trail=[[0,0]]
const plain=(i:number,j:number)=>i>=0&&j>=0&&i<N&&j<N&&(owner[i][j]===-1||owner[i][j]===-3)
while(trail.length){
  const [i,j]=trail[trail.length-1]
  const next=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>plain(a,b)&&!reached.has(a+','+b))
  if(!next.length){trail.pop();continue}
  const [a,b]=next[Math.floor(chanceOf()*next.length)]
  reached.add(a+','+b)
  links.add(a===i?`h${i},${Math.max(b,j)}`:`v${Math.max(a,i)},${j}`)
  trail.push([a,b])
}
// Each district of 6 by 6 rooms is built in its own manner.
const manners:[linked:[Edge,number][],other:[Edge,number][]][]=[
  [[['open',.5],['door',.3],['stub',.2]],[['wall',.42],['open',.26],['stub',.18],['door',.14]]],
  [[['open',.9],['stub',.1]],[['open',.74],['stub',.16],['wall',.1]]],
  [[['door',.85],['arch',.15]],[['wall',.8],['door',.2]]],
  [[['arch',1]],[['niche',.5],['arch',.3],['wall',.2]]],
  [[['open',.4],['low',.6]],[['low',.72],['open',.16],['wall',.12]]]
]
const styles=Array.from({length:64},(_,i)=>i%9?Math.floor(chanceOf()*5):0)
const manner=(i:number,j:number)=>styles[Math.floor(i/6)*8+Math.floor(j/6)]
const choose=(choices:[Edge,number][]):Edge=>{
  let r=chanceOf()
  for(const [kind,p] of choices)if((r-=p)<0)return kind
  return choices[0][0]
}
const whole=new Map<string,Edge>()
for(const [key,edge] of edges){
  const [a,b]=key.slice(1).split(',').map(Number)
  whole.set(key[0]+(a+shift)+','+(b+shift),edge)
}
for(let line=0;line<=N;line++)for(let k=0;k<N;k++)for(const axis of ['v','h']){
  const key=axis==='v'?`v${line},${k}`:`h${k},${line}`
  if(whole.has(key))continue
  const A=axis==='v'?[line-1,k]:[k,line-1], B=axis==='v'?[line,k]:[k,line]
  const a=owner[A[0]]?.[A[1]], b=owner[B[0]]?.[B[1]], dark=a===-3||b===-3
  const edge:Edge=line===0||line===N?'wall'
    : a>=0&&a===b ? 'open'
    : a>=0||b>=0 ? entries.get(key)??'wall'
    : a!==b&&dark ? links.has(key)?'door':'wall'
    : choose(manners[manner(B[0],B[1])][links.has(key)?0:1])
  whole.set(key,edge)
  if(edge==='open')continue
  const at=line*cell-half, from=k*cell-half
  raise(axis,at,from,edge,chanceOf()<.5)
  if(edge==='door'&&a===-1&&b===-1&&!links.has(key)&&chanceOf()<.5)movable(axis,at,from)
}
for(let i=1;i<N;i++)for(let j=1;j<N;j++){
  const around=[[i,j],[i-1,j],[i,j-1],[i-1,j-1]].every(([a,b])=>plain(a,b))
  if(around&&[`v${i},${j}`,`v${i},${j-1}`,`h${i},${j}`,`h${i-1},${j}`].every(k=>whole.get(k)==='open'))column(i*cell-half,j*cell-half)
}

// The way out: a door in the outer wall of the edge room that takes the longest
// to walk to. (x,z) is on the wall face, (nx,nz) points into the room.
export const exit={x:0,z:0,nx:0,nz:0}
{
  const [i,j]=farthest(whole,N)
  exit.nx=i===0?1:i===N-1?-1:0
  exit.nz=exit.nx?0:j===0?1:-1
  exit.x=(i+.5)*cell-half-exit.nx*(cell/2-thick)
  exit.z=(j+.5)*cell-half-exit.nz*(cell/2-thick)
}

// The last outage is around the exit, so its sign shows up in the dark.
const failures=Array.from({length:26},()=>({x:(chanceOf()*2-1)*half,z:(chanceOf()*2-1)*half,r:3+chanceOf()*6}))
  .filter(o=>Math.max(Math.abs(o.x),Math.abs(o.z))>core+o.r).concat({x:exit.x,z:exit.z,r:5})
for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(plain(i,j))for(const dx of [1,3])for(const dz of [1.25,2.75]){
  const x=i*cell-half+dx, z=j*cell-half+dz
  const on=chanceOf()>(failures.some(o=>Math.hypot(x-o.x,z-o.z)<o.r)?.94:.12)
  const group=failing.some(f=>Math.hypot(x-f.x,z-f.z)<f.r)?quarter(x,z):-1
  lamps.push({x,z,on:(on||group>=0)&&!isDark(x,z),group,red:0})
}

// What the landmarks put in: raised floors, water, dangers, sounds, moving parts.
export const rises:{x0:number,x1:number,z0:number,z1:number,at:(x:number,z:number)=>number}[]=[]
export const pools:number[][]=[]
export const hazards:{how:'red'|'shock',x0:number,x1:number,z0:number,z1:number}[]=[]
export const sounds:{kind:SoundKind,x:number,z:number}[]=[]
export const movers:Mover[]=[]
export const furnishings=new T.Group()
const within4=(b:{x0:number,x1:number,z0:number,z1:number},x:number,z:number)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1
export const groundAt=(x:number,z:number)=>{
  let y=0
  for(const r of rises)if(within4(r,x,z))y=Math.max(y,r.at(x,z))
  return y
}
// Too high to step up, or to step down.
export const steep=(x0:number,z0:number,x1:number,z1:number)=>Math.abs(groundAt(x1,z1)-groundAt(x0,z0))>.3
export const hazardAt=(x:number,z:number)=>hazards.find(h=>within4(h,x,z))
export const inWater=(x:number,z:number)=>pools.some(([x0,x1,z0,z1])=>x>x0&&x<x1&&z>z0&&z<z1)

const furnish=(p:Place)=>{
  const g=new T.Group(), turn=p.quarter*Math.PI/2, W=p.scene.w*2-thick, D=p.scene.d*2-thick
  g.position.set(p.x,0,p.z)
  g.rotation.y=turn
  furnishings.add(g)
  const to=(x:number,z:number)=>turnTo(p,x,z)
  const span=(x0:number,x1:number,z0:number,z1:number)=>{
    const [a,b]=to(x0,z0), [c,d]=to(x1,z1)
    return {x0:Math.min(a,c),x1:Math.max(a,c),z0:Math.min(b,d),z1:Math.max(b,d)}
  }
  const slab=(mat:T.Material,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number)=>{
    const m=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),mat)
    m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    g.add(m)
  }
  // Above the ordinary ceiling the walls of a high hall go on.
  if(p.h>height){
    const x0=p.x-p.w*2, x1=p.x+p.w*2, z0=p.z-p.d*2, z1=p.z+p.d*2
    for(const x of [x0,x1])wall(x-thick,x+thick,z0-thick,z1+thick,height,p.h)
    for(const z of [z0,z1])wall(x0-thick,x1+thick,z-thick,z+thick,height,p.h)
  }
  const k:Kit={
    g,x:p.x,z:p.z,turn,W,D,h:p.h,rand:random(p.scene.id.length*977+p.scene.id.charCodeAt(0)*31+p.scene.id.charCodeAt(1)),
    block(x,z,w,d,h=4){
      const [a,b]=to(x,z)
      block(a,b,p.quarter%2?d:w,p.quarter%2?w:d,h)
    },
    wall(x0,x1,z0,z1,y0=0,y1=p.h){
      const s=span(x0,x1,z0,z1)
      wall(s.x0,s.x1,s.z0,s.z1,y0,y1)
    },
    rise(x0,x1,z0,z1,y0,y1=y0){
      const [ox,oz]=to(0,0), [ex,ez]=to(0,1)
      rises.push({...span(x0,x1,z0,z1),at:(x,z)=>y0+(y1-y0)*Math.min(1,Math.max(0,((x-ox)*(ex-ox)+(z-oz)*(ez-oz)-z0)/(z1-z0)))})
    },
    pit(x,z,r){
      const [a,b]=to(x,z)
      pits.push({x:a,z:b,r})
    },
    water(x0,x1,z0,z1){
      const s=span(x0,x1,z0,z1)
      pools.push([s.x0,s.x1,s.z0,s.z1])
      const mat=new T.MeshStandardMaterial({color:0x143c3c,roughness:.06,metalness:0})
      mat.userData.finish='water'
      slab(mat,x0,x1,0,.045,z0,z1)
    },
    hazard(how,x0,x1,z0,z1){hazards.push({how,...span(x0,x1,z0,z1)})},
    lamp(x,z,o={}){
      const [a,b]=to(x,z)
      lamps.push({x:a,z:b,on:true,group:-1,red:0,y:p.h,...o})
    },
    line(mat,y1=p.h){
      const skin=.02
      for(const side of ['f','b','l','r'] as Side[]){
        const across=side==='f'||side==='b', L=across?W:D, at=across?D:W, sign=side==='f'||side==='r'?1:-1
        const put=(a:number,b:number,y0:number)=>{
          const lo=Math.min(sign*at,sign*(at-skin)), hi=lo+skin
          across?slab(mat,a,b,y0,y1,lo,hi):slab(mat,lo,hi,y0,y1,a,b)
        }
        let from=-L
        for(const [s,cellAt] of p.scene.doors??[['f',(p.scene.w-1)>>1]] as [Side,number][])if(s===side){
          const mid=cellAt*cell+2-(L+thick), gap=p.scene.arch?.8:.75
          put(from,mid-gap,0)
          if(y1>2.15)put(mid-gap,mid+gap,2.15)
          from=mid+gap
        }
        put(from,L,0)
      }
    },
    floor(mat,x0=-W,x1=W,z0=-D,z1=D){slab(mat,x0,x1,0,.006,z0,z1)},
    sound(kind,x,z){
      const [a,b]=to(x,z)
      sounds.push({kind,x:a,z:b})
    },
    plan(m,scale,y){
      const mat=new T.MeshStandardMaterial({color:0xd0c48b,roughness:.9,metalness:0})
      for(const [x0,x1,y0,y1,z0,z1] of walls){
        if(y0||y1<height)continue
        const o=new T.Mesh(new T.BoxGeometry((x1-x0)*scale,height*scale,(z1-z0)*scale),mat)
        o.position.set((x0+x1)/2*scale,y+height*scale/2,(z0+z1)/2*scale)
        m.add(o)
      }
    },
    move(x,y,z,own,make,update){
      const [a,b]=to(x,z)
      movers.push({x:a,y,z:b,turn:turn+own,make,update})
    }
  }
  const {light='panel',w,d}=p.scene
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
    const x=i*4+2-w*2, z=j*4+2-d*2
    if(light==='panel')for(const s of [-1,1])for(const q of [-.75,.75])k.lamp(x+s,z+q)
    if(light==='warm')for(const s of [-1,1])for(const q of [-1,1])k.lamp(x+s,z+q,{warm:true})
    if(light==='few'&&(w*d===1||(i+j)%2===0))k.lamp(x,z)
  }
  p.scene.build(k)
}
// The miniature copies the finished walls, so it comes last.
for(const last of [false,true])for(const p of places)if((p.scene.id==='model')===last)furnish(p)

// Scattered sockets, low on ordinary walls: the point on the wall and its normal.
export const outlets:{x:number,z:number,nx:number,nz:number}[]=[]
const chance=random(77)
for(const [x0,x1,y0,y1,z0,z1] of walls){
  const alongX=x1-x0>z1-z0, length=alongX?x1-x0:z1-z0
  if(y0||y1<height||length<1.3)continue
  for(const side of [-1,1]){
    const put=chance()<.3, at=.3+chance()*(length-.6)
    const nx=alongX?0:side, nz=alongX?side:0
    const x=alongX?x0+at:side<0?x0:x1, z=alongX?side<0?z0:z1:z0+at
    // Another wall may butt against this spot.
    const clear=[-.08,0,.08].every(o=>!blocked(x+nx*.02+nz*o,.3,z+nz*.02+nx*o))
    if(put&&clear&&!sceneAt(x+nx*.2,z+nz*.2)&&Math.max(Math.abs(x+nx*.2),Math.abs(z+nz*.2))<half&&Math.hypot(x-exit.x,z-exit.z)>1
      &&fromManila(x,z)>cell+manilaDepth+.1&&Math.hypot(x-glimmer.x,z-glimmer.z)>glimmer.w/2)
      outlets.push({x,z,nx,nz})
  }
}

// Where the wallpaper has come away near the Red Room's signs: like outlets,
// with the middle height and the size of the hole.
export const tears:{x:number,z:number,nx:number,nz:number,y:number,w:number,h:number}[]=[]
const rip=random(31)
for(const [x0,x1,y0,y1,z0,z1] of walls){
  const alongX=x1-x0>z1-z0, length=alongX?x1-x0:z1-z0
  if(y0||y1<height)continue
  for(const side of [-1,1])for(let at=.3+rip()*.6;at<length-.3;){
    const x=alongX?x0+at:side<0?x0:x1, z=alongX?side<0?z0:z1:z0+at
    const nx=alongX?0:side, nz=alongX?side:0, near=redness(x,z)
    // Whole strips off the ceiling, patches, and small chips between them.
    const kind=rip(), strip=kind<.35, chip=kind>.65
    const w=chip?.08+.16*rip():(strip?.3+.35*rip():.35+.7*rip())*(.6+.4*near)
    const h=chip?.1+.3*rip():strip?1+1.3*rip():.4+1.1*rip()
    const y=strip?height-h/2:.4+h/2+rip()*(2-h)
    const clear=[-1,-.5,0,.5,1].every(o=>[y-h*.4,y,y+h*.4].every(v=>!blocked(x+nx*.05+nz*o*w*.6,v,z+nz*.05+nx*o*w*.6)
      &&blocked(x-nx*.02+nz*o*w*.6,v,z-nz*.02+nx*o*w*.6)))
    if(rip()<near*.95&&clear&&Math.max(Math.abs(x+nx*.2),Math.abs(z+nz*.2))<half
      &&outlets.every(o=>Math.hypot(o.x-x,o.z-z)>w/2+.1))tears.push({x,z,nx,nz,y,w,h})
    at+=w*.6+.15+rip()*.8
  }
}

// Face the longest clear view from the starting room.
let best=0
for(let k=0;k<4;k++){
  const yaw=k*Math.PI/2, dx=-Math.round(Math.sin(yaw)), dz=-Math.round(Math.cos(yaw))
  let d=0
  while(d<half*2 && !walls.some(([x0,x1,y0,,z0,z1])=>!y0 &&
    spawn.x+dx*d>x0-.3&&spawn.x+dx*d<x1+.3&&spawn.z+dz*d>z0-.3&&spawn.z+dz*d<z1+.3))d+=.1
  if(d>best){best=d;spawn.yaw=yaw}
}

// Things to pick up: where they lie, how high, and which way they are turned.
// Those that aren't on the Manila Room's table or the floor get a cardboard box.
export const boxTop=.299
const corner=(i:number,j:number,sx:number,sz:number)=>({x:centre(i)+sx*1.45,z:centre(j)+sz*1.45,y:boxTop})
export const finds=[
  {id:'photo',...corner(9,10,1,1),turn:.4},
  {id:'watch',...corner(4,7,1,-1),turn:-.6},
  {id:'key',...corner(15,15,1,1),turn:2.4},
  {id:'cassette',...corner(1,13,-1,-1),turn:.3},
  {id:'compass',...corner(11,6,1,1),turn:-.3},
  {id:'wallpaper',x:centre(8)+.9,z:centre(1)-1.2,y:0,turn:.7},
  {id:'badge',...corner(13,3,-1,-1),turn:.8},
  {id:'mug',...corner(11,2,1,-1),turn:-.5},
  {id:'water',x:manilaTable.x+.36,z:manilaTable.z-.1,y:.796,turn:1.2},
  {id:'tin',x:manilaTable.x+.06,z:manilaTable.z+.4,y:.791,turn:.4}
] as const
for(const f of finds)if(f.y===boxTop)block(f.x,f.z,.42,.42,.3)

// Litter in the corners of ordinary rooms, all over the map.
const mess=random(1312)
const busy=(i:number,j:number)=>{
  const [x,z]=[i*cell+2-half,j*cell+2-half], old=[i-shift,j-shift]
  return Math.hypot(x-spawn.x,z-spawn.z)<5||Math.hypot(x-exit.x,z-exit.z)<4||Math.hypot(x-glimmer.x,z-glimmer.z)<4||isDark(x,z)||fromManila(x,z)<9
    ||finds.some(f=>Math.max(Math.abs(f.x-x),Math.abs(f.z-z))<2)
    ||owner[i][j]===-2&&(!!zoneAt(old[0],old[1])||[...shifting,arcade,pitArea].some(a=>within(a,old)))
}
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  if(owner[i][j]>=0||busy(i,j))continue
  for(let k=0;k<2;k++){
    if(mess()>.3)continue
    const x=i*cell+2-half+(mess()<.5?-1:1)*1.35, z=j*cell+2-half+(k?1:-1)*1.35, scrap=scraps[Math.floor(mess()*scraps.length)]
    const g=new T.Group()
    g.position.set(x,0,z)
    g.rotation.y=mess()*Math.PI*2
    furnishings.add(g)
    const {size,h=.5}=scrap(g,mess)
    if(size)block(x,z,size,size,h)
  }
}

// Notes that people taped to the walls: the point on the wall, its normal, and which note.
export const notes:{x:number,z:number,nx:number,nz:number,text:number}[]=[]
const pen=random(404)
for(const [x0,x1,y0,y1,z0,z1] of walls){
  const alongX=x1-x0>z1-z0, length=alongX?x1-x0:z1-z0
  if(y0||y1<height||length<1.2||pen()>.075)continue
  const side=pen()<.5?-1:1, at=length*(.3+.4*pen())
  const nx=alongX?0:side, nz=alongX?side:0
  const x=alongX?x0+at:side<0?x0:x1, z=alongX?side<0?z0:z1:z0+at
  if([-.25,0,.25].some(o=>blocked(x+nx*.03+nz*o,1.5,z+nz*.03+nx*o)||!blocked(x-nx*.02+nz*o,1.5,z-nz*.02+nx*o)))continue
  if(sceneAt(x+nx*.3,z+nz*.3)||Math.max(Math.abs(x+nx*.3),Math.abs(z+nz*.3))>half||redness(x,z)||fromManila(x,z)<6||Math.hypot(x-exit.x,z-exit.z)<2||Math.hypot(x-glimmer.x,z-glimmer.z)<3)continue
  notes.push({x,z,nx,nz,text:notes.length})
}
// Corners of ordinary rooms where a dark figure may be seen from afar.
export const haunts:{x:number,z:number}[]=[]
for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(owner[i][j]<0&&!busy(i,j))haunts.push({x:i*cell+2-half,z:j*cell+2-half})
// Its shifts are rules of their own, in src/warp.ts.
export const passage=(_x:number,_z:number):Passage|undefined=>undefined
export const reset=()=>{}
