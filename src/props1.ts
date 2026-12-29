import * as T from 'three'
import { box, paint, rod, slab } from './parts'
import { at, carton, frond, picture, sign } from './furniture'
import { cushion, limb, sheet } from './shapes'
import { crate } from './sets1'
export { crate }

// What stands about in Level 1. Each piece stands on the origin, facing +z.
const {PI,sin,cos}=Math
export const steel=()=>paint(0x80837f,.45,.7), dark=()=>paint(0x24221e,.6,.1), rust=()=>paint(0x7a4a30,.8,.2,0,'metal')
const lathe=(g:T.Object3D,mat:T.Material,points:number[][],sides=20)=>g.add(new T.Mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),sides),mat))

// One crate, or two with a third on top, in a square of 1.3 m.
export function stack(g:T.Object3D,rand:()=>number){
  const h=.7+.3*rand()
  crate(at(g,0,0,(rand()-.5)*.2),1.05,h,1)
  if(rand()<.45)crate(at(g,.05,-.03,(rand()-.5)*.7,h),.75,.6,.7)
  else if(rand()<.5)carton(at(g,-.15,.1,rand(),h),.5,.36,.4)
  return h+.6
}
export function rack(g:T.Object3D,w:number,rand:()=>number){
  const post=paint(0x3f5c74,.5,.4), beam=paint(0xb8642a,.5,.3), n=Math.round(w/2.8), gap=w/n
  for(let i=0;i<=n;i++)for(const z of [-.45,.45])box(g,post,i*gap-w/2,1.6,z,.09,3.2,.07)
  for(let i=0;i<=n;i++)for(let k=0;k<4;k++)box(g,post,i*gap-w/2,.5+k*.8,0,.04,.04,.9,k%2?.7:-.7)
  for(const y of [.14,1.3,2.4]){
    for(const z of [-.45,.45])box(g,beam,0,y,z,w,.11,.05)
    box(g,steel(),0,y+.05,0,w-.1,.02,.9)
    for(let i=0;i<n*2;i++){
      const x=(i+.5)*gap/2-w/2, kind=rand()
      if(kind<.45)crate(at(g,x,0,(rand()-.5)*.1,y+.06),1,.55+.25*rand(),.8)
      else if(kind<.75)for(const s of [-1,1])carton(at(g,x+s*.3,0,(rand()-.5)*.2,y+.06),.5,.3+.25*rand(),.5)
    }
  }
}
export function drum(g:T.Object3D,color:number){
  const r=.29
  lathe(g,paint(color,.5,.3,0,'metal'),[[0,.01],[r-.01,.01],[r,0],[r,.28],[r+.015,.3],[r,.32],[r,.58],[r+.015,.6],[r,.62],[r,.88],[r-.02,.88],[r-.02,.86],[0,.86]],24)
}
export function cone(g:T.Object3D){
  const orange=paint(0xd4581c,.6,0,0,'plastic')
  slab(g,orange,0,.02,0,.36,.04,.36,.01)
  lathe(g,orange,[[.13,.04],[.03,.68],[0,.68]],18)
  lathe(g,paint(0xe8e6de,.5,0),[[.093,.29],[.066,.45]],18)
}
export function hoarding(g:T.Object3D,w=2){
  const red=paint(0xb83a22,.5,0), white=paint(0xe4e0d4,.5,0), n=8
  for(const y of [.55,.95])for(let i=0;i<n;i++)box(g,i%2?red:white,(i+.5)*w/n-w/2,y,0,w/n,.2,.03)
  for(const x of [-.4,.4])for(const s of [-1,1])box(g,dark(),x*w,.53,s*.16,.05,1.08,.04,s*-.3)
}
// A concrete barrier, 3.6 m long.
export function jersey(g:T.Object3D,l=3.6){
  const shape=new T.Shape([[-.3,0],[.3,0],[.28,.1],[.12,.35],[.08,.95],[-.08,.95],[-.12,.35],[-.28,.1]].map(([x,y])=>new T.Vector2(x,y)))
  g.add(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:l,bevelEnabled:false}).translate(0,0,-l/2).rotateY(PI/2),paint(0x9a9a94,.85,0,0,'stone')))
}
export function scaffold(g:T.Object3D,w:number,h:number){
  const plank=paint(0xa08055,.7,0,0,'wood')
  for(const x of [-w/2,0,w/2])for(const z of [-.55,.55])rod(g,steel(),x,0,z,x,h,z,.025)
  for(let y=1.1;y<h;y+=1.1){
    for(const z of [-.55,.55])rod(g,steel(),-w/2,y,z,w/2,y,z,.022)
    for(const x of [-w/2,0,w/2])rod(g,steel(),x,y,-.55,x,y,.55,.022)
    if(y>1.2)for(let i=0;i<4;i++)box(g,plank,0,y+.04,-.41+i*.27,w,.04,.25)
  }
  rod(g,steel(),-w/2,0,.56,w/2,h*.95,.56,.018)
  // The ladder up to the boards.
  for(const s of [-.18,.18])rod(g,steel(),w/4+s,0,.95,w/4+s,h,.62,.02)
  for(let k=1;k<h/.3;k++)rod(g,steel(),w/4-.18,k*.3,.95-.33*k*.3/h,w/4+.18,k*.3,.95-.33*k*.3/h,.014,6)
}
// Building blocks on a pallet, some of them already used up.
export function pallet(g:T.Object3D,rand:()=>number){
  const wood=paint(0x9a7a4c,.8,0,0,'wood'), block=paint(0x8f8f8a,.85,0,0,'stone')
  for(const z of [-.45,0,.45])box(g,wood,0,.05,z,1.1,.1,.09)
  for(let i=0;i<6;i++)box(g,wood,-.45+i*.18,.11,0,.13,.022,1)
  const rows=2+Math.floor(rand()*3)
  for(let y=0;y<rows;y++)for(let i=0;i<5;i++)for(const z of [-.24,.24])if(y<rows-1||rand()<.6)box(g,block,-.42+i*.21,.225+y*.2,z,.19,.19,.45)
}
export function mixer(g:T.Object3D){
  const body=at(g,0,0,0,.95), yellow=paint(0xc79a2a,.5,.2,0,'metal')
  body.rotation.z=.6
  lathe(body,yellow,[[0,-.36],[.22,-.36],[.38,-.12],[.38,.1],[.22,.42],[.2,.42],[.34,.1],[.34,-.1],[0,-.2]],24)
  for(let i=0;i<20;i++)box(body,dark(),.39*cos(i*PI/10),0,.39*sin(i*PI/10),.03,.06,.05,0,-i*PI/10)
  for(const s of [-1,1]){
    rod(g,steel(),-.5,0,s*.45,0,.95,s*.42,.03)
    rod(g,steel(),.5,0,s*.45,0,.95,s*.42,.03)
    rod(g,dark(),-.5,.17,s*.45,-.5,.17,s*.52,.17,20)
  }
  rod(g,steel(),0,.95,-.45,0,.95,.45,.03)
  slab(g,yellow,-.45,.5,0,.4,.36,.36,.05)
}
// A lamp on a stand, on its own battery.
export function worklight(g:T.Object3D){
  for(let i=0;i<3;i++)rod(g,dark(),0,.7,0,.4*cos(i*2.1),0,.4*sin(i*2.1),.015,6)
  rod(g,dark(),0,.6,0,0,1.7,0,.018,6)
  const head=at(g,0,.03,0,1.75)
  head.rotation.x=.25
  slab(head,paint(0xc79a2a,.5,.2),0,0,0,.42,.3,.08,.02)
  box(head,paint(0xfff0d8,.4,0,15),0,0,.045,.36,.24,.01)
}
// A lime coat with reflecting stripes, hung from its collar at the origin.
export function coat(g:T.Object3D){
  const lime=paint(0xc9dc3c,.95,0), band=paint(0xd8d8d0,.35,.2)
  cushion(g,lime,0,-.45,0,.46,.92,.17)
  for(const s of [-1,1])limb(g,lime,[[s*.17,-.07,0],[s*.27,-.3,.02],[s*.29,-.66,.04]],[.075,.07,.06],10,8)
  for(const y of [-.5,-.68])box(g,band,0,y,0,.462,.045,.176)
  rod(g,steel(),0,-.03,0,0,.05,0,.006,6)
}
// The head of an eagle in a ring. Without words, so it needs no language.
export const eagle=(c:CanvasRenderingContext2D,W:number,H:number)=>{
  c.fillStyle='#2e3b45'
  c.fillRect(0,0,W,H)
  c.save()
  c.translate(W/2,H/2)
  c.scale(Math.min(W,H)/200,Math.min(W,H)/200)
  c.strokeStyle=c.fillStyle='#d9dc7a'
  c.lineWidth=7
  c.beginPath()
  c.arc(0,0,80,0,7)
  c.stroke()
  c.beginPath()
  c.moveTo(-52,44)
  c.bezierCurveTo(-46,-14,-22,-48,14,-46)
  c.bezierCurveTo(40,-44,54,-28,56,2)
  c.bezierCurveTo(44,-10,30,-12,22,-6)
  c.bezierCurveTo(28,14,14,34,22,52)
  c.lineTo(2,40)
  c.lineTo(-10,56)
  c.lineTo(-24,40)
  c.closePath()
  c.fill()
  c.fillStyle='#2e3b45'
  c.beginPath()
  c.arc(16,-24,6,0,7)
  c.fill()
  c.restore()
}
export const flag=(g:T.Object3D,w:number,h:number,y:number)=>{
  rod(g,steel(),-w/2-.1,y+h/2+.04,.03,w/2+.1,y+h/2+.04,.03,.018)
  picture(g,w,h,0,y,.02,eagle)
}
// A stall: a counter of crates under a cloth on four poles, with goods behind.
export function stall(g:T.Object3D,color:number){
  for(const x of [-.95,0,.95])crate(at(g,x,.5),.93,.85,.7)
  box(g,paint(0x6b4a2a,.6,0,0,'wood'),0,.87,.5,3,.04,.8)
  for(const x of [-1.55,1.55])for(const z of [-1,1])rod(g,dark(),x,0,z,x,2.45,z,.025)
  sheet(g,paint(color,.95,0),(u,v)=>[(u*2-1)*1.7,2.5-.13*sin(PI*u)*sin(PI*v)+.012*sin(u*40)*(v>.9?1:0),(v*2-1)*1.2],26,14)
  sheet(g,paint(color,.95,0),(u,v)=>[(u*2-1)*1.7,2.5-.3*v,1.2+.03*sin(u*34)*v],40,4)
}
export function gauge(g:T.Object3D,turn:number,r=.11){
  rod(g,steel(),0,-r-.12,.03,0,-r+.01,.03,.014)
  rod(g,paint(0x5a4a30,.4,.7),0,0,0,0,0,.05,r+.012,24)
  rod(g,paint(0xe9e6d8,.5,0),0,0,.05,0,0,.053,r,24)
  for(let i=0;i<9;i++){
    const a=-2.3+i*.575
    box(g,paint(i>6?0xb02a1a:0x24221e,.6,0),r*.8*sin(a),r*.8*cos(a),.054,.007,r*.24,.002,0,0,-a)
  }
  box(g,paint(0xb02a1a,.5,0),r*.3*sin(turn),r*.3*cos(turn),.057,.008,r*.95,.002,0,0,-turn)
}
export function valve(g:T.Object3D,r=.16){
  const red=paint(0xa03222,.5,.2)
  g.add(new T.Mesh(new T.TorusGeometry(r,.016,8,28).translate(0,0,.16),red))
  for(let i=0;i<3;i++)rod(g,red,-r*cos(i*PI/3),-r*sin(i*PI/3),.16,r*cos(i*PI/3),r*sin(i*PI/3),.16,.009,6)
  rod(g,steel(),0,0,0,0,0,.18,.022)
}
// A boiler lying on two feet, 3 m long.
export function boiler(g:T.Object3D,color:number){
  const mat=paint(color,.55,.4,0,'metal'), r=.62, y=.95
  const tank=at(g,0,0,0,y)
  tank.rotation.z=PI/2
  lathe(tank,mat,[[0,-1.62],[.3,-1.58],[.52,-1.46],[r,-1.25],[r,1.25],[.52,1.46],[.3,1.58],[0,1.62]],28)
  for(const x of [-1.1,0,1.1])rod(g,rust(),x-.03,y,0,x+.03,y,0,r+.015,28)
  for(const x of [-.9,.9])box(g,steel(),x,.2,0,.14,.4,.95)
  rod(g,steel(),.5,y+r-.05,0,.5,3.4,0,.09,14)
  gauge(at(g,-.4,r-.02,0,1.35),1.2,.13)
  valve(at(g,.5,.1,0,2))
}

