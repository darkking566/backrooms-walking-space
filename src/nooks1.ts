import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, cabinet, carton, door, floorLamp, officeChair, picture, plant, shelf, sign, sofa, table, woodChair } from './furniture'
import { blob, cushion, limb, sheet } from './shapes'
import { bear, bulbs, mannequin, sedan } from './rooms'
import { coat, cone, cracks, crate, dark, drum, fern, flag, gauge, ironDoor, rebar, rust, steel, valve } from './props1'
import { bareWires, bucket, cable, cot, foldingTable, landmark, socket, toolbox, leaves, type Leaf } from './sets1'
import { bench, brass, campLamp, candle, cat, cloth, enamel, glow, glowSign, hazardTape, iron, jar, lantern, lathe, mug, pane, poster, stone, stool, timber, torus, steam } from './props2'
import type { Kit, Scene } from './kit'

// Landmarks around Level 1 in a single room. The way in is in the middle of the
// front, so everything stands along the other three sides.
const {PI,sin,cos}=Math, W=1.9, D=1.9
const ring=(n:number,f:(a:number,i:number)=>void)=>{for(let i=0;i<n;i++)f(i*2*PI/n,i)}
const set=(k:Kit,x:number,z:number,turn:number,make:(g:T.Group)=>void,w:number,d=w,h=1)=>{
  make(at(k.g,x,z,turn))
  k.block(x,z,w,d,h)
}
const back=(k:Kit,x=0)=>at(k.g,x,-D+.03), left=(k:Kit,z=0)=>at(k.g,-W+.03,z,PI/2), right=(k:Kit,z=0)=>at(k.g,W-.03,z,-PI/2)
const note=(g:T.Object3D,x:number,y:number,words:[string,string],w=.9)=>sign(g,words,w,w*.4,x,y,0,{written:true})
const rug=(k:Kit,color:number,w=2.2,d=1.7)=>{
  box(k.g,cloth(color),0,.008,0,w,.014,d)
  box(k.g,cloth(new T.Color(color).offsetHSL(.04,0,.09).getHex()),0,.011,0,w-.24,.014,d-.24)
}
const hang=(k:Kit,power=1.3,tone:'warm'|'cold'|'gold'='gold',x=0,z=0,y=3.1)=>k.lamp(x,z,{kind:'hang',y,tone,power,steady:tone==='gold'})
// A door that leads somewhere, set in the back wall with its lintel and a number.
const wayOut=(k:Kit,make:(p:T.Object3D)=>void,words:[string,string],glowing=0)=>{
  make(back(k))
  k.block(0,-D+.1,1.3,.25,2.2)
  sign(back(k),words,1,.24,0,2.5,.02,{bg:'#23262a',fg:'#e9e4d2',glow:glowing})
}
// What the walls of an ordinary room have, where the landmark itself leaves them bare.
const bare=new Set('oldpc robots sweater soup radioshop bicycles signs meters ballpit growing taxi landmarkroom carseat cardcats crossing relay loosefloor pizza cardboarddoor bunker'.split(' '))
const fit=(k:Kit)=>{
  const {g,rand}=k, wood=paint(0x4a4238,.8,0,0,'wood'), tube=enamel(0x8d9088), T1=2.86
  box(g,wood,0,.06,-D+.012,W*2,.12,.024)
  for(const s of [-1,1])box(g,wood,s*(W-.012),.06,0,.024,.12,D*2)
  // A conduit round the room, down to a socket, with a box where it turns off.
  limb(g,tube,[[-W+.05,T1,D-.3],[-W+.05,T1,-D+.16],[-W+.08,T1,-D+.08],[-W+.16,T1,-D+.05],[W-.35,T1,-D+.05]],[.018,.018],8,40)
  rod(g,tube,W-.3,T1,-D+.05,W-.3,.42,-D+.05,.014,8)
  slab(g,tube,W-.3,T1,-D+.045,.14,.14,.08,.012)
  for(let i=0;i<4;i++)box(g,steel(),-1.3+i*.75,T1,-D+.035,.03,.07,.05)
  socket(at(g,W-.3,-D+.01),.35)
  // A vent that has blackened the wall over it.
  const v=at(g,-W+.02,-.35,PI/2,2.45)
  slab(v,enamel(0x9a9b92),0,0,.01,.5,.3,.03,.008)
  box(v,dark(),0,0,.026,.43,.23,.004)
  for(let i=0;i<7;i++)slab(v,enamel(0xa8a99f),0,-.1+i*.033,.034,.43,.018,.02,.003,.6)
  cracks(at(g,W-.012,-.9,-PI/2,1.7+.6*rand()),.45,rand,0,4)
}
const nook=(id:string,zh:string,en:string,look:[string,string,string],build:(k:Kit)=>void,h?:number):Scene=>({id,zh,en,w:1,d:1,light:'none',look,h,build:bare.has(id)?k=>{build(k);fit(k)}:build})

