import * as T from 'three'
import { ball, box, label, paint, rod, slab } from './parts'
import { at, inBrowser, picture, sign } from './furniture'
import { cushion, limb, sheet } from './shapes'
import { dark, eagle, steel } from './props1'

// What the pictures of each section of Level 1 show, built from scratch.
// Everything stands on the origin, facing +z.
const {PI,sin,cos}=Math
type P=[number,number,number]
const lathe=(g:T.Object3D,mat:T.Material,points:number[][],sides=24)=>{
  const m=new T.Mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),sides),mat)
  g.add(m)
  return m
}
// A drawing used on many faces. Without a browser only its size counts.
const drawn=new Map<string,T.Material>()
const face=(name:string,W:number,H:number,draw:(c:CanvasRenderingContext2D,W:number,H:number)=>void,glow=0)=>{
  if(!drawn.has(name))drawn.set(name,inBrowser?label(W,H,c=>draw(c,W,H),glow):paint(0xffffff))
  return drawn.get(name)!
}

// ---- Crates of pale pine ply in a frame, stencilled in red.
const grain=(c:CanvasRenderingContext2D,W:number,H:number,seed:number)=>{
  c.fillStyle='#d9bd8c'
  c.fillRect(0,0,W,H)
  const cx=W*(.3+.13*(seed%4)), cy=H*(.35+.1*(seed%3))
  for(let i=0;i<46;i++){
    c.strokeStyle=i%3?'#b98a4a70':'#a87436a0'
    c.lineWidth=1+(i*7+seed)%3
    c.beginPath()
    for(let x=0;x<=W;x+=W/40){
      const u=(x-cx)/W, y=cy+(i-23)*H*.034*(1+1.6*Math.exp(-u*u*9))+H*.02*sin(u*9+seed+i*.12)+H*.012*sin(u*23+i*.5)
      x?c.lineTo(x,y):c.moveTo(x,y)
    }
    c.stroke()
  }
}
const marks=(c:CanvasRenderingContext2D,x:number,y:number,s:number)=>{
  // This way up, fragile, keep dry.
  for(const q of [-.3,.3]){
    c.fillRect(x+q*s-s*.08,y-s*.35,s*.16,s*.95)
    c.beginPath()
    c.moveTo(x+q*s,y-s*.8)
    c.lineTo(x+q*s+s*.22,y-s*.3)
    c.lineTo(x+q*s-s*.22,y-s*.3)
    c.fill()
  }
  c.fillRect(x-s*.6,y+s*.66,s*1.2,s*.1)
  const g=x+s*2
  c.beginPath()
  c.moveTo(g-s*.42,y-s*.75)
  c.lineTo(g+s*.42,y-s*.75)
  c.quadraticCurveTo(g+s*.4,y+s*.05,g,y+s*.1)
  c.quadraticCurveTo(g-s*.4,y+s*.05,g-s*.42,y-s*.75)
  c.fill()
  c.fillRect(g-s*.05,y,s*.1,s*.6)
  c.fillRect(g-s*.35,y+s*.6,s*.7,s*.12)
  const u=x+s*4
  c.beginPath()
  c.arc(u,y,s*.62,PI,0)
  c.fill()
  c.fillRect(u-s*.04,y,s*.08,s*.5)
  c.beginPath()
  c.arc(u+s*.14,y+s*.5,s*.18,0,PI)
  c.lineWidth=s*.08
  c.strokeStyle=c.fillStyle
  c.stroke()
}
const plyFace=(n:number)=>face('ply'+n,640,360,(c,W,H)=>{
  grain(c,W,H,n)
  c.fillStyle='#c22a26'
  if(n<4){
    c.font=`900 ${H*.3}px Rockwell,"Roboto Slab",Georgia,serif`
    c.fillText(['11','1','7','23'][n],W*.07,H*.33)
    if(n%2===0){
      c.save()
      c.translate(W*.28,H*.66)
      c.rotate(-.34)
      c.font=`900 ${H*.1}px Rockwell,"Roboto Slab",Georgia,serif`
      c.fillText(n?'M.E.G. SUPPLY':'EXPO NIVEL UNO',0,0)
      c.restore()
    }
    marks(c,W*(n%2?.42:.64),H*.8,H*.09)
  }
})
export function crate(g:T.Object3D,w:number,h:number,d:number,n=Math.round(w*70+h*130+d*30)%4){
  const frame=paint(0xb7996b,.7,0,0,'wood'), t=.075, tag=paint(0xff6a14,.6,0,.25)
  for(const s of [-1,1]){
    const f=at(g,0,s*(d/2-.022),s>0?0:PI)
    box(f,plyFace(n),0,h/2,-.004,w-.04,h-.04,.02)
    for(const y of [t/2,h-t/2])box(f,frame,0,y,.011,w,t,.024)
    for(const x of [-1,1])box(f,frame,x*(w-t)/2,h/2,.011,t,h-2*t,.024)
    const p=at(g,s*(w/2-.022),0,s*PI/2)
    box(p,plyFace(4+n%2),0,h/2,-.004,d-.04,h-.04,.02)
    for(const y of [t/2,h-t/2])box(p,frame,0,y,.011,d-.04,t,.024)
    for(const x of [-1,1])box(p,frame,x*(d-t-.04)/2,h/2,.011,t,h-2*t,.024)
  }
  box(g,paint(0xc8a873,.7,0,0,'wood'),0,h-.012,0,w-.02,.024,d-.02)
  box(g,tag,-w*.31,h-.05,d/2+.003,.13,.05,.004)
  box(g,tag,w/2+.003,h*.42,d*.32,.004,.06,.13)
  for(const y of [.1,h-.12])box(g,frame,w/2+.02,y,-d*.1,.03,.05,.12)
}

