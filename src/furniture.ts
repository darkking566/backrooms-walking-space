import * as T from 'three'
import { ball, box, label, paint, random, rod } from './parts'
import { cushion, limb, sheet } from './shapes'
import type { Kit } from './kit'

// Furniture shared by the landmarks, the clutter and the Manila Room. Each
// piece stands on the origin of the group it is given, facing +z.
export const at=(parent:T.Object3D,x:number,z:number,turn=0,y=0)=>{
  const g=new T.Group()
  g.position.set(x,y,z)
  g.rotation.y=turn
  parent.add(g)
  return g
}
const wood=()=>paint(0x6b4327,.6,0), pale=()=>paint(0xb08a5a,.6,0,0,'wood'), steel=()=>paint(0x8a8a84,.4,.6), dark=()=>paint(0x24221e,.6,.1)

export function officeChair(root:T.Object3D,x:number,z:number,turn:number,color=0x39403c){
  const steel=paint(0x55534c,.4,.6), cloth=paint(color,.95,0)
  const chair=at(root,x,z,turn)
  box(chair,cloth,0,.46,0,.46,.07,.44)
  box(chair,cloth,0,.78,.22,.42,.44,.05,.12)
  box(chair,steel,0,.55,.23,.05,.2,.02)
  rod(chair,steel,0,.08,0,0,.43,0,.025)
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4
    rod(chair,steel,0,.1,0,.26*Math.cos(a),.05,.26*Math.sin(a),.018,6)
  }
  return chair
}

// A bentwood chair, standing on its own origin.
export function woodChair(root:T.Object3D,mat:T.Material){
  const g=new T.Group()
  root.add(g)
  rod(g,mat,0,.44,0,0,.47,0,.21,20)
  for(const x of [-1,1]){
    rod(g,mat,x*.13,.45,.13,x*.18,0,.18,.014)
    rod(g,mat,x*.15,.92,-.23,x*.19,0,-.2,.014)
    rod(g,mat,x*.07,.88,-.225,x*.07,.47,-.17,.01)
  }
  // A hoop below the seat, and the curved top rail.
  const hoop=(r:number,y:number,z:number,a0:number,a1:number,thick:number)=>{
    for(let i=0,n=8;i<n;i++){
      const a=a0+(a1-a0)*i/n, b=a0+(a1-a0)*(i+1)/n
      rod(g,mat,r*Math.cos(a),y,z+r*Math.sin(a),r*Math.cos(b),y,z+r*Math.sin(b),thick)
    }
  }
  hoop(.165,.24,0,0,Math.PI*2,.009)
  hoop(.2,.92,-.12,-Math.PI*.8,-Math.PI*.2,.022)
  return g
}

