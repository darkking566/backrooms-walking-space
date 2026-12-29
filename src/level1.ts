import * as T from 'three'
import { block, box, paint, random, rod, slab } from './parts'
import { quarter } from './flicker'
import { inView } from './view'
import { at, bed, cabinet, carton, door, floorLamp, officeChair, picture, plainChair, shelf, sign, table } from './furniture'
import { bulbs, mannequin, sedan } from './rooms'
import { boiler, coat, cone, counter, cracks, crate, dark, drum, fern, flag, gauge, gullet, gulletDeep, hoarding, ironDoor, jersey, lockers, mixer, numeral, pallet, rack, rebar, rust, sapling, scaffold, shutter, stack, stall, steel, truck, valve, worklight } from './props1'
import { airUnit, armyTent, arrowLight, barberChair, bareWires, breakers, bucket, cable, cot, doubleDoor, duct, extinguisher, foldingChair, foldingTable, lagged, landmark, leaves, neon, partition, rollDoor, singleDoor, socket, sprinklers, standFan, thermometer, toolbox, units, wetSign, type Leaf } from './sets1'
import { firstStorey, fromTop, lastStorey } from './level'
import { waterAt, wetSheet } from './wet'
import type { Mover, Passage, SoundKind } from './kit'
import type { Slab } from './layout'
import { districtAt, edges, entries, gates, isPlain, mains, old, places as around, placeAt, type District, type Way } from './outer1'
import { plots } from './plot'
import { dress } from './between1'
export * from './none'

// Level 1: sections of concrete halls, each after its own picture in the wiki,
// white corridors between them, and the passage where pipes and gauges grow
// denser until it is Level 2. Rooms of 4 m are counted from the north-west
// corner of these. All round them lies the land of src/outer1.ts, eight rooms wide.
// src/model1.ts gives it its surfaces.
export const height=4, half=80, core=48, low=2.6, tall=8
const cell=4, thick=.1, {PI}=Math
const line=(i:number)=>i*cell-core, mid=(i:number)=>line(i)+cell/2
const rand=random(1001)

type Area=[i0:number,j0:number,i1:number,j1:number]
const within=([i0,j0,i1,j1]:Area,i:number,j:number)=>i>=i0&&i<i1&&j>=j0&&j<j1
// The first that holds a room has it.
export const areas={
  legend:[12,15,16,18],stores:[16,0,24,4],gothic:[0,0,8,8],trails:[8,0,16,8],gild:[16,4,24,8],aquila:[0,8,16,18],works:[16,8,24,18],garden:[0,18,8,24],pipes:[8,18,24,24]
} satisfies Record<string,Area>
export type AreaId=keyof typeof areas
const areaAt=(i:number,j:number)=>(Object.keys(areas) as AreaId[]).find(id=>within(areas[id],i,j))
// Where the lockers stand. The round-lit corridor is the last row of the maze.
const lockerArea:Area=[19,13,24,18], hallRow=7
// The parts that look alike, with their ceilings. The great hall has three.
export type ZoneId=AreaId|'tan'|'bay'|'lockers'|District
export const zones:Record<ZoneId,{area:Area,h:number}>={
  tan:{area:[0,8,4,18],h:3.2},bay:{area:[8,14,12,18],h:3.3},lockers:{area:lockerArea,h:3},
  legend:{area:areas.legend,h:3.4},stores:{area:areas.stores,h:6.4},gothic:{area:areas.gothic,h:3.2},trails:{area:areas.trails,h:low},gild:{area:areas.gild,h:tall},
  aquila:{area:areas.aquila,h:3.2},works:{area:areas.works,h:height},garden:{area:areas.garden,h:height},pipes:{area:areas.pipes,h:3.3},
  yard:{area:[-8,-8,32,0],h:3.4},quarter:{area:[-8,0,0,32],h:3.1},frame:{area:[24,0,32,32],h:height},drains:{area:[0,24,24,32],h:3.3}
}
// None where a landmark of the outer land stands.
export const zoneAt=(i:number,j:number):ZoneId|undefined=>within([0,0,old,old],i,j)?(Object.keys(zones) as ZoneId[]).find(id=>within(zones[id].area,i,j))
  :within(mains as Area,i,j)?'pipes':isPlain(i,j)?districtAt(i,j):undefined
// The failing lamps are not of one colour.
export const tints=([['gothic',1.13,1,.5],['legend',1.1,1,.74],['gild',1.06,1,.88],['stores',1.04,1,.9],['bay',1.05,1,.86],['tan',1.04,1,.92],['garden',1.02,1,.72],['quarter',1.06,1,.8],['yard',.98,1,.98]] as [ZoneId,number,number,number][])
  .map(([id,...rgb])=>{const [a,b,c,d]=zones[id].area;return [line(a),line(c),line(b),line(d),...rgb]})
// What is named on walking in. The smaller ones lie inside the others and come first.
const place=(id:string,area:Area,zh:string,en:string,h=height)=>({scene:{id,zh,en},area,h})
// The storey the walker is on. Every one looks alike; only the counters differ.
let storey=firstStorey
const lane=(id:string,area:Area,zh:string,en:string)=>({scene:{id,get zh(){return `${zh} · 第 ${storey} 層`},get en(){return `${en} · Storey ${storey}`}},area,h:height})
export const places=[
  lane('up',[12,13,15,14],'往上的坡道','Ramp Up'),
  lane('down',[5,15,7,16],'往下的坡道','Ramp Down'),
  place('lockers',lockerArea,'儲物櫃群','The Lockers'),
  place('alpha',[0,8,4,11],'Alpha 基地','Alpha Base'),
  place('keep',[20,4,24,6],'商人堡','Trader’s Keep',tall),
  place('clinic',[5,1,8,4],'希波克拉底醫療站','Hippocrates Medical Post'),
  place('barber',[14,0,15,2],'理髮椅的房間','The Room with Barber Chairs'),
  place('legend',areas.legend,'傳說段','Legend Section'),
  place('stores',areas.stores,'庫房','Storerooms',6.4),
  place('gothic',areas.gothic,'哥德段','Gothic Section'),
  place('trails',areas.trails,'小徑','The Corridors'),
  place('gild',areas.gild,'躍金段','Gild Section',tall),
  place('aquila',areas.aquila,'天鷹段','Aquila Section'),
  place('works',areas.works,'銜尾段','Ouroboros Section'),
  place('garden',areas.garden,'花園段','Garden Section'),
  place('pipes',areas.pipes,'管道惡夢','The Pipe Nightmare'),
  ...around.map(({scene,i,j,w,d,h})=>({scene,area:[i,j,i+w,j+d] as Area,h})),
  place('mains',mains as Area,'最後一段管道','The Last of the Pipes'),
  place('yard',zones.yard.area,'車廠段','The Yard'),
  place('quarter',zones.quarter.area,'住下來的人','Where People Stayed'),
  place('frame',zones.frame.area,'永遠的工地','The Endless Site'),
  place('drains',zones.drains.area,'排水層','The Drains')
]
const bin=(v:number)=>Math.floor((v+core)/cell)
// The ramps do not fill whole rooms, so they are told by their own outline.
export const sceneAt=(x:number,z:number)=>{
  const r=rampAt(x,z)
  return r?places[r.up?0:1]:places.find(p=>within(p.area,bin(x),bin(z)))
}
export const ceilingAt=(x:number,z:number)=>{
  const id=zoneAt(bin(x),bin(z))
  return rampAt(x,z)||id==='trails'&&bin(z)===hallRow?height:id?zones[id].h:placeAt(bin(x),bin(z))?.h??height
}

// The ramps between storeys, 12 m long, with lanes 2.5 m wide side by side: the
// first runs up from the mouth in the west, the second back over the walker's
// head on the next flight. Going down has a third lane, back up to the hall.
// Both are parts of one flight of stairs a storey apart, so that whoever is moved
// from one to the other stands at the same corner. src/model1.ts builds them.
export const ramps=[{x:0,z:4,up:true,wide:5},{x:-31,z:9,up:false,wide:8}] as const
const [upward,downward]=ramps
export const flight=4/3
export const rampAt=(x:number,z:number,margin=0)=>ramps.find(r=>x>r.x-margin&&x<r.x+12+margin&&z>r.z-margin&&z<r.z+r.wide+margin)
export const groundAt=(x:number,z:number)=>{
  const r=rampAt(x,z)
  if(!r)return outer.groundAt(x,z)
  const lz=z-r.z, up=flight*T.MathUtils.clamp((x-r.x-2)/8,0,1)
  return (lz<2.5?up:lz<5?2*flight-up:2*flight+up)-(r.up?0:4)
}
// The way on. On the last storey a heavy door stands across the landing instead,
// and leads out on top.
const step=(from:typeof ramps[number],to:typeof ramps[number],by:number):Passage=>({blink:true,move(pos){
  pos.x+=to.x-from.x
  pos.y+=to.z-from.z
  // shortcut: nothing below storey 1, it only repeats; add a bottom storey if anyone gets there
  storey=Math.max(1,storey+by)
  return 0
}})
// Aisles between the lockers: 2 m wide, 3 m apart. Half way along each, one is
// in another aisle that looks the same, and a different one again on the way back.
export const aisles={x0:31,x1:47.9,z:6.5,n:6,turn:40}
let before=NaN
// The drive of the great hall. Walking on along it, one is still at the same
// pillar, and then all at once much further. After that it holds, until one has left it.
export const drive={z0:-5.1,z1:-1.3,x:-12,by:[-8,8]}
let drifted=0
export function passage(x:number,z:number):Passage|undefined{
  const was=before, k=Math.floor((z-aisles.z+1.5)/3)
  before=x
  const r=rampAt(x,z), lz=r?z-r.z:0
  if(r===upward){
    if(storey===lastStorey)return x>r.x+10&&lz>1.9?{href:'level=1&top'}:undefined
    if(lz>2.7)return step(upward,downward,1)
  }else if(r===downward&&lz<2.3)return step(downward,upward,-1)
  if(x>4||x<-31.5)drifted=0
  if(z>drive.z0&&z<drive.z1&&was<drive.x&&x>=drive.x&&x-was<1&&drifted<drive.by.length){
    const by=drive.by[drifted++]
    return {blink:true,move(pos){pos.x+=by;return 0}}
  }
  const {turn,n}=aisles
  if(k<0||k>=n||z<4||(was<turn)===(x<turn)||!(Math.abs(was-x)<1))return
  const to=(k+(x>=turn?2:3))%n
  return {blink:false,move(pos){pos.y+=(to-k)*3;return 0}}
}
export const reset=()=>{storey=firstStorey;before=NaN;drifted=0}

// Coming back from the top, one stands behind the heavy door.
export const spawn=fromTop?{x:upward.x+11,z:upward.z+1.1,yaw:PI/2,pitch:-.1}:{x:-30.6,z:-2.9,yaw:-PI/2,pitch:-.03}
export const exit={x:half-thick,z:44,nx:-1,nz:0}

// ---- Walls. They lie on whole and half metres, midway between light probes.
export type Stuff='concrete'|'white'|'block'|'ribbed'|'plaster'|'pale'|'brick'|'sheet'|'dusk'|'sky'|'tiles'|'frost'|'soot'|'rough'|'night'|ZoneId
// What a side of a wall is made of, by the room it faces.
const skinAt=(i:number,j:number):Stuff|undefined=>{
  const look=placeAt(i,j)?.scene.look?.[0]
  return zoneAt(i,j)??(look==='none'?'concrete':look as Stuff|undefined)
}
export const walls:Slab[]=[], stuffOf=new Map<Slab,Stuff>()
// Between two sections each side has the look of its own: the stuff towards the
// lower and towards the higher coordinates.
export const twoFaced=new Map<Slab,[axis:Axis,Stuff,Stuff]>()
const near=new Map<number,Slab[]>()
function wall(x0:number,x1:number,z0:number,z1:number,stuff:Stuff,y0=0,y1=height){
  const s:Slab=[x0,x1,y0,y1,z0,z1]
  walls.push(s)
  stuffOf.set(s,stuff)
  for(let i=bin(x0-.01);i<=bin(x1+.01);i++)for(let j=bin(z0-.01);j<=bin(z1+.01);j++){
    const key=i*1000+j, list=near.get(key)
    list?list.push(s):near.set(key,[s])
  }
  if(y0<=0)block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y1)
  return s
}
export const blocked=(x:number,y:number,z:number)=>!!near.get(bin(x)*1000+bin(z))?.some(([x0,x1,y0,y1,z0,z1])=>
  x>=x0&&x<=x1&&y>=y0&&y<=y1&&z>=z0&&z<=z1)
// Along a grid line, from one crossing to the next: 'v' runs along z, 'h' along x.
type Axis='v'|'h'
const put=(axis:Axis,l:number,k:number,a:number,b:number,stuff:Stuff,y0=0,y1=height,t0=thick,t1=thick)=>axis==='v'
  ? wall(line(l)-t0,line(l)+t1,line(k)+a,line(k)+b,stuff,y0,y1)
  : wall(line(k)+a,line(k)+b,line(l)-t0,line(l)+t1,stuff,y0,y1)