// ---- The corridors.
export function barberChair(g:T.Object3D){
  const hide=paint(0xd8d2b4,.42,0,0,'plastic'), chrome=paint(0xa9adab,.22,.9)
  rod(g,chrome,0,0,0,0,.035,0,.29,28)
  slab(g,hide,0,.21,-.02,.34,.34,.36,.05)
  rod(g,chrome,0,.36,0,0,.44,0,.13,20)
  cushion(g,hide,0,.52,.02,.62,.2,.58)
  cushion(g,hide,0,.86,-.26,.58,.62,.18,-.16)
  for(const x of [-.14,0,.14])box(g,paint(0xb9b295,.5,0),x,.86,-.166,.006,.44,.02,-.16)
  cushion(g,hide,0,1.24,-.33,.34,.17,.13,-.16)
  for(const s of [-1,1]){
    limb(g,hide,[[s*.36,.72,-.22],[s*.38,.74,.02],[s*.37,.7,.2],[s*.35,.55,.25]],[.05,.075,.075,.05],10,10)
    rod(g,chrome,s*.33,.46,.05,s*.36,.7,.02,.02)
  }
  // The rest for the feet, on its bent bar.
  for(const s of [-1,1])limb(g,chrome,[[s*.2,.4,.24],[s*.22,.2,.36],[s*.2,.1,.44]],[.016,.016,.016],8,8)
  slab(g,chrome,0,.1,.45,.46,.04,.16,.015,.25)
  for(let i=0;i<4;i++)box(g,dark(),0,.125,.4+i*.035,.42,.006,.012,.25)
}
export function wetSign(g:T.Object3D){
  const yellow=paint(0xc9962a,.55,0,0,'plastic')
  for(const s of [-1,1]){
    const p=at(g,0,s*.12,s>0?0:PI)
    p.rotation.order='YXZ'
    p.rotation.x=-.2
    slab(p,yellow,0,.31,0,.29,.6,.02,.008)
    sign(p,['小心\n地滑','CAUTION\nWET FLOOR'],.2,.2,0,.17,.012,{bg:'#c9962a',fg:'#5a1c10'})
    // Somebody slipping.
    p.add(new T.Mesh(new T.CircleGeometry(.085,3).rotateZ(PI/2).translate(0,.4,.012),paint(0xa03018,.6,0)))
  }
  box(g,yellow,0,.6,0,.1,.03,.05)
}
export function bucket(g:T.Object3D,color=0x2c4a63){
  lathe(g,paint(color,.45,.1,0,'plastic'),[[0,.01],[.12,.01],[.155,.26],[.165,.265],[.165,.28],[.15,.28],[.115,.03],[0,.03]])
  limb(g,steel(),[[-.16,.25,0],[-.1,.33,.12],[.1,.33,.12],[.16,.25,0]],[.005,.005],5,14)
}
export function airUnit(g:T.Object3D){
  const shell=paint(0xd5d3c6,.5,.1,0,'metal'), grille=paint(0x3a3d3c,.5,.4)
  slab(g,shell,0,.33,0,.8,.56,.3,.02)
  for(const x of [-.3,.3])box(g,dark(),x,.03,0,.08,.06,.34)
  rod(g,paint(0x0c0d0d,1,0),-.1,.33,.15,-.1,.33,.153,.235,28)
  for(let i=1;i<6;i++)g.add(new T.Mesh(new T.TorusGeometry(i*.045,.004,5,28).translate(-.1,.33,.165),grille))
  for(let i=0;i<6;i++)rod(g,grille,-.1,.33,.168,-.1+.235*cos(i*PI/3),.33+.235*sin(i*PI/3),.168,.004,5)
  for(let i=0;i<3;i++){
    const m=ball(g,paint(0x2c2f2e,.5,.1),-.1+.1*cos(i*2.1),.33+.1*sin(i*2.1),.157,.11,.04,.005)
    m.rotation.z=i*2.1
  }
}
export function doubleDoor(g:T.Object3D,color=0x17191b,w=1.7,h=2.1,frame=0x3a3e40){
  const leaf=paint(color,.4,.3,0,'metal'), trim=paint(frame,.5,.3)
  for(const s of [-1,1]){
    box(g,trim,s*(w/2+.04),h/2,.03,.08,h+.08,.1)
    box(g,leaf,s*w/4,h/2,.03,w/2-.008,h-.02,.05)
    box(g,steel(),s*.07,1.02,.075,.03,.24,.05)
    for(const y of [.25,h/2,h-.25])rod(g,steel(),s*(w/2-.01),y-.05,.065,s*(w/2-.01),y+.05,.065,.014,8)
  }
  box(g,trim,0,h+.04,.03,w+.16,.08,.1)
}
export function singleDoor(g:T.Object3D,color=0x53585a,w=.95,h=2.15){
  const trim=paint(0x44484a,.5,.3)
  for(const s of [-1,1])box(g,trim,s*(w/2+.04),h/2,.02,.08,h+.08,.08)
  box(g,trim,0,h+.04,.02,w+.16,.08,.08)
  box(g,paint(color,.45,.25,0,'metal'),0,h/2,.012,w,h,.03)
  box(g,steel(),w/2-.1,1.02,.045,.05,.2,.03)
  rod(g,steel(),w/2-.1,1.06,.07,w/2-.22,1.06,.07,.01,8)
}
export function toolbox(g:T.Object3D,color=0xa03222){
  slab(g,paint(color,.4,.3,0,'metal'),0,.12,0,.46,.22,.22,.012)
  box(g,steel(),0,.2,.112,.1,.05,.012)
  limb(g,dark(),[[-.12,.23,0],[-.1,.29,0],[.1,.29,0],[.12,.23,0]],[.012,.012],7,10)
}
// The board that feeds the corridors, its door ajar.
export function breakers(g:T.Object3D){
  const shell=paint(0x8d938f,.5,.4,0,'metal')
  slab(g,shell,0,1.5,.07,.52,.72,.14,.008)
  box(g,paint(0x1a1c1b,.8,0),0,1.5,.142,.46,.66,.004)
  for(let i=0;i<3;i++)for(let k=0;k<7;k++)slab(g,paint(k===4&&i===1?0xb02a1a:0x2c2f2e,.5,.1),-.15+k*.05,1.7-i*.2,.155,.04,.11,.03,.004)
  const leaf=at(g,-.26,.145,-2)
  box(leaf,shell,.26,1.5,0,.52,.72,.012)
  for(const x of [-.15,0,.15])rod(g,steel(),x,1.86,.06,x,2.6,.06,.014,8)
}
export function socket(g:T.Object3D,y=.35){
  slab(g,paint(0xd9d6c8,.45,0,0,'plastic'),0,y,.008,.085,.13,.016,.004)
  for(const q of [-.03,.03])for(const x of [-.013,.013])box(g,dark(),x,y+q,.0168,.006,.018,.002)
}
// A wire that hangs between two points, or down from one.
export const cable=(g:T.Object3D,a:P,b:P,sag:number,r=.01,color=0x141414)=>
  limb(g,paint(color,.6,0,0,'plastic'),[0,.2,.4,.6,.8,1].map(q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q-sag*4*q*(1-q),a[2]+(b[2]-a[2])*q] as P),[r,r],6,18)