// Six boxes: cheap enough to pile up by the hundred.
export function plainChair(root:T.Object3D,color:number){
  const g=new T.Group(), mat=paint(color,.65,0,0,'wood')
  root.add(g)
  box(g,mat,0,.45,0,.42,.04,.42)
  box(g,mat,0,.72,-.19,.42,.42,.035)
  for(const x of [-.18,.18])for(const z of [-.18,.18])box(g,mat,x,.22,z,.04,.44,.04)
  return g
}
export function table(g:T.Object3D,w:number,d:number,h=.74,mat:T.Material=wood()){
  box(g,mat,0,h-.02,0,w,.04,d)
  for(const x of [-1,1])for(const z of [-1,1])box(g,mat,x*(w/2-.05),(h-.04)/2,z*(d/2-.05),.05,h-.04,.05)
}
export function sofa(g:T.Object3D,w:number,color:number){
  const cloth=paint(color,.95,0), seat=paint(new T.Color(color).multiplyScalar(1.18),.96,0), n=Math.round((w-.3)/.65), one=(w-.36)/n
  for(const x of [-1,1])for(const z of [-.3,.3])rod(g,wood(),x*(w/2-.09),0,z,x*(w/2-.09),.1,z,.024,10)
  cushion(g,cloth,0,.22,0,w-.06,.26,.8)
  cushion(g,cloth,0,.52,-.32,w-.1,.68,.2,-.12)
  for(const x of [-1,1]){
    cushion(g,cloth,x*(w/2-.09),.34,.01,.17,.52,.82)
    // The rolled top of the arm.
    limb(g,cloth,[[x*(w/2-.09),.59,-.38],[x*(w/2-.09),.6,0],[x*(w/2-.09),.59,.42]],[.02,.095,.1,.1,.1,.095,.02],14,18)
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*one
    cushion(g,seat,x,.43,.08,one*.99,.2,.64,.02)
    cushion(g,seat,x,.7,-.19,one*.97,.46,.2,-.2,0,(i%2?-.02:.02))
  }
}
export function bed(g:T.Object3D,w:number,color:number){
  box(g,wood(),0,.17,0,w,.2,2)
  box(g,wood(),0,.52,-1,w-.08,.72,.04)
  box(g,wood(),0,.91,-1,w+.04,.07,.08)
  for(const x of [-1,1])for(const z of [-1,.97])rod(g,wood(),x*(w/2-.03),0,z,x*(w/2-.03),z<0?.98:.4,z,.035,10)
  cushion(g,paint(0xe9e2cf,.95,0),0,.36,0,w-.04,.24,1.95)
  // The blanket lies flat, rolls over the edges and hangs in folds.
  const lie=w/2-.02, hang=.24
  sheet(g,paint(color,.95,0),(u,v)=>{
    const s=(v*2-1)*(lie+hang), over=Math.max(0,Math.abs(s)-lie), z=-.32+1.53*u, bend=Math.min(1,over/.07)
    const wave=over/hang*(.022*Math.sin(z*17+v*2)+.012*Math.sin(z*31))
    const past=Math.max(0,z-.97), foot=Math.min(1,past/.07), down=Math.max(over,past)
    return [Math.sign(s)*(Math.min(Math.abs(s),lie)+.045*Math.sin(bend*Math.PI/2)+wave),
      .5+.012*Math.sin(s*5+z*4)*Math.sin(z*7)*(1-Math.max(bend,foot))-Math.max(0,down-.03)-.02*Math.max(bend,foot),
      Math.min(z,.97)+.045*Math.sin(foot*Math.PI/2)+past*.1*Math.sin(s*19)]
  },44,34)
  cushion(g,paint(0xf3eee0,.95,0),0,.505,-.36,w+.05,.05,.26)
  for(const x of w>1.3?[-.36,.36]:[0])cushion(g,paint(0xf3eee0,.96,0),x,.54,-.72,.6,.18,.4,.2,x*.12)
}
// A fire: coals and a steady heart that light the room, and flames that are too restless to be baked.
export function fire(k:Kit,x:number,y:number,z:number,s:number){
  for(let i=0;i<14;i++){
    const a=i*2.4, r=.045*Math.sqrt(i)*s
    ball(k.g,paint(i%3?0xff5a18:0xffa030,.6,0,i%3?12:16),x+r*1.7*Math.cos(a),y+.02*s,z+r*Math.sin(a),.05*s,.035*s,.045*s)
  }
  for(const [a,b,h] of [[.3,-.24,.05],[2.8,.2,.07],[1.5,.02,.13]]){
    const c=Math.cos(a), d=Math.sin(a), l=.34*s
    limb(k.g,paint(0x3a2618,.95,0,0,'bark'),[[x-l*c,y+h*s,z+b*.4*s-l*d*.5],[x,y+(h+.03)*s,z+b*.4*s],[x+l*c,y+h*s,z+b*.4*s+l*d*.5]],[.001,.045*s,.05*s,.047*s,.04*s,.001],9,10)
  }
  for(let i=0;i<5;i++){
    const o=(i-2)*.085*s, h=(.3-.05*Math.abs(i-2))*s
    limb(k.g,paint(0xffa030,.6,0,14),[[x+o,y,z],[x+o+.02*s,y+h*.4,z+.02*s],[x+o*.8-.02*s,y+h*.75,z],[x+o*.7,y+h,z]],[.03*s,.055*s,.04*s,.002],8,8)
  }
  for(let i=0;i<4;i++){
    const a=i*1.7
    k.move(x+(i-1.5)*.1*s,y+.03*s,z+.05*s*Math.sin(a),a,g=>{
      for(const [size,color,power] of [[1,0xff5a14,3],[.62,0xffa838,6],[.34,0xffe0a0,9]]){
        const h=(.42+.12*(i%2))*size*s, o=.075*s*(1-size)+.014*s
        // The brighter ones stand a little in front, all round.
        for(const q of size===1?[0]:[-1,1])limb(g,paint(color,.6,0,power),[[0,0,q*o],[.02*s,h*.35,q*o],[-.025*s,h*.7,q*o*.8],[.015*s,h,q*o*.4]],[.02*s,.075*s*size,.06*s*size,.03*s*size,.001],8,9)
      }
    },(g,t)=>{
      g.scale.y=1+.16*Math.sin(t*9+a*3)+.1*Math.sin(t*17+a)
      g.rotation.set(.1*Math.sin(t*5+a),a+.5*Math.sin(t*2.3+a),.12*Math.sin(t*7+a*2))
    })
  }
}
// The shade is large enough for the light bake to find.
export function floorLamp(g:T.Object3D,h=1.5,glow=5,color=0xffc98a){
  rod(g,dark(),0,0,0,0,.03,0,.15,16)
  rod(g,dark(),0,0,0,0,h,0,.012,6)
  rod(g,paint(color,.8,0,glow),0,h-.16,0,0,h+.14,0,.19,16)
}
export function shelf(g:T.Object3D,w:number,h:number,rand:()=>number,fill:'books'|'boxes'|'bottles'|'none'='books',mat:T.Material=wood()){
  const d=.32
  for(const x of [-1,1])box(g,mat,x*(w/2-.015),h/2,0,.03,h,d)
  box(g,mat,0,h/2,-d/2+.01,w,h,.02)
  const rows=Math.max(1,Math.round(h/.38)), gap=(h-.05)/rows
  for(let r=0;r<=rows;r++){
    const y=.03+r*gap
    box(g,mat,0,y,0,w-.04,.025,d)
    if(r===rows||fill==='none')continue
    if(fill==='boxes'){
      const n=Math.max(1,Math.round(w/.42))
      for(let i=0;i<n;i++)if(rand()<.85)box(g,paint([0xa98b5a,0x9a7c50,0xb79a68][Math.floor(rand()*3)],.9,0),(i-(n-1)/2)*(w-.08)/n,y+gap*.38,.01,(w-.08)/n*.88,gap*.72,.27,0,(rand()-.5)*.1)
    }else if(fill==='bottles'){
      for(let x=-w/2+.09;x<w/2-.06;x+=.105)if(rand()<.88){
        rod(g,paint(0xe8e2cf,.25,0),x,y+.012,.05,x,y+.2,.05,.036,6)
        rod(g,paint(0x4b6f86,.4,0),x,y+.2,.05,x,y+.24,.05,.018,6)
      }
    }else for(let x=-w/2+.05;x<w/2-.06;){
      const t=.05+rand()*.06
      if(rand()<.9)box(g,paint([0x7a2f26,0x2f4a5c,0x4f5a34,0x8a6a35,0x54324a,0xb7a884][Math.floor(rand()*6)],.8,0),x+t/2,y+gap*(.36+rand()*.06),0,t*.92,gap*(.66+rand()*.14),.21)
      x+=t
    }
  }
}
export function tv(g:T.Object3D,w:number,screen:T.Material){
  box(g,dark(),0,w*.4,-.05,w,w*.8,w*.7)
  box(g,screen,-w*.07,w*.42,w*.305,w*.74,w*.58,.012)
  for(const y of [.55,.4])rod(g,steel(),w*.38,w*y,w*.3,w*.38,w*y,w*.32,w*.035,8)
}
// One leaf a metre long towards +z, folded along its rib and arching over.
let leaf:T.BufferGeometry
export const frond=()=>leaf??=sheet(new T.Group(),paint(0x3f5a2a),(u,v)=>{
  const s=v*2-1, w=.21*Math.sin(Math.PI*Math.pow(u,.75))*(1-.25*u)+.004
  return [s*w,.1*Math.abs(s)*w/.2+.26*Math.sin(u*2.1)-.3*u*u+.012*Math.sin(u*24)*s*s,u]
},8,4,.012).geometry
export function plant(g:T.Object3D,h:number,rand:()=>number){
  const clay=paint(0x8c4f34,.85,0), greens=[paint(0x3f5a2a,.42,0),paint(0x4f6b30,.42,0),paint(0x7d9a48,.45,0)], stalk=paint(0x5a5a32,.8,0)
  // Always the same count, as what stands next to the plant is laid out with the numbers after these.
  const r=Array.from({length:22},rand)
  const pot=[[0,0],[.115,0],[.15,.235],[.17,.237],[.174,.285],[.15,.285],[.146,.25],[0,.25]].map(([x,y])=>new T.Vector2(x,y))
  g.add(new T.Mesh(new T.LatheGeometry(pot,24),clay))
  rod(g,clay,0,0,0,0,.022,0,.18,24)
  rod(g,paint(0x2e2116,1,0,0,'stone'),0,.24,0,0,.258,0,.148,20)
  for(let i=0;i<3;i++){
    const a=i*2.1+r[i]*.9, tall=(h-.25)*(1-.22*i+.1*r[i+3]), lean=.05+.09*r[i+6]
    const cane=new T.CatmullRomCurve3([0,.3,.65,1].map((q,j)=>new T.Vector3(Math.cos(a)*(.035+lean*q*q*1.6)+(j%2?.012:-.012),.24+tall*q*.86,Math.sin(a)*(.035+lean*q*q*1.6))))
    limb(g,stalk,cane.getPoints(4).map(p=>p.toArray()),[.013,.011,.008,.005],6,7)
    const n=7
    for(let j=0;j<n;j++){
      const q=(j+1)/n, p=cane.getPoint(.22+.78*q), turn=a+j*2.4+r[(i*n+j)%22]*.7, size=(.21+.08*r[(i*5+j*3)%22])*(1.12-.45*q)*Math.min(1.25,.75+h*.3)
      const m=new T.Mesh(frond(),greens[j===n-1?2:(i+j)%2])
      // Old leaves hang, the newest stand up.
      m.position.copy(p)
      m.scale.setScalar(size)
      m.rotation.set(.3-1.05*q*q,turn,(r[(j*4+i)%22]-.5)*.5,'YXZ')
      g.add(m)
    }
  }

}
export function door(g:T.Object3D,color:number,h=2.05,open=0){
  const leaf=at(g,-.42,0,-open), mat=paint(color,.55,0,0,'wood')
  for(const x of [-.47,.47])box(g,pale(),x,h/2+.03,0,.09,h+.06,.14)
  box(g,pale(),0,h+.05,0,1.03,.09,.14)
  box(leaf,mat,.42,h/2,0,.83,h,.045)
  for(const s of [-1,1]){
    for(const y of [.3,.72])box(leaf,paint(color,.8,0,0,'wood'),.42,h*y,s*.024,.56,h*.32,.008)
    ball(leaf,paint(0xb08a45,.35,.7),.75,h*.48,s*.05,.03,.03,.03)
  }
}
export function carton(g:T.Object3D,w:number,h:number,d:number){
  box(g,paint(0xa98b5a,.92,0),0,h/2,0,w,h,d)
  box(g,paint(0xc9b586,.7,0),0,h+.001,0,w*1.003,.003,.05)
}
export function cabinet(g:T.Object3D,drawers=4,color=0x7f8274){
  const h=drawers*.33
  box(g,paint(color,.5,.3),0,h/2,0,.46,h,.58)
  for(let i=0;i<drawers;i++){
    box(g,paint(color,.42,.3),0,(i+.5)*.33,.294,.42,.3,.01)
    box(g,steel(),0,(i+.62)*.33,.305,.12,.02,.02)
  }
}