// Ways from one section to the next, by grid line and room along it. Gates are
// 3 m wide; the doors lead into the corridors and have a green light over them.
export const ways:Way[]=[
  {axis:'h',l:8,k:5},{axis:'h',l:8,k:7},{axis:'h',l:8,k:18},{axis:'h',l:8,k:21},{axis:'v',l:16,k:10},{axis:'v',l:16,k:17},{axis:'v',l:12,k:17},
  {axis:'h',l:4,k:17},{axis:'h',l:4,k:19},
  {axis:'h',l:18,k:4},{axis:'h',l:18,k:6},{axis:'h',l:18,k:9},{axis:'h',l:20,k:23},{axis:'h',l:22,k:8},
  {axis:'v',l:8,k:3,door:true},{axis:'v',l:16,k:4,door:true},{axis:'h',l:8,k:9,door:true},{axis:'h',l:8,k:14,door:true},
  ...gates
]
const wayAt=(axis:Axis,l:number,k:number)=>ways.find(w=>w.axis===axis&&w.l===l&&w.k===k)
for(let l=0;l<=old;l++)for(let k=0;k<old;k++)for(const axis of ['v','h'] as Axis[]){
  // The pipes go on to the outer wall.
  if(axis==='v'&&l===old&&k>=mains[1])continue
  const [i0,j0,i1,j1]=axis==='v'?[l-1,k,l,k]:[k,l-1,k,l], a=areaAt(i0,j0), b=areaAt(i1,j1)
  // The passage to Level 2 turns twice.
  const turn=a==='pipes'&&axis==='h'&&(l===20||l===22)
  if(a===b&&!turn)continue
  // The far side of the garden is open to the light, between low sills and lintels.
  if(a==='garden'&&!b&&axis==='h'){
    put(axis,l,k,-thick,.5,'garden')
    put(axis,l,k,3.5,cell+thick,'garden')
    put(axis,l,k,.5,3.5,'garden',3.5)
    if(wayAt(axis,l,k))continue
    put(axis,l,k,.5,3.5,'garden',0,.4)
    block(mid(k),core-.05,3,.1,4)
    continue
  }
  const za=skinAt(i0,j0), zb=skinAt(i1,j1), high=[zoneAt(i0,j0),zoneAt(i1,j1)].some(id=>id&&zones[id].h>height)?tall:height
  const add=(from:number,to:number,y0=0)=>twoFaced.set(put(axis,l,k,from,to,'concrete',y0,high),[axis,za??zb!,zb??za!])
  const way=wayAt(axis,l,k)
  if(!way){add(-thick,cell+thick);continue}
  const [from,to,top]=way.door?[1.25,2.75,2.15]:[.5,3.5,3]
  add(-thick,from)
  add(to,cell+thick)
  add(from,to,top)
}
// The rooms of the outer land, each to the next in the manner of its district.
for(const {axis,l,k,edge} of edges.values()){
  const [i0,j0,i1,j1]=axis==='v'?[l-1,k,l,k]:[k,l-1,k,l], a=skinAt(i0,j0), b=skinAt(i1,j1), side=(l*7+k*3)%2
  const add=(from:number,to:number,y0=0,y1=height)=>twoFaced.set(put(axis,l,k,from,to,'concrete',y0,y1),[axis,a??b!,b??a!])
  if(edge==='wall')add(-thick,cell+thick)
  else if(edge==='stub')side?add(-thick,1.5):add(2.5,cell+thick)
  else if(edge==='low')add(1,3,0,[.6,1,1.4][(l*l+k*k)%3])
  else{
    const [from,to,top]=edge==='door'?[1.25,2.75,2.15]:[.5,3.5,3]
    add(-thick,from)
    add(to,cell+thick)
    add(from,to,top)
  }
}

// The corridors: a maze two metres wide between two metres of concrete, with a
// few rooms hollowed out of it. Two of its columns are three metres wide.
const maze=areas.trails, inMaze=(i:number,j:number)=>within(maze,i,j)
const hollow:Area[]=[[9,1,11,3],[13,5,15,7],[11,4,13,5],[14,0,15,2]], wide=[9,14]
const sameRoom=(i:number,j:number,a:number,b:number)=>hollow.some(r=>within(r,i,j)&&within(r,a,b))
const links=new Set<string>(), linkOf=(i:number,j:number,a:number,b:number)=>a===i?`h${i},${Math.max(b,j)}`:`v${Math.max(a,i)},${j}`
{
  // Two straight ones first: from the door up to a black double door that never
  // opens, and right across along the last row. The maze grows from these.
  const trail:number[][]=[]
  for(let i=8;i<16;i++)trail.push([i,hallRow])
  for(let j=3;j<hallRow;j++)trail.push([9,j])
  const seen=new Set(trail.map(String))
  for(let i=9;i<16;i++)links.add(linkOf(i-1,hallRow,i,hallRow))
  for(let j=3;j<hallRow;j++)links.add(linkOf(9,j,9,j+1))
  // The narrow room with the chairs has its way in at one end.
  const shut=(i:number,j:number,a:number,b:number)=>i===9&&j===3&&b===2||[[i,j,a,b],[a,b,i,j]].some(([p,q,r,s])=>p===14&&q<2&&!(r===14&&s<3))
  while(trail.length){
    const [i,j]=trail[trail.length-1]
    const next=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>inMaze(a,b)&&!seen.has(a+','+b)&&!shut(i,j,a,b))
    if(!next.length){trail.pop();continue}
    const [a,b]=next[Math.floor(rand()*next.length)]
    seen.add(a+','+b)
    links.add(linkOf(i,j,a,b))
    trail.push([a,b])
  }
}
const isOpen=(i:number,j:number,a:number,b:number)=>inMaze(a,b)?links.has(linkOf(i,j,a,b))||sameRoom(i,j,a,b)
  :!!(a===i?wayAt('h',Math.max(b,j),i):wayAt('v',Math.max(a,i),j))
// The faces of the concrete towards the column before a grid line, and after it.
const before0=(i:number)=>line(i)-(wide.includes(i-1)?.5:1), after0=(i:number)=>line(i)+(wide.includes(i)?.5:1)
// Smooth plaster along the round-lit corridor: thin coats laid over the walls.
export const coats:[Slab,Stuff][]=[]
const smooth=(x0:number,x1:number,j:number)=>{
  const z=line(j)+(j===hallRow?1:-1)
  coats.push([[x0,x1,0,height,z-.01,z+.01],'plaster'])
}
for(let i=maze[0];i<=maze[2];i++)for(let j=maze[1];j<=maze[3];j++){
  const x0=Math.max(before0(i),line(maze[0])), x1=Math.min(after0(i),line(maze[2])), z0=Math.max(line(j)-1,line(maze[1])), z1=Math.min(line(j)+1,line(maze[3])), beside=j===hallRow||j===hallRow+1
  if(!sameRoom(i-1,j-1,i,j)||!sameRoom(i-1,j,i,j-1)){
    wall(x0,x1,z0,z1,'white')
    if(beside)smooth(x0,x1,j)
  }
  if(j<maze[3]&&!(inMaze(i,j)?isOpen(i,j,i-1,j):isOpen(i-1,j,i,j)))wall(x0,x1,line(j)+1,line(j)+3,'white')
  if(i<maze[2]&&!(inMaze(i,j)?isOpen(i,j,i,j-1):isOpen(i,j-1,i,j))){
    wall(after0(i),before0(i+1),z0,z1,'white')
    if(beside)smooth(after0(i),before0(i+1),j)
  }
}
// Rooms of the maze with a single way in.
const deadEnds:{i:number,j:number,a:number,b:number}[]=[]
for(let i=maze[0];i<maze[2];i++)for(let j=maze[1];j<hallRow;j++){
  const out=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>isOpen(i,j,a,b))
  if(out.length===1&&!hollow.some(r=>within(r,i,j))&&!wide.includes(i))deadEnds.push({i,j,a:out[0][0],b:out[0][1]})
}

// Pillars 1.2 m thick carry the great hall. Each part of it paints them its own way.
export const pillars:{x:number,z:number,zone:ZoneId}[]=[]
for(let i=2;i<16;i+=2)for(let j=10;j<18;j+=2){
  const x=line(i), z=line(j)
  if(rampAt(x,z,.7)||x>=0&&z>=12)continue
  const zone:ZoneId=x<=-40?'tan':x>=-16&&z>=8&&x<0?'bay':'aquila'
  pillars.push({x,z,zone})
  wall(x-.6,x+.6,z-.6,z+.6,zone,0,3.4)
}
// A fence of ribbed sheet along one side of the drive.
for(const [a,b] of [[-31.4,-24.6],[-23.4,-16.6],[-15.4,-8.6]])wall(a,b,-.1,.1,'ribbed',0,3.3)
// Half stripped pillars at the works, and thick square ones in the garden.
export const stripped:{x:number,z:number}[]=[]
for(const x of [24,32,40])for(const z of [-8,0])stripped.push({x,z})
for(const {x,z} of stripped)wall(x-.5,x+.5,z-.5,z+.5,'works')
export const overgrown:{x:number,z:number}[]=[]
for(const x of [-41,-32,-23])for(const z of [32,41])overgrown.push({x,z})
for(const {x,z} of overgrown)wall(x-1,x+1,z-1,z+1,'garden')
// Walls that are always being built. Each leaves a gap, so nothing gets closed off.
for(let l=8;l<24;l++)for(let k=8;k<24;k++)for(const axis of ['v','h'] as Axis[]){
  const [i,j]=axis==='v'?[l,k]:[k,l], [a,b]=axis==='v'?[l-1,k]:[k,l-1]
  if(!within(areas.works,i,j)||!within(areas.works,a,b)||within(lockerArea,i,j)||within(lockerArea,a,b))continue
  const kind=rand(), side=rand()<.5
  // The middle stays clear, so that one can see how far it goes.
  if(j<13&&i>17&&kind<.45)continue
  if(kind<.3)side?put(axis,l,k,-thick,1.5,'block'):put(axis,l,k,2.5,cell+thick,'block')
  else if(kind<.45)put(axis,l,k,1,3,'block',0,[.6,1,1.4][Math.floor(rand()*3)])
}
// The trader's keep is a white house against the north wall of the hall, without a roof.
const keep={x0:32,x1:47.9,z0:-32,z1:-24,h:3.6}
wall(keep.x0-.1,40.5,keep.z1-.1,keep.z1+.1,'plaster',0,keep.h)
wall(42.5,keep.x1,keep.z1-.1,keep.z1+.1,'plaster',0,keep.h)
wall(40.5,42.5,keep.z1-.1,keep.z1+.1,'plaster',2.4,keep.h)
wall(keep.x0-.1,keep.x0+.1,keep.z0+.1,-30,'plaster',0,keep.h)
wall(keep.x0-.1,keep.x0+.1,-26,keep.z1-.1,'plaster',0,keep.h)
wall(keep.x0-.1,keep.x0+.1,-30,-26,'plaster',2.8,keep.h)

// The ramps, boxed in from the floor of their lowest lane up to the ceiling.
for(const {x,z,up,wide} of ramps){
  const y0=up?0:-4.2, w=(a:number,b:number,c:number,d:number,low=y0,high=height)=>wall(x+a,x+b,z+c,z+d,'white',low,high)
  w(-.1,12.1,-.1,.1)
  w(-.1,12.1,wide-.1,wide+.1)
  w(-.1,10,2.4,2.6)
  if(up){
    w(-.1,.1,2.6,wide)
    w(-.1,.1,.1,2.4,2.7)
    w(11.9,12.1,.1,wide)
  }else{
    w(-.1,.1,.1,wide)
    w(1.9,2.1,.1,2.4)
    w(2,12.1,4.9,5.1)
    w(11.9,12.1,.1,4.9)
    w(11.9,12.1,5.1,wide-.1,2.7)
  }
}
// One old wall is left standing among the works, behind the lagged pillar.
wall(28,36,-12.1,-11.9,'block')
// The lockers have walls of their own, with one door.
for(let k=lockerArea[0];k<lockerArea[2];k++)put('h',lockerArea[1],k,-thick,cell+thick,'plaster')
for(let k=lockerArea[1];k<lockerArea[3];k++){
  if(k===15){
    put('v',lockerArea[0],k,-thick,1.25,'plaster')
    put('v',lockerArea[0],k,2.75,cell+thick,'plaster')
    put('v',lockerArea[0],k,1.25,2.75,'plaster',2.15)
  }else put('v',lockerArea[0],k,-thick,cell+thick,'plaster')
}