export const bareWires=(g:T.Object3D,rand:()=>number,n=5)=>{
  for(let i=0;i<n;i++){
    const l=.25+.5*rand(), x=(rand()-.5)*.3, z=(rand()-.5)*.3
    limb(g,paint([0x8a2a1c,0x24221e,0x2f4f7a,0xc9a02c][i%4],.5,0,0,'plastic'),[[0,0,0],[x*.4,-l*.4,z*.4],[x,-l,z],[x*1.2,-l*.86,z*1.2]],[.006,.006],5,10)
    ball(g,paint(0xb8743a,.3,.8),x*1.2,-l*.85,z*1.2,.007,.018,.007)
  }
}

// ---- The tent of the medical post.
export function cot(g:T.Object3D,color=0x5f7a62){
  const alu=paint(0xc6c9c4,.3,.7), l=1.95, w=.68
  sheet(g,paint(color,.95,0),(u,v)=>[(v*2-1)*w/2,.43-.022*sin(PI*v)-.008*sin(PI*u*3)**2,(u-.5)*l],14,8)
  for(const s of [-1,1])rod(g,alu,s*w/2,.425,-l/2,s*w/2,.425,l/2,.019,10)
  for(const z of [-l/2+.12,0,l/2-.12]){
    for(const s of [-1,1])rod(g,alu,s*w/2,.42,z,-s*w*.42,.01,z+s*.015,.014,8)
    for(const s of [-1,1])slab(g,paint(0xe6e6e0,.5,0),s*(w/2+.005),.42,z,.05,.05,.17,.01)
  }
}
export function standFan(g:T.Object3D){
  const black=paint(0x17181a,.45,.3)
  for(let i=0;i<4;i++)box(g,black,.17*cos(i*PI/2+.5),.02,.17*sin(i*PI/2+.5),.36,.035,.06,0,-i*PI/2-.5)
  rod(g,black,0,0,0,0,1.35,0,.02,10)
  rod(g,black,0,.5,0,0,.56,0,.034,10)
  const head=at(g,0,0,0,1.5)
  rod(head,black,0,0,-.16,0,0,.02,.075,18)
  for(const z of [-.09,.09])for(let i=1;i<=9;i++)head.add(new T.Mesh(new T.TorusGeometry(i*.036,.0028,4,36).translate(0,0,z*(1-(i/9)**3*.75)),black))
  head.add(new T.Mesh(new T.TorusGeometry(.33,.008,6,40),black))
  for(const s of [-1,1])for(let i=0;i<12;i++)limb(head,black,[[.02*cos(i*PI/6),.02*sin(i*PI/6),s*.09],[.24*cos(i*PI/6),.24*sin(i*PI/6),s*.07],[.33*cos(i*PI/6),.33*sin(i*PI/6),0]],[.003,.003],4,8)
  for(let i=0;i<3;i++){
    const m=ball(head,paint(0x55585a,.35,.5),.16*cos(i*2.09),.16*sin(i*2.09),0,.15,.065,.012)
    m.rotation.set(.3,0,i*2.09)
  }
}
// An army tent open towards +z, on a floor of ply sheets. The light comes
// through the cloth, so it glows a little by itself.
export function armyTent(g:T.Object3D,w:number,d:number,eaves=1.9,ridge=2.85){
  const cloth=paint(0x7d7434,.96,0,.58,'cloth'), roof=paint(0xa08a2c,.96,0,.8,'cloth'), pole=paint(0xe6e2d2,.5,.2), net=paint(0x4c481c,.95,0,.2,'cloth'), pane=paint(0x5e5720,.9,0,.45,'cloth')
  for(const s of [-1,1]){
    sheet(g,cloth,(u,v)=>[s*(w/2+.02*sin(u*31)*sin(PI*v)),eaves*(1-v)+.01,(u-.5)*d],44,6)
    sheet(g,roof,(u,v)=>[s*(w/2+.12)*v,ridge+(eaves-ridge)*v-.05*sin(PI*v)*sin(PI*((u*3)%1)),(u-.5)*(d+.1)],36,10)
    for(const z of [-1/2,-1/6,1/6,1/2]){
      rod(g,pole,s*(w/2-.05),0,z*d,s*(w/2-.05),eaves,z*d,.022,8)
      rod(g,pole,s*(w/2-.05),eaves,z*d,0,ridge-.05,z*d,.02,8)
    }
    // Windows of net, crossed by tapes.
    for(const z of [-1/3,0,1/3]){
      const p=at(g,s*(w/2-.035),z*d,-s*PI/2)
      box(p,pane,0,1.18,0,.86,.4,.008)
      for(const x of [-.43,-.02,.43])box(p,net,x,1.18,.008,.035,.44,.006)
      for(const y of [.97,1.11,1.25,1.39])box(p,net,0,y,.008,.9,.026,.006)
    }
  }
  // The end wall runs up into the point of the roof.
  sheet(g,cloth,(u,v)=>{
    const x=(u*2-1)*w/2, y=eaves+(ridge-eaves)*(1-Math.abs(u*2-1))
    return [x,.01+(y-.01)*v,-d/2+.02*sin(u*37)*sin(PI*v)]
  },44,8)
  for(const x of [-w*.27,w*.27]){
    const p=at(g,x,-d/2+.045)
    box(p,pane,0,1.18,0,.86,.4,.008)
    for(const q of [-.43,-.02,.43])box(p,net,q,1.18,.008,.035,.44,.006)
    for(const y of [.97,1.11,1.25,1.39])box(p,net,0,y,.008,.9,.026,.006)
  }
  rod(g,pole,0,ridge-.05,-d/2,0,ridge-.05,d/2,.022,8)
  // Gathered curtains at the way in.
  for(const s of [-1,1])for(let i=0;i<5;i++)limb(g,cloth,[[s*(w/2-.08-i*.09),eaves+.05+i*.04,d/2],[s*(w/2-.1-i*.05),1,d/2+.03*(i%2)],[s*(w/2-.08-i*.07),.02,d/2]],[.05,.03,.06],7,8)
  const n=Math.round(w/2.44), m=Math.round(d/1.22)
  for(let i=0;i<n;i++)for(let k=0;k<m;k++)
    box(g,paint([0xb79c9c,0xab8f8f,0xbfa5a5,0xa48989][(i*3+k*5)%4],.8,0,0,'stone'),(i+.5)*w/n-w/2,.012,(k+.5)*d/m-d/2,w/n-.012,.024,d/m-.012)
}