export const nooks:Scene[]=[
  // ---- Rooms somebody has made their own.
  nook('oldpc','還開著的舊電腦','The Old Computer, Still On',['tan','boards','white'],k=>{
    set(k,-.3,-1.35,0,p=>{
      table(p,1.7,.75,.74,timber(0x7a5a3a))
      const beige=enamel(0xd2c8a8)
      slab(p,beige,-.1,.83,-.02,.46,.14,.42,.015)
      slab(p,beige,-.1,1.1,-.05,.42,.38,.38,.03)
      picture(p,.32,.25,-.1,1.12,.145,(c,w,h)=>{c.fillStyle='#041008';c.fillRect(0,0,w,h);c.fillStyle='#5aff8a';c.font=`${h*.1}px monospace`;c.textBaseline='top';['C:\\> DIR','LEVEL0   <GONE>','LEVEL1   <HERE>','LEVEL2   <SOON>','YOU.EXE  RUNNING','','C:\\> _'].forEach((s,i)=>c.fillText(s,w*.06,h*(.08+i*.125)))},{glow:5})
      box(p,dark(),.04,.85,.195,.12,.012,.004)
      slab(p,beige,-.1,.775,.29,.46,.03,.16,.008)
      for(let r=0;r<4;r++)for(let i=0;i<13;i++)box(p,enamel(0xe6dec4),-.31+i*.034,.795,.235+r*.033,.028,.012,.026)
      slab(p,beige,.24,.77,.28,.06,.025,.1,.01)
      mug(p,.5,.745,.1,0xb5342a)
      for(let i=0;i<6;i++)box(p,paint(0xe9e4d4,.9,0,0,'card'),.6,.75+i*.004,-.15,.21,.003,.29,0,.1*i)
    },1.7,.75,1.3)
    set(k,-.35,-.5,PI,p=>officeChair(p,0,0,0,0x5a3a2a),.5,.5,.9)
    set(k,1.45,-1.5,0,p=>cabinet(p,4,0x6a7468),.5,.6,1.4)
    plant(at(k.g,1.45,-1.5,0,1.33),.5,k.rand)
    set(k,-1.6,.9,PI/2,p=>shelf(p,1.3,1.9,k.rand,'boxes'),.36,1.3,1.9)
    note(back(k),-.9,1.75,['硬碟裡有一份\n你明天寫的日記。','On the disk is the diary\nyou will write tomorrow.'],.7)
    k.sound('tick',-.3,-1.3)
    hang(k)
  }),
  nook('cell','磚牢房','The Brick Cell',['brick','dark','dusk'],k=>{
    const {g}=k
    set(k,-1.3,-.9,0,p=>{slab(p,iron(),0,.42,0,.85,.05,1.8,.01);cushion(p,cloth(0x6a6a5a),0,.5,0,.82,.12,1.75);cushion(p,cloth(0x9a968a),0,.6,-.7,.55,.1,.3);for(const q of [-.8,.8])cable(p,[-.42,1.4,q],[.4,.44,q],0,.008)},.9,1.85,.6)
    for(let i=0;i<9;i++)rod(g,iron(),.15+i*.2,0,.75,.15+i*.2,2.9,.75,.016,8)
    for(const y of [.1,1.45,2.8])box(g,iron(),.95,y,.75,1.9,.06,.03)
    k.block(1,.75,1.8,.1,2.8)
    set(k,1.4,-1.45,0,p=>{lathe(p,enamel(0xc9c4b0),[[0,.0],[.14,0],[.16,.3],[.23,.42],[.2,.42],[.12,.3],[0,.28]],22)},.5,.5,.5)
    // Days, in fives, all the way up the wall.
    for(let r=0;r<9;r++)for(let q=0;q<7;q++){const p=back(k,-1.1+q*.36);if((r*7+q)%11===10)continue;for(let i=0;i<4;i++)box(p,stone(0xd8d0bc),i*.045,.75+r*.2,0,.007,.13,.004,0,0,.06*sin(i*3+r));box(p,stone(0xd8d0bc),.068,.75+r*.2,.001,.23,.007,.004,0,0,.5)}
    pane(g,-W+.05,2.6,-.9,.7,.45,PI/2,0xaac4d8,3)
    for(let i=0;i<4;i++)rod(g,iron(),-W+.1,2.35,-1.15+i*.17,-W+.1,2.85,-1.15+i*.17,.014,6)
    note(left(k,.9),0,1.6,['門從來沒有鎖過','It was never locked'],.8)
    hang(k,1,'gold',.3,-.4)
  }),
  nook('infirmary','只剩一張床的醫務室','The Infirmary with One Bed',['tiles','tilefloor','white'],k=>{
    const {g}=k, white=enamel(0xe6e8e4)
    set(k,-1.2,-.8,0,p=>{for(const [a,b] of [[-.42,-.95],[.42,-.95],[-.42,.95],[.42,.95]])rod(p,white,a,0,b,a,1,b,.022);for(const b of [-.95,.95])for(let i=0;i<5;i++)rod(p,white,-.42+i*.21,.4,b,-.42+i*.21,.98,b,.012,6);for(const b of [-.95,.95])rod(p,white,-.42,.98,b,.42,.98,b,.022);cushion(p,cloth(0xe9e8e0),0,.52,0,.84,.2,1.86);cushion(p,cloth(0xf0eee6),0,.67,-.68,.6,.14,.36);cushion(p,cloth(0x8fb0b8),0,.63,.35,.86,.08,1.15)},.9,2,.9)
    rod(g,steel(),-.55,0,-1.6,-.55,1.9,-1.6,.014);slab(g,paint(0xc8d8d0,.15,0,.1),-.55,1.72,-1.55,.14,.24,.05,.02);cable(g,[-.55,1.6,-1.55],[-1,.7,-1],.2,.004,0xd8e0dc)
    set(k,1.45,-1.3,-PI/2+.0,p=>{slab(p,white,0,.95,0,1,1.9,.4,.02);for(const s of [-1,1])box(p,paint(0x9ab8b8,.08,0),s*.24,1.3,.205,.42,.9,.01);for(let r=0;r<3;r++)for(let i=0;i<8;i++)jar(p,-.42+i*.12,.95+r*.3,.12,[0x8a4a1c,0xe9e4d6,0x3a6a8a][(i+r)%3],.13,.03);for(const [a,b] of [[.2,.06],[.06,.2]])box(p,paint(0xb5231a,.4,0),0,.45,.206,a,b,.004)},.45,1,1.9)
    set(k,1.3,.3,-PI/2,p=>{rod(p,steel(),0,0,0,0,.5,0,.03);rod(p,white,0,.5,0,0,.55,0,.17,20)},.35,.35,.5)
    picture(back(k,.5),.55,.7,0,1.7,0,(c,w,h)=>{c.fillStyle='#f4f2ea';c.fillRect(0,0,w,h);c.fillStyle='#1c1c1a';c.textAlign='center';['E','F P','T O Z','不 要 看','後 面'].forEach((s,i)=>{c.font=`bold ${h*(.2-.035*i)}px sans-serif`;c.fillText(s,w/2,h*(.2+.18*i))})})
    hang(k,1.4,'cold',0,-.6,3.3)
    k.sound('tick',-1,-1)
  }),
  nook('padded','軟墊房與陷進地裡的椅子','The Padded Room with the Sunken Chair',['none','none','white'],k=>{
    const {g}=k, pad=paint(0xd6ccb0,.75,0,0,'cloth')
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      cushion(g,pad,-1.52+i*.76,.4+j*.76,-D+.08,.78,.78,.2)
      for(const s of [-1,1])cushion(at(g,s*(W-.08),-1.52+i*.76,PI/2),pad,0,.4+j*.76,0,.78,.78,.2)
      cushion(g,pad,-1.52+i*.76,-.02,-1.52+j*.76,.78,.12,.78)
      if(i!==2||j>2)if(i%4===0)cushion(g,pad,-1.52+i*.76,.4+j*.76,D-.08,.78,.78,.2)
    }
    const p=at(g,.2,-.8,.4,-.32);p.rotation.z=.14;p.rotation.x=.1
    woodChair(p,timber(0x7a4a2a))
    k.block(.2,-.8,.6,.6,.6)
    for(let i=0;i<9;i++)torus(g,paint(0xb8ac8c,.8,0,0,'cloth'),.2,.045-.002*i,-.8,.3+.05*i,.01)
    for(let i=0;i<4;i++)box(g,paint(0x5a2a22,.9,0),-1.1+i*.07,1.3,-D+.19,.012,.28,.01,0,0,.1*i)
    k.block(0,-D+.05,3.8,.25);k.block(-W+.05,0,.25,3.8);k.block(W-.05,0,.25,3.8)
    hang(k,1.4,'cold',0,0,3.7)
  }),
  nook('paintings','連地板都掛畫的房間','Paintings on Every Side, and Below',['legend','boards','dusk'],k=>{
    const paintIt=(n:number)=>(c:CanvasRenderingContext2D,w:number,h:number)=>{
      const hue=(n*67)%360, s=c.createLinearGradient(0,0,0,h)
      s.addColorStop(0,`hsl(${hue},45%,${30+n%4*8}%)`);s.addColorStop(1,`hsl(${(hue+50)%360},50%,60%)`)
      c.fillStyle=s;c.fillRect(0,0,w,h)
      if(n%4===0){c.fillStyle=`hsl(${hue},30%,16%)`;for(let i=0;i<7;i++){c.fillRect(w*(.08+i*.13),h*(.4+.1*(i%3)),w*.08,h*.6)}c.fillStyle='#ffd98a';for(let i=0;i<16;i++)c.fillRect(w*(.1+(i%7)*.13),h*(.55+(i%4)*.1),w*.02,h*.03)}
      if(n%4===1){c.fillStyle='#1c1614';c.beginPath();c.ellipse(w/2,h*.42,w*.17,h*.2,0,0,7);c.fill();c.beginPath();c.ellipse(w/2,h*1.02,w*.38,h*.38,0,0,7);c.fill()}
      if(n%4===2){for(let i=0;i<40;i++){c.fillStyle=`hsl(${hue+90+i*4},45%,${28+i%5*7}%)`;c.beginPath();c.ellipse((i*61)%w,h*(.55+.45*((i*29)%50)/50),w*.09,h*.05,i,0,7);c.fill()}c.fillStyle='#f4ead0';c.beginPath();c.arc(w*.7,h*.26,h*.09,0,7);c.fill()}
      if(n%4===3){c.strokeStyle='#f0e4c8';c.lineWidth=h*.012;for(let i=0;i<9;i++)c.strokeRect(w*(.05+i*.05),h*(.05+i*.05),w*(.9-i*.1),h*(.9-i*.1));c.fillStyle='#120e0c';c.fillRect(w*.46,h*.44,w*.08,h*.12)}
    }
    const frame=(p:T.Object3D,x:number,y:number,w:number,h:number,n:number)=>{const f=[brass(),timber(0x4a2a1a),timber(0x2a1c14)][n%3];for(const s of [-1,1]){box(p,f,x+s*w/2,y,.03,.06,h+.06,.06);box(p,f,x,y+s*h/2,.03,w+.06,.06,.06)}picture(p,w,h,x,y,.015,paintIt(n))}
    let n=0
    for(const wall of [back(k),left(k),right(k)])for(const [x,y,w,h] of [[-1.3,2.9,.8,1],[-.3,3.1,.9,.6],[.7,2.8,.7,.9],[1.45,3,.5,.7],[-1.35,1.75,.7,.9],[-.35,2.1,.9,1.1],[.75,1.65,.95,.95],[1.55,2,.4,.5],[-1.3,.7,.9,.7],[-.2,.85,.8,.95],[.75,.55,.8,.7],[1.55,.95,.45,.9]])frame(wall,x,y,w,h,n++)
    const floor=at(k.g,0,0,0,.004);floor.rotation.x=-PI/2
    for(const [x,y,w,h] of [[-1.2,1.1,1,.8],[0,1.2,1,1.1],[1.2,1,1,.8],[-1.2,-.1,.9,1.2],[.1,-.1,1.2,.9],[1.3,-.2,.8,1.1],[-1,-1.2,1.1,.7],[1,-1.2,1,.7]]){const p=at(floor,0,0);p.scale.z=.15;frame(p,x,y,w,h,n++)}
    k.lamp(0,0,{kind:'hang',y:3.6,tone:'warm',power:2.4,steady:true})
  }),
  nook('corridor','會消失的走廊門','The Door at the End That Is Not',['white','slab','white'],k=>{
    const {g}=k, wall=paint(0xd8d8d0,.85,0,0,'stone'), floor=paint(0x8a8a82,.8,0,0,'stone')
    // It looks long. It is a metre and a half, drawn together towards the end.
    const n=9
    for(let i=0;i<n;i++){
      const q=i/n, z=.3-q*2.1, s=1-.78*q**.8, d=2.1/n
      for(const e of [-1,1])box(g,i%2?wall:paint(0xcfcfc6,.85,0,0,'stone'),e*(1.35*s+.02),1.5*s+.62*(1-s),z-d/2,.05,3*s,d)
      box(g,floor,0,.62*(1-s)*.9,z-d/2,2.7*s,.03,d)
      box(g,wall,0,3*s+.62*(1-s),z-d/2,2.7*s,.04,d)
      if(i%2===0)box(g,glow(0xf4f8ee,i?7:12),0,3*s+.62*(1-s)-.03,z-d/2,.7*s,.02,d*.5)
    }
    const e=at(g,0,-D+.08,0,.5);e.scale.setScalar(.3)
    door(e,0x5a3420,2.05)
    k.block(0,-.75,3.8,2.2)
    for(const s of [-1,1])box(g,wall,s*1.65,2,.32,.55,4,.06)
    box(g,wall,0,3.5,.32,2.8,1,.06)
    note(at(g,-1.62,.36),0,1.6,['走近一點，\n它就不在了','Come closer and\nit is not there'],.42)
    hang(k,.7,'cold',0,1.2)
  }),
  nook('clawed','有爪痕的床墊','The Clawed Mattress',['rough','worn','dusk'],k=>{
    const {g,rand}=k
    set(k,-.5,-.9,.15,p=>{cushion(p,cloth(0x9a9484),0,.13,0,1.4,.26,1.95);for(let i=0;i<9;i++)box(p,cloth(0x6a7a8a),-.6+i*.15,.262,0,.012,.004,1.8);for(let i=0;i<4;i++)limb(p,paint(0x241c18,1,0),[[-.2+i*.11,.262,-.5],[-.1+i*.12,.272,0],[-.15+i*.12,.262,.6]],[.004,.018,.004],5,10);for(let i=0;i<14;i++)ball(p,paint(0xe4dcc4,1,0,0,'fur'),(rand()-.5)*.8,.29,(rand()-.5)*1.2,.06,.04,.07)},1.45,2,.3)
    for(const [x,y,s,a] of [[-.9,1.6,1.4,.3],[.7,1.3,1,-.2]])for(let i=0;i<4;i++)limb(back(k),paint(0x141210,1,0),[[x+i*.09,y+.4*s,0],[x+i*.1+a*.2,y,.008],[x+i*.09+a*.5,y-.45*s,0]],[.003,.013,.002],5,10)
    set(k,1.4,-1.4,-.3,p=>crate(p,.7,.5,.6),.8,.7,.5)
    campLamp(g,1.35,.5,-1.35,16)
    cable(g,[-1.8,2.3,-.2],[1.8,2.4,-.6],.15,.006)
    sheet(g,cloth(0x5a4a3a),(u,v)=>[-1.8+u*.75,2.28-1.5*v-.1*u,-.25+.05*sin(u*9)*v],10,10,.01)
    note(right(k,.6),0,1.6,['第三晚。\n牠睡在我旁邊。','Third night.\nIt slept beside me.'],.8)
    hang(k,.5,'gold',.6,.6)
  }),
  nook('robots','一箱醒著的玩具機器人','A Crate of Toy Robots, Awake',['pale','boards','white'],k=>{
    const {g,rand}=k
    set(k,-.6,-1.2,.1,p=>{crate(p,1.2,.55,.9);},1.3,1,.6)
    const robot=(p:T.Object3D,c:number,s:number)=>{const m=enamel(c), n=steel();slab(p,m,0,.13*s,0,.12*s,.13*s,.08*s,.01);slab(p,n,0,.24*s,0,.09*s,.075*s,.075*s,.01);for(const e of [-1,1]){ball(p,glow(0x5ad8ff,6),e*.022*s,.245*s,.04*s,.011*s,.011*s,.006*s);slab(p,n,e*.075*s,.14*s,0,.025*s,.1*s,.03*s,.006);slab(p,m,e*.032*s,.035*s,.005,.04*s,.07*s,.06*s,.006)}rod(p,n,0,.27*s,0,0,.32*s,0,.004,5);ball(p,glow(0xff4a3a,8),0,.325*s,0,.009*s,.009*s,.009*s);rod(p,brass(),0,.14*s,-.04*s,0,.14*s,-.07*s,.006*s);box(p,glow(0xffc040,4),0,.14*s,.042*s,.05*s,.03*s,.003)}
    for(let i=0;i<14;i++)robot(at(g,-1.05+.15*(i%7),-1.4+.32*(i>>3),rand()*.8-.4,.55),[0xb5231a,0x2a6a9a,0xe0b030,0x3a7a4a][i%4],1+.5*(i%3===0?1:0))
    // Those on the floor walk in a ring, all in step.
    for(let i=0;i<7;i++)k.move(.55,.0,.0,0,m=>robot(at(m,.72,0,PI),[0xb5231a,0x2a6a9a,0xe0b030][i%3],1.2),(m,t)=>{m.rotation.y=-t*.35-i*.9;m.position.y=.012*Math.abs(sin(t*6+i))})
    k.block(.55,0,.8,.8,.2)
    set(k,1.5,-1.4,-.5,p=>shelf(p,.8,1.7,rand,'boxes'),.8,.5,1.7)
    k.sound('tick',.5,0)
    hang(k,1.4,'gold')
  }),
  nook('sweater','毛衣與天光終見','The Jumper and the Clock',['tan','boards','white'],k=>{
    const {g}=k
    rug(k,0x7a3b2c)
    set(k,-.9,-1,.5,p=>{for(const s of [-1,1])rod(p,timber(0x6b4327),s*.27,.04,-.4,s*.27,.03,.45,.03);woodChair(p,timber(0x6b4327));cushion(p,cloth(0x9a4a3a),0,.5,.02,.42,.1,.4)},.7,.9,1)
    // It hangs unfinished, and is a little longer each time.
    const p=at(g,.75,-D+.12,0,1.75), wool=paint(0xb5442a,1,0,0,'fur')
    cushion(p,wool,0,-.05,0,.56,.68,.12)
    for(const s of [-1,1])limb(p,wool,[[s*.24,.22,0],[s*.44,-.02,.02],[s*.46,-.36,.03]],[.085,.08,.07],10,10)
    for(let r=0;r<3;r++)for(let i=0;i<9;i++)box(p,cloth([0xe9dcb8,0x3e6a7a,0xe0a030][r]),-.24+i*.06,.02-r*.1,.064,.03,.03,.008,0,0,PI/4)
    rod(p,timber(),-.35,.3,0,.35,.3,0,.012)
    cable(g,[.95,1.35,-1.75],[-.6,.55,-.8],.3,.006,0xb5442a)
    ball(g,wool,-.4,.12,-.5,.12,.12,.12)
    const c=at(back(k,-.55),0,0,0,2.35)
    rod(c,timber(0x4a2c1c),0,0,0,0,0,.05,.3,30);rod(c,paint(0xf0ead6,.4,0,.7),0,0,.05,0,0,.054,.26,30)
    for(let i=0;i<12;i++)box(c,dark(),.22*sin(i*PI/6),.22*cos(i*PI/6),.056,.01,.035,.002,0,0,-i*PI/6)
    k.move(-.55,2.35,-D+.095,0,m=>box(m,dark(),0,.09,0,.012,.19,.003),(m,t)=>{m.rotation.z=t*.4})
    k.sound('tick',-.5,-1.8)
    sign(right(k,-.4),['天光終見','DAYLIGHT AT LAST'],1.1,.36,0,1.8,0,{bg:'#e9dcb8',fg:'#7a2a1c'})
    set(k,1.45,.6,0,q=>floorLamp(q,1.5,10),.3,.3,1.5)
    set(k,1.45,-1.3,-.2,q=>{table(q,.55,.55,.6);mug(q,0,.62,0);candle(q,-.15,.62,.1)},.6,.6,.7)
    hang(k,.9,'gold')
  }),
  nook('teahouse','三疊茶室','Tea Room of Three Mats',['tan','boards','white'],k=>{
    const {g}=k, mat=paint(0xb5ad6a,.95,0,0,'cloth'), black=paint(0x1c1a18,.6,0,0,'wood')
    for(const [x,z,w,d] of [[-.95,-.55,1.86,2.5],[.95,-.55,1.86,2.5]]){box(g,mat,x,.05,z,w,.1,d);for(const s of [-1,1])box(g,black,x+s*w/2,.052,z,.05,.1,d)}
    box(g,timber(),0,.05,.74,3.8,.1,.08)
    // Paper screens, lit from the other side.
    for(const p of [left(k,-.5),right(k,-.5)]){box(p,glow(0xffe8c0,1.7),0,1.15,.02,2.4,1.9,.01);for(let i=0;i<=6;i++)box(p,black,-1.2+i*.4,1.15,.035,.025,1.95,.025);for(let i=0;i<=5;i++)box(p,black,0,.2+i*.38,.035,2.42,.02,.025)}
    set(k,0,-.6,0,p=>{slab(p,timber(0x5a3420),0,.36,0,1.1,.05,.7,.015);for(const a of [-.45,.45])for(const b of [-.26,.26])box(p,timber(0x5a3420),a,.22,b,.05,.26,.05);lathe(at(p,-.15,0,0,.385),iron(0x2a2e2c),[[0,0],[.08,.01],[.1,.07],[.07,.12],[0,.13]],20);limb(p,iron(0x2a2e2c),[[-.05,.43,0],[0,.47,0],[.03,.5,0]],[.014,.012,.01],7,8);torus(p,iron(0x2a2e2c),-.15,.53,0,.06,.006,false,16);for(const [a,b] of [[.2,-.15],[.25,.12]])lathe(at(p,a,b,0,.385),paint(0x7a9a8a,.25,0,0,'stone'),[[.02,0],[.04,.01],[.045,.06],[.038,.06],[.03,.012],[0,.01]],16)},1.1,.7,.45)
    for(const s of [-1,1])cushion(g,cloth(0x7a2a2a),s*.85,.14,-.6,.5,.1,.5)
    const t=back(k,.6);box(t,cloth(0xe9e2cc),0,1.65,.01,.5,1.3,.008);sign(t,['無\n處','NO\nWHERE'],.4,.9,0,1.7,.016,{bg:'#e9e2cc',fg:'#1a1614'})
    set(k,-1,-1.6,0,p=>{lathe(p,paint(0x4a3a30,.4,0,0,'stone'),[[0,.1],[.07,.1],[.1,.22],[.05,.36],[.06,.4]],18);limb(p,paint(0x4a3a2a,.95,0,0,'bark'),[[0,.35,0],[.12,.7,.02],[.02,.95,0],[.25,1.2,.03]],[.012,.011,.009,.004],6,12);for(let i=0;i<9;i++)ball(p,paint(0xe9b0b8,.8,0),.03+.2*sin(i*2),.7+.055*i,.03*cos(i*3),.03,.025,.03)},.3,.3,1)
    lantern(g,0,2.6,-.4,4,0xffe0b0,.26,11)
    hang(k,.6,'gold',0,1.2)
  }),
  nook('carseat','半輛車的客廳','Half a Car, for Sitting In',['concrete','slab','sheet'],k=>{
    const {g}=k
    rug(k,0x3e5566,2.4,1.8)
    set(k,-.95,-1.35,.25,p=>{for(const s of [-1,1]){cushion(p,paint(0x7a2a22,.5,0,0,'cloth'),s*.33,.38,.03,.62,.24,.6);cushion(p,paint(0x7a2a22,.5,0,0,'cloth'),s*.33,.75,-.26,.62,.62,.2,-.2);cushion(p,paint(0x7a2a22,.5,0,0,'cloth'),s*.33,1.12,-.35,.3,.18,.12,-.2)}box(p,iron(),0,.14,0,1.3,.2,.5)},1.4,.9,1)
    set(k,1.1,-1.1,-.4,p=>{for(const s of [0,.2,.4])torus(p,paint(0x171614,.85,0),0,.1+s,0,.28,.1);rod(p,paint(0x9ab8b8,.05,.1),0,.52,0,0,.54,0,.42,32);mug(p,.1,.54,.1);candle(p,-.12,.54,0)},.8,.8,.6)
    // The bonnet has become a shelf; both its lamps are on.
    const f=back(k,.1);slab(f,enamel(0x23405e),0,1.95,.2,1.8,.5,.4,.06);for(const s of [-1,1]){rod(f,steel(),s*.65,1.95,.38,s*.65,1.95,.42,.14,24);rod(f,glow(0xfff0c8,18),s*.65,1.95,.41,s*.65,1.95,.43,.115,24)}for(let i=0;i<8;i++)box(f,steel(),0,1.8+i*.04,.41,.8,.012,.015)
    sign(f,['L1-1997','L1-1997'],.5,.13,0,1.72,.415,{bg:'#e9e4d2'})
    bear(at(f,-.5,.16,.2,2.2));plant(at(f,.5,.18,0,2.2),.45,k.rand)
    k.block(.1,-D+.2,1.8,.4,.3)
    hang(k,.7,'gold')
    bulbs({g},-W+.1,.9,W-.1,-.6,3.2)
  }),
  nook('cranes','一千零一隻紙鶴','A Thousand and One Paper Cranes',['white','slab','white'],k=>{
    const {g,rand}=k, tones=[0xb5342a,0xe0a030,0xe9e4d6,0x3e7a9a,0xd98aa0,0x6a9a6a,0x7a6aa0].map(c=>paint(c,.9,0,.12,'card'))
    const geo=new T.BufferGeometry(), tri=(...p:number[][])=>p.flat()
    // Two wings, a neck and a tail out of one sheet.
    const pts=tri([0,0,.05],[.1,.06,0],[0,.0,-.05],[0,0,-.05],[-.1,.06,0],[0,0,.05],[0,0,.04],[0,.07,.11],[.012,0,.02],[0,0,-.04],[0,.09,-.1],[.012,0,-.02],[.02,-.03,0],[0,0,.05],[0,0,-.05],[-.02,-.03,0],[0,0,-.05],[0,0,.05])
    const both2=[...pts];for(let i=0;i<pts.length;i+=9)both2.push(pts[i],pts[i+1],pts[i+2],pts[i+6],pts[i+7],pts[i+8],pts[i+3],pts[i+4],pts[i+5])
    geo.setAttribute('position',new T.Float32BufferAttribute(both2,3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Array(both2.length/3*2).fill(0),2));geo.computeVertexNormals()
    for(let s=0;s<46;s++){
      const x=(rand()*2-1)*1.75, z=(rand()*2-1)*1.75, low=Math.abs(x)<.9&&z>-1?2.15:.5+rand()*1.2, n=Math.floor((3.8-low)/.15)
      rod(g,cloth(0xd8d0bc),x,low,z,x,4,z,.0025,3)
      for(let i=0;i<n;i++){const m=new T.Mesh(geo,tones[(s+(i>>2))%7]);m.position.set(x,low+i*.15,z);m.rotation.y=rand()*6;g.add(m)}
    }
    set(k,0,-1.35,0,p=>{slab(p,timber(0x7a4a2a),0,.3,0,1.1,.06,.6,.02);for(const a of [-.45,.45])box(p,timber(0x7a4a2a),a,.14,0,.06,.28,.5);for(let i=0;i<8;i++)box(p,tones[i%7],.3,.335+i*.004,0,.16,.003,.16,0,.1*i);const m=new T.Mesh(geo,tones[2]);m.position.set(-.1,.37,.1);m.scale.setScalar(1.6);p.add(m)},1.1,.6,.4)
    note(right(k,.2),0,1.3,['還差一隻','One more to go'],.6)
    k.lamp(0,0,{kind:'hang',y:3.7,tone:'warm',power:2.2,steady:true})
  }),
  nook('keys','一萬把鑰匙','Ten Thousand Keys',['legend','boards','dusk'],k=>{
    const {rand}=k, metals=[brass(),steel(),paint(0x8a5a34,.4,.7),iron(0x5a5148)]
    const key=(p:T.Object3D,m:T.Material,s:number)=>{torus(p,m,0,-.02*s,0,.018*s,.005*s,false,12);box(p,m,0,-.075*s,0,.008*s,.08*s,.005*s);for(const y of [-.1,-.115])box(p,m,.011*s,y*s,0,.016*s,.008*s,.004*s)}
    for(const p of [back(k),left(k),right(k)])for(let r=0;r<11;r++){box(p,timber(0x3a2016),0,.6+r*.26,.0,3.6,.03,.02);for(let i=0;i<26;i++)if(rand()<.9)key(at(p,-1.72+i*.138+rand()*.02,.02,0,.6+r*.26),metals[Math.floor(rand()*4)],.9+rand()*.9)}
    set(k,.2,-1.1,.2,p=>{slab(p,timber(0x5a3420),0,.45,0,.6,.9,.6,.02);slab(p,cloth(0x5a1c1c),0,.93,0,.5,.06,.5,.02);const q=at(p,.1,0,0,.97);q.rotation.x=PI/2;key(q,glow(0xffd070,2.4),2.4)},.65,.65,1)
    note(at(k.g,.2,-.78,.2),0,.6,['這把打得開','This one fits'],.42)
    hang(k,1.5,'gold',.2,-.7)
  }),
  nook('candles','停電夜的燭海','Candles for the Next Blackout',['gothic','dark','dusk'],k=>{
    const {g,rand}=k
    for(let s=0;s<4;s++){box(g,stone(0x5a5650),0,.16+s*.3,-D+.35+(3-s)*.0-.0+ (3-s)*.28,3.6-.3*s,.32,.3);for(let i=0;i<13-s;i++)candle(g,-1.6+.15*s+i*.27+.05*(rand()-.5),.32+s*.3,-D+.35+(3-s)*.28+.1*(rand()-.5),.05+.2*rand())}
    k.block(0,-1.1,3.6,1.5,1.2)
    for(let i=0;i<26;i++){const s=i%2?-1:1;candle(g,s*(1.25+.5*rand()),0,-.2+1.7*rand(),.05+.2*rand())}
    k.block(-1.5,.7,.6,2,.2);k.block(1.5,.7,.6,2,.2)
    ball(g,glow(0xffb45a,5),0,1.75,-1.62,.16,.2,.1);torus(g,brass(),0,1.78,-1.6,.34,.02,false,30)
    for(const x of [-1,0,1])k.lamp(x,-1,{kind:'hang',y:3.2,tone:'gold',power:.5,steady:true})
    note(left(k,-.4),0,1.7,['燈熄滅時，\n它們自己點亮。','When the lamps go out\nthese light themselves.'],.9)
  }),
  nook('soup','只剩一鍋的湯站','The Last Pot of Soup',['pale','slab','white'],k=>{
    const {g}=k
    set(k,-.2,-1.2,0,p=>{foldingTable(p,1.8,.75);lathe(at(p,-.4,0,0,.75),steel(),[[0,0],[.24,0],[.25,.36],[.27,.38],[.24,.38],[.235,.04],[0,.03]],26);rod(p,paint(0xc9682a,.3,0),-.4,1.06,0,-.4,1.08,0,.235,24);for(let i=0;i<7;i++)ball(p,paint([0xd98a2a,0x7a9a3a,0xe9dcb0][i%3],.5,0),-.4+.17*cos(i*2.4),1.085,.17*sin(i*2.4),.028,.016,.028);limb(p,steel(),[[-.3,1.05,.05],[-.18,1.3,.12],[-.12,1.42,.14]],[.012,.01,.01],6,8);for(let i=0;i<5;i++)lathe(at(p,.35,.1,0,.75+i*.03),enamel(0xe9e4d6),[[.05,0],[.09,.05],[.085,.05],[.045,.01],[0,.01]],16);for(let i=0;i<4;i++){lathe(at(p,.05+.0*i,.2-.15*i,0,.75),enamel(0x3e6a7a),[[.05,0],[.09,.05],[.085,.05],[.045,.01],[0,.01]],16)}},1.8,.75,1.1)
    sign(back(k,.2),['今日的湯\n昨日的湯\n明日的湯','TODAY’S SOUP\nYESTERDAY’S SOUP\nTOMORROW’S SOUP'],1.4,.7,0,2.1,0,{bg:'#23382f',fg:'#eef2e8'})
    set(k,-1.45,.9,PI/2,p=>bench(p,1.4),.5,1.4,.8);set(k,1.45,.9,-PI/2,p=>bench(p,1.4),.5,1.4,.8)
    k.sound('fire',-.6,-1.2);campLamp(g,.55,.75,-1.4,14)
    set(k,1.45,-1.2,0,p=>{for(let i=0;i<3;i++)carton(at(p,0,0,.2*i,i*.32),.55,.31,.45)},.6,.5,1)
    hang(k)
  }),
  nook('shoes','等著被穿走的鞋','Shoes Waiting to Be Worn',['pale','boards','white'],k=>{
    const shoe=(p:T.Object3D,c:number,s:number)=>{const m=paint(c,.55,0,0,'plastic');slab(p,paint(0x1c1816,.8,0),0,.012,0,.09*s,.022*s,.27*s,.008);blob(p,m,'shoe',()=>[[0,.045,.07,0,.05,.02,.034,.04],[0,.06,-.02,0,.075,-.07,.036,.034],[0,.075,-.07,0,.11,-.08,.034,.038]],.03,.024);for(let i=0;i<3;i++)rod(p,cloth(0xe9e4d6),-.02*s,(.083+.008*i)*s,(.03-.03*i)*s,.02*s,(.083+.008*i)*s,(.03-.03*i)*s,.003,4)}
    for(const [p,n] of [[back(k),0],[left(k,-.2),1],[right(k,-.2),2]] as const)for(let r=0;r<5;r++){box(p,timber(0x7a5a3a),0,.25+r*.42,.17,3.2,.03,.32);for(let i=0;i<9;i++)if((i*5+r*3+n)%8)for(const s of [-1,1])shoe(at(p,-1.42+i*.355+s*.055,.19,.05*s,.27+r*.42),[0x3a2418,0xb5342a,0x23405e,0xe0d8c4,0x2a2a2c,0x5a7a4a][(i*7+r*5+n)%6],.8+.4*((i+r)%3)/2)}
    k.block(0,-D+.18,3.6,.36,2.2);k.block(-W+.18,-.2,.36,3.3,2.2);k.block(W-.18,-.2,.36,3.3,2.2)
    // One pair in the middle of the floor, laced and pointing at the door.
    for(const s of [-1,1])shoe(at(k.g,s*.07,-.2),0x6a3a1c,1.1)
    k.lamp(0,-.2,{kind:'hang',y:3.2,tone:'warm',power:1.8,steady:true})
  }),
  nook('radioshop','調頻到昨天','Tuned to Yesterday',['tan','boards','dusk'],k=>{
    const {g}=k
    set(k,0,-1.35,0,p=>{table(p,2.6,.7,.74,timber(0x5a3a24))},2.6,.75,1.4)
    for(let i=0;i<9;i++){const r=i>4?1:0, p=at(g,r?-.9+(i-5)*.6:-1.05+i*.52,-1.45,(i%3-1)*.1,.74+r*.36), c=[0x7a4a2a,0xb5442a,0x3e6a6a,0xd8ccac,0x2a2a2c][i%5];slab(p,i%2?timber(c):enamel(c),0,.16,0,.46,.32,.22,.04);rod(p,cloth(0xb09a6a),-.1,.17,.11,-.1,.17,.118,.1,20);box(p,glow(0xffc070,6),.12,.21,.112,.16,.05,.006);for(const s of [-1,1])rod(p,brass(),.12+s*.045,.11,.11,.12+s*.045,.11,.135,.022,14);if(i%3===0)rod(p,steel(),.18,.32,-.05,.3,.75,-.08,.004,5)}
    k.sound('static',-.6,-1.4);k.sound('piano',.8,-1.4)
    set(k,.2,-.55,PI,p=>stool(p,0x5a3420,.55),.4,.4,.6)
    for(let i=0;i<5;i++)cable(g,[-1.1+i*.55,.76,-1.7],[-1.4+i*.7,4,-1.6+.2*(i%2)],-.1,.008)
    set(k,1.5,.5,-PI/2,p=>shelf(p,1.3,1.8,k.rand,'boxes'),.4,1.3,1.8)
    note(left(k,.2),0,1.7,['1997.0 MHz\n是你自己的聲音','1997.0 MHz is\nyour own voice'],.9)
    hang(k,1,'gold')
  }),
  nook('cardcats','紙箱貓城','The City of Cardboard and Cats',['white','slab','white'],k=>{
    const {g,rand}=k, card=paint(0xb08a5a,.9,0,0,'card'), hole=paint(0x2a1c10,1,0)
    for(let i=0;i<15;i++){
      const x=-1.45+.6*(i%5)+.05*rand(), z=-1.5+.55*Math.floor(i/5), n=i<5?3+i%3:i<10?1+i%3:i%2
      for(let q=0;q<n;q++){const p=at(g,x,z,(rand()-.5)*.15,q*.42);slab(p,card,0,.21,0,.54,.41,.5,.008);if((q+i)%2){rod(p,hole,0,.2,.25,0,.2,.254,.11,20)}else for(const s of [-1,1])box(p,hole,s*.12,.26,.251,.1,.12,.005);if(q===n-1){for(const s of [-1,1])box(p,card,s*.15,.5,0,.36,.012,.54,0,0,-s*.6)}if((q*3+i)%7===2)for(const s of [-1,1])ball(p,glow(0xc9e84a,3),s*.035,.21,.257,.016,.022,.005)}
      if(n)k.block(x,z,.56,.52,n*.42)
    }
    for(const [x,z,t,c] of [[-1.1,.35,.4,0x26221e],[1.3,.6,2.2,0xc98a4a],[.2,.1,-1,0xd8d0c0],[-1.5,1.3,1.2,0x6a645a]])cat(at(g,x,z,t),c)
    for(const [x,z] of [[-1.1,.35],[1.3,.6],[-1.5,1.3]])k.block(x,z,.4,.35,.25)
    sign(at(g,1.5,-.12,-.4),['市長辦公','CITY HALL'],.4,.13,0,.3,0,{written:true})
    bulbs({g},-W+.1,-.6,W-.1,.9,3)
    hang(k,1,'gold')
  }),
  nook('ballpit','停車格大小的球池','A Ball Pit the Size of a Bay',['sky','slab','white'],k=>{
    const {g,rand}=k, tones=[0xc9302a,0xe0a820,0x2a7ab0,0x4a9a4a,0xd9609a].map(c=>paint(c,.3,0,0,'plastic'))
    for(const [x,z,w,d] of [[0,.35,3.4,.18],[0,-1.75,3.4,.18],[-1.7,-.7,.18,2.2],[1.7,-.7,.18,2.2]]){cushion(g,enamel(0x3a6ab0),x,.28,z,w,.56,d);k.block(x,z,w,d,.56)}
    k.block(0,-.7,3.3,2,.5)
    for(let i=0;i<620;i++)ball(g,tones[Math.floor(rand()*5)],(rand()*2-1)*1.58,.34+.13*rand(),-.7+(rand()*2-1)*.95,.07,.07,.07)
    // An arm. It is a mannequin's. It is probably a mannequin's.
    const p=at(g,-.7,-1,.6,-.35);p.rotation.z=.5;limb(p,paint(0xd9c7a8,.42,0),[[0,.4,0],[.02,.85,0],[.1,1.15,.02]],[.05,.045,.03],10,10);blob(at(p,.12,.03,0,1.2),paint(0xd9c7a8,.42,0),'palm',()=>[[0,0,0,.01,.06,0,.034,.036],...[-1.5,-.5,.5,1.5].map(i=>[i*.018,.08,0,i*.028,.17,.0,.011,.009] as [number,number,number,number,number,number,number,number])],.015,.01)
    for(let i=0;i<11;i++)ball(g,tones[i%5],(rand()*2-1)*1.6,.07,.7+rand()*1,.07,.07,.07)
    bulbs({g},-W+.1,-1.6,W-.1,.4,3,[0xff8a6a,0xffd060,0x7ac8ff])
    k.lamp(0,0,{kind:'hang',y:3.3,tone:'warm',power:1.6,steady:true})
  }),
  nook('stars','停車場天文台','The Car Park Planetarium',['night','dark','night'],k=>{
    const {g,rand}=k
    // Holes in a tin, and a lamp inside. Every star is where it was over somebody's house.
    set(k,0,-.6,0,p=>{for(let i=0;i<3;i++)rod(p,timber(),0,.8,0,.35*cos(i*2.1),0,.35*sin(i*2.1),.02);ball(p,iron(0x3a3e44),0,1.05,0,.24,.24,.24);ball(p,iron(0x3a3e44),0,1.42,0,.17,.17,.17);for(let i=0;i<60;i++){const a=rand()*6.28,u=rand()*2-1,s=Math.sqrt(1-u*u);ball(p,glow(0xdff0ff,14),.24*s*cos(a),1.05+.24*u,.24*s*sin(a),.007,.007,.007)}},.5,.5,1.6)
    k.move(0,0,0,0,m=>{for(let i=0;i<420;i++){const side=i%3, a=(rand()*2-1)*1.8, y=1+rand()*2.9, s=.006+.016*rand()**3, w=1.86;const c=glow([0xffffff,0xbfd8ff,0xffe0b0][i%3],i%9?5:16);side===0?ball(m,c,a,y,-w,s,s,.002):side===1?ball(m,c,(i%2?w:-w),y,a,.002,s,s):ball(m,c,a,3.96,(rand()*2-1)*1.8,s,.002,s)}},()=>{})
    // The Milky Way: dust, thickest along its middle.
    const milky=[0x8a9ad8,0xc8b8e8,0xe8e0d0].map(c=>glow(c,1.6))
    for(let i=0;i<620;i++){const x=(rand()*2-1)*1.8, off=(rand()+rand()+rand()-1.5)*.62;ball(g,milky[i%3],x,1.5+.62*(x+1.8)+off,-1.888,.004+.006*rand(),.004+.006*rand(),.002)}
    for(const [i,[x,y]] of [[-1.2,2.9],[-.8,3.2],[-.4,3.1],[-.05,3.3],[.1,2.95],[.5,2.9],[.55,3.25]].entries()){ball(g,glow(0xffffff,22),x,y,-1.88,.022,.022,.003);const n=[[-.8,3.2],[-.4,3.1],[-.05,3.3],[.1,2.95],[.5,2.9],[.55,3.25],[-.05,3.3]][i];cable(g,[x,y,-1.885],[n[0],n[1],-1.885],0,.0025,0x5a78b0)}
    for(const [x,t] of [[-1.2,.5],[1.2,-.5]])set(k,x,.3,t,p=>{cushion(p,cloth(0x2a2f4a),0,.2,.1,.7,.3,1);cushion(p,cloth(0x2a2f4a),0,.5,-.4,.7,.7,.25,-.6)},.7,1.1,.6)
    k.lamp(0,-.6,{kind:'hang',y:3.5,tone:'cold',power:.18,steady:true})
    k.sound('musicbox',0,-.6)
  }),
  nook('sandgarden','輪胎耙出的枯山水','Zen Garden, Raked by Tyres',['white','sand','white'],k=>{
    const {g}=k, sand=paint(0xd8d0bc,1,0,0,'stone'), line=paint(0xb0a894,1,0,0,'stone')
    box(g,sand,0,.03,-.55,3.7,.06,2.6);box(g,timber(0x5a4632),0,.05,.78,3.8,.12,.1)
    for(const [x,z,r] of [[-.95,-1.1,.42],[.85,-.5,.3],[.45,-1.45,.2]]){for(let i=0;i<5;i++)torus(g,line,x,.062,z,r+.09+i*.085,.012,true,40);ball(g,stone(0x5e625e),x,.1,z,r,r*.75,r*.8);ball(g,stone(0x6a6e68),x+r*.5,.05,z+r*.4,r*.5,r*.4,r*.45);ball(g,paint(0x5a7a3a,1,0,0,'fur'),x-r*.6,.07,z+r*.5,r*.5,.05,r*.3);k.block(x,z,r*1.9,r*1.7,.5)}
    for(let i=0;i<13;i++){const z=-1.8+i*.2;limb(g,line,[[-1.82,.061,z],[-1.5+.2*sin(i),.061,z],[1.5,.061,z+.03*sin(i)],[1.82,.061,z]].map(p=>p as [number,number,number]).filter(p=>Math.hypot(p[0]+.95,p[2]+1.1)>.9),[.01,.01],5,12)}
    k.block(0,-.55,3.6,2.5,.15)
    torus(g,paint(0x171614,.85,0),1.55,.32,.95,.27,.1,false).rotation.y=.3
    rod(g,timber(),-1.7,.05,.9,-1.75,1.7,1.0,.018);box(g,timber(),-1.7,.1,.92,.5,.05,.04)
    for(let i=0;i<8;i++)limb(g,paint(0x5a8a4a,.6,0,0,'plastic'),[[-1.7+i*.16,.05,-1.82],[-1.68+i*.16,1.6+.4*(i%3),-1.8],[-1.6+i*.17,2.5+.3*(i%2),-1.7]],[.03,.027,.015],8,14)
    k.lamp(0,-.4,{kind:'hang',y:3.5,tone:'warm',power:1.1,steady:true})
    k.sound('drip',.8,-.5)
  }),
  // ---- Things that belong to a car park, only more of them.
  nook('tyrethrone','輪胎王座','The Tyre Throne',['concrete','worn','sheet'],k=>{
    const {g}=k, rubber=paint(0x1a1917,.85,0,0,'plastic')
    const tyre=(x:number,y:number,z:number,flat=true,r=.3)=>{torus(g,rubber,x,y,z,r,.105,flat,30);torus(g,rubber,x,y+(flat?.05:0),z,r+.03,.075,flat,30)}
    for(let i=0;i<3;i++)tyre(0,.11+i*.2,-1.05)
    for(const s of [-1,1]){for(let i=0;i<5;i++)tyre(s*.66,.11+i*.2,-1.15);for(let i=0;i<9;i++)tyre(s*1.35,.11+i*.2,-1.4+.1*sin(i*2))}
    for(let r=0;r<4;r++)for(let i=0;i<=r;i++)tyre((i-r/2)*.62,2.6-r*.47,-1.68,false,.24)
    slab(g,cloth(0x7a1f1c),0,.68,-1.05,.55,.1,.5,.05)
    k.block(0,-1.2,3.5,1.2,2)
    box(g,cloth(0x7a1f1c),0,.01,.5,.9,.014,2.6);for(const s of [-1,1])box(g,brass(),s*.43,.013,.5,.03,.014,2.6)
    ring(9,a=>rod(g,brass(),.2*cos(a),2.9+.2*sin(a),-1.6,.28*cos(a),2.9+.28*sin(a),-1.6,.02,8));torus(g,steel(),0,2.9,-1.6,.17,.03,false)
    for(const s of [-1,1])lantern(g,s*1.1,2.7,-.4,4,0xffb45a,.17,14)
    hang(k,1.5,'gold',0,.8)
  }),
  nook('hubcaps','輪圈蓋之牆','The Wall of Hubcaps',['block','slab','sheet'],k=>{
    const chrome=paint(0xb8b6ac,.16,.9)
    let n=0
    for(const p of [back(k),left(k),right(k)])for(let r=0;r<6;r++)for(let i=0;i<6;i++){
      const q=at(p,-1.52+i*.61+(r%2?.15:-.1),.03,0,.55+r*.56), s=.235+.03*((n*3)%3);n++
      const m=new T.Mesh(new T.LatheGeometry([[s,0],[s-.02,.015],[.16,.04],[.08,.03],[.06,.05],[0,.05]].map(([a,b])=>new T.Vector2(a,b)),30),n%7===0?enamel(0x7a2a22):chrome);m.rotation.x=PI/2;q.add(m)
      const spokes=[5,8,12,3,6][n%5];ring(spokes,a=>box(q,n%3?dark():chrome,.12*cos(a),.12*sin(a),.045,.09,.022,.014,0,0,a))
      if(n===20)for(const e of [-1,1])ball(q,glow(0xf2f6ea,3),e*.06,.02,.055,.018,.024,.006)
    }
    set(k,0,-1.1,0,p=>{for(let i=0;i<3;i++)rod(p,chrome,0,.02+i*.03,0,.0,.045+i*.03,0,.26-.02*i,30)},.6,.6,.2)
    k.lamp(0,-.3,{kind:'hang',y:3.2,tone:'warm',power:2.2,steady:true})
  }),
  nook('plates','沒有地名的車牌','Plates from Nowhere',['ribbed','slab','sheet'],k=>{
    const {rand}=k, colors=[['#e9e4d2','#23405e'],['#e0b030','#1c1a14'],['#23405e','#e9e4d2'],['#2f5a3a','#e9e4d2'],['#a3281e','#f0ead2']]
    let n=0
    for(const p of [back(k),left(k),right(k)])for(let r=0;r<9;r++)for(let i=0;i<6;i++){const [bg,fg]=colors[Math.floor(rand()*5)], t=['L1 1997','NO-CLIP','404 WAY','4LL 0NE','LOST 1','B4 L2 GO','2000 F','ME G 07'][n++%8];sign(p,[t,t],.54,.19,-1.5+i*.6+(rand()-.5)*.05,.4+r*.37,.012,{bg,fg,tilt:0}).rotation.z=(rand()-.5)*.16}
    set(k,-.9,-1.2,.2,p=>{table(p,1.1,.6);for(let i=0;i<9;i++)box(p,[steel(),enamel(0x23405e),enamel(0xe0b030)][i%3],-.2,.75+i*.008,0,.54,.006,.19,0,(rand()-.5)*.4);toolbox(at(p,.35,0,.2,.74))},1.1,.7,.8)
    k.lamp(0,0,{kind:'batten',y:3.9,power:2.2,tone:'cold'})
  }),
  nook('trafficlights','紅綠燈花園','A Garden of Traffic Lights',['sky','lawn','white'],k=>{
    const {g,rand}=k, green=paint(0x3f6a34,.6,.1,0,'metal')
    for(let i=0;i<13;i++){
      const x=i<9?-1.6+.4*i:(i%2?-1.55:1.55), z=i<9?-1.45+.35*(i%2):-.5+.75*((i-9)>>1), h=1.2+1.1*rand(), on=(i*7)%3
      limb(g,green,[[x,0,z],[x+.06,h*.5,z],[x,h,z]],[.04,.035,.03],8,12)
      const p=at(g,x,z,(rand()-.5)*.6,h)
      slab(p,iron(0x26302a),0,.24,0,.19,.52,.15,.03)
      for(let q=0;q<3;q++){rod(p,q===on?glow([0xff3a2a,0xffb030,0x3aff7a][q],16):paint([0x3a1210,0x3a2a10,0x103a1c][q],.3,0),0,.4-q*.16,.075,0,.4-q*.16,.085,.056,18);sheet(p,iron(0x26302a),(u,v)=>{const a=PI*(.05+.9*u);return [.066*cos(a),.4-q*.16+.066*sin(a),.08+.08*v]},8,2,.006)}
      for(const s of [-1,1])for(const q of [.3,.55])ball(g,paint(0x5a8a3a,.7,0),x+s*.12,h*q,z,.12,.02,.06)
      k.block(x,z,.2,.2,2)
    }
    for(let i=0;i<8;i++)fern(at(g,(rand()*2-1)*1.7,-1.6+.5*rand(),rand()*6),.4,rand)
    hang(k,1,'gold',0,.6)
  }),
  nook('meters','停車計時器樹林','The Grove of Parking Meters',['concrete','slab','sheet'],k=>{
    const {g,rand}=k
    for(let i=0;i<16;i++){
      const x=-1.6+(i%6)*.64, z=-1.5+.55*Math.floor(i/6)
      if(i>11&&(i%6===2||i%6===3))continue
      const p=at(g,x+(rand()-.5)*.1,z,(rand()-.5)*.5);rod(p,steel(),0,0,0,0,1.15,0,.03);slab(p,iron(0x5a6a70),0,1.3,0,.18,.32,.12,.05);rod(p,iron(0x5a6a70),0,1.45,-.06,0,1.45,.06,.09,20)
      box(p,glow(i%5?0xffb040:0xff3a2a,3),0,1.46,.063,.11,.05,.004)
      sign(p,[i%5?'還有 '+(i*7%60)+' 年':'逾時',i%5?(i*7%60)+' yrs left':'EXPIRED'],.14,.06,0,1.36,.064,{bg:'#e9e4d2'})
      k.block(x,z,.2,.2,1.4)
    }
    for(let i=0;i<60;i++){const x=(rand()*2-1)*1.6,z=-1.5+rand()*1.9;rod(g,brass(),x,0,z,x,.005,z,.016,12)}
    k.sound('tick',-.5,-1);k.sound('tick',1,-.8)
    k.lamp(0,0,{kind:'batten',y:3.9,power:2,tone:'cold'})
  }),
  nook('bicycles','升天的腳踏車','Bicycles on Their Way Up',['white','slab','sheet'],k=>{
    const {g}=k, bike=(p:T.Object3D,c:number)=>{const m=enamel(c), b=paint(0x171614,.85,0);for(const x of [-.5,.5]){torus(p,b,x,.33,0,.31,.022,false,30);ring(10,a=>rod(p,steel(),x,.33,0,x+.3*cos(a),.33+.3*sin(a),0,.002,3))}for(const [a,b1,c1,d] of [[-.5,.33,-.05,.3],[-.05,.3,-.18,.78],[-.18,.78,-.5,.33],[-.18,.72,.36,.74],[-.05,.3,.38,.68],[.34,.85,.5,.33]])rod(p,m,a,b1,0,c1,d,0,.016);slab(p,dark(),-.19,.84,0,.24,.05,.13,.02);limb(p,steel(),[[.3,.95,-.24],[.4,.92,-.1],[.34,.88,0],[.4,.92,.1],[.3,.95,.24]],[.011,.011],6,14);torus(p,steel(),-.05,.3,.03,.08,.01,false,16);for(const s of [-1,1])box(p,dark(),-.05+s*.13,.3-s*.08,s*.07,.09,.02,.06)}
    for(const [i,[x,y,z,t]] of [[-1,.02,-1.5,.1],[.6,.6,-1.3,.5],[-.6,1.4,-1,-.4],[.9,2,-.5,.9],[-.5,2.7,-.2,-1],[.6,3.1,.6,.3]].entries()){const p=at(g,x,z,t,y);p.rotation.z=i*.12;bike(p,[0xb5342a,0x3e7a9a,0xe0a030,0x5a8a4a,0xe9e4d6,0x7a5a9a][i]);if(i)for(const s of [-.4,.4])rod(g,dark(),x+s*cos(t),y+.7,z-s*sin(t),x+s*cos(t),4,z-s*sin(t),.004,4)}
    k.block(-.2,-1.45,3,.7,1)
    note(right(k,.2),0,1.6,['騎得夠快就上得去','Ride fast enough'],.8)
    k.lamp(0,.2,{kind:'hang',y:3.7,tone:'warm',power:1.4,steady:true})
  }),
  nook('cones','三角錐教堂','The Chapel of Cones',['gothic','dark','dusk'],k=>{
    const {g}=k
    for(let r=0;r<6;r++)for(let i=0;i<6-r;i++){cone(at(g,(i-(5-r)/2)*.42,-1.55,0,r*.42));if(r<5&&i<5-r)cone(at(g,(i-(4-r)/2)*.42,-1.25,0,r*.42))}
    k.block(0,-1.4,2.6,.7,2)
    ball(g,glow(0xffb45a,12),0,2.95,-1.5,.12,.16,.12);torus(g,brass(),0,2.95,-1.6,.26,.018,false)
    for(const s of [-1,1])for(let i=0;i<3;i++){set(k,s*1.35,-.4+i*.75,0,p=>bench(at(p,0,0,PI),.8),.8,.45,.8)}
    for(const s of [-1,1])for(let i=0;i<4;i++)candle(g,s*(.9+.12*i),0,-.95,.1+.06*i)
    hang(k,.8,'gold',0,.4);k.lamp(0,-1.2,{kind:'hang',y:3.6,tone:'gold',power:.8,steady:true})
  }),
  nook('signs','什麼都指的路標','Signs to Everything',['pale','slab','white'],k=>{
    const {g,rand}=k, to:[string,string][]=[['出口','EXIT'],['出口？','EXIT?'],['不是出口','NOT AN EXIT'],['家　∞ km','HOME ∞ km'],['Level 0　↑','LEVEL 0 ↑'],['昨天','YESTERDAY'],['你','YOU'],['牆','WALL'],['這裡','HERE'],['停車場 P2000','PARKING P2000'],['海 4 km','THE SEA 4 km'],['Level 2','LEVEL 2'],['後面','BEHIND YOU']]
    for(const x of [-1,.9]){rod(g,steel(),x,0,-1.1,x,3.7,-1.1,.05);k.block(x,-1.1,.2,.2,3)}
    to.forEach((t,i)=>{const x=i%2?.9:-1, p=at(g,x,-1.1,(rand()-.5)*2.2,3.5-.23*i), s=i%3?1:-1, [bg,fg]=[['#1d6b41','#f2f4f0'],['#23405e','#f0ead2'],['#c39a28','#24221e'],['#7a2a22','#f0ead2']][i%4];slab(p,paint(bg,.5,.1),s*.42,0,.06,.95,.2,.02,.005);const m=new T.Mesh(new T.CircleGeometry(.1,3).rotateZ(s>0?0:PI).translate(s*.93,0,.061),paint(bg,.5,.1));p.add(m);sign(p,t,.8,.16,s*.42,0,.073,{bg,fg});sign(at(p,0,0,PI),t,.8,.16,-s*.42,0,-.047,{bg,fg})})
    sign(right(k),['全部方向 →','ALL DIRECTIONS →'],1.6,.4,0,1.7,0,{bg:'#23405e',fg:'#f0ead2'})
    k.lamp(0,0,{kind:'batten',y:3.9,power:2,tone:'cold'})
  }),
  nook('crossing','替假人過馬路的人','The Crossing Guard',['concrete','slab','sheet'],k=>{
    const {g}=k, white=paint(0xd9d8d0,.75,0,0,'stone')
    for(let i=0;i<5;i++)box(g,white,-1.5+i*.75,.004,-.7,.4,.006,1.7)
    set(k,-1.35,-.2,PI/2-.4,p=>{mannequin(p,0xc9b896);const v=paint(0xc9dc3c,.95,0);cushion(p,v,0,1.2,.01,.42,.5,.27);for(const y of [1.12,1.28])box(p,paint(0xe8e8e0,.3,.2),0,y,.0,.43,.04,.285);rod(p,enamel(0xe9e4d6),.26,.7,.12,.32,1.95,.16,.015);rod(p,enamel(0xb5231a),.32,2.1,.14,.32,2.1,.17,.2,24);sign(p,['停','STOP'],.26,.16,.32,2.1,.175,{bg:'#b5231a',fg:'#f4efe0'})},.5,.5,1.8)
    for(const [i,[x,z,s]] of [[-.4,-1.2,.62],[.3,-1.1,.55],[.95,-1.25,.7]].entries()){const p=at(g,x,z,-PI/2+.2*i);p.scale.setScalar(s);mannequin(p,[0xb09a7a,0xd9c7a8,0xc9b08a][i]);slab(p,cloth([0xb5342a,0x3e7a9a,0xe0a030][i]),0,1.18,-.2,.3,.38,.16,.05);k.block(x,z,.35,.35,1.2)}
    for(const s of [0,1])rod(g,glow(0xffb030,s?14:2),1.6,2.2-.25*s,-1.6,1.6,2.2-.25*s,-1.55,.1,20)
    rod(g,steel(),1.6,0,-1.65,1.6,2.4,-1.65,.03)
    k.lamp(0,0,{kind:'batten',y:3.9,power:2,tone:'cold'})
  }),
  nook('coats','檸檬黃外套衣帽間','The Cloakroom of Lemon Coats',['tan','slab','white'],k=>{
    const {g}=k
    for(const [z,n] of [[-1.6,7],[-.95,5]] as const){rod(g,steel(),-1.8,2,z,1.8,2,z,.02);for(let i=0;i<n;i++)if(n===7||i<2||i>2)coat(at(g,-1.5+i*3/(n-1),z,PI/2+.12*sin(i*3),1.94))}
    k.block(0,-1.6,3.7,.6,2);k.block(-1.1,-.95,1.3,.5,2);k.block(1.1,-.95,1.3,.5,2)
    for(let i=0;i<7;i++){lathe(at(g,-1.5+i*.5,-1.6,0,2.35),paint(0xe0b020,.35,0,0,'plastic'),[[.17,0],[.16,.02],[.13,.03],[.125,.09],[.07,.14],[0,.15]],22)}
    box(g,timber(),0,2.32,-1.6,3.7,.04,.42)
    for(let i=0;i<6;i++)for(const s of [-1,1])slab(g,paint(0x2a2622,.5,0,0,'plastic'),-1.5+i*.6+s*.07,.14,-1.4,.11,.28,.28,.04)
    flag(right(k,.4),1,.7,1.8)
    note(left(k,.5),0,1.7,['少了一件。\n有人正穿著它巡邏。','One is missing.\nIt is out on patrol.'],.8)
    k.lamp(0,.2,{kind:'hang',y:3.2,tone:'warm',power:1.8,steady:true})
  }),
  nook('relay','替燈泡辦的醫院','The Hospital for Light Bulbs',['white','tilefloor','white'],k=>{
    const glass=(on:boolean)=>on?glow(0xffd8a0,7):paint(0x8a8a80,.1,.1)
    for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-1.35+i*.9, z=-1.5+r*.9;if(r&&(i===1||i===2))continue;set(k,x,z,0,p=>{box(p,enamel(0xe6e8e4),0,.3,0,.42,.05,.62);for(const a of [-.18,.18])for(const b of [-.28,.28])rod(p,steel(),a,0,b,a,.5,b,.01,6);cushion(p,cloth(0xf0eee6),0,.36,0,.4,.1,.58);cushion(p,cloth([0x8fb0b8,0xb8a0a0][i%2]),0,.41,.12,.42,.05,.36);const q=at(p,0,-.14,0,.45);q.rotation.x=-PI/2;ball(q,glass((i+r)%3!==0),0,.05,0,.06,.07,.06);rod(q,brass(),0,-.05,0,0,0,0,.03,12);if(i%2)for(const e of [-.5,.5])box(p,cloth(0xf4f2ea),0,.52,-.14,.1,.012,.03,0,e)},.5,.7,.5)}
    picture(back(k),1.2,.6,0,2,0,(c,w,h)=>{c.fillStyle='#0c1814';c.fillRect(0,0,w,h);c.strokeStyle='#5aff9a';c.lineWidth=h*.02;c.beginPath();for(let x=0;x<=w;x+=2){const q=(x/w*4)%1;c.lineTo(x,h*(.5-(q>.45&&q<.5?.35:q>=.5&&q<.55?-.25:0)))}c.stroke()},{glow:4})
    k.sound('tick',0,-1.8)
    note(right(k,.4),0,1.6,['探病時間：停電以前','Visiting hours: until the blackout'],.9)
    k.lamp(0,0,{kind:'hang',y:3.2,tone:'warm',power:1.4,steady:true})
  }),
  nook('taxi','叫得到的計程車行','The Cab Office',['tan','slab','white'],k=>{
    const {g}=k
    set(k,-.2,-1.35,0,p=>{slab(p,timber(0x7a5a3a),0,.5,0,2.4,1,.6,.02);slab(p,iron(0x3a443a),-.5,1.15,-.05,.5,.3,.25,.02);rod(p,cloth(0xb09a6a),-.6,1.15,.076,-.6,1.15,.082,.09,18);box(p,glow(0xff9a30,6),-.38,1.2,.08,.16,.06,.006);limb(p,dark(),[[-.2,1.05,.1],[0,1.02,.25],[.1,1.02,.2],[.15,1.1,.1]],[.008,.008],5,16);slab(p,dark(),.17,1.14,.1,.06,.1,.05,.015);for(let i=0;i<3;i++)mug(p,.5+i*.16,1,.1*(i%2),[0xb5342a,0xe9e2cf,0x3e6a7a][i])},2.4,.65,1.3)
    const s=at(g,1.1,-1.3,0,1);slab(s,enamel(0xe0b020),0,.14,0,.7,.26,.2,.04);for(const q of [0,PI])sign(at(s,0,0,q),['空車','TAXI'],.56,.18,0,.14,.105,{bg:'#e0b020',fg:'#1c1a14',glow:2})
    picture(back(k,-.2),1.8,1,0,2.3,0,(c,w,h)=>{c.fillStyle='#e9e2cc';c.fillRect(0,0,w,h);c.strokeStyle='#8a9aa0';c.lineWidth=h*.012;for(let i=0;i<11;i++){c.strokeRect(w*(.04+.085*i),h*(.08+.07*(i%3)),w*.08,h*(.8-.1*(i%4)))}c.strokeStyle='#b5231a';c.lineWidth=h*.02;c.beginPath();c.moveTo(w*.1,h*.8);c.lineTo(w*.3,h*.8);c.lineTo(w*.3,h*.3);c.lineTo(w*.7,h*.3);c.lineTo(w*.7,h*.8);c.lineTo(w*.1,h*.8);c.stroke()})
    set(k,-1.5,.7,PI/2,p=>sofa(p,1.3,0x5a4a3a),.9,1.4,.8)
    note(right(k,.4),0,1.6,['1 號車：迷路\n2 號車：迷路\n3 號車：就在你後面','CAB 1: lost\nCAB 2: lost\nCAB 3: right behind you'],1)
    k.sound('static',-.7,-1.3);k.sound('phone',.2,-1.4)
    hang(k,1.3,'gold')
  }),
  nook('tollphone','公車站牌與長椅','A Bench, and No Bus',['concrete','slab','sheet'],k=>{
    const {g}=k
    for(const x of [-1.5,1.5])for(const z of [-1.6,-.4])rod(g,iron(0x4a5a5c),x,0,z,x,2.4,z,.04)
    box(g,iron(0x4a5a5c),0,2.45,-1,3.4,.08,1.6);box(g,glow(0xf0f6f0,9),0,2.4,-1,2.4,.03,.18)
    picture(g,1.2,1.7,-.85,1.25,-1.58,(c,w,h)=>{c.fillStyle='#d9e8ea';c.fillRect(0,0,w,h);c.fillStyle='#2a7a9a';c.fillRect(0,h*.55,w,h*.45);c.fillStyle='#f0c060';c.beginPath();c.arc(w*.5,h*.55,w*.2,PI,0);c.fill();c.fillStyle='#23405e';c.textAlign='center';c.font=`bold ${h*.09}px sans-serif`;c.fillText('離開這裡',w/2,h*.2);c.font=`${h*.055}px sans-serif`;c.fillText('GET AWAY FROM IT ALL',w/2,h*.28)},{glow:2.2})
    set(k,.6,-1.3,0,p=>bench(p,1.7,timber(0x8a5a34)),1.7,.6,.9);k.block(-.85,-1.6,1.3,.1,2)
    bear(at(g,.95,-1.28,.1,.46),0x6a7a8a);slab(g,paint(0x7a4a2a,.6,0,0,'cloth'),.1,.62,-1.3,.34,.28,.16,.03)
    rod(g,steel(),1.55,0,.3,1.55,2.5,.3,.03);rod(g,enamel(0xb5231a),1.55,2.5,.28,1.55,2.5,.32,.2,24);sign(g,['∞ 路','No. ∞'],.28,.14,1.55,2.5,.325,{bg:'#b5231a',fg:'#f4efe0'});k.block(1.55,.3,.15,.15,2)
    hang(k,.8,'cold',0,.8)
  }),
  // ---- Ways that lead to other levels, or would.
  nook('glassdoor','往 Level 22 的玻璃門','The Glass Door to Level 22',['concrete','slab','sheet'],k=>wayOut(k,p=>{
    box(p,glow(0xffc890,2.2),0,1.1,.01,1.2,2.2,.01)
    for(let i=0;i<7;i++){const s=1-.11*i;box(p,stone(0x8a7a6a),-.5*s,1.1,.012+.001*i,.03,1.9*s,.002);box(p,stone(0x8a7a6a),.5*s,1.1,.012+.001*i,.03,1.9*s,.002);box(p,stone(0x6a5a4c),0,1.1+.95*s,.012+.001*i,s,.02,.002)}
    box(p,new T.MeshStandardMaterial({color:0xbfd8d8,roughness:.03,transparent:true,opacity:.25,metalness:0}),0,1.1,.05,1.2,2.2,.02)
    for(const s of [-1,1])box(p,steel(),s*.63,1.12,.05,.07,2.26,.1)
    box(p,steel(),0,2.24,.05,1.33,.07,.1);rod(p,steel(),.45,.8,.1,.45,1.4,.1,.018)
    for(let i=0;i<5;i++)ball(p,paint(0xc8d4d4,.6,0),.1+.03*i,1.3+.02*sin(i*2),.062,.012,.03,.002)
    k.lamp(0,.2,{kind:'batten',y:3.9,power:1.2,tone:'cold'})
  },['22','22'],2)),
  nook('laser','雷射遊戲門','The Laser-Tag Door',['night','dark','night'],k=>{
    const {g}=k
    wayOut(k,p=>{door(p,0x1a1c2a,2.05);for(const [i,c] of [0xff3a9a,0x3aff9a,0x3a9aff].entries())for(const s of [-1,1])box(p,glow(c,7),s*(.56+.05*i),1.1,.04,.018,2.2,.02);poster(p,0,1.45,.06,.5,.36,0,(c,w,h)=>{c.fillStyle='#08080f';c.fillRect(0,0,w,h);c.fillStyle='#3aff9a';c.font=`bold ${h*.55}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('154',w/2,h/2)},5)},['準備好了嗎','READY?'],4)
    for(let i=0;i<9;i++){const y=.5+.38*i, a=(i*37)%30/10-1.5;rod(g,glow([0xff2a5a,0x3aff7a][i%2],12),-W,y+1.4,a,W,y+1.4>3.9?3.9:y+1.6,-a,.004,4)}
    for(const [x,c] of [[-1.35,0xff3a9a],[1.35,0x3aff9a]])set(k,x,-1.3,0,p=>{slab(p,iron(0x23263a),0,.55,0,.6,1.1,.4,.03);for(let i=0;i<2;i++){slab(p,enamel(0x2a2c3a),-.12+i*.24,1.2,0,.07,.09,.4,.02);box(p,glow(c,6),-.12+i*.24,1.25,0,.02,.012,.3)}},.65,.45,1.2)
    hang(k,.3,'cold')
  }),
  nook('bunker','地堡門 218','Bunker Door 218',['concrete','worn','sheet'],k=>{
    wayOut(k,p=>{const m=iron(0x5a6a5a);slab(p,stone(0x77766f),0,1.2,.06,2,2.4,.16,.03);rod(p,m,0,1.15,.1,0,1.15,.24,.88,40);rod(p,iron(0x4a584a),0,1.15,.24,0,1.15,.3,.66,40);ring(12,a=>rod(p,steel(),.76*cos(a),1.15+.76*sin(a),.24,.76*cos(a),1.15+.76*sin(a),.28,.045,10));torus(p,steel(),0,1.15,.42,.32,.03,false);for(let i=0;i<3;i++)rod(p,steel(),-.32*cos(i*PI/3),1.15-.32*sin(i*PI/3),.42,.32*cos(i*PI/3),1.15+.32*sin(i*PI/3),.42,.018);rod(p,steel(),0,1.15,.3,0,1.15,.42,.05);for(const y of [.6,1.7])box(p,m,-.95,y,.22,.3,.18,.16)},['218','218'])
    for(let i=0;i<9;i++)slab(k.g,paint(0x8a7a5a,.95,0,0,'cloth'),(i<5?-1:1)*(1.3+.05*(i%2)),.1+.17*((i%5)>2?1:0)+(i%5===4?.34:0),-1.2+.42*(i%3),.55,.18,.36,.08,0,i*.3)
    k.block(-1.4,-.8,.7,1.3,.5);k.block(1.4,-.8,.7,1.3,.5)
    drum(at(k.g,1.45,.9),0x4a5a3a);k.block(1.45,.9,.6,.6,.9)
    k.lamp(0,0,{kind:'hang',y:3,tone:'warm',power:2.2,steady:true})
  }),
  nook('pizza','披薩味的金屬門','The Door That Smells of Pizza',['pale','tilefloor','white'],k=>{
    wayOut(k,p=>{ironDoor(p,0xb8bcb4);glowSign(p,['披薩','PIZZA'],.8,.24,0,1.6,.08,'#ff5a3a',0,6);box(p,glow(0xffb45a,8),0,.02,.08,1,.03,.02)},['40','40'],2)
    const pizza=(p:T.Object3D)=>{rod(p,paint(0xc98a44,.7,0),0,0,0,0,.02,0,.17,26);rod(p,paint(0xe0a040,.5,0),0,.018,0,0,.026,0,.15,26);for(let i=0;i<8;i++)rod(p,paint(0xa3281c,.4,0),.1*cos(i*2.4)*(i%3+1)/2.4,.026,.1*sin(i*2.4)*(i%3+1)/2.4,.1*cos(i*2.4)*(i%3+1)/2.4,.032,.1*sin(i*2.4)*(i%3+1)/2.4,.024,12)}
    set(k,-1.3,-.3,PI/2,p=>{table(p,1.1,.65);box(p,cloth(0xb5342a),0,.755,0,1.1,.01,.65);pizza(at(p,-.2,0,0,.77));for(let i=0;i<4;i++)box(p,paint(0xd8c8a0,.9,0,0,'card'),.3,.78+i*.045,0,.36,.04,.36,0,i*.08)},.7,1.2,.9)
    set(k,1.4,-.6,-PI/2,p=>{for(let i=0;i<14;i++)box(p,paint(i%2?0xd8c8a0:0xcab890,.9,0,0,'card'),.02*sin(i*2),.025+i*.048,0,.38,.045,.38,0,.1*sin(i*3))},.45,.45,.7)
    k.lamp(0,0,{kind:'hang',y:3,tone:'gold',power:1.5,steady:true})
  }),
  nook('cardboarddoor','紙板門 409','The Cardboard Door',['white','slab','white'],k=>wayOut(k,p=>{
    const card=paint(0xb08a5a,.92,0,0,'card')
    slab(p,card,0,1.05,.03,1,2.1,.03,.004)
    for(const [y,h] of [[.55,.7],[1.5,.8]])picture(p,.7,h,0,y,.05,(c,w,H)=>{c.fillStyle='#b08a5a';c.fillRect(0,0,w,H);c.strokeStyle='#3a2616';c.lineWidth=w*.02;c.beginPath();c.moveTo(w*.04,H*.05);c.lineTo(w*.95,H*.03);c.lineTo(w*.97,H*.96);c.lineTo(w*.03,H*.94);c.closePath();c.stroke()})
    torus(p,paint(0x3a2616,.9,0),.38,1.05,.05,.04,.006,false,16)
    for(const [x,y,t] of [[-.4,2.1,.3],[.4,2.1,-.3],[-.5,1,1.5],[.5,.6,1.6]])box(p,paint(0xc8b078,.25,0),x,y,.05,.3,.06,.003,0,0,t)
    note(p,0,1.95,['門','DOOR'],.24)
    for(let i=0;i<5;i++)carton(at(k.g,[-1.4,-1.35,1.35,1.4,-1.4][i],[-1.2,-1.2,-1.1,-.4,-.4][i],.2*i,i===1?.45:0),.6,.44,.5)
    k.block(-1.4,-.8,.7,1.4,.8);k.block(1.38,-.75,.7,1.3,.5)
    k.lamp(0,0,{kind:'hang',y:3,tone:'warm',power:1.15,steady:true})
  },['409','409'])),
  nook('drain','通往 188 的排水孔','The Drain to Level 188',['tiles','tilefloor','white'],k=>{
    const {g}=k
    const p=back(k);rod(p,paint(0x030404,1,0),0,1.3,.005,0,1.3,.01,.62,40);torus(p,iron(),0,1.3,.03,.63,.06,false,40);for(let i=0;i<7;i++)if(i!==3)rod(p,iron(),-.5+i*.167,1.3-.6*Math.sqrt(1-((-.5+i*.167)/.62)**2),.05,-.5+i*.167,1.3+.6*Math.sqrt(1-((-.5+i*.167)/.62)**2),.05,.018)
    limb(p,iron(),[[-.0,.72,.05],[.12,.9,.18],[.32,1.05,.3]],[.018,.018],7,10)
    sheet(p,new T.MeshStandardMaterial({color:0x7aa8a0,roughness:.08,transparent:true,opacity:.5,metalness:0}),(u,v)=>[(u-.5)*.5,.72-.68*v,.06+.2*Math.sqrt(v)],8,10,.01)
    // Outside, a courtyard, with somebody at a window.
    pane(p,-.2,1.42,.012,.12,.16,0,0xffd890,3)
    k.water(-1.1,1.1,-1.85,-.5)
    for(const s of [-1,1])for(let i=0;i<4;i++)rod(g,[rust(),steel()][i%2],s*(1.25+.15*i),0,-1.75,s*(1.25+.15*i),4,-1.75,.05+.02*(i%2),12)
    k.sound('drip',0,-1.5);k.sound('gurgle',0,-1.8)
    set(k,1.4,.6,-1,q=>{rod(q,timber(0x9a7a4a),0,.02,0,.1,1.4,.1,.015);bucket(at(q,.2,.2))},.5,.5,1)
    sign(right(k,-.4),['Level 188　向內爬','LEVEL 188 · CRAWL IN'],.9,.24,0,1.7,0,{bg:'#23405e',fg:'#e9e4d2'})
    k.lamp(0,0,{kind:'batten',y:3.9,power:2.2,tone:'cold'})
  }),
  nook('hub','A 門與 B 門','Doors A and B',['white','slab','white'],k=>{
    for(const [x,t] of [[-.9,'A'],[.9,'B']] as const){const p=back(k,x);door(p,t==='A'?0x2a5a8a:0xa3401e,2.05,0);rod(p,enamel(0xf0ead6),0,2.5,.0,0,2.5,.03,.23,28);sign(p,[t,t],.26,.3,0,2.5,.035,{bg:'#f0ead6',fg:'#1c1a14'});box(p,glow(t==='B'?0x3aff7a:0xff3a2a,8),0,2.2,.05,.3,.04,.03)}
    k.block(0,-D+.1,3.4,.25,2.2)
    set(k,0,-1.35,0,p=>{rod(p,steel(),0,0,0,0,1,0,.03);rod(p,brass(),0,1,0,0,1.03,0,.1,20);ball(p,enamel(0xb5231a),0,1.06,0,.05,.035,.05)},.25,.25,1)
    note(right(k,0),0,1.65,['先進 B，再從 A 出來。\n不要問為什麼。','In through B, out through A.\nDo not ask.'],1.1)
    hazardTape(k.g,-1.6,-1,1.6,-1,.1)
    k.lamp(0,0,{kind:'batten',y:3.9,power:1.4,tone:'cold',steady:true})
  }),
  nook('loosefloor','鬆動的地板','The Loose Floor',['pale','slab','white'],k=>{
    const {g,rand}=k
    k.pit(.2,-.75,.62)
    // Through the slab one looks down a shaft, with a lamp on in each storey.
    const hole=at(g,.2,-.75)
    sheet(hole,stone(0x7d7f78),(u,v)=>{const a=u*2*PI, r=.63+.03*sin(a*5)*(v<.1?1:0);return [r*cos(a),-6*v,r*sin(a)]},40,24,.02)
    for(let i=0;i<3;i++){
      torus(hole,iron(),0,-.35-1.15*i,0,.61,.022)
      box(hole,glow(0xffd9a0,14+16*i),.35*cos(i*2.3+.9),-.8-1.15*i,.35*sin(i*2.3+.9)+.1,.26,.05,.07,0,i*2.3)
    }
    ring(15,(a,i)=>{const r=.78+.12*(i%2);const p=at(g,.2+r*cos(a),-.75+r*sin(a),-a,.03);slab(p,stone(0x8d8f88),.08,0,0,.42,.05,.34,.01,0,.2*sin(i),.12+.1*(i%3))})
    for(let i=0;i<7;i++)rebar(at(g,.2+.6*cos(i*.9),-.75+.6*sin(i*.9),-i*.9-PI/2,-.1),rand,2)
    for(const s of [-1,1])rod(g,steel(),.2+s*.18,.9,-1.45,.2+s*.18,-2.6,-1.2,.02);for(let i=0;i<9;i++)rod(g,steel(),.02,.7-i*.35,-1.42+i*.025,.38,.7-i*.35,-1.42+i*.025,.014)
    cable(g,[-1.5,1.05,-1.5],[1.7,1.05,-.1],-.0,.012,0xd9602a)
    sign(at(g,-1.2,.2,.5),['下面是 13 樓。\n不是我們的 13 樓。','Below is storey 13.\nNot our storey 13.'],.7,.32,0,.9,0,{written:true});rod(g,timber(),-1.2,0,.18,-1.2,1.05,.18,.02);k.block(-1.2,.2,.3,.3,1)
    cone(at(g,1.35,.3));k.block(1.35,.3,.36,.36,.7)
    k.lamp(0,.6,{kind:'hang',y:3,tone:'warm',power:1.5,steady:true})
    k.sound('wind',.2,-.8)
  }),
  // ---- And some that are only strange.
  nook('eyes','阿爾戈斯之眼','The Eyes of Argos',['soot','dark','soot'],k=>{
    const {rand}=k
    for(const [x,z,s] of Array.from({length:26},(_,i)=>[(rand()*2-1)*1.7,i%3,.09+.15*rand()] as const))k.move(z===0?x:z===1?-W+.04:W-.04,.7+rand()*2.9,z===0?-D+.04:x*.8-.2,z===0?0:z===1?PI/2:-PI/2,m=>{ball(m,paint(0xe9e2d0,.12,0,.25),0,0,0,s,s*.62,s*.5);const q=at(m,0,0);rod(q,paint([0x4a7a8a,0x7a5a2a,0x4a7a4a][z],.2,0,.3),0,0,s*.4,0,0,s*.505,s*.34,20);rod(q,paint(0x050505,.1,0),0,0,s*.5,0,0,s*.515,s*.16,16);for(const e of [-1,1])sheet(m,paint(0x4a3a34,.8,0,0,'fur'),(u,v)=>[(u*2-1)*s*1.08,e*s*(.62*sin(PI*u)**.7+.06-.1*v),s*(.1+.42*sin(PI*u)*(1-v*.3))],10,3,.02)},(m,t)=>{m.scale.y=Math.abs(sin(t*.45+m.position.y*7))<.05?.1:1})
    k.lamp(0,.8,{kind:'hang',y:3,tone:'gold',power:.8,steady:true})
    note(at(k.g,-1.3,D-.03,PI),0,1.7,['我們只是看著','WE ONLY WATCH'],.7)
  }),
  nook('unblinking','全部朝向你的監視器','Every Camera Faces You',['block','slab','sheet'],k=>{
    const {rand}=k
    for(let i=0;i<20;i++){const side=i%3,a=-1.5+3*rand(),y=1.6+2.1*rand();k.move(side===0?a:side===1?-W+.2:W-.2,y,side===0?-D+.2:a*.8,0,m=>{slab(m,enamel(0xd8d8d0),0,0,.02,.13,.12,.3,.02);rod(m,dark(),0,0,.17,0,0,.22,.045,18);ball(m,glow(0xff2a1a,14),.04,.04,.175,.008,.008,.006);slab(m,enamel(0xb8bab4),0,.075,.04,.16,.012,.36,.004);rod(m,steel(),0,-.05,-.1,0,-.05,-.2,.02)},(m,_t,me)=>{m.rotation.y=Math.atan2(me.x-m.position.x,me.z-m.position.z);m.rotation.x=Math.atan2(m.position.y-1.5,Math.hypot(me.x-m.position.x,me.z-m.position.z))})}
    set(k,0,-1.25,0,p=>{table(p,2,.6,.74,iron());for(let i=0;i<4;i++){const q=at(p,-.72+i*.48,-.05,(1.5-i)*.12,.76);slab(q,dark(),0,.2,0,.44,.38,.3,.02);picture(q,.37,.28,0,.21,.155,(c,w,h)=>{c.fillStyle='#2a3a36';c.fillRect(0,0,w,h);c.fillStyle='#6a8a80';c.fillRect(w*.1,h*.5,w*.8,h*.45);c.fillStyle='#0a100e';c.fillRect(w*(.42+.05*i),h*.35,w*.1,h*.45);c.beginPath();c.arc(w*(.47+.05*i),h*.28,h*.08,0,7);c.fill();c.fillStyle='#e9f4ee';c.font=`${h*.1}px monospace`;c.fillText('CAM '+(i+1)+'  你',w*.05,h*.12)},{glow:3})}},2,.65,1.2)
    k.sound('static',0,-1.3)
    k.lamp(0,.2,{kind:'batten',y:3.9,power:1.3,tone:'cold'})
  }),
  nook('fogroom','霧從水窪升起的房間','Where the Fog Comes From',['concrete','slab','dusk'],k=>{
    k.water(-1.5,1.5,-1.7,-.1)
    for(let i=0;i<8;i++)k.move(-1.2+.34*i,.3,-.9+.45*sin(i*2),0,m=>{const s=steam(0xc8d4d6,.5);for(let q=0;q<5;q++)ball(m,s,.25*sin(q*2),.18*q,.2*cos(q*2),.5,.34,.5)},(m,t)=>{const q=(t*.045+i*.27)%1;m.position.y=.1+2.4*q;m.scale.setScalar(.35+1.1*q)})
    set(k,1.3,-1.5,-.4,p=>{rod(p,iron(0x3e4a4c),0,0,0,0,1.6,0,.03);ball(p,glow(0xffc890,16),0,1.72,0,.13,.13,.13)},.2,.2,1.7)
    set(k,-1.4,.9,.8,p=>{woodChair(p,timber());box(p,cloth(0x5a6a7a),0,.75,-.15,.42,.4,.06)},.45,.45,.9)
    note(right(k,.4),0,1.6,['霧濃的時候，\n這裡的椅子有人坐。','In thick fog\nthe chair is taken.'],.85)
    k.lamp(-.3,.3,{kind:'hang',y:3.4,tone:'cold',power:.9})
    k.sound('gurgle',0,-1)
  }),
  nook('growing','從插座長出來的樹','The Tree in the Socket',['pale','boards','white'],k=>{
    const {g,rand}=k, bark=paint(0x5a4a36,.95,0,0,'bark'), list:Leaf[]=[]
    socket(back(k,-.2),.4)
    const p=at(g,-.2,-D+.05,0,.4)
    limb(p,bark,[[0,0,0],[.05,.05,.25],[.0,.4,.42],[.15,1.1,.4],[-.05,1.8,.55],[.1,2.4,.5]],[.02,.05,.08,.07,.05,.02],10,22)
    for(let i=0;i<9;i++){const a=i*2.4, y=.9+.17*i, l=.5+.3*rand();limb(p,bark,[[.08,y,.45],[.08+l*.5*cos(a),y+.16,.45+l*.35*sin(a)],[.08+l*cos(a),y+.22,.45+l*.7*sin(a)]],[.03,.02,.006],6,8);for(let q=0;q<230;q++){const t=rand()**.6*1.15;const X=.08+l*t*cos(a), Z=.45+l*.7*t*sin(a), r=.2;list.push([X+(rand()-.5)*r*2,y+.14+.12*t+(rand()-.5)*r*1.3,Z+(rand()-.5)*r*2,rand()-.5,.8,rand()-.5,.05+.045*rand()])};if(i%2)ball(p,glow(0xffd070,14),.08+l*cos(a),y+.08,.45+l*.7*sin(a),.045,.06,.045)}
    leaves(p,list,rand)
    k.block(-.2,-1.5,.6,.7,3)
    for(let i=0;i<5;i++)limb(g,bark,[[-.2,.36,-D+.06],[-.4+.12*i,.1,-1.6],[-1.1+.5*i,.015,-1.1+.2*(i%2)]],[.02,.025,.006],6,12)
    set(k,1.3,-1.2,-.5,q=>{lathe(q,paint(0x6a8a9a,.3,.3),[[0,0],[.13,0],[.14,.22],[.12,.24],[0,.24]],18);limb(q,paint(0x6a8a9a,.3,.3),[[.13,.08,0],[.27,.2,0],[.33,.3,0]],[.02,.017,.03],7,8);torus(q,paint(0x6a8a9a,.3,.3),-.05,.3,0,.09,.01,false,16)},.35,.35,.3)
    note(left(k,-.2),0,1.6,['不要拔插頭','Do not unplug'],.7)
    hang(k,1,'gold',.3,.3)
  }),
  nook('upright','立在牆上的停車格','The Bay on the Wall',['concrete','slab','sheet'],k=>{
    const {g}=k, white=paint(0xd9d8d0,.75,0,0,'stone')
    // A car, parked quite correctly, on the back wall.
    const p=at(g,0,-D+.02,0,2);p.rotation.x=PI/2
    for(const x of [-1.15,1.15])box(p,white,x,.004,0,.1,.006,3.8);box(p,white,0,.004,-1.9,2.4,.006,.1)
    const c=at(p,0,.1,0);c.scale.setScalar(.74);sedan(c,()=>-2.5,0x8e1f1c,true)
    k.block(0,-D+.55,1.6,1.1,4)
    for(const s of [-1,1])for(let i=0;i<2;i++){const q=at(g,s*1.5,-1.6+.1*i,0,1+1.6*i);q.rotation.x=PI/2;cone(q)}
    sign(right(k,.3),['限停 2 小時\n重力另計','2 HOURS MAX\nGravity extra'],.8,.4,0,1.7,0,{bg:'#23405e',fg:'#f0ead2'})
    k.lamp(0,.8,{kind:'batten',y:3.9,power:2.2,tone:'cold'})
  }),
  nook('landmarkroom','路標與杏仁水補給','A Marker and Almond Water',['concrete','slab','sheet'],k=>{
    const {g}=k
    landmark(back(k),1.75,'#5a7a9a')
    for(const s of [-1,1])set(k,s*1.2,-1.4,0,p=>{crate(p,.9,.55,.6);for(let i=0;i<8;i++){const x=-.3+.2*(i%4),z=-.12+.24*(i>>2);rod(p,paint(0xe8e2cf,.2,0,.12),x,.55,z,x,.77,z,.04,12);rod(p,paint(0x4b6f86,.4,0),x,.77,z,x,.81,z,.02,10);box(p,paint(0x5a7a9a,.8,0,0,'card'),x,.65,z+.041,.05,.07,.002)}},.95,.65,.8)
    set(k,-1.45,.7,PI/2,p=>cot(p,0x5a6a4a),.75,2,.5)
    campLamp(g,1.45,.0,.9,18);k.block(1.45,.9,.25,.25,.3)
    for(let i=0;i<7;i++)note(right(k,-.6+.35*i),0,1.3+.22*(i%3),[['還活著','還在走','往北','不要往北','謝謝','我是 Mei','小心水'][i],['still alive','still walking','go north','NOT north','thank you','I am Mei','mind the water'][i]],.32)
    hang(k,1.4,'gold')
  }),
  nook('elevator','沒有按鈕的電梯','The Lift Without Buttons',['ribbed','slab','sheet'],k=>{
    const {g}=k, p=back(k)
    box(p,paint(0x0a0806,1,0),0,1.2,.01,1.5,2.4,.01)
    for(const s of [-1,1]){box(p,steel(),s*.8,1.2,.06,.12,2.5,.12)}
    box(p,steel(),0,2.46,.06,1.72,.12,.12)
    // It is always between two storeys; only feet can be seen.
    box(p,glow(0xffd8a0,2.4),0,2.0,.02,1.48,.75,.01);box(p,iron(),0,1.58,.05,1.48,.12,.08)
    for(const x of [-.35,.25])for(const s of [-1,1]){slab(p,dark(),x+s*.07,1.68,.07,.08,.07,.1,.02);limb(p,cloth(x<0?0x2a2f3a:0x5a4a3a),[[x+s*.07,1.7,.05],[x+s*.075,2.0,.045],[x+s*.08,2.38,.05]],[.05,.06,.07],10,10)}
    for(let i=0;i<11;i++)for(const s of [-1,1])limb(p,iron(0x6a6258),[[-.7+i*.14,.05,.09],[-.7+i*.14+s*.07,.6,.09],[-.7+i*.14,1.2,.09],[-.7+i*.14+s*.07,1.8,.09],[-.7+i*.14,2.38,.09]],[.008,.008],5,8)
    k.block(0,-D+.1,1.8,.25,2.4)
    sign(p,['1997½','1997½'],.6,.22,0,2.75,.03,{bg:'#0c0a08',fg:'#ff5030',glow:6})
    cracks(at(g,-1.3,-D+.03,0,1.2),.8,k.rand,.05,6)
    gauge(at(g,1.4,-D+.03,0,1.5),1,.13);valve(at(g,1.4,-D+.03,0,.9),.13)
    bareWires(at(g,1.4,-1.6,0,3.9),k.rand,5)
    k.lamp(0,.3,{kind:'batten',y:3.9,power:1.6,tone:'cold'})
  })
]