// ---- Light. All of it is on one circuit, which src/flicker.ts puts out now and
// then, and the storerooms on another. Green signs, stalls, camps and the
// corridors have their own.
// tube: upright on a wall or pillar. batten: under the ceiling, along x unless
// turned. box: a wide one on rods. spot: a round one let into the ceiling.
export type LampKind='tube'|'batten'|'box'|'spot'|'hang'
export type Lamp={x:number,z:number,y:number,on:boolean,group:number,kind:LampKind,turn?:number,warm?:boolean,steady?:boolean,red?:number,tone?:'warm'|'cold'|'gold',power?:number}
export const lamps:Lamp[]=[]
const lamp=(kind:LampKind,x:number,z:number,y:number,o:Partial<Lamp>={})=>{
  const on=o.on??true
  lamps.push({kind,x,z,y,group:on&&!o.steady?quarter(x,z):-1,...o,on})
}
// The great hall: hardly any light from above. Tubes stand on the pillars, on the
// side of the drive, and on the fence.
for(const {x,z,zone} of pillars){
  if(zone!=='aquila')continue
  if(z<0)lamp('tube',x+.47,z+.62,1.95,{turn:0})
  else if(!z)lamp('tube',x-.62,z,1.95,{turn:-PI/2,on:x>-9})
  else lamp('tube',x+(x<-20?.62:-.62),z,1.95,{turn:x<-20?PI/2:-PI/2})
}
for(const x of [-29.3,-25.6,-19,-12])lamp('tube',x,-.12,1.95,{turn:PI})
for(const x of [-28,-20,-12,-4,4,12])for(const z of [-13.6,-9.9])if(z<-12||x%8)lamp('batten',x,z,3.14,{on:rand()<.5})
for(const [x,z] of [[-10,4],[-2,-4],[8,-4],[14,-4],[14,2],[-26,6],[-18,21],[-29,21],[6,10.6]])lamp('batten',x,z,3.14)
// The part with the wooden ceiling, and in its dark end one lit wall to steer by.
for(const x of [-45.5,-37.5])for(const z of [-13.6,-9.4,-5.2,-1,3,7,11])lamp('batten',x,z,3.12,{on:rand()<.9&&z<11,power:z>6?.7:1.6})
for(const x of [-46.4,-44,-41.6,-39.2])lamp('batten',x,22.9,3.12,{steady:true,power:4})
for(const x of [-13.5,-10,-6,-2.5])for(const z of [10,14.2,21])lamp('batten',x,z,2.95,{on:rand()<.92})
// The columns stand in a dull yellow light from somewhere above them.
for(const x of [-46,-40,-32,-24,-18])for(let z=-46;z<-17;z+=8)if(!(x>-27&&z<-32))lamp('batten',x,z+(x%16?0:4),3.13,{on:rand()<.92,tone:'gold',turn:PI/2,power:2.8})
for(let i=0;i<12;i++)for(let k=0;k<8;k++)lamp('hang',18.2+i*2.6,-46.8+k*1.94,5.5,{on:(i*7+k*5)%37>0,power:.17})
for(const [x,z] of [[20,-29.6],[25,-27.6],[30,-30],[20,-25.4],[25.4,-24.4],[30.4,-25.6],[21.6,-21.4],[26.6,-20],[31.6,-21.6],[36.6,-20.2],[41.6,-21.6],[46.4,-20.2],[25,-17.4],[34,-17.6],[43,-17.6],[36,-28],[40.5,-29.6],[44.6,-27.4]])lamp('box',x,z,5.9,{tone:'warm'})
for(let i=16;i<24;i++)for(let j=8;j<18;j++)if(!within(lockerArea,i,j)&&(i+j)%2)lamp('hang',mid(i),mid(j),3.5,{power:1.35,on:rand()<.86,turn:rand()<.5?PI/2:0})
for(const x of [-45,-37,-28,-19])lamp('batten',x,25.6,3.9,{on:rand()<.6})
for(let x=2;x<46;x+=4)for(const [z,share] of [[28,.3],[36,.62],[44,.5]])lamp('hang',z>28?x:x+2,z,3.05,{on:rand()<share*(1-(z>40?x/70:0))})
for(let x=50;x<78;x+=6)lamp('hang',x,44,3.05,{tone:'warm',power:1.5,turn:x%4?0:PI/2})
// One by each way down to the drains, so that they can be found.
for(const x of [10,30])lamp('batten',x,46.6,3.05,{steady:true,power:1.3,tone:'cold'})
// Something always burns at the near end of the darkest stretch.
lamp('hang',1.4,27.2,3.05,{steady:true,power:2.8,turn:PI/2})
// And one behind the first beam, that only shows the next pillars.
lamp('hang',6.9,26.9,3.05,{steady:true,power:1.3,turn:PI/2})
for(const [x,z] of [[-14,28],[-14,36],[-14,44],[-6,36],[-6,44]])lamp('hang',x,z,3.05)
for(const [x,z] of [[4,15],[4,20.5],[10.4,15],[10.4,20.5]])lamp('hang',x,z,2.9,{tone:'warm',power:2.2})
// One over each end of every lane. They go out while someone passes between storeys.
for(const r of ramps)for(let c=1.25;c<r.wide;c+=2.6)for(const a of r.up?[1.2,6,10.8]:[1.2,3.6,6,8.4,10.8])lamp('batten',r.x+a,r.z+c,3.9)
// Among the lockers it is dim, and never goes dark.
for(let k=0;k<aisles.n;k++)for(const x of [32,36,40,44])lamp('batten',x,aisles.z+3*k,2.93,{steady:true,turn:0})
for(const z of [6,11,17,22])lamp('batten',29.5,z,2.93,{steady:true,turn:PI/2})
// The corridors have their own supply.
for(let i=8;i<16;i++)for(let j=0;j<8;j++){
  if(j===hallRow){for(const s of [-1,1])lamp('spot',mid(i)+s,mid(j),height,{steady:true,warm:true});continue}
  if(i===14&&j<2){if(j)lamp('batten',mid(i)+.5,mid(j)+.6,low-.2,{steady:true,warm:true,power:.75,tone:'cold',turn:PI/2-.12});continue}
  lamp('batten',mid(i)+(i===9?.35:0),mid(j),low-.06,{steady:true,warm:true,power:.62,turn:i===9||i===14?PI/2:rand()<.5?PI/2:0})
}

// ---- What the shared code asks of every level.
export const boxTop=.299, pitDepth=gulletDeep
export const sounds:{kind:SoundKind,x:number,z:number}[]=[]
export const movers:Mover[]=[]
export const furnishings=new T.Group()
// Puddles that are none. Each lies by a wall, off every way through.
export const pits=[{x:-17,z:22.6,r:.95},{x:-46.6,z:-24,r:.9},{x:46.6,z:-18.2,r:.95},{x:17.5,z:14.5,r:1}]
// The landmarks of the outer land, and what the walker meets in them. Halls share
// the line of a wall above their neighbours' ceilings, so each builds its own half.
const outer=plots({
  thick,height,walls,pits,block,
  gap:scene=>scene.arch?[1.5,3]:[.75,2.15],
  wall(p,x0,x1,z0,z1,y0,y1){
    const look=p.scene.look?.[0], own=y0===height, a=p.x-p.w*2, b=p.x+p.w*2, c=p.z-p.d*2, d=p.z+p.d*2
    wall(own?Math.max(x0,a):x0,own?Math.min(x1,b):x1,own?Math.max(z0,c):z0,own?Math.min(z1,d):z1,look==='none'?'concrete':look as Stuff,y0,y1)
  },
  lamp(p,x,z,{kind='hang',y=Math.min(p.h-.9,3.1),turn=0,...o}){lamp(kind,x,z,y,{...o,turn:turn+p.quarter*PI/2})},
  light(){}
})
export const {steep,hazardAt}=outer
export const pitAt=(x:number,z:number,margin=0)=>pits.find(p=>Math.hypot(x-p.x,z-p.z)<p.r-.1+margin)

// Where water stands: all over the great hall, with the tyres that went through
// it, and in a few spots elsewhere. Never in the corridors.
const deeper=[[12.6,-1.2,1.2],[-33.5,-20,1.3],[-43,-30,1.1],[20,-12,1.6],[36,4,1.3],[4,27,.9],[27,29.5,.7],[12,35.5,1],[-4,44.5,.8],[24,43.5,1.1],[-10,29,1.2]]
// How polished the floors of the landmarks are.
const shine:Record<string,number>={tilefloor:.5,slab:.14,dark:.22,frost:.4}
export const wetness=wetSheet(half,(x,z)=>{
  const zone=zoneAt(bin(x),bin(z))
  if(rampAt(x,z,.2)||zone==='trails'||!zone||zone==='quarter')return 0
  let s=zone==='drains'?.42:zone==='yard'?.36:zone==='frame'?.24:0
  for(const [a,b,r] of deeper)s=Math.max(s,.78-.45*Math.hypot(x-a,z-b)/r)
  // Less of it where the drive is worn, more along the pillars.
  if(zone==='aquila')s=Math.max(s,.46+.13*Math.cos((z+8)*PI/4)-(z>-6.4&&z<-1?.09:0))
  return s
},(x,z)=>{
  const bend=-3.4+.55*Math.sin(x*.16)+.012*(x+8)
  return Math.min(...[-.95,.75].map(o=>Math.abs(z-bend-o)*4.4),...[-.6,.9].map(o=>Math.abs(z+2.2-.35*(x+31)-o)*4.8))
},(x,z)=>{
  const zone=zoneAt(bin(x),bin(z))
  return zone==='bay'?.5:zone==='tan'?.2:zone==='trails'&&bin(z)===hallRow?.1:zone==='stores'||zone==='lockers'?.1:zone==='pipes'?.12:zone==='quarter'?.15:placeAt(bin(x),bin(z))?shine[placeAt(bin(x),bin(z))!.scene.look?.[1]??'']??0:0
})
export const inWater=(x:number,z:number)=>waterAt(wetness,half,x,z)||outer.inPool(x,z)

// ---- Furnishing.
const g=furnishings
// Something at a spot, with the square to walk around it.
const set=(x:number,z:number,turn:number,make:(g:T.Group)=>void,w=0,d=w,h=1)=>{
  make(at(g,x,z,turn))
  if(w)block(x,z,w,d,h)
}
const note=(x:number,y:number,z:number,turn:number,words:[string,string],w=.5,h=.34)=>sign(at(g,x,z,turn),words,w,h,0,y,.006,{written:true,tilt:0})
const board=(x:number,y:number,z:number,turn:number,words:[string,string],w:number,h:number,bg='#2e3b45',fg='#e9e6d2')=>{
  sign(at(g,x,z,turn),words,w,h,0,y,.02,{bg,fg})
}
const white=paint(0xd9d8d0,.75,0,0,'stone'), yellow=paint(0xc39a28,.7,0,0,'stone'), black=paint(0x1c1b19,.7,0,0,'stone')
// A line on the floor from one spot to another.
const mark=(x0:number,z0:number,x1:number,z1:number,mat:T.Material=white,w=.1)=>box(g,mat,(x0+x1)/2,.002,(z0+z1)/2,Math.hypot(x1-x0,z1-z0),.004,w,0,-Math.atan2(z1-z0,x1-x0))
const arrow=(x:number,z:number,turn:number,mat:T.Material=yellow,s=1)=>{
  const p=at(g,x,z,turn)
  box(p,mat,0,.002,.35*s,.16*s,.004,1.3*s)
  for(const q of [-1,1])box(p,mat,q*.17*s,.002,1.02*s,.15*s,.004,.6*s,0,-q*.6)
}

// A green light over each door to the corridors, on both sides. It never goes out.
for(const {axis,l,k,door} of ways){
  const x=axis==='v'?line(l):mid(k), z=axis==='v'?mid(k):line(l)
  for(const s of [-1,1]){
    const p=at(g,axis==='v'?x+s*thick:x,axis==='v'?z:z+s*thick,axis==='v'?s*PI/2:s>0?0:PI)
    const [w,h]=door?[1.5,2.15]:[3,3], trim=paint(door?0x59605c:0xb59a3c,.55,.3)
    for(const q of [-1,1])box(p,trim,q*(w/2+.04),h/2,.02,.1,h,.06)
    box(p,trim,0,h+.04,.02,w+.18,.1,.06)
    if(!door)continue
    box(p,paint(0x18a04c,.4,0,5),0,2.39,.07,.74,.24,.06)
    const pale=paint(0xe8fff0,.4,0,14)
    // Somebody running for a way out.
    for(const [a,b,c,d,turn] of [[.02,.055,.045,.045,0],[-.005,0,.035,.09,-.3],[-.05,-.055,.08,.025,.5],[.04,-.055,.08,.025,-.7],[.05,.015,.07,.02,.4],[-.05,.02,.07,.02,.3],[.24,0,.09,.16,0]])
      box(p,pale,a,2.39+b,.102,c,d,.006,0,0,turn)
    // One of the two leaves stands open.
    if(s>0){
      const leaf=at(p,-.73,.06,-1.75)
      box(leaf,paint(0x6b7672,.55,.3),.36,1.05,0,.72,2.06,.05)
      box(leaf,steel(),.36,1.02,.05,.6,.05,.04)
    }
  }
}