// ---- Overhead.
export function duct(g:T.Object3D,points:P[],r:number,color=0x8f928c,rings=1.2){
  const skin=paint(color,.4,.55,0,'metal')
  for(let i=1;i<points.length;i++){
    const a=new T.Vector3(...points[i-1]), b=new T.Vector3(...points[i]), l=a.distanceTo(b), n=Math.max(1,Math.round(l/rings)), at=(q:number)=>a.clone().lerp(b,q)
    rod(g,skin,...points[i-1],...points[i],r,22)
    for(let k=0;k<=n;k++){
      const p=at(Math.max(0,k/n-.02/l)), q=at(Math.min(1,k/n+.02/l))
      rod(g,skin,p.x,p.y,p.z,q.x,q.y,q.z,r*1.05,22)
    }
    if(i<points.length-1)ball(g,skin,b.x,b.y,b.z,r*1.03,r*1.03,r*1.03)
  }
}
// Pipes lagged with something white that has been wrapped round by hand.
export function lagged(g:T.Object3D,points:P[],r:number,seed:number){
  const n=points.length*6, curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.1)
  const p=Array.from({length:n+1},(_,i)=>curve.getPoint(i/n)).map((v,i)=>[v.x+r*.1*sin(i*2.7+seed),v.y+r*.12*sin(i*1.9+seed*3),v.z+r*.1*cos(i*3.1+seed)] as P)
  limb(g,paint(0xc9c8c2,.9,0,0,'cloth'),p,p.map((_,i)=>r*(1+.13*sin(i*4.3+seed)+.08*sin(i*9.1))),14,n*3)
}
// A sprinkler main with its small red heads, hung from the ceiling.
export function sprinklers(g:T.Object3D,a:P,b:P,top:number,color=0xb9bcb8,r=.032,heads=2.9){
  const mat=paint(color,.45,.3,0,'metal'), l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]), n=Math.max(1,Math.round(l/heads))
  rod(g,mat,...a,...b,r,10)
  for(let k=0;k<n;k++){
    const q=(k+.5)/n, [x,y,z]=[0,1,2].map(i=>a[i]+(b[i]-a[i])*q), u=.05/l
    const red=paint(0xa3261c,.45,.2)
    rod(g,k%2?red:mat,x-(b[0]-a[0])*u,y,z-(b[2]-a[2])*u,x+(b[0]-a[0])*u,y,z+(b[2]-a[2])*u,r*1.5,10)
    if(k%2)rod(g,red,x,y-.1,z,x,y,z,.016,8)
    if(top>y+.03)rod(g,dark(),x+.3*(b[0]-a[0])/l,y,z+.3*(b[2]-a[2])/l,x+.3*(b[0]-a[0])/l,top,z+.3*(b[2]-a[2])/l,.006,5)
  }
}

