import * as T from 'three'
import { ball, block, box, paint, random, rod, slab } from './parts'
import { at, carton, plant, shelf, sign, sofa, table, woodChair } from './furniture'
import { sedan } from './rooms'
import { cone, cracks, drum, flag, gauge, jersey, mixer, pallet, rack, rebar, rust, scaffold, stack, steel, valve, worklight } from './props1'
import { bareWires, breakers, bucket, cable, extinguisher, landmark, sprinklers, toolbox, wetSign } from './sets1'
import { barrel, bench, campLamp, candle, cat, cloth, glow, hazardTape, iron, lantern, stone, timber, torus, washing } from './props2'
import { districtAt, edgeAt, first, fronts, isPlain, last, type District } from './outer1'
import type { Lamp, LampKind } from './level1'
import type { SoundKind } from './kit'

// What stands in the plain rooms of the outer land of Level 1, by district. All of
// it keeps to the walls and corners, so that the middle of every room stays clear.
type Ground={
  g:T.Group, sounds:{kind:SoundKind,x:number,z:number}[]
  lamp:(kind:LampKind,x:number,z:number,y:number,o?:Partial<Lamp>)=>void
  line:(i:number)=>number, mid:(i:number)=>number, pitAt:(x:number,z:number,margin?:number)=>unknown
}
const {PI}=Math
const paints=[0x7a2a26,0x23405e,0x3f5a48,0xc9cac4,0x8a7a4a,0x2a2c30,0x6a7f8a]
const says:[string,string][]=[
  ['往北走。\n別問哪邊是北。','Go north.\nDo not ask which way that is.'],['我數了 304 間。\n昨天是 303。','I counted 304 rooms.\nYesterday it was 303.'],
  ['燈閃三下就蹲下','Three flickers:\nget down'],['這面牆昨天在左邊','This wall was on\nthe left yesterday'],['有人聽到鐘聲嗎','Did anyone else\nhear the bell'],
  ['拿走水，\n留下故事。','Take the water,\nleave a story.'],['不要跟著腳印','Do not follow\nthe footprints'],['樹在南邊。\n是真的樹。','There is a tree, south.\nA real one.'],
  ['電話響了別接','If it rings,\nlet it ring'],['我在巨手那裡等你','Waiting for you\nat the hand'],['第 9 天。\n開始喜歡這裡了。','Day 9.\nStarting to like it here.'],['回頭看一下','Look behind you']
]
export function dress({g,lamp,sounds,line,mid,pitAt}:Ground){
  const rand=random(3307), pick=<A>(list:readonly A[])=>list[Math.floor(rand()*list.length)]
  const white=paint(0xd9d8d0,.75,0,0,'stone'), yellow=paint(0xc39a28,.7,0,0,'stone'), black=paint(0x1c1b19,.7,0,0,'stone')
  const set=(x:number,z:number,turn:number,make:(p:T.Group)=>void,w:number,d=w,h=1)=>{
    make(at(g,x,z,turn))
    const side=Math.abs(Math.sin(turn))>.7
    block(x,z,side?d:w,side?w:d,h)
  }
  // The four sides of a room: which edge, the way it faces, and whether it is closed.
  const sidesOf=(i:number,j:number)=>([['h',j,i,0,-1,0],['h',j+1,i,0,1,PI],['v',i,j,-1,0,PI/2],['v',i+1,j,1,0,-PI/2]] as const)
    .map(([axis,l,k,dx,dz,turn])=>({edge:edgeAt(axis,l,k),dx,dz,turn}))
  let notes=0
  for(let i=first;i<last;i++)for(let j=first;j<last;j++){
    if(!isPlain(i,j))continue
    const x=mid(i), z=mid(j), kind:District=districtAt(i,j), sides=sidesOf(i,j), closed=sides.filter(s=>s.edge==='wall')
    const spot=(s:typeof sides[number],off:number,back:number)=>[x+s.dx*(1.9-back)+(s.dz?off:0),z+s.dz*(1.9-back)+(s.dx?off:0)] as const
    const against=(s:typeof sides[number],off=0,y=0)=>{const [a,b]=spot(s,off,.005);return at(g,a,b,s.turn,y)}
    // Lamps first. Some have failed.
    const on=rand()<.86
    if(kind==='yard')lamp('batten',x,z,3.34,{turn:PI/2,tone:'cold',power:1.15,on})
    else if(kind==='frame')lamp('hang',x,z,3.4,{turn:(i+j)%2*PI/2,power:1.2,on})
    else if(kind==='quarter')lamp('hang',x,z,2.75,{tone:'gold',power:1.35,on,turn:(i+j)%2*PI/2})
    else lamp('tube',x+(closed[0]?.dx??0)*1.88,z+(closed[0]?.dz??0)*1.88,1.95,{tone:'cold',power:1.1,turn:closed[0]?.turn,on:on&&closed.length>0})
    if(kind==='drains'&&(!closed.length||rand()<.5))lamp('hang',x,z,3,{tone:'cold',power:.9,on})
    // One thing by one wall, another by the next.
    const calm=fronts.has(i+','+j)
    closed.sort(()=>rand()-.5).slice(0,calm?1:3).forEach((s,n)=>{
      const put=(off:number,back:number,make:(p:T.Group)=>void,w:number,d:number,h=1)=>{
        const [a,b]=spot(s,off,back)
        if(!pitAt(a,b,1))set(a,b,s.turn,make,w,d,h)
      }
      const wall=against(s), r=rand()
      if(kind==='yard'){
        if(n===0&&r<.42&&!calm)put(0,.95,p=>{
          // Small ones, so that they fit between two walls.
          const car=at(p,.3,0,PI/2)
          car.scale.setScalar(.78)
          sedan(car,()=>-2.5,pick(paints),true)
        },3.75,1.6,1.2)
        else if(r<.55)put(.9*(rand()<.5?-1:1),.55,p=>stack(p,rand),1.1,1.1,1.5)
        else if(r<.66)put(0,.42,p=>jersey(p),3.5,.6,1)
        else if(r<.76)for(const o of [-1.2,-.7,-.2])put(o,.35,p=>cone(p),.36,.36,.7)
        else if(r<.86)put(1,.42,p=>{for(let q=0;q<4;q++)torus(p,paint(0x171614,.85,0),0,.11+q*.2,0,.28,.1)},.7,.7,.9)
        else extinguisher(wall)
        if(rand()<.4)sign(wall,['P'+(1990+(i*3+j*5)%19),'P'+(1990+(i*3+j*5)%19)],1.3,.8,0,1.9,.003,{bg:'#8f938f',fg:'#d8c25a'})
        else if(rand()<.3)cracks(at(wall,0,0,0,1.4),1,rand,0,6)
      }else if(kind==='frame'){
        if(r<.2)put(0,.75,p=>scaffold(p,2.6,3.4),2.7,1.2,3)
        else if(r<.36)put(-.6,.62,p=>pallet(p,rand),1.2,1.1,.8)
        else if(r<.46)put(.7,.7,p=>mixer(p),1.1,1.1,1.4)
        else if(r<.6)put(1,.5,p=>{for(let q=0;q<5;q++)for(let c=0;c<4;c++)slab(p,stone([0x8a5232,0x7a4629,0x945c3a][(q+c)%3]),-.36+c*.24,.06+q*.115,0,.22,.105,.42,.008)},1,.5,.6)
        else if(r<.72)put(-1,.45,p=>worklight(p),.6,.6,1.6)
        else if(r<.86)put(0,.6,p=>rack(p,2.8,rand),2.9,1.1,3.2)
        else put(.9,.4,p=>{toolbox(p);bucket(at(p,-.5,.05))},.9,.4,.4)
        if(rand()<.55)rebar(at(wall,-1+2*rand(),0,0,.6+1.6*rand()),rand,4)
        if(rand()<.3)bareWires(at(wall,.8,.1,0,3.9),rand,4)
      }else if(kind==='quarter'){
        if(r<.16)put(0,.5,p=>sofa(p,1.6,pick([0x6a5a48,0x4a5a4a,0x7a4038])),1.7,.9,.8)
        else if(r<.3)put(.5,.3,p=>shelf(p,1.5,1.9,rand,pick(['books','boxes','bottles'])),1.6,.4,1.9)
        else if(r<.42)put(-.8,.45,p=>{table(p,.7,.6);plant(at(p,0,0,0,.74),.4,rand)},.7,.6,1)
        else if(r<.56)put(0,.4,p=>bench(p),1.7,.55,.9)
        else if(r<.68)put(.9,.32,p=>{plant(p,.9,rand)},.5,.5,1)
        else if(r<.8)put(-.6,.45,p=>{for(let q=0;q<3;q++)carton(at(p,q%2*.12,0,q*.3,q*.34),.55,.33,.45)},.7,.6,1)
        else put(.8,.4,p=>{woodChair(p,timber());cat(at(p,.02,.02,.4,.47),pick([0x3a3630,0xc98a4a,0xd8d0c0]))},.5,.5,.9)
        // A dado, a skirting board, and now and then somebody's name.
        box(wall,paint(0x6a5a44,.7,0,0,'wood'),0,.06,.012,3.78,.12,.024)
        box(wall,paint(0x6a5a44,.7,0,0,'wood'),0,1.02,.012,3.78,.05,.024)
        if(rand()<.22)landmark(wall,1.65,pick(['#2a4a7a','#7a2a22','#2a6a4a','#5a2a6a']))
        else if(rand()<.2)flag(wall,1.1,.75,1.6)
      }else{
        const metal=[steel(),rust(),iron(0x5d6b52)]
        for(let q=0;q<4;q++)rod(wall,metal[(q+n)%3],-1.88,.5+q*.62,.16+.05*(q%2),1.88,.5+q*.62,.16+.05*(q%2),[.09,.05,.12,.06][q],10)
        if(r<.4)gauge(at(wall,-.8,.1,0,1.8),r*4)
        if(r>.3&&r<.8)valve(at(wall,.6,.2,0,1.12),.14)
        put(0,.12,()=>{},3.7,.35,2)
        if(r<.3)put(.9,.65,p=>drum(p,pick([0x4a6a7a,0x8a5a2a,0x5a6a4a])),.6,.6,.9)
        else if(r<.45)put(-.9,.62,p=>barrel(p),.6,.6,.9)
        if(rand()<.18)sounds.push({kind:'drip',x,z})
      }
      if(rand()<.15&&notes<says.length*2)sign(at(wall,.2+rand()*.8,.02),says[notes++%says.length],.62,.42,0,1.5,.01,{written:true,tilt:0})
    })
    // On the floor and overhead.
    const lie=rand()
    if(kind==='yard'){
      for(const s of [-1,1])box(g,white,x+s*1.86,.002,z,.09,.004,3.4)
      if(lie<.25){box(g,yellow,x,.002,z,.14,.004,1.3);for(const s of [-1,1])box(g,yellow,x+s*.16,.002,z-.56,.13,.004,.56,0,-s*.65)}
      for(const s of [-1,1])box(g,stone(0x8d918f),x+s*1.95,3.24,z,.3,.34,4)
      if(j%2)sprinklers(g,[x-2,3.2,z-1.2],[x+2,3.2,z-1.2],3.4,0x9a2418,.03,3)
    }else if(kind==='frame'){
      box(g,iron(0x8a5a3a),x,3.86,z-2,4,.28,.16)
      box(g,iron(0x8a5a3a),x-2,3.86,z,.16,.28,4)
      if(lie<.3)for(let q=0;q<9;q++)slab(g,stone(0x8d8a82),x+(rand()-.5)*2.4,.03,z+(rand()-.5)*2.4,.08+.1*rand(),.05,.07+.08*rand(),.01,0,rand()*3)
      else if(lie<.42)box(g,cloth(0x8a94a0),x,.004,z,2.6,.006,2.2,0,rand()*.4)
      else if(lie<.5)hazardTape(g,x-1.3,z,x+1.3,z,.1)
    }else if(kind==='quarter'){
      if(lie<.42){
        const c=pick([0x7a3b2c,0x3e5566,0x4a5a3a,0x6a4a5a]), along=(i+j)%2
        box(g,cloth(c),x,.006,z,along?1.5:2.4,.01,along?2.4:1.5)
        box(g,cloth(0xc9b88a),x,.009,z,along?1.28:2.18,.01,along?2.18:1.28)
        box(g,cloth(c),x,.012,z,along?1.14:2.04,.01,along?2.04:1.14)
      }else if(lie<.56)for(let q=0;q<3;q++)washing(g,pick([0xd8d0c0,0x3e7a9a,0xb5442a,0xe0b050]),x-1+q,2.7,z-1.4,.6,.7)
      else if(lie<.68)lantern(g,x+1.2,2.4,z+1.2,3.1,pick([0xff8a4a,0xffd090]),.16,6)
    }else{
      for(const [o,r] of [[-.9,.13],[-.55,.08],[.8,.17]] as const)rod(g,[rust(),steel()][Number(o<0)],x-2,3.05-r,z+o,x+2,3.05-r,z+o,r,12)
      if(lie<.35){box(g,iron(),x,.004,z,1.1,.008,1.1);for(let q=0;q<9;q++)box(g,black,x-.45+q*.112,.009,z,.05,.004,.95)}
      else if(lie<.45)wetSign(at(g,x+1.1,z+1.1,lie*9))
      else if(lie<.55)cable(g,[x-2,3,z-1],[x+2,3,z+1.4],.6,.02)
    }
    // Something small that burns, for the rooms where nothing else does.
    if(!on&&rand()<.6){
      const [a,b]=[x+1.45,z+1.45]
      if(rand()<.5)campLamp(g,a,0,b,14);else for(let q=0;q<4;q++)candle(g,a-.12*q,0,b+.08*(q%2),.08+.05*q)
      block(a,b,.3,.3,.3)
    }
  }
  // Pillars where four rooms meet in the open, and a few that have been struck.
  for(let i=first+1;i<last;i++)for(let j=first+1;j<last;j++){
    if(![[i-1,j-1],[i,j-1],[i-1,j],[i,j]].every(([a,b])=>isPlain(a,b)))continue
    if((['v','h'] as const).some(axis=>[-1,0].some(o=>edgeAt(axis,axis==='v'?i:j,(axis==='v'?j:i)+o)!=='open')))continue
    const x=line(i), z=line(j), kind=districtAt(i,j), high={yard:3.4,frame:4,quarter:3.1,drains:3.3}[kind], w=kind==='quarter'?.4:.7
    block(x,z,w,w,high)
    box(g,stone(kind==='quarter'?0xc9bfa8:kind==='drains'?0x7a7c74:0xa9aca8),x,high/2,z,w,high,w)
    if(kind==='yard'||kind==='frame')for(let q=0;q<6;q++)box(g,q%2?black:yellow,x,.1+q*.2,z,w+.012,.2,w+.012)
    if(kind==='yard')for(const [dx,dz,turn] of [[0,1,0],[1,0,PI/2],[0,-1,PI],[-1,0,-PI/2]])sign(at(g,x+dx*.353,z+dz*.353,turn),[String.fromCharCode(65+(i+8)%26)+(j+9),String.fromCharCode(65+(i+8)%26)+(j+9)],.5,.3,0,2.1,.004,{bg:'#a9aca8',fg:'#23405e'})
    if(kind==='drains'){rod(g,rust(),x+.45,0,z,x+.45,high,z,.07,12);breakers(at(g,x,z+.35))}
    if(kind==='quarter'){ball(g,glow(0xffd090,7),x,2.2,z+.27,.07,.09,.07);rod(g,iron(),x,2.1,z+.2,x,2.1,z+.27,.012)}
  }
}