const greens=()=>[paint(0x3f5a2a,.6,0),paint(0x557038,.6,0),paint(0x7d9a48,.6,0)]
export function fern(g:T.Object3D,s:number,rand:()=>number){
  const g3=greens(), n=9
  for(let i=0;i<n;i++){
    const m=new T.Mesh(frond(),g3[i%3])
    m.scale.set(s*.8,s*(1.3+.6*rand()),s*(.8+.4*rand()))
    m.rotation.set(-.55-.35*rand(),i*2*PI/n+rand()*.5,0,'YXZ')
    g.add(m)
  }
}
// It came up through the slab and has bent under the ceiling.
export function sapling(g:T.Object3D,rand:()=>number){
  const bark=paint(0x5a4a36,.95,0,0,'bark'), g3=greens()
  const trunk=[[0,-.05,0],[.06,.9,.04],[-.05,1.9,.1],[.1,2.9,0],[.6*(rand()<.5?-1:1),3.6,.2]] as [number,number,number][]
  limb(g,bark,trunk,[.2,.13,.11,.09,.03],12,18)
  for(let i=0;i<5;i++){
    const a=i*1.3+rand(), x=cos(a), z=sin(a)
    limb(g,bark,[[.1*x,.35,.1*z],[.35*x,.06,.35*z],[(.8+rand()*.6)*x,.01,(.8+rand()*.6)*z]],[.08,.06,.015],7,8)
    const y=2+.3*i, l=.8+.5*rand()
    limb(g,bark,[[0,y,.06],[l*.5*x,y+.35,l*.5*z],[l*x,y+.4,l*z]],[.05,.035,.012],7,8)
    for(let k=0;k<7;k++){
      const m=new T.Mesh(frond(),g3[(i+k)%3]), q=.35+.65*k/6
      m.position.set(l*q*x,y+.4*Math.min(1,q*1.4),l*q*z)
      m.scale.setScalar(.35+.2*rand())
      m.rotation.set(-.3+rand(),rand()*6.28,0,'YXZ')
      g.add(m)
    }
  }
}
export function vine(g:T.Object3D,top:number,rand:()=>number){
  const long=1+1.6*rand(), g3=greens(), sway=()=>(rand()-.5)*.25
  const p=[0,.35,.7,1].map(q=>[sway(),top-long*q,sway()] as [number,number,number])
  limb(g,paint(0x4a5a30,.8,0),p,[.018,.014,.01,.005],6,14)
  for(let i=0;i<10;i++){
    const m=new T.Mesh(frond(),g3[i%3]), q=(i+.5)/10
    m.position.set(p[Math.round(q*3)][0]*.8,top-long*q,p[Math.round(q*3)][2]*.8)
    m.scale.setScalar(.2+.1*rand())
    m.rotation.set(.5,i*2.4,0,'YXZ')
    g.add(m)
  }
}