// ---- Doors that roll.
const slats=(name:string,hue:[number,number,number],n:number)=>face(name,64,1024,(c,W,H)=>{
  for(let i=0;i<n;i++){
    const h=H/n, g=c.createLinearGradient(0,i*h,0,(i+1)*h)
    for(const [q,v] of [[0,.35],[.12,1.25],[.45,1],[.8,.6],[1,.16]])g.addColorStop(q,`rgb(${hue.map(k=>Math.min(255,Math.round(k*v))).join()})`)
    c.fillStyle=g
    c.fillRect(0,i*h,W,h+1)
  }
})
export function rollDoor(g:T.Object3D,w:number,h:number,kind:'green'|'grey'='grey'){
  const mat=kind==='green'?slats('green',[36,88,78],26):slats('grey',[150,152,146],30), rail=paint(kind==='green'?0xaab2ae:0x7d817c,.45,.4,0,'metal')
  box(g,mat,0,h/2,.02,w,h,.03)
  for(const s of [-1,1])box(g,rail,s*(w/2+.04),h/2,.045,.09,h,.09)
  box(g,dark(),0,.03,.04,w,.05,.03)
  box(g,steel(),w*.36,.95,.045,.05,.09,.03)
}
// One side of an aisle in the self-storage: door after door between pale posts,
// under a band of ribbed sheet.
export function units(g:T.Object3D,count:number,w:number,h:number,first:number){
  const post=paint(0xb9c2be,.5,.15,0,'metal'), band=paint(0x9ca6a2,.5,.2,0,'metal'), green=paint(0x1f4a42,.5,.2)
  for(let i=0;i<count;i++){
    const p=at(g,(i+.5)*w,0)
    rollDoor(p,w-.34,2.1,'green')
    box(p,post,-w/2,h/2,.05,.24,h,.14)
    for(let k=0;k<7;k++)box(p,band,0,2.24+k*(h-2.24)/7,.02,w,(h-2.24)/7*.8,.05,.18)
    box(p,green,0,2.16,.05,w-.24,.07,.1)
    if(i%2)sign(p,[String(first+i),String(first+i)],.17,.09,-w/2+.02,2.02,.124,{bg:'#c9d0cc',fg:'#24221e'})
  }
  box(g,post,count*w,h/2,.05,.24,h,.14)
}