// ---- Aquila: a car park that has been wet for years. Flaking white pillars
// under flat caps, thin white pipes crossing under the ceiling.
const sides=[[0,1,0],[1,0,PI/2],[0,-1,PI],[-1,0,-PI/2]]
pillars.forEach(({x,z,zone},n)=>{
  const number=String(n+1).padStart(2,'0')
  if(zone==='aquila'){
    for(const [w,y] of [[2.5,3.13],[2.2,3.02]])box(g,paint(0x8d918f,.85,0,0,'stone'),x,y,z,w,.12,w)
    for(const s of [-1,1])for(const [a,b] of [[.6,s*.6],[-.6,s*.6]])box(g,yellow,x+a,.62,z+b,.05,1.05,.05)
    for(const [dx,dz,turn] of sides)if(dx)sign(at(g,x+dx*.601,z+dz*.601,turn),['F','F'],.16,.26,dz?.2:.12,2.3,.002,{bg:'#d3d5d1',fg:'#1b1c1b'})
  }else if(zone==='tan'){
    box(g,paint(0x6a6c70,.6,0,0,'stone'),x,.13,z,1.212,.26,1.212)
    for(const [dx,dz,turn] of sides)sign(at(g,x+dx*.601,z+dz*.601,turn),[String(20+n),String(20+n)],.3,.2,0,1.75,.002,{bg:'#a98f77',fg:'#6b5c50'})
  }else{
    box(g,paint(0x6a1f2c,.6,0,0,'stone'),x,2.95,z,1.212,.72,1.212)
    for(const a of [-1,1])for(const b of [-1,1])for(let k=0;k<6;k++)box(g,k%2?black:yellow,x+a*.58,.13+k*.2,z+b*.58,.09,.2,.09)
    for(const [dx,dz,turn] of sides)sign(at(g,x+dx*.6065,z+dz*.6065,turn),[number,number],.5,.34,0,2.92,.002,{bg:'#6a1f2c',fg:'#8f3f4a'})
  }
  if(zone!=='aquila'||rand()<.6)return
  // Crates lean on some of them, away from the drive.
  const [dx,dz]=z<0?[0,-1]:z?[0,1]:[1,0]
  if(!z||rampAt(x+dx*1.3,z+dz*1.3,.8))return
  set(x+dx*1.3,z+dz*1.3,0,p=>{stack(p,rand)},1.2,1.2,1.6)
})
for(const [z,o] of [[-6.6,0],[-4.6,.5]])sprinklers(g,[-32,2.98,z],[15.8,2.98,z+o],3.2,0xc2c5c2)
for(const x of [-29,-23.5,-18,-12.5,-7])sprinklers(g,[x,3.04,-15.8],[x,3.04,-.2],3.2,0xb4b7b4,.026)
// Two fat ones from one corner to the other.
for(const o of [0,.42])duct(g,[[-32,2.94,-11.5-o],[-19,2.94,-3.4-o],[4,2.94,-3.2-o]],.062,0xb9bdba,2.6)
sprinklers(g,[-31.8,2.6,-.24],[-8.6,2.6,-.24],0,0x9da09c,.02)
sprinklers(g,[-31.8,2.72,-.2],[-8.6,2.72,-.2],0,0x8a4a32,.018)
{
  // The end of an old ramp, that goes up into the wall beside the drive.
  const shape=new T.Shape(([[-27.4,0],[-13,0],[-13,1.75],[-27.4,.55]] as const).map(([x,y])=>new T.Vector2(x,y)))
  g.add(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false}).translate(0,0,-12.9),paint(0x77756d,.88,0,0,'stone')))
  block(-20.2,-12.75,14.4,.3,1.2)
}
note(-15.39,1.55,8,PI/2,['看不到的箱子\n會自己不見。\n需要的先拿。','Crates vanish when\nnobody looks. Take\nwhat you need.'])
note(-7.39,1.55,0,PI/2,['燈全滅的時候：\n不要跑，不要出聲，\n往綠燈走','When all the lamps go:\ndo not run, stay quiet,\nwalk to a green light'])
note(-8.61,1.5,16,-PI/2,['跟著管子走。\n管子越多就越近','Follow the pipes.\nMore pipes, nearer.'])
note(-24,1.5,.61,0,['積水不要喝','Do not drink\nfrom the puddles'])
note(-16.61,1.5,-8,-PI/2,['我走了十分鐘，\n還在這根柱子旁邊。\n下一步就到底了。','Ten minutes on, and still\nat this pillar. One more\nstep and I was at the end.'],.6,.4)
board(-10,3.45,23.86,PI,['▲ 管線通道','▲ PIPEWAY'],1.9,.36)
// The storey stands on some pillars too, on wheels that turn like the counters.
const wheel=(x:number,y:number,z:number,turn:number,i:number)=>movers.push({x,y,z,turn,make:numeral,update(p,_t,_me,_view,dt){
  const to=Math.floor(storey/10**(3-i))%10*PI/5, roll=p.children[0].rotation
  roll.x+=Math.atan2(Math.sin(to-roll.x),Math.cos(to-roll.x))*(1-Math.exp(-3*dt))
}})
for(const [x,z,dx,dz] of [[-24,-8,0,1],[-8,-8,0,1],[8,-8,0,1],[-40,8,1,0]]){
  const turn=dx?PI/2:0
  for(let i=0;i<4;i++)wheel(x+dx*.3+dz*((i-1.5)*.22-.12),1.45,z+dz*.3-dx*(i-1.5)*.22,turn,i)
  sign(at(g,x+dx*.601,z+dz*.601,turn),['樓層','STOREY'],.5,.16,dz*-.12,1.68,.002,{bg:'#d3d5d1',fg:'#1b1c1b'})
}

// ---- The part after another picture: a ceiling of boards, tan pillars, black
// pipes and silver ducts, a smooth floor with a white line here and there.
duct(g,[[-47.8,2.72,-2],[-32.2,2.72,1.5]],.24,0xa7abaa)
duct(g,[[-47.8,2.7,10.5],[-32.2,2.7,10.5]],.27,0xa7abaa)
duct(g,[[-47.8,2.86,-9.6],[-40.5,2.86,-3],[-33,2.86,6]],.1,0x141516,1.6)
duct(g,[[-47.8,2.9,5.2],[-32.2,2.9,3.6]],.075,0x141516,1.8)
duct(g,[[-36.4,2.86,2],[-36.4,2.3,2.05],[-36.6,2.3,7]],.09,0x141516)
for(let z=-2.6;z<14;z+=2.6)mark(-47.8,z,-42.9,z)
mark(-36,-3,-36,14)
mark(-33.2,-3,-33.2,14)
set(-45.05,3.9,PI/2,p=>{sedan(p,()=>-2.5)},4.6,2,1.4)
set(-45.05,9.1,PI/2,p=>{sedan(p,()=>-2.5,0x23405e)},4.6,2,1.4)
// Two came out of a wall, or never got all the way in: white in the bay, and
// black at the end of the nave, where an altar would be.
const stuck=(x:number,z:number,turn:number,back:number,color:number)=>{
  const p=at(g,x,z,turn), own=random(Math.round(x*z)), l=1.95+back, c=.975-back/2
  sedan(p,()=>-back,color)
  for(const s of [-1,1])cracks(at(p,s*.95,-back,0,.75),.8,own)
  block(x+Math.sin(turn)*c,z+Math.cos(turn)*c,turn?l:2,turn?2:l,1.4)
}
stuck(-47,.9,PI/2,.9,0xc9cac4)
stuck(-32,-46.9,0,1,0x15171a)
for(const [x,z] of [[-47.4,12.6],[-47.4,13.3],[-46.8,12.9]])set(x,z,0,p=>{drum(p,[0x3d5a6b,0x8a3a28,0x3d5a6b][Math.round(z*10)%3])},.6)

// One lit wall of blocks in the dark, a table under it: people steer by such places.
coats.push([[-47.9,-32.6,0,3.2,23.88,23.9],'block'])
for(const [y,r] of [[2.35,.05],[2.12,.05],[1.86,.04]] as const)sprinklers(g,[-47.6,y,23.76],[-33,y,23.76],0,0xc4c7c3,r)
for(const x of [-46.4,-34.4])rod(g,paint(0xc4c7c3,.45,.3,0,'metal'),x,0,23.74,x,3.2,23.74,.05,10)
set(-43.6,21.9,0,p=>{foldingTable(p)},1.9,.8,.8)
for(const [x,z,turn] of [[-44.2,21.2,0],[-43.5,21.1,.1],[-42.9,21.2,-.1],[-42.3,22,-PI/2]])foldingChair(at(g,x,z,turn))
for(let i=0;i<5;i++)rod(g,paint(0xe8e2cf,.25,0),-44.2+i*.16,.75,22.05,-44.2+i*.16,.95,22.05,.034,10)
note(-41,1.5,23.86,PI,['這面牆的燈不會滅。\n走散了就到這裡等。','The lamps at this wall stay lit.\nIf we lose each other, wait here.'],.7,.36)
landmark(at(g,-37.4,23.86,PI),1.5)
set(-46.5,18.6,.2,p=>{for(let i=0;i<9;i++)box(p,paint(0x8f8d84,.8,0,0,'wood'),0,.06+i*.1,0,1.3,.06,1)},1.4,1.1,1)

// ---- The part with red-topped pillars and a dark, polished floor.
for(const [z,color] of [[9.6,0xb8562a],[11.3,0x2f6a4a],[13,0x9a2a22],[18.6,0x9a2a22],[20.3,0xb8562a]])sprinklers(g,[-18.8,2.82,z],[-.2,2.82,z],3.3,color,.045,3.6)
duct(g,[[-15,2.95,12.4],[-9.5,2.95,12.4],[-8.2,2.6,14.1],[-6,2.6,14.1]],.09,0xb8562a)
for(const z of [10,21])for(const s of [-.2,.2])box(g,steel(),-8,3.02,z+s,15.6,.03,.04)
for(const [x,z,turn] of [[-12,11,PI/2],[-4.5,11,PI/2],[-11.5,20.6,-PI/2],[-4,19,PI]])arrow(x,z,turn)
for(const [a,b,c,d] of [[-15.5,13,-1,13],[-15.5,18.4,-1,18.4],[-13,8.6,-13,13]])mark(a,b,c,d,yellow,.12)
for(const [x,z,turn] of [[-3,14.6,0],[-5,17.3,0]])set(x,z,turn,p=>{
  const red=paint(0xb3281e,.5,0,0,'plastic')
  slab(p,red,0,.42,0,1.7,.72,.34,.09)
  for(const s of [-.5,.5])box(p,paint(0x8a1c14,.6,0),s,.06,0,.4,.12,.5)
  slab(p,red,0,.8,0,1.5,.12,.2,.04)
},1.8,.5,.9)
extinguisher(at(g,-8,16.6))
extinguisher(at(g,-8,8.6))

// Alpha Base: barriers round the corner of the hall, and a place to sleep.
for(const [x,z,turn] of [[-46,-4,0],[-42,-4,0],[-34,-4,0],[-32,-14,PI/2],[-32,-6,PI/2]])
  set(x,z,turn,p=>jersey(p),turn?.62:3.6,turn?3.6:.62,1)
flag(at(g,-45,-15.9),2.2,1.5,2.1)
flag(at(g,-47.88,-9,PI/2),2.2,1.5,2.1)
board(-32,.62,-14,PI/2,['Alpha 基地 · 新來的人請進','ALPHA BASE · NEWCOMERS WELCOME'],2.6,.3)
set(-41.5,-12.6,0,p=>{
  table(p,2.6,1.1)
  picture(at(p,-.35,0,.1),1.3,.8,0,.75,0,(c,W,H)=>{
    c.fillStyle='#d8d2ba'
    c.fillRect(0,0,W,H)
    c.strokeStyle='#4b5a63'
    c.lineWidth=5
    const k=Math.min(W,H)/26, x0=(W-24*k)/2
    for(const [i0,j0,i1,j1] of Object.values(areas))c.strokeRect(x0+i0*k,k+j0*k,(i1-i0)*k,(j1-j0)*k)
    c.strokeStyle='#a03222'
    c.beginPath()
    for(const [i,j] of [[4.4,11.2],[11.4,11.4],[11.4,14],[9.5,17],[9.5,19],[23,19],[23,21],[8.5,21],[8.5,23],[23.5,23]])c.lineTo(x0+i*k,k+j*k)
    c.stroke()
  },{tilt:-PI/2})
  // The radio, and a lamp.
  slab(p,paint(0x3d4637,.6,.2),-1.05,.86,-.2,.36,.24,.2,.02)
  rod(p,dark(),-1.18,.98,-.25,-1.18,1.5,-.25,.004,5)
  for(let i=0;i<3;i++)rod(p,steel(),-1.13+i*.08,.9,-.1,-1.13+i*.08,.9,-.08,.018,12)
},2.7,1.2,.8)
sign(at(g,-41.5,-12),['水可以拿走，瓶子請還回來','Take the water. Please return the bottle.'],.9,.14,0,.66,.03)
for(const x of [-42.2,-40.9])officeChair(g,x,-13.6,PI,0x4a5560)
for(let i=0;i<4;i++)set(-47.6+i*.5,-15.6,0,p=>cabinet(p,4,0x5a6a6c),.5,.62,1.4)
for(const z of [-13.2,-6.4])set(-46.8,z,0,p=>bed(p,.9,0x5a6b58),1,2.1,.7)
set(-36.8,-15.2,0,p=>{
  for(const x of [-1,1])rod(p,steel(),x,0,0,x,1.7,0,.022)
  rod(p,steel(),-1,1.7,0,1,1.7,0,.018)
  for(let i=0;i<3;i++)coat(at(p,(i-1)*.62,0,.25,1.62))
},2.1,.5,1.8)
for(const [x,z] of [[-34,-15],[-43.5,-5.4]])set(x,z,0,p=>floorLamp(p,1.7,7),.4,.4,1.7)
set(-37.6,-5.6,0,p=>{
  crate(p,1.1,.7,.9)
  for(let i=0;i<8;i++)rod(p,paint(0xe8e2cf,.25,0),-.36+i%4*.24,.7,-.15+Math.floor(i/4)*.3,-.36+i%4*.24,.9,-.15+Math.floor(i/4)*.3,.036,10)
  sign(p,['口糧','RATIONS'],.5,.2,0,.36,.463,{bg:'#a6804f'})
},1.2,1,.9)

