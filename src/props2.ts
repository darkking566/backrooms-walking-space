import * as T from 'three'
import { ball, box, paint, rod } from './parts'
import { at, picture, sign } from './furniture'
import { limb, sheet } from './shapes'
import { dark, rust, steel } from './props1'

// Pieces that several landmarks around Level 1 share. Each stands on the origin, facing +z.
const {PI,sin,cos}=Math
type P=[number,number,number]
export const glow=(color=0xffc98a,power=6)=>paint(color,.5,0,power)
export const stone=(color=0x9a9a94)=>paint(color,.85,0,0,'stone')
export const timber=(color=0x8a6236)=>paint(color,.68,0,0,'wood')
export const cloth=(color:number)=>paint(color,.95,0)
export const enamel=(color:number)=>paint(color,.35,.1,0,'plastic')
export const iron=(color=0x4a4f50)=>paint(color,.55,.4,0,'metal')
export const brass=()=>paint(0xb08a45,.35,.7)
export const lathe=(g:T.Object3D,mat:T.Material,points:number[][],sides=28)=>{
  const m=new T.Mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),sides),mat)
  g.add(m)
  return m
}
export const torus=(g:T.Object3D,mat:T.Material,x:number,y:number,z:number,r:number,thick:number,flat=true,sides=36)=>{
  const m=new T.Mesh(new T.TorusGeometry(r,thick,8,sides),mat)
  m.position.set(x,y,z)
  if(flat)m.rotation.x=PI/2
  g.add(m)
  return m
}
// A handrail of tubes from one spot to another.
export function rail(g:T.Object3D,x0:number,z0:number,x1:number,z1:number,y=0,h=1.05,mat:T.Material=steel()){
  const l=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(l/1.4))
  for(let i=0;i<=n;i++){
    const q=i/n, x=x0+(x1-x0)*q, z=z0+(z1-z0)*q
    rod(g,mat,x,y,z,x,y+h,z,.024)
  }
  for(const q of [.5,1])rod(g,mat,x0,y+h*q,z0,x1,y+h*q,z1,q<1?.016:.026)
}
// A shipping container, 6.06 m along z.
export function container(g:T.Object3D,color:number,open=false,name=''){
  const L=6.06, W=2.44, H=2.59, skin=paint(color,.6,.3,0,'metal'), edge=paint(new T.Color(color).multiplyScalar(.72),.6,.3,0,'metal')
  for(const x of [-1,1]){
    box(g,edge,x*(W/2-.05),.08,0,.1,.16,L)
    box(g,edge,x*(W/2-.05),H-.06,0,.1,.12,L)
    for(const z of [-1,1])box(g,edge,x*(W/2-.07),H/2,z*(L/2-.07),.14,H,.14)
    box(g,skin,x*(W/2-.07),H/2,0,.03,H-.2,L-.2)
    for(let i=0;i<20;i++)box(g,skin,x*(W/2-.045),H/2,-L/2+.3+i*(L-.6)/19,.05,H-.28,.15)
    if(name)sign(g,[name,name],1.7,.42,x*(W/2-.012),H*.66,.2,{turn:x*PI/2,bg:'#'+new T.Color(color).getHexString(),fg:'#e9e4d2'})
  }
  box(g,skin,0,H-.03,0,W-.1,.05,L-.1)
  box(g,timber(0x5a4630),0,.13,0,W-.12,.05,L-.12)
  const leaf=(p:T.Object3D,w:number)=>{
    box(p,skin,w/2,H/2,0,w-.02,H-.24,.05)
    for(const x of [.28,.72])rod(p,steel(),w*x,.16,.045,w*x,H-.16,.045,.018)
    box(p,steel(),w*.5,1.05,.06,w*.5,.04,.02)
  }
  box(g,skin,0,H/2,-L/2+.06,W-.24,H-.24,.05)
  for(const s of [-1,1])leaf(at(g,s*(W/2-.12),L/2-.05,s>0?PI+(open?-2:0):open?-2:0),W/2-.12)
}
// Bare trusses under a high ceiling, w along x.
export function truss(g:T.Object3D,x0:number,x1:number,y:number,z:number,mat:T.Material=iron(0x5a5148)){
  const n=Math.max(2,Math.round((x1-x0)/1.6)), one=(x1-x0)/n
  for(const q of [0,.9])box(g,mat,(x0+x1)/2,y+q,z,x1-x0,.12,.16)
  for(let i=0;i<n;i++)rod(g,mat,x0+i*one,y+(i%2?.9:0),z,x0+(i+1)*one,y+(i%2?0:.9),z,.035,6)
}
export function stool(g:T.Object3D,color=0x9a2a22,h=.72){
  rod(g,steel(),0,0,0,0,.03,0,.19,18)
  rod(g,steel(),0,0,0,0,h-.06,0,.03,10)
  torus(g,steel(),0,h*.32,0,.15,.01)
  rod(g,enamel(color),0,h-.07,0,0,h,0,.18,20)
}
// A paper lantern hanging from its string.
export function lantern(g:T.Object3D,x:number,y:number,z:number,top:number,color=0xff5a34,r=.2,power=5){
  rod(g,dark(),x,y+r,z,x,top,z,.006,4)
  const m=lathe(g,glow(color,power),Array.from({length:13},(_,i)=>{const a=i/12*PI;return [Math.max(.05,sin(a)**.7)*r*(1+.03*(i%2)),-cos(a)*r*1.05]}),18)
  m.position.set(x,y,z)
  for(const s of [-1,1])rod(g,dark(),x,y+s*r*1.02,z,x,y+s*r*1.14,z,r*.42,12)
}
// A glass bottle or jar with something in it.
export const jar=(g:T.Object3D,x:number,y:number,z:number,color:number,h=.18,r=.05,shine=0)=>{
  rod(g,paint(color,.12,0,shine),x,y,z,x,y+h*.86,z,r,12)
  rod(g,brass(),x,y+h*.86,z,x,y+h,z,r*.8,12)
}
export const mug=(g:T.Object3D,x:number,y:number,z:number,color=0xe9e2cf)=>{
  rod(g,enamel(color),x,y,z,x,y+.09,z,.038,14)
  torus(g,enamel(color),x+.045,y+.045,z,.024,.006,false,12)
}
export const candle=(g:T.Object3D,x:number,y:number,z:number,h=.12)=>{
  rod(g,paint(0xe9e2cf,.6,0),x,y,z,x,y+h,z,.022,10)
  ball(g,glow(0xffb040,22),x,y+h+.03,z,.012,.028,.012)
}
// An oil lamp or a camping lamp, bright enough for the light bake to find.
export function campLamp(g:T.Object3D,x:number,y:number,z:number,power=16,color=0xffc070){
  rod(g,dark(),x,y,z,x,y+.05,z,.075,14)
  rod(g,glow(color,power),x,y+.05,z,x,y+.2,z,.06,14)
  rod(g,dark(),x,y+.2,z,x,y+.26,z,.07,14)
  torus(g,dark(),x,y+.3,z,.06,.006,false,16)
}
export function bench(g:T.Object3D,w=1.7,mat:T.Material=timber()){
  for(let i=0;i<3;i++)box(g,mat,0,.44,-.16+i*.16,w,.045,.13)
  for(const y of [.62,.8])box(g,mat,0,y,-.27,w,.13,.04,-.12)
  for(const x of [-w*.4,w*.4]){
    box(g,iron(),x,.21,0,.06,.42,.4)
    box(g,iron(),x,.66,-.25,.05,.5,.04,-.12)
  }
}
export function barrel(g:T.Object3D,color=0x7a5230){
  lathe(g,timber(color),[[0,0],[.24,0],[.3,.25],[.31,.42],[.3,.6],[.24,.85],[0,.85]],20)
  for(const y of [.14,.7])torus(g,rust(),0,y,0,.275,.014)
}
// Letters of light standing off a wall, for a name in neon.
export function glowSign(g:T.Object3D,words:[string,string],w:number,h:number,x:number,y:number,z:number,color='#ff5a7a',turn=0,power=5){
  const p=at(g,x,z,turn,y)
  sign(p,words,w,h,0,0,.03,{fg:color,bg:'#120c10',glow:power})
  box(p,dark(),0,0,.008,w+.08,h+.08,.036)
}
// Warm squares of a window that is lit from inside.
export function pane(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,turn=0,color=0xffc67a,power=2.6){
  const p=at(g,x,z,turn,y)
  box(p,color?glow(color,power):paint(0x11161a,.12,.2),0,0,0,w,h,.02)
  box(p,dark(),0,0,.014,.035,h,.02)
  box(p,dark(),0,0,.014,w,.035,.02)
  for(const s of [-1,1]){
    box(p,dark(),s*w/2,0,.016,.05,h+.05,.05)
    box(p,dark(),0,s*h/2,.016,w+.05,.05,.05)
  }
}
export function cat(g:T.Object3D,color=0x3a3630){
  // Asleep, rolled up.
  const fur=paint(color,.98,0,0,'fur')
  ball(g,fur,0,.11,0,.21,.12,.17)
  ball(g,fur,.15,.12,.1,.085,.075,.08)
  for(const s of [-1,1])ball(g,fur,.15+s*.045,.19,.09,.022,.04,.015)
  limb(g,fur,[[-.17,.06,.02],[-.18,.05,.15],[-.02,.05,.2],[.12,.05,.19]],[.04,.035,.03,.012],8,12)
}
// Cloth that hangs from a line, with a sway in it.
export const washing=(g:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,turn=0)=>{
  sheet(at(g,x,z,turn,y),cloth(color),(u,v)=>[(u-.5)*w*(1-.05*v),-v*h,.04*sin(u*9+x*3)*v+.02*sin(v*5)],12,8,.012)
}
export const hazardTape=(g:T.Object3D,x0:number,z0:number,x1:number,z1:number,w=.16)=>{
  const l=Math.hypot(x1-x0,z1-z0), n=Math.round(l/.4), turn=-Math.atan2(z1-z0,x1-x0)
  for(let i=0;i<n;i++)box(g,paint(i%2?0x1c1b19:0xc39a28,.7,0,0,'stone'),x0+(x1-x0)*(i+.5)/n,.004,z0+(z1-z0)*(i+.5)/n,l/n,.005,w,0,turn)
}
export const poster=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,turn:number,draw:(c:CanvasRenderingContext2D,W:number,H:number)=>void,glowing=0)=>
  picture(at(g,x,z,turn),w,h,0,y,.02,draw,{glow:glowing})
export const steps=(g:T.Object3D,mat:T.Material,x:number,z0:number,z1:number,w:number,y0:number,y1:number,n:number)=>{
  for(let i=0;i<n;i++){
    const y=y0+(y1-y0)*(i+1)/n
    box(g,mat,x,y/2,z0+(z1-z0)*(i+.5)/n,w,y,Math.abs(z1-z0)/n+.002)
  }
}
export type {P}

// Steam, mist and beams of light.
export function steam(color:number,opacity:number,shine=0){
  const m=new T.MeshStandardMaterial({color,transparent:true,opacity,roughness:1,metalness:0,depthWrite:false,emissive:color,emissiveIntensity:shine})
  m.userData.finish='steam'
  return m
}
