import * as T from 'three'
import { block, box, paint, random, rod, slab } from './parts'
import { at, bed, carton, officeChair, plainChair, sign, table } from './furniture'
import { sheet } from './shapes'
import { cone, crate, dark, drum, fern, flag, hoarding, ironDoor, pallet, rebar, rust, stack, steel } from './props1'
import { lastStorey } from './level'
import type { Mover, Passage, SoundKind } from './kit'
import type { Slab } from './layout'
export * from './none'

// The top of Level 1: a wide deck under rows of beams that carry nothing but a
// blue sky. The shadows are sharp, though nobody has found the sun.
// src/roofModel.ts gives it its surfaces, the sky and the storeys below.
export const half=48, deck=44, height=60
const {PI}=Math, rand=random(2000)
const bin=(v:number)=>Math.floor((v+half)/4)
const place=(id:string,area:number[],zh:string,en:string)=>({scene:{id,zh,en},area,h:height})
export const places=[
  place('camp',[11,8,16,12],'頂層營地','The Camp on Top'),
  place('top',[1,1,23,23],'露天頂層','The Open Top')
]
export const sceneAt=(x:number,z:number)=>places.find(({area:[a,b,c,d]})=>bin(x)>=a&&bin(x)<c&&bin(z)>=b&&bin(z)<d)
export const ceilingAt=(_x:number,_z:number)=>height

// The way back down is in a hut of concrete. The purple door leads on.
export const hut:Slab=[-18,-13,0,3,-4,1]
const [hx0,hx1,,hh,hz0,hz1]=hut, doorZ=(hz0+hz1)/2
export const walls:Slab[]=[hut]
export const blocked=(x:number,y:number,z:number)=>x>=hx0&&x<=hx1&&y>=0&&y<=hh&&z>=hz0&&z<=hz1
block((hx0+hx1)/2,doorZ,hx1-hx0,hz1-hz0,hh)
export const spawn={x:hx1+2.4,z:doorZ,yaw:-PI/2,pitch:-.03}
export const exit={x:37.2,z:24,nx:-1,nz:0}
export const passage=(x:number,z:number):Passage|undefined=>x>hx1&&x<hx1+.7&&Math.abs(z-doorZ)<.7?{href:'level=1&storey='+lastStorey}:undefined
export const reset=()=>{}

// Past the edge it goes down for as long as anyone has looked.
export const pitDepth=60
export const pitAt=(x:number,z:number,margin=0)=>{
  if(Math.max(Math.abs(x),Math.abs(z))<=deck-margin)return
  const alongX=Math.abs(x)>Math.abs(z)
  return {x:alongX?x+2*Math.sign(x):x,z:alongX?z:z+2*Math.sign(z),r:2}
}
export const groundAt=(_x:number,_z:number)=>0
export const inWater=(_x:number,_z:number)=>false
export const lamps:{x:number,z:number,on:boolean,group:number,warm?:boolean,red?:number,y:number}[]=[]
export const boxTop=.299
export const sounds:{kind:SoundKind,x:number,z:number}[]=[]
export const movers:Mover[]=[]
// Nothing follows anyone up here.
export const haunts:{x:number,z:number}[]=[]