// ---- The gates say what lies behind them.
const names:[number,number,number,[string,string]][]=[
  [-26,-15.88,0,['哥德段','GOTHIC']],[-18,-15.88,0,['哥德段','GOTHIC']],[15.88,-6,-PI/2,['銜尾段','OUROBOROS']],[15.88,22,-PI/2,['銜尾段','OUROBOROS']],
  [-30,23.88,PI,['花園段','GARDEN']],[-22,23.88,PI,['花園段','GARDEN']],[26,-16.12,PI,['銜尾段','OUROBOROS']],[38,-16.12,PI,['銜尾段','OUROBOROS']],
  [26,-15.88,0,['躍金段','GILD']],[38,-15.88,0,['躍金段','GILD']],[16.12,-6,PI/2,['天鷹段','AQUILA']],[16.12,22,PI/2,['傳說段','LEGEND']],
  [-26,-16.12,PI,['天鷹段','AQUILA']],[-18,-16.12,PI,['天鷹段','AQUILA']],[-30,24.12,0,['天鷹段','AQUILA']],[-22,24.12,0,['天鷹段','AQUILA']],
  [-.12,22,-PI/2,['傳說段','LEGEND']],[.12,22,PI/2,['天鷹段','AQUILA']],[22,-31.88,0,['庫房','STOREROOMS']],[30,-31.88,0,['庫房','STOREROOMS']],[22,-32.12,PI,['躍金段','GILD']],[30,-32.12,PI,['躍金段','GILD']]
]
for(const [x,z,turn,words] of names)board(x,3.1,z,turn,words,1.9,.3)

// ---- The ramps: rails along their lanes, and which storey this is.
const chrome=paint(0xb59a3c,.5,.4)
for(const {x,z,up,wide} of ramps){
  for(let c=0;c<wide;c+=2.5)for(const s of [.2,(c<5?2.5:3)-.2]){
    const y=(a:number)=>groundAt(x+a,z+c+.5)+.92
    rod(g,chrome,x+2.1,y(2.1),z+c+s,x+9.9,y(9.9),z+c+s,.022)
    for(const a of [2.3,4.8,7.3,9.7])rod(g,chrome,x+a,y(a),z+c+s,x+a,y(a),z+c+(s<1?.1:s+.1),.014,6)
  }
  const face=up?-1:1, mouth=at(g,x+(up?-.1:12.1),z+(up?1.25:6.5),face*PI/2)
  counter(at(mouth,0,0,0,3.4))
  sign(mouth,up?['▲ 往上一層','▲ ONE STOREY UP']:['▼ 往下一層','▼ ONE STOREY DOWN'],1.5,.24,0,2.86,.02,{bg:'#2e3b45',fg:'#e9e6d2'})
  // The four figures of the storey. They roll over to the next one.
  for(let i=0;i<4;i++)wheel(x+(up?-.32:12.32),3.4,z+(up?1.25:6.5)-face*(i-1.5)*.22,face*PI/2,i)
}
{
  // On the last storey the flight up is shut off by the door to the top.
  const x=upward.x+11, z=upward.z+2.5, shut=block(x,z,2,.3)
  shut.off=storey!==lastStorey
  movers.push({x,y:flight,z,turn:PI,make(p){
    ironDoor(at(p,0,.02),0x4a4f50,1.5)
    for(const s of [-1,1])box(p,rust(),s*.92,1.35,0,.3,2.7,.2)
    box(p,rust(),0,2.46,0,1.6,.48,.2)
    sign(p,['頂層','TOP'],.7,.26,0,2.46,.11,{bg:'#c39a28',fg:'#24221e'})
  },update(p){p.visible=!(shut.off=storey!==lastStorey)}})
}
note(-.11,1.5,7.6,-PI/2,['每一層都長一樣。\n看數字，不要看牆。','Every storey is the same.\nTrust the number,\nnot the walls.'],.6,.4)

// ---- Signs that lie. The green lamps never do.
for(const [x,z,turn,zh,en] of [[-26,23.88,PI,'出口','EXIT'],[-47.88,-40,PI/2,'◀ 出口','◀ EXIT'],[15.88,4,-PI/2,'出口 ▶','EXIT ▶'],[30,-16.12,PI,'出口','EXIT'],[33,3.88,PI,'安全出口 ▶','WAY OUT ▶']] as const)
  board(x,2.5,z,turn,[zh,en],1.5,.4,'#24508a','#f2f4f0')
// Arrows on the floor, up to the bare wall under the first one.
for(let z=18.4;z<23;z+=1.5)for(const s of [-1,1])box(g,yellow,-26+s*.13,.002,z,.09,.004,.44,0,-s*.7)
note(-27.2,1.5,23.89,PI,['我走到底了。\n這裡從來沒有門。','I followed it to the end.\nThere was never a door.'])

// ---- Puddles that swallow. They pull the concrete round them apart.
{
  const own=random(77)
  for(const {x,z,r} of pits){
    gullet(at(g,x,z),r)
    sounds.push({kind:'gurgle',x,z})
    // On the wall it lies by, and on the floor all round.
    const near=[[-core+thick,z,PI/2],[core-thick,z,-PI/2],[16+thick,z,PI/2],[x,24-thick,PI]].reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b)
    cracks(at(g,near[0],near[1],near[2],.9),2.4,own,0,9)
    const round=at(g,x,z,0,.001)
    round.rotation.x=-PI/2
    cracks(round,.75,own,r,14)
  }
  note(-14.7,1.5,23.89,PI,['會滴水的是水窪。\n會吞口水的不是。','Puddles drip.\nThis one swallows.'])
  // Bars left bare in walls and pillars.
  for(const {x,z,zone} of pillars)if(zone==='aquila'&&own()<.5){
    const s=own()<.5?-1:1
    rebar(at(g,x+s*.601,z+(own()-.5)*.5,s*PI/2,1.2+own()),own)
  }
  for(const [x,z,turn] of [[-20,23.89,PI],[15.89,1,-PI/2],[16.11,10.5,PI/2],[47.89,-5,-PI/2],[21.5,-15.89,0],[-47.89,-20,PI/2],[-15.89,40,PI/2],[-6,24.11,0],[-10,-15.89,0]])
    rebar(at(g,x,z,turn,.5+1.6*own()),own,4+Math.floor(own()*4))
}

// ---- The lockers. They were here before anyone was: rows of roller doors, and
// in front of them the tall ones that everybody has heard about.
{
  const {x0,x1,z,n}=aisles, count=14, w=(x1-x0)/count
  for(let k=0;k<=n;k++){
    const at0=z-1.5+3*k
    if(k<n)units(at(g,x0,at0+.5),count,w,3,k*40+101)
    if(k)units(at(g,x1,at0-.5,PI),count,w,3,k*40+81)
    box(g,paint(0x8f9a96,.5,.1,0,'metal'),(x0+x1)/2,1.5,at0,x1-x0,3,.94)
    block((x0+x1)/2,at0,x1-x0,1,3)
  }
  const beam=paint(0x1a2f30,.55,.4,0,'metal')
  for(let k=0;k<n;k++){
    // Frames across the aisle, one behind the other as far as one can see.
    for(let x=x0+1.2;x<x1;x+=w*2)box(g,beam,x,2.78,z+3*k,.18,.3,2)
    for(let x=x0+1.2;x<x1-2.5;x+=w*2)rod(g,beam,x,2.9,z+3*k-1,x+w*2,2.9,z+3*k+1,.02,6)
    ironDoor(at(g,x1,z+3*k,-PI/2),0x2a3a3a)
    // Which one it is stands only at its head, out of sight from within.
    const name='L-'+(k*317+190)
    sign(at(g,x0-.022,z+3*k+1.5,-PI/2),[name,name],.62,.24,0,1.7,0,{bg:'#8f9a94',fg:'#24221e'})
  }
  lockers(at(g,28.6,8.2,PI/2),8)
  block(28.6,6.4,1,3.7,2.1)
  board(27.89,2.5,14,-PI/2,['儲物櫃','LOCKERS'],1.3,.3)
  note(28.11,1.5,17,PI/2,['1908 年就有人\n記下這些櫃子。\n全都沒鎖，全都是空的。','These were first noted\nin 1908. None is locked.\nAll are empty.'],.6,.42)
  set(28.75,22.8,0,p=>{stack(p,rand)},1.2,1.2,1.6)
  board(28.11,2.3,20,PI/2,['M.E.G. 器材 · 用完請歸位','M.E.G. GEAR · PLEASE RETURN'],1.5,.2)
}

// ---- Gild: a high white hall on rusty steel, and more crates than anywhere else.
const iron=paint(0x957a62,.8,.15,0,'metal'), beamAt=(x0:number,x1:number,z0:number,z1:number,y:number,h=.42)=>{
  const [w,d]=[x1-x0,z1-z0], along=w>d
  box(g,iron,(x0+x1)/2,y,(z0+z1)/2,along?w:.05,h,along?.05:d)
  for(const s of [-1,1])box(g,iron,(x0+x1)/2,y+s*h/2,(z0+z1)/2,along?w:.3,.045,along?.3:d)
}
// They go off in a line, as far as the end of the hall.
for(const x of [20,28,36,44])for(const z of [-23]){
  box(g,iron,x,3.1,z,.06,6.2,.34)
  for(const s of [-1,1])box(g,iron,x,3.1,z+s*.17,.36,6.2,.04)
  block(x,z,.45,.45,6)
}
beamAt(16.1,47.9,-23,-23,6)
for(let x=18;x<48;x+=5)beamAt(x,x,-31.9,-16.1,6.85,.34)
for(let z=-31;z<-16;z+=1.9)box(g,paint(0x3a2f26,.85,.2,0,'metal'),32,7.25,z,31.8,.16,.07)
for(const o of [0,1.25])duct(g,[[16.2,6.55,-21.4+o],[47.8,6.55,-20.6+o]],.42,0x8f928c,1.6)
duct(g,[[25,6.5,-21.4],[25,5.7,-22.2],[21.4,5.5,-22.2]],.3,0x8f928c)
for(const [a,b] of [[-29,-24.5],[-18.6,-17.6]])sprinklers(g,[16.2,5.7,a],[47.8,5.7,b],7,0x2c2a28,.03,4)
for(const x of [22,27.5])rod(g,dark(),x,6,-23,x,4.2,-23.3,.02)
// The keep: stalls behind white walls, and one dark double door.
for(const [x,z,turn,color,fill] of [[36,-30.3,0,0xb98a2c,'bottles'],[43.5,-30.3,0,0x8c4a2a,'boxes'],[36,-25.5,PI,0x6a6f3a,'books'],[45.6,-25.5,PI,0xb98a2c,'boxes']] as [number,number,number,number,'bottles'|'boxes'|'books'][])
  set(x,z,turn,p=>{
    stall(p,color)
    shelf(at(p,0,-.8),2.6,1.9,rand,fill)
  },3.2,2.2,2.4)
for(const z of [-31,-28,-25])bulbs({g},32.2,z,47.8,z,3.3)
board(31.88,3.2,-28,-PI/2,['商人堡 · 以物易物，概不賒欠','TRADER’S KEEP · GOODS FOR GOODS, NO CREDIT'],3.8,.42,'#8a6a1e','#fff2cf')
doubleDoor(at(g,36.4,-23.88),0x141210,1.9,2.2,0x5a4636)
for(const s of [-1,1])box(g,paint(0x2a1a12,.6,.1,0,'wood'),41.5+s*1.5,1.2,-23.8,.95,2.4,.05,0,s*.12)
// The floor by the way in is bare, but for one patch laid later.
for(const [x,z,w,d] of [[33,-19.4,17,4.4],[41,-21.8,9,1.6]])box(g,paint(0x8d9084,.8,0,0,'stone'),x,.001,z,w,.002,d)
set(26.2,-31.1,0,p=>{rack(p,2.8,rand)},2.9,1.1,3.2)
for(const [x,z] of [[17,-26.9],[17,-25.6],[18.4,-26.6],[33.7,-17.1],[43.9,-17],[42.4,-17.1],[46.9,-22.9],[45.4,-23],[46.9,-21.3],[46.9,-30.9],[40,-31],[41.4,-31.1]])set(x,z,0,p=>{stack(p,rand)},1.2,1.2,1.6)
note(16.12,1.5,-23.6,PI/2,['杏仁水 2 瓶\n換一雙乾襪子','Two almond waters\nfor one pair of dry socks'])