export const inBrowser=typeof document!=='undefined'
// A picture on a thin board. Without a browser (npm test) only its size counts.
export function picture(g:T.Object3D,w:number,h:number,x:number,y:number,z:number,draw:(c:CanvasRenderingContext2D,W:number,H:number)=>void,{glow=0,turn=0,tilt=0}={}){
  const k=Math.min(420,1024/Math.max(w,h)), W=Math.max(32,Math.round(w*k)), H=Math.max(32,Math.round(h*k))
  const mat=inBrowser?label(W,H,c=>draw(c,W,H),glow):paint(0xffffff)
  return box(g,mat,x,y,z,w,h,.008,tilt,turn)
}
export const zh=()=>inBrowser&&document.documentElement.lang.startsWith('zh')
const hand='"DFKai-SB","BiauKaiTC","Kaiti TC",KaiTi,"Segoe Print",cursive', plain='"Microsoft JhengHei","PingFang TC",Arial,sans-serif'
type Words=[zh:string,en:string]
export function sign(g:T.Object3D,words:Words,w:number,h:number,x:number,y:number,z:number,{fg='#2b2618',bg='#e9e0c4',glow=0,turn=0,tilt=0,written=false}={}){
  return picture(g,w,h,x,y,z,(c,W,H)=>{
    c.fillStyle=bg
    c.fillRect(0,0,W,H)
    const lines=words[zh()?0:1].split('\n'), font=written?hand:'bold '
    c.fillStyle=fg
    c.textAlign='center'
    c.textBaseline='middle'
    let size=H/lines.length*.72
    const set=()=>{c.font=written?`${size}px ${font}`:`bold ${size}px ${plain}`}
    set()
    const wide=Math.max(...lines.map(l=>c.measureText(l).width))
    size*=Math.min(1,W*.9/wide)
    set()
    lines.forEach((l,i)=>c.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*size*1.28))
  },{glow,turn,tilt})
}
// Snow on a television without a signal.
// Pictures are only drawn in the browser. Drawing one must not use up the numbers
// that lay out the rooms, or the baked light and the tests get another layout.
const flakes=random(51)
export const snow=(c:CanvasRenderingContext2D,W:number,H:number)=>{
  for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){
    const v=40+flakes()*190
    c.fillStyle=`rgb(${v*.92},${v*.97},${v})`
    c.fillRect(x,y,3,3)
  }
}