export const furnishings=new T.Group()
const g=furnishings
const set=(x:number,z:number,turn:number,make:(g:T.Group)=>void,w=0,d=w,h=1)=>{
  make(at(g,x,z,turn))
  if(w)block(x,z,w,d,h)
}
// The parapet, and where it is missing on each side: [from, to].
export const parapet:Slab[]=[]
const gaps=[[-4,4],[6,12],[-14,-8],[8,14]]
gaps.forEach(([from,to],n)=>{
  const s=n%2?1:-1, a=deck-.4, y=.95
  for(const [p,q] of [[-deck,from],[to,deck]]){
    const e:Slab=n<2?[p,q,0,y,Math.min(s*a,s*deck),Math.max(s*a,s*deck)]:[Math.min(s*a,s*deck),Math.max(s*a,s*deck),0,y,p,q]
    parapet.push(e)
    block((e[0]+e[1])/2,(e[4]+e[5])/2,e[1]-e[0],e[5]-e[4],y)
  }
  // Bars where it broke off, and somebody's attempt to close it.
  for(const v of [from,to])for(const y of [.35,.7]){
    const out=v===from?1:-1
    n<2?rebar(at(g,v,s*(deck-.2),out*PI/2,y),rand,3):rebar(at(g,s*(deck-.2),v,out>0?0:PI,y),rand,3)
  }
  const c=(from+to)/2+1.6, i=s*(deck-1.3)
  n<2?set(c,i,0,p=>hoarding(p),2,.4,1):set(i,c,PI/2,p=>hoarding(p),.4,2,1)
  n<2?cone(at(g,c-3,i)):cone(at(g,i,c-3))
})
const board=(x:number,y:number,z:number,turn:number,words:[string,string],w:number,h:number,bg='#2e3b45',fg='#e9e6d2')=>sign(at(g,x,z,turn),words,w,h,0,y,.02,{bg,fg})
for(const [x,z,turn] of [[-5.6,-deck+.4,0],[13.6,deck-.4,PI]])board(x,.6,z,turn,['不要跳。下面沒有底。','DO NOT JUMP. THERE IS NO BOTTOM.'],2.4,.42,'#c39a28','#24221e')

// The heavy door.
{
  const p=at(g,hx1,doorZ,PI/2)
  ironDoor(p,0x4a4f50,1.5)
  for(const s of [-1,1])box(p,rust(),s*.98,1.15,.06,.22,2.3,.2)
  board(hx1,2.6,doorZ,PI/2,['▼ 第 '+lastStorey+' 層','▼ STOREY '+lastStorey],1.6,.3)
}
{
  // The purple one stands by itself, with nothing behind it.
  const p=at(g,exit.x,exit.z,-PI/2)
  ironDoor(p,0x5b2f86,1.1)
  box(p,paint(0x4a4a48,.8,0,0,'stone'),0,1.12,-.08,1.34,2.28,.16)
  slab(p,paint(0x4a4a48,.8,0,0,'stone'),0,.03,.2,2,.06,1.4,.02)
  block(exit.x+.12,exit.z,.3,1.4,2.3)
}