// ---- The storerooms: twice as high, hot, and empty but for one truck.
for(const x of [33,37.4])rollDoor(at(g,x,thick-core),2.4,2.8)
for(const x of [26,34.8,39.2,43.6])rollDoor(at(g,x,-32.1,PI),3,3.4)
set(18.6,-32.5,PI,p=>truck(p))
block(18.6,-35.3,2.4,5.6,2.8)
note(19.68,1.5,-34.4,PI/2,['鑰匙在裡面，油是滿的。\n它就是不走。','Keys inside, tank full.\nIt will not go.'],.4,.26)
for(let i=0;i<12;i++){
  const x=16.9+i*2.6, web=paint(0x4a4b48,.7,.3,0,'metal')
  for(const y of [5.75,6.28])box(g,web,x,y,-40,.09,.09,15.8)
  for(let k=0;k<14;k++)rod(g,web,x,k%2?5.75:6.28,-47.9+k*1.128,x,k%2?6.28:5.75,-46.77+k*1.128,.022,5)
}
for(const z of [-47.86,-32.14])for(let x=17;x<48;x+=2.35)box(g,paint(0x8f918c,.6,.3,0,'metal'),x,5,z,.16,2.8,.1)
// The far wall is bare and white up to the sheet.
for(let z=-46.4;z<-33;z+=2.4)box(g,paint(0x8f918c,.6,.3,0,'metal'),47.86,5,z,.1,2.8,.16)
box(g,paint(0xa3281e,.55,.1,0,'metal'),29.4,1.8,-47.8,.24,3.6,.2)
;[0x6b4327,0xc98a94,0xd8d6cc].forEach((color,i)=>door(at(g,16.12,-46+i*2.4,PI/2),color))
thermometer(at(g,16.1,-39.4,PI/2,2.4),'34°C')
for(const [x,z] of [[47,-46.9],[47,-33],[24.6,-47]])set(x,z,0,p=>{rand();crate(p,.95,.85,.95)},1,1,.9)

// ---- Gothic: rows of round columns that open like trumpets into the ceiling.
export const columns:{x:number,z:number}[]=[]
for(const x of [-44,-36,-28,-20])for(let z=-44;z<-17;z+=4)if(!(x===-20&&z<-31)&&!(x===-44&&z===-24))columns.push({x,z})
for(const {x,z} of columns)block(x,z,.72,.72)
// Bays between the rows, that no car stands in.
for(const x of [-40,-32])for(let z=-42;z<-18;z+=2.7)mark(x-2.4,z,x+2.4,z,white,.09)
for(let z=-29;z<-18;z+=2.7)mark(-26.2,z,-21.8,z,white,.09)
for(const [x,z] of [[-46.8,-46],[-46.9,-41.5]])set(x,z,PI/2,p=>{rack(p,2.8,rand)},1.1,2.9,3)
for(const [x,z] of [[-46.9,-38],[-40.4,-46.9],[-24.4,-46.8]])set(x,z,0,p=>{stack(p,rand)},1.2,1.2,1.6)
note(-35.62,1.35,-24,PI/2,['這裡的鐘聲\n找不到鐘','You can hear the bell.\nThere is no bell.'],.34,.24)
// The medical post is an army tent.
{
  const w=8.4, d=9, x=-21.2, z=-38.5
  armyTent(at(g,x,z),w,d)
  for(const s of [-1,1])block(x+s*w/2,z,.2,d,2)
  block(x,z-d/2,w,.2,2)
  for(const [a,b,turn,color] of [[-3.5,-2.6,0,0xa6c4aa],[-3.5,.2,0,0xa6c4aa],[-1.6,-3.9,PI/2,0xa6c4aa],[3.5,-2.4,0,0x4c6450],[3.5,0,0,0x4c6450],[-.4,-1.2,PI/2,0xaccab0]])
    set(x+a,z+b,turn,p=>cot(p,color),turn?2:.75,turn?.75:2,.5)
  set(x+1.2,z-3.6,-.2,p=>standFan(p),.5,.5,1.8)
  for(const [a,b] of [[-2.6,3.8],[2.6,3.8]])floorLamp(at(g,x+a,z+b),1.7,5,0xfff0c8)
  for(let i=0;i<2;i++)set(x+3.8,z+2.2+i*.55,-PI/2,p=>cabinet(p,4,0xb9beb6),.62,.5,1.4)
  set(x-3.4,z+2.6,PI/2,p=>{
    table(p,1.7,.7,.85,paint(0xc9cbc4,.4,.3))
    for(let i=0;i<9;i++)rod(p,paint([0x9db8a8,0xb8a56a,0x7f9aa8][i%3],.15,0),-.75+i*.13,.85,-.15+(i%2)*.16,-.75+i*.13,1+.03*(i%4),-.15+(i%2)*.16,.035,12)
  },.8,1.8,.9)
  board(x,2.55,z+d/2+.06,0,['希波克拉底醫療站','HIPPOCRATES MEDICAL POST'],2.4,.3,'#e4e6de','#2c6a4a')
}

// ---- Legend: a room of lacquered wood three hundred years old, that neon and
// coloured cable are eating.
{
  const [x0,x1,z0,z1]=[.1,15.9,12.1,23.9], lacquer=paint(0x4a1a12,.55,.05,0,'wood')
  partition(at(g,(x0+x1)/2,z0),x1-x0,3.05,[2,9])
  // The mustard wall with its corner of bare brick, and the rough red one.
  box(g,paint(0xb98a34,.8,0,0,'stone'),x0+.02,1.7,z0+3.7,.04,3.4,4.4)
  for(let y=0;y<26;y++)for(let i=0;i<4;i++)box(g,paint(i+y&1?0x8a5232:0x7a4629,.85,0,0,'stone'),x0+.05,.06+y*.125,z0+6.05+i*.23+(y%2)*.11,.1,.11,.215)
  for(let y=0;y<15;y++)for(let i=0;i<4;i++)box(g,paint([0x6b3018,0x5a2612,0x7a3a1e][(y*2+i)%3],.7,0,0,'wood'),x1-.03,.11+y*.226,z0+.95+i*1.9,.05,.215,1.88)
  for(const z of [z0+.5,z0+4.2,z0+7.9])box(g,lacquer,x1-.12,1.7,z,.22,3.4,.22)
  for(let z=z0+1;z<z1;z+=1.5)box(g,paint(0x17120f,.8,0,0,'wood'),(x0+x1)/2,3.28,z,x1-x0,.24,.14)
  for(const x of [5.3,10.6])box(g,lacquer,x,1.7,z0+.2,.24,3.4,.24)
  set(1.1,14.6,.3,p=>{carton(p,.8,.62,.6);carton(at(p,.1,.05,.5,.62),.5,.4,.42)},.95,.95,1)
  carton(at(g,1.5,16,.9),.5,.3,.4)
  for(const [x,y] of [[3.1,1.2],[12.4,1.6]])neon(g,[[x,y,z0+.13],[x+.9,y+.55,z0+.14],[x+2,y+.3,z0+.14],[x+2.6,y+1.2,z0+.14]],x<5?0xff3a7a:0x36d0ff)
  neon(g,[[x1-.13,.4,18.2],[x1-.13,1.4,18.6],[x1-.13,1.1,19.4],[x1-.13,2.6,19.9]],0x9a4aff)
  for(let i=0;i<14;i++){
    const color=[0xc22a4a,0x2a6ac2,0x2aa05a,0xd0a020,0x8a3ac2][i%5], x=.8+rand()*14.4
    cable(g,[x,3.2,z0+.16],[x+(rand()-.5)*2.4,.02,z0+.2+rand()*1.6],-.12,.012,color)
  }
  for(let i=0;i<6;i++)cable(g,[x0+.1+i*.03,3,13+i*1.4],[x1-.15,3.05,14+i*1.2],.24,.012,[0xc22a4a,0x2a6ac2,0x2aa05a][i%3])
  note(.13,1.5,19.2,PI/2,['漆還是紅的。\n昨天霓虹燈\n只到第三扇門。','The lacquer is still red.\nYesterday the neon ended\nat the third door.'],.6,.42)
}

// ---- Ouroboros: half torn out, half built up again, for ever.
const free=(x:number,z:number,r:number)=>{
  for(let a=0;a<8;a++)if(blocked(x+r*Math.cos(a*PI/4),.3,z+r*Math.sin(a*PI/4)))return false
  return true
}
const gateNear=(x:number,z:number,r=3)=>ways.some(w=>Math.hypot(x-(w.axis==='v'?line(w.l):mid(w.k)),z-(w.axis==='v'?mid(w.k):line(w.l)))<r)
for(let i=16;i<24;i++)for(let j=8;j<18;j++){
  const kind=rand(), x=mid(i)+(rand()-.5)*.5, z=mid(j)+(rand()-.5)*.5, turn=Math.floor(rand()*4)*PI/2, side=turn%PI>1
  if(gateNear(x,z)||within(lockerArea,i,j)||pitAt(x,z,1.6))continue
  if(j<12&&i>17&&kind<.67||!free(x,z,.9))continue
  if(kind<.12&&free(x,z,1.5))set(x,z,side?PI/2:0,p=>scaffold(p,2.4,3.5),side?1.3:2.5,side?2.5:1.3,3)
  else if(kind<.3)set(x,z,turn,p=>{pallet(p,rand)},1.2,1.2,.8)
  else if(kind<.42)set(x,z,side?PI/2:0,p=>hoarding(p),side?.4:2,side?2:.4,1)
  else if(kind<.6)for(const [a,b] of [[-.7,.3],[.5,-.4],[.2,.8]])set(x+a,z+b,0,p=>cone(p),.3,.3,.6)
  else if(kind<.67)set(x,z,turn,p=>mixer(p),1.1,1.1,1.3)
  else if(kind<.76)set(x,z,turn,p=>worklight(p),.5,.5,1.8)
}
board(47.88,2.2,2,-PI/2,['完工日期：＿＿年＿＿月','COMPLETION DATE: ________'],3,.6,'#c39a28','#24221e')
board(16.12,1.7,2,PI/2,['施工中 · 請繞道','WORK IN PROGRESS · DETOUR'],2.4,.5,'#c39a28','#24221e')
note(16.11,1.5,-1.2,PI/2,['那些工人\n不會理你。\n不要站在他們砌牆的地方','The workers ignore you.\nDo not stand where\nthey mean to build.'],.6,.4)

{
  // Ducts lagged in white, a great box of it round one of the pillars, red mains.
  const lag=paint(0xc9c8c2,.9,0,0,'cloth'), own=random(31)
  lagged(g,[[16.4,3.3,-5],[24,3.3,-6],[32,3.25,-7.6]],.42,1)
  lagged(g,[[28.5,3.3,-15.6],[31.4,3.25,-8.8],[31.6,3.25,-5],[29.4,3.3,3.4]],.36,2)
  lagged(g,[[32.6,3.2,-7.4],[37,3.25,-3],[43,3.3,-1.4],[47.6,3.35,-1.2]],.4,3)
  lagged(g,[[33,3.3,-6.4],[33.4,3.3,-1],[32.6,3.35,3.6]],.3,4)
  slab(g,lag,32,2.86,-8,3.3,.5,2.5,.2)
  slab(g,lag,33.6,3.3,-6,2.6,.62,2.2,.22)
  slab(g,lag,30.6,3.34,-5.6,1.5,.56,3,.2)
  for(const [x,z] of [[30.7,-8.9],[31.5,-8.9],[32.6,-8.9],[33.3,-8.9],[33.4,-7.1]])rod(g,lag,x,3,z,x,4,z,.07,8)
  slab(g,lag,32,1.5,-8,1.16,3,1.16,.08)
  for(const [a,b] of [[-13,-12],[-6,-7.4],[-2.5,1],[2.4,2.8]])sprinklers(g,[16.2,3.68,a],[47.8,3.68,b],4,0x9a2418,.045,3.2)
  duct(g,[[34,3.2,-9.5],[37,3.2,-9.5],[37.6,2.7,-9.4],[39.4,2.7,-9]],.075,0xb0301f,1.4)
  // A board leaning on a wall, black, and old yellow ones that were never taken down.
  for(const [x,z,turn] of [[46.9,-9,-PI/2],[31.6,-11.45,0]]){
    const p=at(g,x,z,turn)
    p.rotation.order='YXZ'
    p.rotation.x=-.28
    box(p,paint(0x141414,.75,0,0,'card'),0,.75,0,1.9,1.5,.05)
    for(const s of [-1,1])box(p,paint(0x3a2f26,.7,0,0,'wood'),s*.93,.75,.03,.06,1.5,.05)
    block(x,z,turn?.6:2,turn?2:.6,1.4)
  }
  for(const [x,y,z,turn,w,h] of [[47.87,1.9,-13,-PI/2,2.2,1.3],[47.87,1.7,-6.2,-PI/2,1.4,1.1],[39.47,1.5,-8,-PI/2,.7,2.2],[23.47,1.6,0,-PI/2,.8,1.9],[24,1.7,-.53,PI,.6,1.7],[40,1.8,-.53,PI,.8,1.5],[33.4,2.1,-11.88,0,1.9,.9],[34.9,1.5,-11.88,0,1,1.7],[29.6,2.5,-11.88,0,.9,.7]])box(at(g,x,z,turn),paint(0xb08a3c,.8,0,0,'wood'),0,y,.02,w,h,.02)
  for(const [z,color] of [[-14,0xc9c7bb],[.6,0xc3b96a],[-1.6,0xc3b96a]])doubleDoor(at(g,16.11,z,PI/2),color,1.8,2.15,0x8f8a6a)
  // Tubes that hang by their wires and still burn.
  for(const [a,b,sag] of [[[29,3.6,-6],[34.5,3.7,-3.4],.7],[[41,3.6,-3],[46,3.7,-6.4],.8],[[20,3.7,-9.5],[22.6,3.6,-6],.5]] as [[number,number,number],[number,number,number],number][]){
    const p=[0,.25,.5,.75,1].map(q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q-sag*4*q*(1-q),a[2]+(b[2]-a[2])*q] as [number,number,number])
    neon(g,p,0xf4f7ff)
  }
  for(let i=0;i<16;i++){
    const x=18+28*own(), z=-14+16*own()
    cable(g,[x,3.95,z],[x+(own()-.5)*3,3.9,z+(own()-.5)*3],.5+own(),.011)
  }
  // Dust, scraps and rubble.
  for(let i=0;i<520;i++){
    const x=16.6+30.6*own(), z=-15.6+19*own(), k=own(), s=.03+.09*own()
    if(pitAt(x,z,.4))continue
    k<.55?box(g,paint([0xd2cfc2,0xb9b4a4,0x8a8578,0xd2cfc2,0x9a7a52,0x5f86a0][i%6],.95,0,0,'card'),x,.004,z,s*1.6,.004,s*2.2,0,own()*6)
      :slab(g,paint(0x9a978e,.95,0,0,'stone'),x,s*.3,z,s,s*.6,s*.8,.008,own(),own()*6)
  }
}