// ---- What was added from the second description of Level 1.
// Rusty bars sticking out of a face at the origin, bent wherever they stopped.
export function rebar(g:T.Object3D,rand:()=>number,n=5){
  const mat=paint(0x6b3a22,.85,.2,0,'metal')
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*.13, y=(rand()-.5)*.1, l=.2+.35*rand(), a=(rand()-.5)*.7
    limb(g,mat,[[x,y,-.05],[x,y,l*.6],[x+a*l,y-.3*l*rand(),l]],[.012,.012],6,8)
  }
  box(g,paint(0x5c5f5a,.95,0,0,'stone'),0,0,.002,n*.13+.08,.2,.012)
}
// Cracks that run out over the face behind the origin, from a circle round it.
export function cracks(g:T.Object3D,reach:number,rand:()=>number,from=0,count=7){
  const mat=paint(0x1c1c1a,1,0,0,'stone')
  for(let i=0;i<count;i++){
    let a=i*2*PI/count+rand()*.6, x=from*cos(a), y=from*sin(a)
    const n=9+Math.floor(rand()*6), far=reach*(.45+.55*rand()), lean=a
    for(let k=0;k<n;k++){
      const l=far/n*(.6+.8*rand()), dx=l*cos(a), dy=l*sin(a)
      box(g,mat,x+dx/2,y+dy/2,.002,l+.004,.011*(1-k/n)+.003,.003,0,0,a)
      x+=dx
      y+=dy
      a=lean+(rand()-.5)*1.9
    }
  }
}
// What is under a puddle that is none, after the sketch: a shaft that draws
// together downwards to a round end, its walls set with curved teeth, and a thick
// pale liquid at the top.
export const gulletDeep=3.6
const milk=new T.MeshStandardMaterial({color:0x7a8b95,roughness:.16,metalness:0})
milk.userData.finish='water'
export function gullet(g:T.Object3D,r:number){
  const gum=paint(0x5a4a4a,.4,0,0,'stone'), tooth=paint(0xd8d2bc,.35,0,0,'stone')
  const wide=(q:number)=>r*(q<.75?1-.42*q:.685*Math.sqrt(Math.max(0,1-((q-.75)/.25)**2))+.004)
  const wall=new T.LatheGeometry(Array.from({length:19},(_,k)=>new T.Vector2(wide(1-k/18),-gulletDeep*(1-k/18))),40)
  wall.scale(-1,1,1)
  g.add(new T.Mesh(wall,gum))
  for(let row=0;row<15;row++){
    const q=.1+row*.0605, R=wide(q), y=-gulletDeep*q, n=Math.max(5,Math.round(R*24))
    for(let i=0;i<n;i++){
      const a=(i+row%2/2)*2*PI/n, l=.2+.05*((i*7+row*3)%4), point=(k:number,d:number)=>[(R-k)*cos(a),y+d,(R-k)*sin(a)] as [number,number,number]
      limb(g,tooth,[point(-.03,0),point(l*.55,-l*.2),point(l*.95,l*.25)],[.05,.034,.003],6,5)
    }
  }
  g.add(new T.Mesh(new T.CircleGeometry(r,48).rotateX(-PI/2).translate(0,-.035,0),milk))
}
// A roller door in a wall, half way up, with the dark behind it.
export function shutter(g:T.Object3D,w=3,h=3,shut=.45){
  const slat=paint(0x9a9d98,.45,.6,0,'metal'), n=Math.round(h*shut/.09)
  box(g,paint(0x030303,1,0),0,h/2,.012,w,h,.02)
  for(let i=0;i<n;i++)box(g,slat,0,h-.045-i*.09,.05,w,.078,.03,.25)
  box(g,steel(),0,h-n*.09-.03,.06,w,.06,.05)
  box(g,steel(),0,h+.16,.13,w+.3,.34,.28)
  for(const s of [-1,1])box(g,paint(0xb59a3c,.55,.3),s*(w/2+.06),h/2,.05,.12,h,.12)
}
// A white box truck, 5.4 m long, its tail at z=0. It has never started.
export function truck(g:T.Object3D){
  const white=paint(0xd9dad4,.4,.1,0,'plastic'), grey=paint(0x8d918d,.5,.4), glass=paint(0x141b1f,.06,.2), black=dark()
  slab(g,white,0,1.75,1.85,2.1,2,3.6,.03)
  for(const s of [-1,1])for(let i=0;i<8;i++)box(g,grey,s*1.055,1.75,.25+i*.45,.012,1.92,.03)
  box(g,black,0,.62,2.6,1.5,.2,5)
  slab(g,white,0,1.05,4.6,2,.95,1.5,.12)
  slab(g,white,0,1.8,4.42,1.9,.85,1.1,.16)
  box(g,glass,0,1.85,4.98,1.62,.56,.03,-.06)
  for(const s of [-1,1]){
    box(g,glass,s*.955,1.85,4.45,.02,.5,.72)
    slab(g,black,s*1.2,1.8,4.95,.08,.36,.2,.03)
    rod(g,black,s*.94,1.7,4.9,s*1.2,1.7,4.95,.015,6)
    slab(g,paint(0xc9c6b6,.2,.1),s*.75,.92,5.35,.34,.2,.03,.02)
    for(const z of [1,4.55]){
      rod(g,paint(0x171614,.85,0),s*.72,.42,z,s*1,.42,z,.42,28)
      rod(g,grey,s*.98,.42,z,s*1.015,.42,z,.22,20)
    }
  }
  box(g,black,0,.95,5.36,.95,.24,.02)
  slab(g,grey,0,.5,5.38,1.95,.22,.12,.03)
}
// A row of person-high lockers seen from both sides, `count` of them from x=0 on.
// Every row is the same, so that one aisle cannot be told from the next.
export function lockers(g:T.Object3D,count:number,w=.45,h=2.05){
  const shell=paint(0x7e8b85,.6,.1,0,'metal'), hole=paint(0x050605,1,0), mould=paint(0x2c352a,.95,0,0,'stone')
  const tones=[0xa9b8b1,0x9fafa7,0xb2c0b8].map(c=>paint(c,.5,.1,0,'metal')), long=count*w
  box(g,shell,long/2,h/2,0,long,h,.92)
  box(g,shell,long/2,h+.02,0,long+.04,.04,1)
  for(const s of [-1,1])for(let i=0;i<count;i++){
    const p=at(g,(i+.5)*w,s*.46,s>0?0:PI), ajar=(i*7+(s>0?3:0))%11===0
    if(ajar){
      box(p,hole,0,h/2+.02,.004,w-.05,h-.14,.004)
      box(p,mould,0,.35,.008,w-.08,.5,.004)
      box(p,steel(),0,h-.32,.009,w-.06,.02,.006)
    }
    const leaf=at(p,-(w-.04)/2,.012,ajar?-1.1:0)
    box(leaf,tones[(i*5)%3],(w-.04)/2,h/2+.02,0,w-.04,h-.12,.02)
    for(let k=0;k<4;k++)for(const y of [h-.24,.34])box(leaf,hole,(w-.04)/2,y-k*.035,.0105,w*.5,.01,.003)
    box(leaf,steel(),w-.1,h*.52,.02,.02,.12,.03)
  }
}
// A white iron door that has no way of being opened.
export function ironDoor(g:T.Object3D,color=0xdfe0da,w=1.1){
  const mat=paint(color,.45,.2,0,'metal'), edge=paint(0x8d918d,.5,.4)
  for(const s of [-1,1])box(g,edge,s*(w/2+.05),1.08,.03,.1,2.24,.1)
  box(g,edge,0,2.18,.03,w+.2,.1,.1)
  box(g,mat,0,1.07,.03,w,2.12,.06)
  for(const y of [.55,1.55])box(g,mat,0,y,.064,w-.24,.78,.012)
  for(const y of [.3,1.1,1.9])rod(g,edge,-w/2,y-.07,.075,-w/2,y+.07,.075,.022,8)
  for(const y of [.2,1.95])for(const x of [-w/2+.06,w/2-.06])rod(g,edge,x,y,.06,x,y,.075,.018,8)
  rod(g,edge,w/2-.13,1.05,.06,w/2-.13,1.05,.12,.028,12)
}
// One wheel of a counter: ten figures round a drum, 0 facing +z.
export function numeral(g:T.Object3D){
  const r=.32
  rod(g,dark(),-.1,0,0,.1,0,0,r-.012,20)
  for(let d=0;d<10;d++){
    const a=d*PI/5
    sign(g,[String(d),String(d)],.19,.206,0,r*sin(a),r*cos(a)-.006,{tilt:-a,bg:'#1b1c1a',fg:'#f0ead2'})
  }
}
// What the four wheels turn behind, on a wall at the origin.
export function counter(g:T.Object3D){
  const shell=paint(0x3f4a48,.5,.4)
  for(const s of [-1,1]){
    box(g,shell,0,s*.24,.28,1.02,.24,.56)
    box(g,shell,s*.49,0,.28,.06,.7,.56)
  }
}