// ---- The Legend section: a partition of dark red panelling with frosted panes.
const paneGlass=paint(0xd6c78c,.35,0,.22,'plastic')
export function partition(g:T.Object3D,w:number,h:number,doors:number[]){
  const wood=paint(0x3a1410,.38,.05,0,'wood'), trim=paint(0x241010,.42,.05,0,'wood'), n=Math.round(w/1.02), one=w/n
  box(g,wood,0,h/2,0,w,h,.06)
  // Tongue and groove below, and over the panes up to the ceiling.
  for(let i=0;i<w/.085;i++)for(const [y,t] of [[.5,.98],[h-.2,.4]])box(g,i%2?wood:paint(0x431a14,.38,.05,0,'wood'),(i+.5)*.085-w/2,y,.034,.078,t,.012)
  for(const y of [.05,1.02,1.9,2.52])box(g,trim,0,y,.05,w,y<.1?.12:.085,.05)
  for(let i=0;i<=n;i++)box(g,trim,i*one-w/2,1.5,.055,.085,3,.06)
  for(let i=0;i<n;i++){
    const x=(i+.5)*one-w/2
    if(doors.includes(i)){
      const leaf=paint(0x20262b,.4,.05,0,'wood')
      box(g,leaf,x,1.0,.055,one-.1,1.98,.05)
      box(g,paneGlass,x,1.42,.083,.5,.72,.008)
      box(g,paint(0x5a1c14,.5,0),x,1.44,.088,.12,.5,.004)
      for(const y of [.28,.6])box(g,trim,x,y,.082,.5,.22,.01)
      ball(g,paint(0xb08a45,.3,.8),x+one/2-.14,.98,.11,.03,.03,.03)
    }else box(g,i%7===3?paint(0x20190f,.4,0):paneGlass,x,1.46,.036,one-.085,.8,.01)
    box(g,i%9===5?paint(0x2c4a63,.35,0,.1):paneGlass,x,2.21,.036,one-.085,.54,.01)
  }
}
// Neon and coloured cable, eating their way into the lacquer.
export function neon(g:T.Object3D,points:P[],color:number){
  limb(g,paint(color,.4,0,9),points,[.014,.014],8,points.length*8)
  for(const p of [points[0],points[points.length-1]])rod(g,dark(),p[0],p[1],p[2]-.03,p[0],p[1],p[2]+.02,.022,8)
}