// ---- The Garden. It began with people who stayed too long. Ivy lies over
// everything, and the sun of somewhere else falls in between the pillars.
{
  const own=random(808), list:Leaf[]=[], bark=paint(0x4a5a30,.8,0), spread=(n:number,f:()=>Leaf)=>{for(let i=0;i<n;i++)list.push(f())}
  spread(11000,()=>[-47.8+31.6*own(),.02+.07*own(),24.2+23.6*own(),0,1,0,.09+.07*own()])
  // Up the pillars, thinner towards the top on some sides.
  for(const {x,z} of overgrown)for(const [dx,dz] of sides){
    const thickness=.35+.65*own()
    for(let i=0;i<1500*thickness;i++){
      const u=(own()*2-1)*1.02, y=4*own()**(.7+thickness*.6)
      if(Math.sin(u*5+x+dz*3)*.5+.5<y/4*(1.25-thickness))continue
      list.push([x+dx*1.03+dz*u,y,z+dz*1.03+dx*u,dx,.25,dz,.08+.06*own()])
    }
  }
  for(let i=0;i<2600;i++){
    const w=own()<.5
    list.push(w?[-47.86,4*own()**1.4,24.3+23.4*own(),1,.3,0,.09+.06*own()]:[-47.7+31.4*own(),4*own()**1.4,24.14,0,.3,1,.09+.06*own()])
  }
  // Strands from the ceiling, some of them all the way to the floor.
  const strand=(a:[number,number,number],b:[number,number,number],sag:number,many:number)=>{
    const p=(q:number):[number,number,number]=>[a[0]+(b[0]-a[0])*q+.05*Math.sin(q*9+a[0]),a[1]+(b[1]-a[1])*q-sag*4*q*(1-q),a[2]+(b[2]-a[2])*q+.05*Math.cos(q*7+a[2])]
    for(let i=0;i<8;i++)rod(g,bark,...p(i/8),...p((i+1)/8),.012,5)
    for(let i=0;i<many;i++){
      const [x,y,z]=p(own()), r=.13*own()
      const t=own()*6.28
      list.push([x+r*Math.cos(t),y,z+r*Math.sin(t),Math.cos(t),.4,Math.sin(t),.06+.05*own()])
    }
  }
  for(let i=0;i<96;i++){
    const x=-46.8+29.6*own(), z=25+22*own(), l=1+3*own()
    if(overgrown.some(p=>Math.max(Math.abs(p.x-x),Math.abs(p.z-z))<1.1))continue
    strand([x,4,z],[x+(own()-.5)*.5,Math.max(.05,4-l),z+(own()-.5)*.5],0,Math.round(44*l))
  }
  for(const {x,z} of overgrown)for(const s of [-1,1])strand([x+s,3.8,z],[x+s*(3+1.4*own()),.05,z+(own()-.5)*3],.35,150)
  leaves(g,list,own)
  for(const [x,z] of [[-45,30],[-36.5,36.5],[-27.5,45]])set(x,z,own()*6,p=>{sapling(p,own)},.5,.5,4)
  for(let i=0;i<34;i++)fern(at(g,-47+30*own(),25+22*own(),own()*6),.35+.4*own(),own)
}
for(const [x,z,turn] of [[-37,38.5,.4],[-28,37.5,-.5],[-29,31.5,2.6]])set(x,z,turn,p=>{
  mannequin(p,0x5d6b3c)
  for(let i=0;i<7;i++)fern(at(p,.12*Math.cos(i*2.4),.1*Math.sin(i*2.4),i,.55+i*.19),.2,rand)
  fern(p,.7,rand)
},.6,.6,1.8)
board(-26,1.9,24.13,0,['請勿停留超過一小時','DO NOT STAY LONGER THAN AN HOUR'],3.2,.5,'#e4e6de','#a03222')
note(-19.4,1.5,24.13,0,['小雅坐在這裡休息，\n她說很舒服。\n我認不出是哪一棵了。','Mia sat down here to rest.\nShe said it was lovely.\nI cannot tell which one she is.'],.6,.42)

// ---- The corridors.
{
  const office=[-8,-40], ward=[8,-24], gallery=[0,-30]
  set(office[0]-1.9,office[1]-1.8,PI/2,p=>{
    table(p,1.6,.75,.74,paint(0x8a8d86,.5,.2))
    slab(p,paint(0xc9c2a8,.5,0),0,.96,-.08,.42,.38,.38,.03)
    box(p,paint(0x4f8a62,.4,0,2.5),0,.98,.115,.32,.25,.01)
    slab(p,paint(0xc9c2a8,.5,0),0,.76,.24,.44,.03,.15,.01)
  },.8,1.7,1.2)
  officeChair(g,office[0]-1.1,office[1]-1.7,PI/2)
  for(let i=0;i<3;i++)set(office[0]+2.6,office[1]-2.5+i*.52,-PI/2,p=>cabinet(p,3),.62,.5,1)
  set(office[0]+1.6,office[1]+2.6,PI,p=>shelf(p,1.8,1.9,rand),1.9,.4,1.9)
  note(office[0]-2.99,1.5,office[1]+.8,PI/2,['這台電腦沒有插電','This computer\nis not plugged in'])
  for(const x of [-1.8,1.8])set(ward[0]+x,ward[1]-1.9,0,p=>bed(p,.9,0xc4cdc6),1,2.1,.7)
  set(ward[0]+2.6,ward[1]+2.3,-PI/2,p=>cabinet(p,4,0xb9beb6),.62,.5,1.4)
  note(ward[0],1.6,ward[1]-2.99,0,['這裡很安全。\n燈回來之前先睡一下。','It is safe in here.\nSleep until the lamps return.'])
  // Pictures of somewhere else, all of the same door.
  for(let i=0;i<4;i++)picture(at(g,gallery[0]-2.4+i*1.6,gallery[1]-.99),.8,1,0,1.5,.02,(c,W,H)=>{
    c.fillStyle=['#7d8a94','#c4a24a','#5b6b4a','#8a5140'][i]
    c.fillRect(0,0,W,H)
    c.fillStyle='#1c1a17'
    const w=W*(.12+.1*i), h=H*(.24+.16*i)
    c.fillRect((W-w)/2,H*.86-h,w,h)
    c.fillStyle='#00000030'
    c.fillRect(0,H*.86,W,H*.14)
  })
}
// The straight one, after its picture: a black double door at its end that never
// opens, a sheet of ply against the wall, somebody's tools.
doubleDoor(at(g,-10,-35),0x15171a,1.9,1.9)
block(-10,-34.95,2.1,.12,2.1)
const leaning=(x:number,z:number,turn:number,w:number,h:number)=>{
  const p=at(g,x,z,turn)
  p.rotation.order='YXZ'
  p.rotation.x=-.24
  box(p,paint(0xc9a86e,.7,0,0,'wood'),0,h/2,0,w,h,.045)
  for(const s of [-1,1])box(p,paint(0xb08d55,.75,0,0,'wood'),s*(w/2-.04),h/2,-.04,.07,h,.05)
}
leaning(-9.05,-24.6,-PI/2,1.35,1.75)
block(-8.85,-24.6,.6,1.4,1.7)
for(let i=0;i<4;i++)rod(g,paint([0x8a6a42,0x6b4a2a][i%2],.7,0,0,'wood'),-11.1+i*.07,.02,-32.6+i*.16,-11.42,1.5+.12*i,-32.5+i*.14,.018,7)
toolbox(at(g,-11.15,-31.2,PI/2))
breakers(at(g,-11.5,-22.4,PI/2))
note(-11.49,1.2,-23.3,PI/2,['小徑自己有電。\n燈滅了別慌，\n幾分鐘就會亮。','The corridors have a supply\nof their own. Wait: the light\nis back within minutes.'],.5,.34)
cable(g,[-11.3,2.55,-19.2],[-8.9,2.5,-34.8],.05,.012,0x8f9290)
// The tall one with round lights: grey doors that are all locked.
for(const x of [-6,2.4,6.4])singleDoor(at(g,x,-17.01,PI))
singleDoor(at(g,-14.1,-17.01,PI))
for(const x of [-4,5])box(g,dark(),x,3.985,-18.3,.5,.02,.24)
// The narrow blue room.
{
  const x=10
  barberChair(at(g,x-.75,-43.2,.5))
  barberChair(at(g,x-.35,-45.4,-.1))
  for(const [a,b] of [[-.75,-43.2],[-.35,-45.4]])block(x+a,b,.75,.9,1.3)
  bucket(at(g,x+.55,-45.9))
  wetSign(at(g,x+.85,-43.9,-.4))
  block(x+.85,-43.9,.35,.35,.6)
  set(x+1.2,-42.6,-PI/2,p=>airUnit(p),.4,.9,.7)
  for(const [z,l] of [[-47,8]])for(const s of [-1,1])box(g,paint(0x39474c,.7,0,0,'stone'),x+s*1.49,.13,z+l/2,.03,.26,l)
  box(g,paint(0x39474c,.7,0,0,'stone'),x,.13,-46.985,3,.26,.03)
  for(const [a,b] of [[[x-1.4,2.42,-41.4],[x+.9,2.42,-41.6]],[[x+.9,2.42,-41.6],[x+1.1,2.42,-45]],[[x+1.1,2.42,-45],[x+1.1,2.0,-45.2]]] as [[number,number,number],[number,number,number]][])rod(g,paint(0x4a5658,.5,.4,0,'metal'),...a,...b,.035,10)
  for(let i=0;i<9;i++)rod(g,paint(i%2?0x7f8a86:0x5a6462,.6,.1,0,'plastic'),x+1.49-i*.055,1.98-i*.017,-41.6,x+1.44-i*.055,1.965-i*.017,-41.6,i%2?.05:.056,14)
  rod(g,dark(),x+1.2,2.6,-41.4,x+1.05,1.45,-41.5,.022,6)
  bareWires(at(g,x+1.45,-44.6,0,1.75),random(5),2)
  for(const y of [1.45,1.62])for(const a of [-.3,-.2,.25,.35])rod(g,dark(),x+a,y,-46.99,x+a,y,-46.97,.012,6)
}
// What else lies about in the maze, always against a wall.
{
  const own=random(420)
  let leaks=0
  for(let i=8;i<16;i++)for(let j=0;j<hallRow;j++){
    if(hollow.some(r=>within(r,i,j))||wide.includes(i)||deadEnds.slice(0,2).some(e=>e.i===i&&e.j===j))continue
    const free=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!isOpen(i,j,i+a,j+b)), kind=own(), pick=own()
    if(!free.length||kind<.22)continue
    const [dx,dz]=free[Math.floor(pick*free.length)], turn=Math.atan2(-dx,-dz), x=mid(i)+dx, z=mid(j)+dz, p=at(g,x-dx*.02,z-dz*.02,turn)
    if(kind<.38)leaning(x-dx*.42,z-dz*.42,turn,.9+.4*own(),1.5+.3*own()),block(x-dx*.28,z-dz*.28,dx?.5:1.2,dx?1.2:.5,1.5)
    else if(kind<.52)toolbox(at(p,.2,.2,.3*own()),[0xa03222,0x3d5a6b][Math.floor(own()*2)])
    else if(kind<.62){
      table(at(p,0,.36),1.4,.6)
      toolbox(at(p,.2,.34,.2,.74))
      block(x-dx*.36,z-dz*.36,dx?.66:1.5,dx?1.5:.66,.8)
    }else if(kind<.8)bareWires(at(p,.1,.25,0,low),own)
    else{
      // A split pipe, and what runs out of it: almond water, cloudy and sweet.
      const mat=paint(0x7a7f7a,.5,.5,0,'metal')
      rod(p,mat,-.9,2.2,.09,-.06,2.2,.09,.05,12)
      rod(p,mat,.05,2.18,.09,.9,2.2,.09,.05,12)
      for(const q of [-.8,.8])rod(p,steel(),q,2.2,0,q,2.2,.09,.02,8)
      for(let k=0;k<3;k++)rod(p,paint(0xe6dcc0,.15,0),-.03+k*.03,2.15,.1,-.04+k*.035,.35+.3*k,.11,.004,5)
      bucket(at(p,0,.24),0x8a8f8a)
      rod(p,paint(0xe6dcc0,.12,0),0,.17,.24,0,.18,.24,.14,18)
      sounds.push({kind:'drip',x:x-dx*.24,z:z-dz*.24})
      if(!leaks++)note(x-dx*.02,1.5,z-dz*.02,turn,['管子裡是杏仁水。\n接一點，留一點。','It is almond water in the pipe.\nTake some, leave some.'],.44,.28)
    }
    if(own()<.4)socket(at(g,x-dx*.0+(dx?0:.7),z-dz*.0+(dx?.7:0),turn))
  }
}
// Sockets along the walls of the halls. Most of them work.
for(const [x,z,turn] of [[-47.9,-6.4,PI/2],[-44,-15.9,0],[-14,-15.9,0],[-6,-15.9,0],[6,-15.9,0],[-31,23.9,PI],[-1,23.9,PI],[15.9,-12,-PI/2],[16.1,-20,PI/2],[24,-16.1,PI],[41.5,-16.1,PI],[30,-15.9,0],[-47.9,-30,PI/2],[27.9,8,-PI/2],[-16.1,-26,-PI/2]])socket(at(g,x,z,turn))
// Where people live, a cloth with their sign says so, and two bottles for whoever passes.
for(const [x,y,z,turn,color] of [[-23.39,1.5,-8,PI/2,'#2a4a7a'],[-15.89,1.6,-24.5,PI/2,'#7a2a22'],[16.12,1.6,-14.6,PI/2,'#7a5a1e'],[31.88,1.6,-31,-PI/2,'#2a6a4a'],[-6,1.6,24.12,0,'#5a2a6a']] as const)landmark(at(g,x,z,turn),y,color)
// In the first dead ends: a cell of bare brick, and one lined with rubber.
export const cells=deadEnds.slice(0,2)
cells.forEach(({i,j,a,b},n)=>{
  const x=mid(i), z=mid(j), dx=i-a, dz=j-b
  if(n)set(x+dx*.55,z+dz*.55,Math.atan2(-dx,-dz),p=>{plainChair(p,0x6b4327)},.45,.45,.9)
  else note(x+dx*.985,1.4,z+dz*.985,Math.atan2(-dx,-dz),['有人數過磚塊。\n每天多一塊。','Someone counted the bricks.\nOne more every day.'])
})