// The camp.
const tent=(p:T.Group,color:number)=>{
  const cloth=paint(color,.95,0)
  for(const s of [-1,1])sheet(p,cloth,(u,v)=>[s*(.03+1.17*v+.05*Math.sin(PI*v)),1.55*(1-v)+.02-.07*Math.sin(PI*v)*Math.sin(PI*u),(u*2-1)*1.3],16,10)
  sheet(p,cloth,(u,v)=>[(u*2-1)*1.17*v,1.55*(1-v)+.02,-1.28],12,8)
  for(const z of [-1.3,1.3])rod(p,steel(),0,0,z,0,1.62,z,.02)
  box(p,paint(0x3b4a42,.95,0),0,.05,-.1,1,.08,2)
}
for(const [x,z,turn,color] of [[-1,-13,.15,0x7d8a4a],[3.2,-13.6,-.1,0xa5532e],[7.6,-13,-.2,0x4a6a86]])set(x,z,turn,p=>tent(p,color),2.4,2.6,1.4)
set(4,-7.5,0,p=>table(p,2.2,.9),2.3,1,.8)
for(const [x,turn] of [[3.2,PI],[4.9,PI+.3]])plainChair(at(g,x,-8.6,turn),0x6b4327)
set(-.5,-7.6,0,p=>{
  // A fire in a drum. It is not needed for the light.
  drum(p,0x5a3a2a)
  box(p,paint(0xff7a2a,.5,0,10),0,.862,0,.36,.01,.36)
  for(let i=0;i<4;i++)rod(p,paint(0x1c140e,.95,0),.2*Math.cos(i*1.6),.8,.2*Math.sin(i*1.6),-.1*Math.cos(i*1.6),1.02,-.1*Math.sin(i*1.6),.03,7)
},.6,.6,.9)
sounds.push({kind:'fire',x:-.5,z:-7.6})
flag(at(g,1.4,-15.6),2.4,1.6,2.4)
for(const x of [.1,2.7])rod(g,steel(),x,0,-15.6,x,3.3,-15.6,.035)
for(const [x,z] of [[11.2,-13.5],[12.8,-12],[11.4,-10.4]])set(x,z,rand()*.2,p=>{stack(p,rand)},1.2,1.2,1.6)
set(10.6,-6,PI/2,p=>bed(p,.9,0x5a6b58),2.1,1,.7)
// Beds of earth: what grows below grows better here.
for(const z of [-4.5,-2.6])set(1.5,z,0,p=>{
  box(p,paint(0x86653d,.7,0,0,'wood'),0,.18,0,3.4,.36,.9)
  box(p,paint(0x2c2118,.95,0),0,.365,0,3.3,.02,.8)
  for(let i=0;i<9;i++)fern(at(p,-1.5+i*.375,(rand()-.5)*.3,rand()*6,.36),.32+.15*rand(),rand)
},3.5,1,.7)
// A tank that catches what little rain there is.
set(14.5,-2,0,p=>{
  for(const x of [-.8,.8])for(const z of [-.8,.8])rod(p,rust(),x,0,z,x,1,z,.05)
  rod(p,paint(0x9aa39c,.5,.4,0,'metal'),0,1,0,0,2.9,0,1.1,32)
  for(const y of [1.3,1.95,2.6])rod(p,steel(),0,y-.03,0,0,y+.03,0,1.115,32)
  rod(p,steel(),0,1.15,1.05,0,1.15,1.35,.03)
},2,2,2.9)

// Rows of square posts, a cross-beam on every row and long beams over those.
// They were to carry the next storey. src/roofModel.ts builds them.
export const posts:{x:number,z:number}[]=[]
for(let x=-36;x<=36;x+=8)for(let z=-36;z<=36;z+=8){
  if(z===-12&&(x===4||x===12))continue
  posts.push({x,z})
  block(x,z,.8,.8,2.6)
}
// Somebody sat here and looked at it all.
officeChair(g,-3.4,1.1,2.4,0x1b1c1e)
block(-3.4,1.1,.55,.55,1)
for(const [x,z] of [[-6.2,13.8],[5.8,14.5],[-14.4,13.6]])set(x,z,rand(),p=>{pallet(p,rand)},1.3,1.3,.8)
set(4,6.6,0,p=>{for(let i=0;i<6;i++)rod(p,rust(),-3,.07+.12*Math.floor(i/3),-.25+i%3*.25,3,.07+.12*Math.floor(i/3),-.25+i%3*.25,.06,10)},6.1,.8,.4)
for(const [x,z] of [[-10,-12],[12,6]])set(x,z,0,p=>{
  box(p,paint(0x8d918d,.5,.5,0,'metal'),0,.5,0,1.4,1,1.4)
  for(let i=0;i<7;i++)box(p,dark(),0,.2+i*.11,.703,1.2,.03,.01)
},1.5,1.5,1)
sign(at(g,-9.8,4.5,-PI/2+.5),['這裡沒有怪物。\n到處是影子，\n卻找不到太陽。','Nothing hunts up here.\nShadows everywhere,\nand no sun to be found.'],.8,.5,0,.9,0,{written:true})
rod(g,dark(),-9.76,0,4.5,-9.76,1.1,4.5,.02)
set(-7,-16.6,.3,p=>{crate(p,1,.8,.8);carton(at(p,.1,0,.4,.8),.5,.3,.4)},1.2,1.1,1.1)

export const finds=[
  {id:'water',x:4.6,z:-7.4,y:.741,turn:.4},
  {id:'tin',x:3.5,z:-7.55,y:.741,turn:-.3}
] as const