// ---- Things that show where people are.
export function foldingTable(g:T.Object3D,w=1.8,d=.75){
  slab(g,paint(0xc9c7bd,.55,0,0,'plastic'),0,.73,0,w,.035,d,.012)
  for(const x of [-w/2+.25,w/2-.25]){
    for(const z of [-d/2+.08,d/2-.08])rod(g,dark(),x,0,z,x,.72,z,.013,8)
    rod(g,dark(),x,.2,-d/2+.08,x,.2,d/2-.08,.01,6)
  }
}
export function foldingChair(g:T.Object3D,color=0x1c1d1e){
  const mat=paint(color,.5,.3)
  slab(g,mat,0,.45,.02,.4,.03,.38,.01)
  slab(g,mat,0,.8,-.2,.4,.18,.02,.008,-.12)
  for(const s of [-1,1]){
    rod(g,mat,s*.2,.9,-.22,s*.2,0,.22,.011,7)
    rod(g,mat,s*.19,.45,.18,s*.19,0,-.2,.011,7)
  }
}
export function landmark(g:T.Object3D,y=1.55,color='#7a2a22'){
  const mat=face('cloth'+color,256,320,(c,W,H)=>{
    eagle(c,W,H)
    c.globalCompositeOperation='multiply'
    c.fillStyle=color
    c.fillRect(0,0,W,H)
  })
  const m=box(g,mat,0,y,.02,.62,.78,.008)
  m.rotation.z=.03
  for(const s of [-1,1])ball(g,steel(),s*.27,y+.37,.028,.012,.012,.008)
  // Two bottles on a string, and what somebody wrote for the next one.
  for(const s of [-.42,.44]){
    rod(g,dark(),s,y+.34,.03,s,y-.12,.05,.002,4)
    rod(g,paint(0xe8e2cf,.25,0),s,y-.34,.05,s,y-.16,.05,.036,10)
    rod(g,paint(0x4b6f86,.4,0),s,y-.16,.05,s,y-.12,.05,.018,8)
  }
}
export function arrowLight(g:T.Object3D,y:number,left:boolean){
  picture(g,.42,.13,0,y,.03,(c,W,H)=>{
    c.fillStyle='#e9f0f2'
    c.beginPath()
    for(const [x,v] of [[0,.2],[.78,.2],[.98,.5],[.78,.8],[0,.8]])c.lineTo((left?1-x:x)*W,v*H)
    c.fill()
  },{glow:6})
  box(g,dark(),0,y,.012,.46,.16,.02)
}
export function extinguisher(g:T.Object3D){
  lathe(g,paint(0xb3221a,.35,.2,0,'metal'),[[0,.42],[.07,.42],[.085,.46],[.085,.86],[.06,.93],[.025,.95],[.025,.99],[0,.99]].map(([x,y])=>[x,y]))
  g.children[g.children.length-1].position.z=.1
  box(g,dark(),0,1.01,.12,.04,.03,.14)
  limb(g,dark(),[[0,.98,.14],[.09,.92,.17],[.1,.7,.18],[.07,.55,.18]],[.01,.01,.012,.018],6,12)
}
export function thermometer(g:T.Object3D,degrees:string){
  box(g,dark(),0,0,.03,.62,.28,.06)
  picture(g,.56,.22,0,0,.064,(c,W,H)=>{
    c.fillStyle='#120604'
    c.fillRect(0,0,W,H)
    c.fillStyle='#ff4a2a'
    c.font=`bold ${H*.82}px Consolas,monospace`
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillText(degrees,W/2,H*.54)
  },{glow:3})
}