// ---- Pipes. They start in the hall, one after another, and all go the same way.
const metals=[steel(),rust(),paint(0x5d6b52,.6,.4,0,'metal'),paint(0x8a5a3a,.4,.7),paint(0x6a6d70,.5,.5)]
function pipe(points:[number,number,number][],r:number,mat:T.Material,hung=false){
  for(let i=1;i<points.length;i++){
    const [a,b,c]=points[i-1], [d,e,f]=points[i], n=Math.max(1,Math.ceil(Math.hypot(d-a,e-b,f-c)/4))
    const p=(k:number)=>[a+(d-a)*k/n,b+(e-b)*k/n,c+(f-c)*k/n] as const, l=Math.hypot(d-a,e-b,f-c)
    for(let k=0;k<n;k++){
      const [x,y,z]=p(k)
      rod(g,mat,x,y,z,...p(k+1),r,12)
      // A coupling at each joint, and what it hangs from.
      const u=.07/l
      rod(g,mat,x-(d-a)*u,y-(e-b)*u,z-(f-c)*u,x+(d-a)*u,y+(e-b)*u,z+(f-c)*u,r*1.25,12)
      if(hung&&y>2)rod(g,dark(),x,y,z,x,3.3,z,.012,5)
    }
  }
}
;[[-47.8,-1,.09],[-47.8,-.55,.13],[-32,-.1,.07],[-24,.3,.11],[-16,.75,.15]].forEach(([from,o,r],i)=>
  pipe([[from,2.86,2+o],[-10-o,2.86,2+o],[-10-o,2.86,28+o],[46-o,2.86,28+o],[46-o,2.86,36-o],[-14-o,2.86,36-o],[-14-o,2.86,44+o],[79.8,2.86,44+o]],r,metals[i],true))
// Along the walls of the passage: more on each leg, on brackets.
const wallPipes=(z:number,into:number,x0:number,x1:number,count:number)=>{
  for(let i=0;i<count;i++)pipe([[x0,.35+i*.42,z+into*(.2+.06*(i%2))],[x1,.35+i*.42,z+into*(.2+.06*(i%2))]],[.12,.07,.1,.06,.14,.08,.05][i],metals[(i*2+count)%5])
}
// Along the last wall, broken off at the two ways to the drains.
const lastWall=[[-15.8,8],[12,28],[32,79.8]]
wallPipes(24.1,1,0,44,2)
wallPipes(32.1,1,-11,43,4)
wallPipes(39.9,-1,-11,43,3)
wallPipes(40.1,1,-11,79.8,7)
for(const [a,b] of lastWall)wallPipes(47.9,-1,a,b,6)
block(22,24.3,44,.5)
block(16,32.3,54,.5)
block(16,39.7,54,.5)
block(34.4,40.3,90.8,.5)
for(const [a,b] of lastWall)block((a+b)/2,47.7,b-a,.5)
for(let x=6;x<44;x+=11)gauge(at(g,x,24.1,0,1.7),x)
for(let x=-8;x<43;x+=5.5){
  gauge(at(g,x,32.2,0,2.25),x*.7)
  if(x%2)valve(at(g,x+2,39.72,PI,1.2))
}
for(let x=-9;x<79;x+=2.4){
  if(lastWall.some(([a,b])=>x>a&&x<b))gauge(at(g,x,47.55,PI,1.9+.5*Math.sin(x)),Math.min(2.2,x*.05+.4*Math.sin(x*3)),.09+.05*rand())
  if(rand()<.5)valve(at(g,x+1.1,40.42,0,.8+rand()),.13)
}
;[[6,0x5d6b52],[20,0x7a4a30],[34,0x5a6266]].forEach(([x,color],i)=>set(x,i%2?33.6:38.4,i%2?0:PI,p=>boiler(p,color),3.3,1.4,1.7))
;[[0,0x7a4a30],[16,0x5a6266],[24,0x7a4a30]].forEach(([x,color],i)=>set(x,i%2?41.6:46.3,i%2?0:PI,p=>boiler(p,color),3.3,1.4,1.7))
for(const [x,z] of deeper)sounds.push({kind:'drip',x,z})
// It gets warm towards the end.
for(let x=-8;x<79;x+=9){
  const p=at(g,x,47.86,PI,3)
  box(p,dark(),0,0,.05,.3,.2,.1)
  box(p,paint(0xff8a3c,.4,0,14),0,0,.12,.24,.14,.06)
}
board(8,2.5,24.12,0,['繼續走。路會自己變。','KEEP WALKING. THE WAY WILL CHANGE.'],3,.4,'#c39a28','#24221e')
{
  // Where the concrete ends.
  const p=at(g,exit.x,exit.z,-PI/2)
  box(p,paint(0x020202,1,0),0,1.3,.01,2.2,2.6,.02)
  for(const s of [-1,1]){
    box(p,rust(),s*1.2,1.35,.08,.22,2.7,.2)
    box(p,paint(0xff7a2a,.4,0,12),s*1.02,1.4,.1,.05,1.8,.06)
  }
  box(p,rust(),0,2.72,.08,2.62,.22,.2)
  sign(p,['2','2'],.44,.34,0,3.1,.06,{bg:'#c39a28',fg:'#24221e'})
}

// The first leg is where the lamps fail most: banded pillars, loops of cable, and
// small lit arrows far off that one can still make out.
{
  const own=random(66)
  // A beam over each pair, that the pipes go through.
  for(const x of [6,14,22,30,38])box(g,paint(0xb4b6b0,.85,0,0,'stone'),x,3,28,.5,.6,7.7)
  for(const x of [6,14,22,30,38])for(const z of [25.9,30.2]){
    box(g,paint(0xd4d6d0,.85,0,0,'stone'),x,1.65,z,.6,3.3,.6)
    box(g,paint(0x24282a,.6,0,0,'stone'),x,1.75,z,.612,.55,.612)
    block(x,z,.6,.6,3.3)
    cable(g,[x,2.7,z],[x+8,2.7,z+(own()-.5)*3],.7+.4*own(),.026,0x5a5f60)
    cable(g,[x+1,3.25,28],[x+3.5,3.2,z],.6+.4*own(),.013)
  }
  for(let i=0;i<9;i++)bareWires(at(g,4+i*4.6,26.4+3.4*own(),0,3.3),own,3)
  for(const [x,z] of [[12,31.2],[12,26.6],[24,30.6],[36,25.4]])for(const s of [-1,1]){
    arrowLight(at(g,x,z,s*PI/2),2.15,s>0)
    rod(g,dark(),x,2.2,z,x,3.3,z,.012,5)
  }
  for(const [x,z,turn] of [[-15.86,33,PI/2],[-.2,24.14,0]])arrowLight(at(g,x,z,turn),2.15,false)
}

// Crates that come and go while nobody looks.
for(const [x,z] of [[-14,-6.6],[-27,-14.4],[-34,7],[-26,19.5],[-17.4,10.4],[4,10.6],[13.6,10.6],[-34.4,12.4],[45.2,-21.2],[40.9,-17.1],[17.1,-19.4],[35.4,-17.1],[-30,-18],[-13,-14.4]] as const){
  const spot=block(x,z,1.05,1.05,.95), turn=rand()*.6
  let seen=false
  movers.push({x,y:0,z,turn,make:p=>crate(p,.95,.85,.95),update(p,_t,me,view){
    if(inView({x,z},view))seen=true
    else if(seen&&Math.hypot(me.x-x,me.z-z)>2.5){
      seen=false
      if(Math.random()<.5)p.children[0].visible=!(spot.off=!spot.off)
    }
  }})
}

// Where the dark figures are seen: at the works, and among the plants.
export const haunts:{x:number,z:number}[]=[]
for(let i=0;i<old;i++)for(let j=0;j<old;j++)if((within(areas.works,i,j)&&!within(lockerArea,i,j)||within(areas.garden,i,j))&&free(mid(i),mid(j),.4))haunts.push({x:mid(i),z:mid(j)})

// ---- The outer land: its landmarks, and the rooms between them.
for(const p of around){
  const first=pits.length
  outer.furnish(p)
  // The great shaft has walls of its own.
  if(p.scene.id!=='storeys'&&p.scene.id!=='loosefloor')for(const {x,z,r} of pits.slice(first))gullet(at(g,x,z),r)
}
g.add(outer.furnishings)
sounds.push(...outer.sounds)
movers.push(...outer.movers)
dress({g,lamp,sounds,line,mid,pitAt})
// Over each way in, what lies behind it.
for(const {way:{axis,l,k},p} of entries.values()){
  const x=axis==='v'?line(l):mid(k), z=axis==='v'?mid(k):line(l), out=axis==='v'?Math.sign(x-p.x):Math.sign(z-p.z)
  const q=axis==='v'?at(g,x+out*thick,z,out*PI/2):at(g,x,z+out*thick,out>0?0:PI), high=p.scene.arch
  sign(q,[p.scene.zh,p.scene.en],high?2.2:1.35,.3,0,high?3.19:2.36,.02,high?{bg:'#1d3f4a',fg:'#f0ead2'}:{bg:'#c8c2ae',fg:'#26241f'})
  const trim=paint(high?0xb59a3c:0x59605c,.55,.3), [w,h]=high?[3,3]:[1.5,2.15]
  for(const s of [-1,1])box(q,trim,s*(w/2+.04),h/2,.02,.1,h,.06)
  box(q,trim,0,h+.02,.02,w+.18,.06,.06)
}

// Things to pick up, as in src/layout.ts.
export const finds=[
  {id:'water',x:-40.6,z:-12.35,y:.741,turn:.4},
  {id:'tin',x:35.2,z:-29.9,y:.891,turn:-.3},
  {id:'crowbar',x:47.2,z:18.1,y:boxTop,turn:.5},
  {id:'robot',x:-46.6,z:21.6,y:boxTop,turn:1.1}
] as const
for(const f of finds)if(f.y===boxTop)block(f.x,f.z,.42,.42,.3)