// ---- Leaves. Each is a small folded diamond; all of one call make one piece.
export type Leaf=[x:number,y:number,z:number,nx:number,ny:number,nz:number,size:number]
export function leaves(g:T.Object3D,list:Leaf[],rand:()=>number){
  const tones=[0x35561f,0x4f7a2a,0x6f9a36].map(c=>paint(c,.6,0,0,'plastic')), n=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3(), up=new T.Vector3()
  // By squares of the map, so that those out of view can be left out.
  const heaps=new Map<string,Leaf[]>()
  for(const l of list){
    const key=Math.floor(l[0]/8)+','+Math.floor(l[2]/8)+','+Math.floor(rand()*3)
    heaps.has(key)?heaps.get(key)!.push(l):heaps.set(key,[l])
  }
  for(const [key,heap] of heaps){
    const p=new Float32Array(heap.length*12), q=new Float32Array(heap.length*12), uv=new Float32Array(heap.length*8), index:number[]=[]
    heap.forEach(([x,y,z,nx,ny,nz,s],i)=>{
      n.set(nx+(rand()-.5)*1.1,ny+(rand()-.5)*1.1,nz+(rand()-.5)*1.1).normalize()
      up.set(rand()-.5,rand()-.5,rand()-.5)
      a.crossVectors(n,up).normalize()
      b.crossVectors(n,a)
      ;[[0,-.6,0],[.42,.05,.1],[0,.62,-.04],[-.42,.05,.1]].forEach(([u,v,w],k)=>{
        const at=(i*4+k)*3
        p[at]=x+(a.x*u+b.x*v+n.x*w)*s
        p[at+1]=y+(a.y*u+b.y*v+n.y*w)*s
        p[at+2]=z+(a.z*u+b.z*v+n.z*w)*s
        q[at]=n.x-a.x*u*.8
        q[at+1]=n.y-a.y*u*.8
        q[at+2]=n.z-a.z*u*.8
        uv.set([v*s,u*s],(i*4+k)*2)
      })
      index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
    })
    const m=new T.BufferGeometry()
    m.setAttribute('position',new T.BufferAttribute(p,3))
    m.setAttribute('normal',new T.BufferAttribute(q,3))
    m.setAttribute('uv',new T.BufferAttribute(uv,2))
    m.setIndex(index)
    m.userData.lay='laid'
    const mat=tones[Number(key.split(',')[2])]
    mat.side=T.DoubleSide
    g.add(new T.Mesh(m,mat))
  }
}
