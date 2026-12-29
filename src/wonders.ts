import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, fire, officeChair, picture, plainChair, plant, sign, sofa, table } from './furniture'
import { cushion, limb, sheet } from './shapes'
import { bulbs, mannequin } from './rooms'
import { fern } from './props1'
import { armyTent, cable, leaves, type Leaf } from './sets1'
import { barrel, bench, brass, campLamp, cloth, enamel, glow, iron, jar, lantern, lathe, mug, pane, rail, stone, timber, torus } from './props2'
import type { Kit, Scene } from './kit'

// More landmarks of Level 0: halls, and places a few rooms across. src/layout.ts puts
// them into what the older ones leave free.
const {PI,sin,cos}=Math
const ring=(n:number,f:(a:number,i:number)=>void)=>{for(let i=0;i<n;i++)f(i*2*PI/n,i)}
const mix=(a:number,b:number,q:number)=>a+(b-a)*q
const paper=(dark=false)=>paint(dark?0xb09a48:0xcdb965,.92,0,0,'card')
const set=(k:Kit,x:number,z:number,turn:number,make:(g:T.Group)=>void,w:number,d=w,h=1)=>{
  make(at(k.g,x,z,turn))
  k.block(x,z,w,d,h)
}
const note=(k:Kit,x:number,words:[string,string],w=1.3,z=-k.D+.02)=>sign(k.g,words,w,w*.4,x,1.6,z,{written:true})
// A tube closed at both ends, and a ball smooth enough to stand close to.
export const globe=(g:T.Object3D,mat:T.Material,x:number,y:number,z:number,rx:number,ry=rx,rz=rx)=>{
  const m=new T.Mesh(round,mat)
  m.position.set(x,y,z)
  m.scale.set(rx,ry,rz)
  g.add(m)
}
const round=new T.SphereGeometry(1,40,26)
export const tube:typeof limb=(g,mat,points,radii,...rest)=>{
  for(const [p,r] of [[points[0],radii[0]],[points.at(-1)!,radii.at(-1)!]] as const)ball(g,mat,...p,r,r,r)
  return limb(g,mat,points,radii,...rest)
}
// What every room of Level 0 looks like, seen from its middle.
export const yellowRoom=(c:CanvasRenderingContext2D,w:number,h:number,odd=0)=>{
  const quad=(fill:string,...p:number[])=>{c.fillStyle=fill;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i]*w,p[i+1]*h);c.fill()}
  quad('#d8c878',0,0,1,0,.7,.32,.3,.32)
  quad('#8f7d3c',0,1,1,1,.7,.7,.3,.7)
  quad('#bba64e',0,0,.3,.32,.3,.7,0,1)
  quad('#ab9644',1,0,.7,.32,.7,.7,1,1)
  quad('#c8b45c',.3,.32,.7,.32,.7,.7,.3,.7)
  quad('#fdf8da',.4,.08,.6,.08,.56,.18,.44,.18)
  c.strokeStyle='#a8923e';c.lineWidth=w*.003
  for(let i=1;i<12;i++){c.beginPath();c.moveTo(w*(.3+.4*i/12),h*.32);c.lineTo(w*(.3+.4*i/12),h*.7);c.stroke()}
  if(odd===1)quad('#14100a',.44,.44,.55,.44,.55,.7,.44,.7)
  if(odd===2){quad('#0b0a08',.485,.5,.515,.5,.52,.72,.48,.72);c.beginPath();c.arc(w*.5,h*.48,h*.025,0,7);c.fill()}
  if(odd===3){c.fillStyle='#7a1410';c.fillRect(0,0,w,h*.0);quad('#b5281acc',.3,.32,.7,.32,.7,.7,.3,.7)}
  if(odd===4)quad('#7ab8e0',.42,.4,.58,.4,.58,.56,.42,.56)
}

export const wonders:Scene[]=[
  // ---- Halls.
  {id:'cascade',zh:'壁紙瀑布',en:'The Wallpaper Falls',w:4,d:4,h:10,doors:[['f',1],['l',2]],build(k){
    const {g,W,D,rand}=k
    for(let i=0;i<6;i++){
      const x=-5.6+i*2.24, run=2.2+2.6*rand(), top=8.4-.5*(i%2), phase=i*1.7
      rod(g,timber(),x-1,top,-D+1.1,x+1,top,-D+1.1,.13,12)
      rod(g,paper(),x-.92,top,-D+1.1,x+.92,top,-D+1.1,.5,28)
      for(const s of [-1,1])rod(g,iron(),x+s,top,-D+1.1,x+s,10,-D+1.1,.025,6)
      // It comes down in three breadths, and goes on over the floor in folds.
      const fall=(u:number,v:number):[number,number,number]=>{
        const q=v/.62, w=(v-.62)/.38
        return v<.62?[x+(u-.5)*1.8+.1*sin(q*5+phase)*q,mix(top,.22,q),-D+1.6+.35*sin(q*PI*1.4+phase)*q+.05*sin(u*9+q*8)*q]
          :[x+(u-.5)*1.8+.1*sin(5+phase)+.3*w*sin(phase),.05+.17*(1-w)*Math.abs(cos(w*9)),-D+1.6+.35*sin(PI*1.4+phase)+run*w]
      }
      for(let q=0;q<7;q++)sheet(g,paper(q%2>0),(u,v)=>fall((q+u)/7,v),2,44,.012)
      k.block(x,-D+1.5,1.9,1.5,4)
    }
    // Rolls that have not been hung yet, and the paste.
    for(let i=0;i<14;i++){const x=(i%2?1:-1)*(5.2+1.8*rand()), z=-1+7*rand();rod(g,paper(i%3>0),x-.5,.16,z,x+.4,.16,z+.5,.16,18)}
    set(k,4.6,1.2,.4,p=>{table(p,2.2,.7,.8,timber());sheet(p,paper(),(u,v)=>[(u-.5)*.6,.82-Math.max(0,v-.7)*2,(v-.35)*1.1],6,12);rod(p,iron(),.8,.8,0,.8,1.06,0,.14,18);rod(p,timber(),.8,1,0,1,1.4,.1,.015)},2.2,.8,1)
    note(k,-W+1.5,['整捲都是同一張。\n沒有接縫。','It is all one roll.\nThere is no seam.'],1.5,D-.02)
    k.sound('wind',0,-D+2)
  }},
  {id:'bookspire',zh:'螺旋書塔',en:'The Spire of Books',w:4,d:4,h:11,doors:[['f',2],['b',1]],build(k){
    const {g,rand}=k, wood=timber(0x5a3a22), tones=[0x7a2f26,0x3e5566,0x4f5a34,0x8a6a35,0x5a3a5a,0xb0a070].map(c=>paint(c,.8,0,0,'card'))
    rod(g,wood,0,0,0,0,11,0,1.75,24)
    // One shelf winds up the whole tower, so the books never have an end.
    const turns=14, n=turns*26
    for(let i=0;i<n;i++){
      const a=i/26*2*PI, y=.12+i/26*.76, r=2
      box(g,wood,r*sin(a),y,r*cos(a),.53,.04,.5,0,a)
      if(i%13===4)box(g,wood,2.02*sin(a),y+.36,2.02*cos(a),.04,.72,.46,0,a)
      if(y>10.2)continue
      for(let q=0;q<5;q++){
        if(rand()<.08)continue
        const h=.42+.2*rand(), b=a+(q-2)*.046
        box(g,tones[Math.floor(rand()*6)],2.06*sin(b),y+.03+h/2,2.06*cos(b),.082,h,.3,0,b,rand()<.1?.14:0)
      }
    }
    k.block(0,0,4.2,4.2,6)
    for(const [x,z,a] of [[-3.4,2.4,.95],[3.5,-2,-2.1]]){
      const p=at(g,x,z,a)
      for(const s of [-.24,.24])rod(p,timber(),s,0,.5,s,6.4,-1,.03)
      for(let i=1;i<19;i++)rod(p,timber(),-.24,i*.335,.5-i*.078,.24,i*.335,.5-i*.078,.018)
      k.block(x,z,.7,.7,2)
    }
    for(const [x,z] of [[-5.4,-4.6],[5.4,4.6]])set(k,x,z,x<0?.8:-2.3,p=>{
      sofa(p,.9,0x5a3a2a);rod(p,brass(),.75,0,-.2,.75,1.4,-.2,.018);rod(p,glow(0xffc98a,16),.75,1.36,-.2,.75,1.62,-.2,.17,18)
    },1.4,1,1)
    for(let i=0;i<34;i++){const a=rand()*6.3,r=2.8+3*rand()**2;box(g,tones[i%6],r*sin(a),.03+.05*(i%3),r*cos(a),.24,.05,.32,0,rand()*6)}
    note(k,5,['最上面那本寫的是這一頁。','The topmost book is about this page.'],1.7)
    k.sound('tick',0,0)
  }},
  {id:'chandelier',zh:'日光燈吊燈',en:'The Fluorescent Chandelier',w:4,d:4,h:9,light:'none',doors:[['f',1],['r',2]],build(k){
    const {g,W,D}=k, frame=enamel(0xd8d4c0)
    // Ceiling lights from a hundred rooms, wired into one.
    for(const [r,y,n,l] of [[3.5,4,24,1.3],[2.6,5.1,18,1.2],[1.7,6.1,12,1.1],[.8,7,7,1]]){
      torus(g,frame,0,y+l,0,r,.06,true,60)
      torus(g,frame,0,y,0,r,.04,true,60)
      ring(n,(a,i)=>{
        rod(g,glow(i%9===4?0x55524a:0xfff2c4,i%9===4?0:7),r*cos(a),y+.06,r*sin(a),r*cos(a),y+l-.06,r*sin(a),.045,10)
        if(i%3===0)cable(g,[r*cos(a),y+l,r*sin(a)],[r*.4*cos(a),y+l+1,r*.4*sin(a)],.12,.012)
      })
    }
    rod(g,frame,0,7,0,0,9,0,.09,12)
    ring(6,a=>k.lamp(2*cos(a),2*sin(a),{y:9,warm:true}))
    rod(g,cloth(0x6a2f26),0,0,0,0,.02,0,5,64)
    rod(g,cloth(0x8a4a30),0,0,0,0,.026,0,4.6,64)
    // Somebody meant to dance here.
    ring(12,a=>set(k,6.4*cos(a+.26),6.4*sin(a+.26),-a-.26-PI/2,p=>plainChair(p,0x8a6a35),.5,.5,.9))
    bulbs(k,-W,-D+.1,W,-D+.1,4)
    note(k,-3.4,['不要數。會多一支。','Do not count them.\nThere will be one more.'],1.4)
    k.sound('static',0,0)
  }},
  {id:'whale',zh:'天花板下的鯨魚',en:'The Whale under the Ceiling',w:4,d:5,h:9,doors:[['f',1],['b',2],['l',2]],build(k){
    const {rand}=k, hall=k.g, g=at(hall,0,-.6,PI/2-.22), bone=paint(0xe2d8b8,.75,0,0,'stone'), spine=(q:number):[number,number,number]=>[.35*sin(q*4),4.7+.8*sin(q*PI),-6.9+10.6*q]
    tube(g,bone,Array.from({length:16},(_,i)=>spine(i/15)),[.06,.12,.17,.2,.22,.22,.2,.2],10,70)
    for(let i=0;i<46;i++){const [x,y,z]=spine(i/45);slab(g,bone,x,y+.12,z,.1,.42*sin(PI*Math.min(1,.15+i/52)),.16,.02,.3);ball(g,bone,x,y,z,.26-.12*(1-i/45),.24-.1*(1-i/45),.1)}
    for(let i=0;i<15;i++){
      const q=.4+i*.032, [x,y,z]=spine(q), s=sin(PI*(i+2.5)/18)
      for(const e of [-1,1])tube(g,bone,[[x+e*.15,y,z],[x+e*1.25*s,y-.1,z+.1],[x+e*1.75*s,y-1.1*s,z+.25],[x+e*1.5*s,y-2.2*s,z+.3],[x+e*.75*s,y-2.75*s,z+.25]],[.07,.08,.075,.06,.03],7,22)
    }
    // The skull: a brow as wide as a car, a long beak, and the two bows of the jaw.
    const [x,y,z]=spine(1)
    globe(g,bone,x,y+.05,z+.45,.82,.66,.8)
    tube(g,bone,[[x,y+.25,z+.7],[x,y+.32,z+1.7],[x,y+.02,z+2.8],[x,y-.3,z+3.5]],[.6,.42,.26,.07],14,30)
    for(const e of [-1,1]){
      tube(g,bone,[[x+e*.6,y+.05,z+.7],[x+e*.62,y+.02,z+1.7],[x+e*.36,y-.18,z+2.8],[x+e*.05,y-.36,z+3.5]],[.26,.17,.13,.06],10,30)
      tube(g,bone,[[x+e*.78,y-.3,z+.35],[x+e*1.12,y-.75,z+1.3],[x+e*.95,y-1,z+2.5],[x+e*.1,y-.95,z+3.6]],[.2,.21,.17,.1],10,34)
      globe(g,paint(0x1a1610,1,0),x+e*.7,y+.02,z+.72,.16,.17,.2)
      const [fx,fy,fz]=spine(.82);tube(g,bone,[[fx+e*.7,fy-1.1,fz],[fx+e*1.8,fy-1.8,fz-.3],[fx+e*2.7,fy-2.3,fz-1.1]],[.13,.1,.07],8,18)
      for(let i=0;i<4;i++)tube(g,bone,[[fx+e*2.6,fy-2.25,fz-1],[fx+e*(3+.12*i),fy-2.6,fz-1.5-.18*i],[fx+e*(3+.2*i),fy-2.75,fz-2.1-.1*i]],[.05,.045,.02],6,12)
      tube(g,bone,[[0,5.2,-7],[e*.8,5.25,-7.4],[e*1.9,5.5,-7.9]],[.1,.09,.03],8,14)
    }
    for(let i=1;i<8;i++){const p=spine(i/8);for(const e of [-1,1])rod(g,iron(),p[0],p[1]+.2,p[2],p[0]+e*.7,9,p[2],.01,4)}
    // Visitors' benches, and a rope nobody has stepped over.
    for(const [a,b] of [[-6.6,-6],[6.6,-6],[6.6,6]])set(k,a,b,a<0?PI/2:-PI/2,p=>bench(p,2),.6,2,.8)
    for(let i=0;i<5;i++)for(const e of [-1,1]){const q=-6+i*3;rod(hall,brass(),q,0,e*3.6,q,.95,e*3.6,.025,10);rod(hall,brass(),q,0,e*3.6,q,.03,e*3.6,.15,18);if(i<4)cable(hall,[q,.9,e*3.6],[q+3,.9,e*3.6],.3,.02,0x8a1f1c)}
    set(k,1.4,7.2,0,p=>{slab(p,timber(0x5a3a22),0,.5,0,.9,1,.5,.02);sign(p,['藍鯨\n發現於：天花板夾層\n採集者：無','BLUE WHALE\nFound: above the ceiling tiles\nCollector: none'],.8,.42,0,1.04,.05,{tilt:-.9})},1,.6,1.2)
    for(let i=0;i<30;i++)ball(hall,bone,(rand()-.5)*5,.02,(rand()-.5)*12,.03+.03*rand(),.02,.05)
    k.sound('wind',0,0)
  }},
  {id:'house',zh:'室內的家',en:'A House, Indoors',w:4,d:4,h:9,light:'few',doors:[['f',1],['b',2]],build(k){
    const {g,rand}=k, side=paint(0xfff6da,.7,0,0,'wood'), trim=enamel(0xf0ead6), roof=paint(0x6a3a2e,.9,0,0,'stone')
    k.floor(cloth(0x4f6a30))
    for(const x of [-6,-4,-2,0,2,4,6])for(const z of [5,7])k.lamp(x,z,{warm:true})
    // Two storeys, a pitched roof, and every lamp on.
    const H=5, X=3, Z=2.4
    for(let i=0;i<20;i++){const y=.35+i*.24;for(const e of [-1,1]){box(g,side,0,y,e*Z-1,X*2,.25,.06,e*.12);box(g,side,e*X,y,-1,.06,.25,Z*2,0,0,-e*.12)}}
    box(g,paint(0x6a6458,1,0,0,'stone'),0,.12,-1,X*2+.1,.3,Z*2+.1)
    for(const a of [-1,1])for(const b of [-1,1])box(g,trim,a*X,2.6,b*Z-1,.16,H,.16)
    for(const e of [-1,1]){
      for(let i=0;i<9;i++)box(g,roof,e*(3.35-i*.39),H+.18+i*.29,-1,.5,.05,Z*2+.7,0,0,-e*.63)
      for(let i=0;i<9;i++)box(g,side,0,H+.12+i*.27,e*Z-1,X*2*(1-i/9.4),.28,.07)
      ball(g,glow(0xffd58a,7),0,H+1.1,e*(Z+.02)-1,.34,.34,.05)
    }
    box(g,roof,0,H+2.75,-1,.4,.12,Z*2+.7)
    for(const [x,y] of [[-1.9,1.7],[1.9,1.7],[-1.9,3.9],[0,3.9],[1.9,3.9]])pane(g,x,y,Z-.93,1,1.15,0,0xffc67a,3)
    for(const y of [1.7,3.9])for(const e of [-1,1])for(const q of [-1.2,1.2])pane(g,e*(X+.07),y,q-1,1,1.15,e*PI/2,0xffc67a,3)
    // The porch, with its light on and the paper not taken in.
    box(g,timber(0x8a7a5a),0,.2,2.1,3,.16,1.4)
    box(g,timber(0x8a7a5a),0,.08,2.95,1.4,.12,.4)
    for(const e of [-1,1])rod(g,trim,e*1.35,.25,2.65,e*1.35,2.75,2.65,.07,12)
    box(g,roof,0,2.85,2.1,3.3,.08,1.7,.12)
    slab(g,paint(0xc0392b,.4,0,0,'wood'),0,1.3,1.46,.95,2.05,.07,.01)
    ball(g,brass(),.36,1.25,1.53,.04,.04,.04)
    ball(g,glow(0xffd9a0,40),.75,2.3,1.56,.09,.12,.09)
    rod(g,paper(),-.4,.32,2.4,0,.32,2.5,.05,12)
    k.block(0,-1,6.2,5,5);k.block(0,2.1,3.1,1.4,3)
    // Fence, letter box, a swing for one.
    for(let i=0;i<34;i++){const x=-7.2+i*.436;if(Math.abs(x+2)<1.2)continue;slab(g,trim,x,.42,5.6,.1,.84,.03,.012)}
    for(const [a,b] of [[-7.2,-3.2],[-.8,7.2]])for(const y of [.28,.62]){box(g,trim,(a+b)/2,y,5.57,b-a,.06,.03)}
    k.block(-5.2,5.6,4,.12,.9);k.block(3.2,5.6,8,.12,.9)
    set(k,-3.6,6.4,0,p=>{rod(p,timber(),0,0,0,0,1.05,0,.045);slab(p,enamel(0x3e5566),0,1.17,0,.22,.24,.46,.06);box(p,enamel(0xb5281a),.12,1.27,.05,.015,.16,.05);sign(p,['0','0'],.14,.14,0,1.17,.236,{bg:'#3e5566',fg:'#ffffff'})},.4,.5,1.4)
    for(let i=0;i<7;i++)fern(at(g,(i%2?1:-1)*(3.7+.4*rand()),-4+i*.9),.7,rand)
    for(let i=0;i<7;i++)slab(g,stone(0xa8a490),-2+.28*i,.012,5.5-.42*i,.6,.03,.36,.01,0,.5)
    sofa(at(g,.95,2.2,-.5,.28),.8,0x7a5a3a)
    k.sound('piano',0,-1)
  }},
  {id:'dominoes',zh:'門的骨牌',en:'Doors, Falling Like Dominoes',w:4,d:3,h:6,doors:[['f',1],['r',1]],build(k){
    const {g}=k, tones=[0xe9e4d6,0x8a6236,0x5d6b4a,0x7a2f26,0x3e5566,0xc8a040]
    // The wave has been passing down the row for as long as anybody can remember.
    for(let i=0;i<17;i++){
      const q=i/16, a=-PI*.95+q*PI*1.9, x=5.6*cos(a)*.98, z=3.2*sin(a)-.6, lean=i<7?1.18-.02*i:i<12?1.05-(i-6)*.18:0
      const p=at(g,x,z,-a), leaf=new T.Group();leaf.rotation.x=lean;p.add(leaf)
      slab(leaf,paint(tones[i%6],.5,0,0,'wood'),0,1.6,0,1.5,3.2,.14,.015)
      for(const y of [.85,2.3])for(const s of [-1,1])slab(leaf,paint(new T.Color(tones[i%6]).multiplyScalar(.8).getHex(),.5,0,0,'wood'),0,y,s*.072,1.1,1.1,.03,.012)
      for(const s of [-1,1])ball(leaf,brass(),.6,1.5,s*.12,.05,.05,.05)
      k.block(x,z,1.2,1.2,lean>.8?1:3)
    }
    note(k,0,['第一扇是誰推的？','Who pushed the first one?'],1.7)
  }},
  {id:'pendulum',zh:'數日子的擺錘',en:'The Pendulum That Counts',w:4,d:4,h:11,doors:[['f',2],['l',1]],build(k){
    const {g}=k
    rod(g,stone(0xb0a888),0,0,0,0,.05,0,4.2,72)
    rod(g,timber(0x7a5230),0,0,0,0,.062,0,3.9,72)
    ring(60,(a,i)=>box(g,brass(),3.4*cos(a),.066,3.4*sin(a),i%5?.18:.42,.01,.03,0,-a))
    // Pins round the rim. A third are down already.
    ring(40,(a,i)=>{const down=i%20<7, p=at(g,3*cos(a),3*sin(a),-a,.066);down?rod(p,brass(),0,.03,0,.34,.03,.05,.028,10):(rod(p,brass(),0,0,0,0,.3,0,.03,10),ball(p,brass(),0,.33,0,.045,.045,.045))})
    k.block(0,0,6.6,6.6,.9);k.block(0,0,8.4,3.4,.9);k.block(0,0,3.4,8.4,.9)
    ring(24,a=>{const b=a+PI/12;rail(g,4.5*cos(a),4.5*sin(a),4.5*cos(b),4.5*sin(b),0,1,brass())})
    k.move(0,11,0,0,m=>{
      rod(m,iron(),0,0,0,0,-9.9,0,.014,6)
      ball(m,brass(),0,-10.15,0,.42,.42,.42)
      lathe(m,brass(),[[0,-10.82],[.02,-10.7],[.12,-10.5]],12)
    },(m,t)=>{const a=t/90, s=.27*sin(t*.95);m.rotation.set(s*cos(a),0,s*sin(a))})
    for(const [x,z] of [[-6,-6],[6,-6],[-6,6]])set(k,x,z,Math.atan2(-x,-z),p=>bench(p,1.9),1.7,1.7,.8)
    note(k,3,['倒下的每一根是一天。\n沒有人扶起來過。','Each fallen pin is a day.\nNobody has ever set one up again.'],1.8)
    k.sound('wind',0,0);k.sound('tick',0,0)
  }},
  {id:'hourglass',zh:'裝著地毯灰的沙漏',en:'The Hourglass of Dust',w:3,d:3,h:7,light:'warm',doors:[['f',1],['l',1]],build(k){
    const {g,rand}=k, glass=new T.MeshStandardMaterial({color:0xd8e4d8,roughness:.05,metalness:0,transparent:true,opacity:.2,depthWrite:false}), sand=paint(0xb59a4a,1,0,0,'stone')
    for(const y of [.2,6])rod(g,timber(0x5a3a22),0,y,0,0,y+.24,0,1.9,40)
    ring(4,a=>{const x=1.65*cos(a+.78),z=1.65*sin(a+.78);tube(g,timber(0x5a3a22),[[x,.4,z],[x*.93,1.6,z*.93],[x*1.03,3.2,z*1.03],[x*.93,4.8,z*.93],[x,6,z]],[.1,.13,.07,.13,.1],12,34)})
    lathe(g,glass,[[1.1,.45],[1.4,.9],[1.42,1.6],[1,2.5],[.3,3.05],[.1,3.2],[.3,3.35],[1,3.9],[1.42,4.8],[1.4,5.5],[1.1,5.95]],44)
    lathe(g,sand,[[0,2],[.35,1.72],[.9,1.25],[1.33,.98],[1.3,.7],[1.05,.47],[0,.46]],40)
    lathe(g,sand,[[0,4.05],[.5,4.22],[.98,4.4],[1.18,4.42],[.98,3.95],[.3,3.4],[.07,3.2]],40)
    rod(g,sand,0,3.2,0,0,2,0,.02,8)
    k.block(0,0,3.9,2.4,6);k.block(0,0,2.4,3.9,6);k.block(0,0,3.3,3.3,6)
    for(let i=0;i<8;i++){const a=rand()*6.3;ball(g,sand,(2.4+rand())*cos(a),.02,(2.4+rand())*sin(a),.3+.3*rand(),.05,.25+.3*rand())}
    ring(4,a=>{const p=at(g,2.1*cos(a),2.1*sin(a),PI/2-a);ball(p,glow(0xffd9a0,16),0,.14,0,.12,.09,.12)})
    note(k,-3.6,['漏完會怎樣？\n它從來沒有變少。','What happens when it runs out?\nIt has never grown less.'],1.5)
  }},

  // ---- A few rooms across.
  {id:'ballroom',zh:'空衣服的舞會',en:'The Empty Dance',w:3,d:3,h:5,light:'warm',doors:[['f',1]],build(k){
    const {g,W,D}=k
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)box(g,paint(0x5a3a22,.3,0,0,'wood'),-3.5+i*1.4,.006,-3.5+j*1.4,1.4,.012,1.4);else box(g,paint(0xa87a48,.3,0,0,'wood'),-3.5+i*1.4,.006,-3.5+j*1.4,1.4,.012,1.4)
    const dress=(m:T.Object3D,color:number,turn:number)=>{
      const p=at(m,.27*sin(turn),.27*cos(turn),turn+PI), fabric=cloth(color)
      sheet(p,fabric,(u,v)=>{const a=u*2*PI,r=v<.08?mix(.05,.17,v/.08):v<.4?mix(.17,.12,(v-.08)/.32):mix(.12,.52,((v-.4)/.6)**.8)*(1+.09*sin(a*9)*(v-.4));return [r*1.15*cos(a),1.42-1.32*v,r*sin(a)]},40,26,.012)
      for(const s of [-1,1])tube(p,fabric,[[s*.17,1.38,0],[s*.33,1.2,.14],[s*.24,1.12,.4]],[.07,.065,.05],8,12)
    }
    const suit=(m:T.Object3D,turn:number)=>{
      const p=at(m,.27*sin(turn),.27*cos(turn),turn+PI), black=cloth(0x1c1b1e)
      cushion(p,black,0,1.2,0,.46,.62,.26)
      for(const s of [-1,1]){tube(p,black,[[s*.22,1.42,0],[s*.36,1.2,.14],[s*.22,1.14,.42]],[.08,.07,.05],8,12);tube(p,black,[[s*.1,.95,0],[s*.11,.5,.03],[s*.11,.08,0]],[.1,.085,.075],8,12)}
      box(p,enamel(0xf0ead6),0,1.33,.125,.12,.24,.02)
    }
    for(const [i,color] of [0x8a2f3e,0x3e6a7a,0xb08a3a,0x6a4a7a,0xe0d6c0].entries())k.move(0,.02,0,0,m=>{dress(m,color,0);suit(m,PI)},(m,t)=>{
      // Round each other, and round the floor.
      const a=t*.16+i*PI/2, r=i===4?.3:2.5
      m.position.set(k.x+r*cos(a),.02+.015*Math.abs(sin(t*2.2+i)),k.z+r*sin(a))
      m.rotation.y=t*.9+i
    })
    for(const s of [-1,1])for(let i=0;i<4;i++)set(k,s*5.3,-4+i*2.2,-s*PI/2,p=>plainChair(p,0x8a6a35),.5,.5,.9)
    set(k,-3,-5,0,p=>{table(p,2.6,.8,.8);sheet(p,cloth(0xe9e4d6),(u,v)=>[(u-.5)*2.7,.83-Math.max(0,Math.abs(v-.5)-.34)*3,(v-.5)*.9],8,14);for(let i=0;i<12;i++)rod(p,glow(0xffe0a0,.5),-1+i*.18,.83,.1*(i%2),-1+i*.18,.97,.1*(i%2),.03,10)},2.7,.9,1)
    set(k,3.4,-4.9,.2,p=>{slab(p,timber(0x5a3a22),0,.4,0,.6,.8,.5,.02);rod(p,iron(),0,.8,0,0,.83,0,.2,28);lathe(at(p,.05,-.18,0,.95),brass(),[[.02,0],[.05,.2],[.12,.42],[.3,.62],[.34,.64]],30)},.7,.6,1.6)
    for(const s of [-1,1])bulbs(k,-W,s*(D-.3),W,s*(D-.3),4.2)
    k.sound('musicbox',3.4,-4.6)
  }},
  {id:'minigolf',zh:'十九洞迷你高爾夫',en:'Minigolf, Nineteen Holes',w:3,d:3,h:3.5,doors:[['f',0],['r',2]],build(k){
    const {g,rand}=k, green=cloth(0x3f7a3a), edge=timber(0xb5281a)
    const lane=(x:number,z:number,w:number,d:number,n:number)=>{
      box(g,green,x,.03,z,w,.06,d)
      for(const s of [-1,1]){box(g,edge,x+s*w/2,.06,z,.08,.14,d+.08);box(g,edge,x,.06,z+s*d/2,w,.14,.08)}
      rod(g,paint(0x0c0c0a,1,0),x,.03,z-d/2+.45,x,.064,z-d/2+.45,.07,18)
      rod(g,enamel(0xe9e4d6),x+.05,.06,z-d/2+.45,x+.05,1.25,z-d/2+.45,.012,6)
      sheet(g,cloth(0xd9a72e),(u,v)=>[x+.06+u*.32,1.22-v*.2*(1-u),z-d/2+.45+.03*sin(u*6)],6,3)
      sign(g,[String(n),String(n)],.18,.14,x+.2,1.14,z-d/2+.48,{bg:'#d9a72e'})
      k.block(x,z-d/2+.45,.1,.1,1)
    }
    lane(-4.4,-2.4,1.2,5.8,16);lane(-2,-2.4,1.2,5.8,17);lane(.6,-2.4,1.2,5.8,18);lane(3.6,-1.6,1.2,4.6,19)
    // The windmill, still turning, and the loop.
    set(k,.6,-2,0,p=>{for(const s of [-1,1])box(p,enamel(0xe9e4d6),s*.36,.3,0,.3,.6,.6);lathe(at(p,0,0,0,.5),enamel(0xe9e4d6),[[.55,0],[.36,1.3],[.4,1.32],[0,1.75]],8);box(p,paint(0x7a2a22,.6,0),0,1.2,.45,.24,.34,.04)},1.1,.8,2)
    k.move(.6,1.75,-1.5,0,m=>{for(let i=0;i<4;i++){const q=new T.Group();q.rotation.z=i*PI/2;m.add(q);box(q,timber(),0,.45,0,.05,.9,.03);box(q,paint(0xb5281a,.6,0),.13,.55,0,.22,.65,.015)}},(m,t)=>{m.rotation.z=-t*.7})
    torus(g,enamel(0x3e7a9a),-2,.75,-2.4,.7,.07,false,40)
    k.block(-2,-2.4,1.3,.3,1.5)
    for(let i=0;i<15;i++)ball(g,enamel([0xe9e4d6,0xd9a72e,0xb5281a][i%3]),-4.8+9*rand(),.045,1.6+3.6*rand(),.045,.045,.045)
    set(k,-5.4,3,PI/2,p=>{table(p,1.4,.5,.9,timber());for(let i=0;i<6;i++){rod(p,iron(),-.5+i*.2,.05,.3,-.5+i*.2,1,.24,.012);box(p,iron(),-.45+i*.2,.05,.32,.12,.06,.04)}},.6,1.5,1.1)
    note(k,3.6,['第 19 洞沒有底。\n球都在下面。','The nineteenth has no bottom.\nThat is where the balls are.'],1.4)
    for(const [x,z] of [[-5.1,5],[5.1,-5]]){plant(at(g,x,z),1.3,rand);k.block(x,z,.5,.5,1.3)}
  }},
  {id:'gallery',zh:'只展這個房間的美術館',en:'A Gallery of This Room',w:3,d:2,h:4,doors:[['f',0],['f',2]],build(k){
    const {g,W,D}=k
    k.line(paint(0xe4dfd0,.85,0,0,'stone'))
    k.floor(paint(0x9a7a50,.35,0,0,'wood'))
    const hung=(p:T.Object3D,w:number,odd:number,title:[string,string])=>{
      const h=w*.68, gold=brass()
      for(const s of [-1,1]){slab(p,gold,0,1.75+s*(h/2+.05),.03,w+.2,.11,.07,.025);slab(p,gold,s*(w/2+.05),1.75,.03,.11,h+.2,.07,.025)}
      picture(p,w,h,0,1.75,.03,(c,a,b)=>yellowRoom(c,a,b,odd))
      sign(p,title,.42,.15,w/2+.45,1.35,.012)
      rod(p,glow(0xffe2b0,14),-.25,1.75+h/2+.3,.24,.25,1.75+h/2+.3,.24,.022,8)
    }
    for(const [x,w,odd,zh,en] of [[-4.4,1.4,0,'《房間》','“Room”'],[-1.5,1.9,1,'《房間，門開著》','“Room, Door Open”'],[1.6,1.9,2,'《房間，有人》','“Room, Occupied”'],[4.4,1.4,4,'《房間，窗》','“Room with a Window”']] as const)hung(at(g,x,-D+.03),w,odd,[zh,en])
    hung(at(g,-W+.03,.4,PI/2),1.5,3,['《房間，結束》','“Room, The End”'])
    hung(at(g,W-.03,.4,-PI/2),1.5,0,['《房間》（複製）','“Room” (copy)'])
    for(const x of [-2,2])set(k,x,-.4,0,p=>{cushion(p,cloth(0x5a2a2a),0,.42,0,1.8,.2,.7);for(const s of [-.7,.7])box(p,iron(),s,.16,0,.05,.32,.5)},1.8,.7,.6)
    for(let i=0;i<5;i++){const x=-5+i*2.5;rod(g,brass(),x,0,-2.6,x,.9,-2.6,.02,8);if(i<4)cable(g,[x,.88,-2.6],[x+2.5,.88,-2.6],.22,.016,0x8a1f1c)}
    set(k,0,1.2,0,p=>{slab(p,enamel(0xf0ece0),0,.55,0,.5,1.1,.5,.01);mannequin(at(p,0,0,0,1.1))
      p.children[p.children.length-1].scale.setScalar(.35)},.6,.6,1.8)
  }},
  {id:'swings',zh:'剛剛有人盪過的鞦韆',en:'Swings, Just Now in Use',w:2,d:2,h:4,light:'warm',build(k){
    const {g,rand}=k, bar=enamel(0xb5281a)
    k.floor(cloth(0x8a6a3a),-3.4,3.4,-2.8,1.6)
    rod(g,bar,-3,2.9,-.8,3,2.9,-.8,.06,12)
    for(const s of [-1,1]){for(const e of [-1,1])rod(g,bar,s*3,2.9,-.8,s*3.1,0,-.8+e*1.1,.05,10);k.block(s*3.05,-.8,.3,2.3,3)}
    for(const [i,x] of [-1.9,0,1.9].entries())k.move(x,2.86,-.8,0,m=>{
      for(const s of [-1,1])for(let q=0;q<15;q++)torus(m,iron(),s*.25,-.08-q*.155,0,.045,.011,false,8).rotation.y=q%2*PI/2
      slab(m,timber(0x5a3a22),0,-2.42,0,.62,.05,.26,.015)
    },(m,t,me)=>{
      // The nearest slows down when somebody comes.
      const d=Math.hypot(me.x-m.position.x,me.z-m.position.z)
      m.rotation.order='YXZ'
      m.rotation.x=(i===1?.5:.16)*Math.min(1,d/4)*sin(t*1.75+i*1.3)
    })
    for(let i=0;i<9;i++)slab(g,cloth(0x5a4426),-1.9+1.9*(i%3),.012,-1+.32*Math.floor(i/3),.7-.1*rand(),.016,.3,.005)
    set(k,2.7,-3.2,.3,p=>{for(const [y,r] of [[0,.4],[.12,.34]])rod(p,enamel(0x3e7a9a),0,y,0,0,y+.1,0,r,24);ball(p,enamel(0xd9a72e),0,.36,0,.17,.17,.17)},.8,.8,.5)
    note(k,-1.4,['一次一個。\n輪到你了。','One at a time.\nIt is your turn.'],1.2)
    k.sound('tick',0,-.8)
  }},
  {id:'grid',zh:'排得很整齊的洞',en:'Holes, Neatly Arranged',w:3,d:3,light:'few',doors:[['f',1],['b',1]],build(k){
    const {g}=k, yellow=paint(0xe0b020,.7,0), black=paint(0x1a1a18,.8,0)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=(i-1)*3.7, z=(j-1)*3.7
      if(!(i===1&&j===1))k.pit(x,z,.8)
      for(const s of [-1,1])for(let q=0;q<8;q++){const o=-.96+q*.275;box(g,q%2?yellow:black,x+o,.008,z+s*1,.27,.014,.2);box(g,q%2?yellow:black,x+s*1,.008,z+o,.2,.014,.27)}
      sign(at(g,x-.85,z+1.25,0,.012),[`${i+1+j*3}`,`${i+1+j*3}`],.22,.18,0,0,0,{tilt:-PI/2,bg:'#d8c878'})
    }
    // Number five has not been dug yet.
    set(k,0,0,0,p=>{for(const [x,z] of [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]])rod(p,iron(),x,0,z,x,.7,z,.02);for(const s of [-1,1]){cable(p,[-.75,.66,s*.75],[.75,.66,s*.75],.05,.012,0xe0b020);cable(p,[s*.75,.66,-.75],[s*.75,.66,.75],.05,.012,0xe0b020)}},1.7,1.7,.8)
    slab(g,timber(),.1,.03,.1,.12,.04,1,.01,0,.5);box(g,iron(),.38,.035,.62,.26,.02,.34,0,.5)
    note(k,-3.6,['第 5 個是留給你的。','Number 5 is being kept for you.'],1.5)
    k.sound('wind',3.7,-3.7)
  }},
  {id:'press',zh:'會下來的天花板',en:'The Ceiling That Comes Down',w:3,d:2,h:5,doors:[['f',0],['r',1]],build(k){
    const {g,D}=k, steel=iron(0x5a5f5c)
    for(const s of [-1,1]){rod(g,steel,s*2.3,0,-2.7,s*2.3,5,-2.7,.1,14);rod(g,steel,s*2.3,0,.7,s*2.3,5,.7,.1,14)}
    slab(g,steel,0,.12,-1,4.2,.24,3,.03)
    k.block(0,-1,4.7,3.6,3)
    for(let i=0;i<16;i++)for(const s of [-1,1])box(g,paint(i%2?0xe0b020:0x1a1a18,.7,0),-2.35+i*.313,.02,-1+s*2.05,.31,.02,.24)
    // What it has already met.
    for(const [x,z] of [[-1.3,-1.6],[.2,-.4],[1.3,-1.7]]){const p=at(g,x,z,x,.24);box(p,paint(0x8a6236,.7,0,0,'wood'),0,.03,0,.7,.05,.6,0,.2);for(let i=0;i<5;i++)box(p,paint(0x6b4327,.7,0,0,'wood'),-.3+i*.14,.07,.1*(i%2),.05,.03,.62,0,i*.7)}
    k.move(0,0,-1,0,m=>{
      slab(m,paint(0xd8ceaa,.9,0,0,'stone'),0,.14,0,4.1,.28,2.9,.02)
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(m,iron(0x8a8570),-1.33+i*1.33,-.006,-.7+j*1.4,1.26,.012,1.3)
      rod(m,steel,0,.28,0,0,5,0,.24,20);rod(m,brass(),0,.28,0,0,.5,0,.5,24)
      for(const a of [-1,1])for(const b of [-1.7,1.7])rod(m,steel,a*2.3,.05,b,a*2.3,.4,b,.17,14),box(m,steel,a*2.1,.2,b*.9,.4,.16,.5)
    },(m,t)=>{const q=t*.14%1;m.position.y=q<.55?2.7:q<.63?mix(2.7,.42,((q-.55)/.08)**2):q<.75?.42:mix(.42,2.7,(q-.75)/.25)})
    ball(g,glow(0xff3a1a,20),-2.3,2.2,.85,.09,.09,.09)
    sign(g,['嗡鳴停了\n就不要站在下面','WHEN THE HUM STOPS\nDO NOT STAND BENEATH'],1.7,.6,3.9,1.7,-D+.02,{bg:'#e0b020'})
    k.sound('engine',0,-1)
  }},
  {id:'puppets',zh:'沒有操偶師的劇場',en:'Puppets, and No Puppeteer',w:3,d:2,h:4,light:'few',doors:[['f',1]],build(k){
    const {g,D}=k, red=cloth(0x8a1f22), wood=timber(0x5a3a22)
    slab(g,wood,0,.35,-2.5,6,.7,2.2,.02);k.block(0,-2.5,6.1,2.3,3)
    for(const s of [-1,1]){
      slab(g,brass(),s*2.95,2.1,-1.45,.24,2.8,.2,.04)
      sheet(g,red,(u,v)=>[s*(2.8-(.35+.55*(1-(v-.55)**2*2.4))*u*1.4),3.4-2.65*v,-1.58+.07*sin(u*26)],40,12,.014)
    }
    slab(g,brass(),0,3.5,-1.45,6.2,.3,.24,.05)
    sheet(g,red,(u,v)=>[(u-.5)*5.7,3.4-v*(.35+.14*Math.abs(sin(u*PI*6))),-1.5+.05*sin(u*60)],70,5,.014)
    picture(g,5.6,2.6,0,2,-D+.04,(c,w,h)=>yellowRoom(c,w,h,1))
    for(const s of [-1,0,1])ball(g,glow(0xffe0a0,26),s*1.7,.76,-1.5,.09,.07,.07)
    for(const [i,color] of [0xb5281a,0x3e6a7a,0xd9a72e].entries())k.move(-1.6+i*1.6,1.72,-2.3,0,m=>{
      const skin=timber(0xc8a070), coat=cloth(color)
      ball(m,skin,0,0,0,.13,.16,.13);ball(m,skin,0,-.01,.13,.02,.025,.03)
      for(const s of [-1,1])ball(m,paint(0x14100c,.4,0),s*.045,.025,.118,.014,.018,.01)
      lathe(at(m,0,0,0,-.62),coat,[[.17,0],[.13,.25],[.1,.44],[0,.47]],16)
      for(const s of [-1,1]){
        const arm=at(m,s*.13,0,0,-.24);rod(arm,coat,0,0,0,s*.2,-.16,.04,.035);rod(arm,skin,s*.2,-.16,.04,s*.24,-.02,.16,.026);ball(arm,skin,s*.24,0,.17,.036,.036,.036);rod(arm,enamel(0xe9e4d6),s*.24,0,.17,s*.2,1.75,0,.0025,3)
        const leg=at(m,s*.07,0,0,-.6);rod(leg,skin,0,0,0,0,-.2,.02,.03);rod(leg,skin,0,-.2,.02,0,-.38,0,.026);slab(leg,wood,0,-.4,.04,.07,.05,.16,.015)
      }
      rod(m,enamel(0xe9e4d6),0,.15,0,0,1.55,0,.0025,3)
    },(m,t)=>{
      m.position.y=1.72+.05*Math.abs(sin(t*1.8+i))
      m.rotation.order='YXZ'
      m.rotation.set(.07*sin(t*1.3+i),k.turn+.35*sin(t*.8+i*2),.12*sin(t*1.1+i*2))
    })
    for(let r=0;r<2;r++)for(let i=0;i<5;i++)if(i!==2)set(k,-2+i*1,.4+r*1.3,PI,p=>plainChair(p,0x6b4327),.5,.5,.9)
    note(k,4.4,['線的另一頭\n綁在天花板上面。','The strings go on\nabove the ceiling.'],1.2)
    for(const x of [-1.6,0,1.6])k.lamp(x,-2.4,{y:3.4,warm:true})
    k.sound('musicbox',0,-2)
  }},
  {id:'orrery',zh:'以日光燈為太陽的星象儀',en:'The Orrery',w:3,d:3,h:5.5,light:'none',doors:[['f',1],['l',0]],build(k){
    const {g,W,D,rand}=k
    k.line(paint(0x1c2338,.95,0))
    k.floor(cloth(0x232a40))
    globe(g,glow(0xffd070,7),0,3.05,0,.62)
    lathe(g,brass(),[[.8,0],[.75,.12],[.3,.3],[.12,.6],[.1,2.5]],28)
    k.block(0,0,1.7,1.7,2.6)
    for(const [r,size,color,speed,y] of [[1.35,.13,0xb08a5a,.42,2.9],[2.05,.2,0xd8c878,.3,3.1],[2.85,.24,0x3e7a9a,.22,2.85],[3.7,.17,0xb5482a,.16,3.15],[4.7,.42,0xc8a878,.1,3.35]] as const){
      ring(72,a=>{const b=a+PI/36;rod(g,brass(),r*cos(a),.03,r*sin(a),r*cos(b),.03,r*sin(b),.012,4)})
      k.move(0,y,0,0,m=>{
        rod(m,brass(),0,-.25,0,r,-.25,0,.016,8);rod(m,brass(),r,-.25,0,r,0,0,.012,8)
        globe(m,paint(color,.6,0,.06),r,0,0,size)
        if(size>.4)torus(m,paint(0xe0cfa0,.8,0,.05),r,0,0,.66,.05).rotation.x=PI/2-.3
        if(size===.24){rod(m,brass(),r,0,0,r+.42,.06,0,.006,6);ball(m,paint(0xd8d4c8,.9,0,.08),r+.42,.06,0,.06,.06,.06)}
      },(m,t)=>{m.rotation.y=t*speed+r*3})
    }
    for(let i=0;i<190;i++){const side=i%4,a=(rand()*2-1)*(W-.1),y=.8+4*rand(),s=.008+.014*rand()**2;ball(g,glow(0xe8ecff,6+10*rand()),side===0?a:side===1?a:side===2?-W+.015:W-.015,y,side===0?-D+.015:side===1?D-.015:a,s,s,s)}
    set(k,-4.7,4.6,2.3,p=>{sofa(p,1.3,0x2f3a5a)},1.4,1.4,.9)
    sign(g,['第 0 層繞著嗡鳴轉。','Level 0 goes round the hum.'],1.8,.3,3.6,1.4,-D+.02,{glow:.4})
    k.sound('musicbox',0,0)
  }},
  {id:'bakery',zh:'凌晨四點的麵包店',en:'Bakery, Four in the Morning',w:3,d:2,h:3.5,light:'warm',doors:[['f',1]],build(k){
    const {g,W,D,rand}=k, crust=paint(0xc07a34,.75,0,0,'card'), pale=paint(0xdca860,.8,0,0,'card')
    k.line(paint(0xe6dcc0,.8,0,0,'stone'),1.2)
    for(let i=0;i<12;i++)for(let j=0;j<8;j++)if((i+j)%2)box(g,paint(0x8a4a30,.4,0,0,'stone'),-5.5+i,.006,-3.5+j,1,.012,1)
    // Shelves of loaves along the back, and the oven at the end.
    for(let s=0;s<4;s++){
      box(g,timber(),-1.3,.75+s*.45,-D+.28,6.6,.04,.5)
      for(let i=0;i<17;i++){const x=-4.4+i*.385;s%2?tube(g,crust,[[x-.05,.83+s*.45,-D+.1],[x,.86+s*.45,-D+.3],[x+.04,.83+s*.45,-D+.5]],[.03,.07,.07,.03],9,14):cushion(g,i%3?crust:pale,x,.86+s*.45,-D+.3,.3,.19,.36)}
    }
    k.block(-1.3,-D+.3,6.7,.6,2.3)
    set(k,4.2,-D+.75,0,p=>{const brick=paint(0x8a5038,.95,0,0,'stone');slab(p,brick,0,.5,0,2.4,1,1.4,.03);sheet(p,brick,(u,v)=>{const a=u*PI;return [1.2*cos(a),1+.85*sin(a),-.7+1.4*v]},22,4,.1);box(p,paint(0x120a06,1,0),0,1.2,.62,1.1,.55,.1);box(p,glow(0xff7a20,5),0,1.05,.68,.95,.16,.02);rod(p,brick,0,1.7,-.3,0,3.3,-.3,.22,14);rod(p,timber(),.95,0,.85,.75,2,.75,.018);box(p,timber(),.74,2.05,.75,.3,.4,.02)},2.4,1.4,2)
    set(k,-1.6,-.6,0,p=>{slab(p,timber(0x7a5230),0,.45,0,5,.9,.8,.02);slab(p,enamel(0xf0ead6),0,.93,0,5.1,.06,.9,.015)
      for(let i=0;i<9;i++){const x=-2+i*.4;rod(p,enamel(0xe9e4d6),x,.96,.05,x,.98,.05,.16,20);i%2?torus(p,crust,x,1.02,.05,.08,.04):[0,1,2,3].forEach(q=>ball(p,pale,x+.07*cos(q*1.6),1.02,.05+.07*sin(q*1.6),.06,.045,.06))}
      mug(p,2.1,.96,.2);sign(p,['新鮮的。永遠是新鮮的。','FRESH. ALWAYS FRESH.'],2.2,.34,0,.5,.415,{bg:'#5a2a1a',fg:'#f0e0b0'})},5,.9,1)
    for(const x of [-3.6,-1.6,.4])lantern(g,x,2.3,-.6,3.3,0xffc070,.17,8)
    for(const [x,z] of [[-4.6,2.2],[3.8,1.8]]){set(k,x,z,0,p=>{table(p,.8,.8,.74);mug(p,.1,.74,.1);cushion(p,crust,-.15,.79,-.1,.24,.1,.12)},.8,.8,.8);set(k,x+.85,z,-PI/2,p=>plainChair(p,0x8a6236),.45,.45,.9)}
    for(let i=0;i<4;i++)cushion(g,paint(0xd8c8a0,1,0,0,'cloth'),W-.5,.16+.25*(i%2),1.4+.4*Math.floor(i/2)+rand()*.1,.7,.28,.45)
    note(k,1.9,['拿一個。\n沒有人看過麵包師傅。','Take one.\nNobody has met the baker.'],.9)
    k.sound('fire',4.2,-3)
  }},
  {id:'tentcamp',zh:'地毯上的營地',en:'Camp on the Carpet',w:2,d:2,h:3.4,light:'none',build(k){
    const {g}=k
    set(k,-1.7,-1.9,.5,p=>{armyTent(p,2.1,2.5,1,1.9);cushion(p,cloth(0x3e5566),0,.1,0,.8,.16,1.8)},2.5,2.8,2)
    fire(k,.9,.06,-.2,.75)
    ring(9,a=>ball(g,stone(0x7a766a),.9+.42*cos(a),.06,-.2+.42*sin(a),.12,.09,.1))
    for(let i=0;i<4;i++)rod(g,paint(0x5a3a22,.95,0,0,'bark'),.9-.3*cos(i*.8),.06,-.2-.3*sin(i*.8),.9+.3*cos(i*.8),.14,-.2+.3*sin(i*.8),.045,9)
    k.block(.9,-.2,1,1,.5)
    for(const [x,z,a] of [[2.4,.4,-1.3],[.8,1.5,3.1]])set(k,x,z,a,p=>{rod(p,paint(0x6b4a2e,.95,0,0,'bark'),-.6,.2,0,.6,.2,0,.19,14)},1.2,.9,.5)
    campLamp(g,-.2,0,.4,12);jar(g,1.5,0,-1.1,0xc8a040,.2,.06);barrel(at(g,3.1,-3));k.block(3.1,-3,.6,.6,.9)
    bulbs(k,-3.8,-3.8,3.8,3.2,3.1);bulbs(k,3.8,-3.8,-3.8,3.2,3.1)
    for(let i=0;i<5;i++)rod(g,paint(0x6b4a2e,.95,0,0,'bark'),2.4,.08+.13*Math.floor(i/2),-2.4+.2*(i%2),3.1,.08+.13*Math.floor(i/2),-2.3+.2*(i%2),.06,9)
    note(k,1.9,['第 1 晚 正 正 正 正 丁\n（燈一直沒關）','Night 1  |||| |||| |||| ||\n(the lights never went out)'],1.4)
    k.sound('fire',.9,-.2)
  }},
  {id:'mouth',zh:'地毯的嘴',en:'The Carpet Has a Mouth',w:2,d:2,light:'few',build(k){
    const {g,rand}=k, flesh=paint(0x8a3a3a,.35,0,0,'plastic'), tooth=paint(0xe8dcb8,.3,0,0,'stone')
    k.pit(0,-.9,1.05)
    // Lips where the carpet turns up, and teeth round the inside.
    for(const [r,h,m] of [[1.34,.17,flesh],[1.62,.1,cloth(0x8a7a3e)]] as const)tube(g,m,Array.from({length:33},(_,i)=>{const a=i*PI/16, q=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))**.8;return [r*q*cos(a),h*.35,-.9+r*q*sin(a)]}),[h,h],10,96)
    for(let i=0;i<32;i++){
      const s=i%4, o=-.9+(i>>2)*.257, p=at(g,s===0?o:s===1?o:s===2?-1.12:1.12,-.9+(s===0?-1.12:s===1?1.12:o),s===0?0:s===1?PI:s===2?PI/2:-PI/2,.04)
      const cone=new T.Mesh(new T.ConeGeometry(.075+.03*rand(),.34+.16*rand(),10),tooth);cone.position.set(0,.12,.04);cone.rotation.x=.75;p.add(cone)
    }
    for(let i=0;i<9;i++){const a=i*.7;tube(g,flesh,[[1.9*cos(a),.02,-.9+1.9*sin(a)],[2.4*cos(a+.15),.05,-.9+2.2*sin(a+.15)],[2.9*cos(a+.05),.01,-.9+2.5*sin(a+.05)]],[.05,.035,.008],7,14)}
    for(const [x,z,c] of [[2.6,1.1,0x7a2a22],[2.9,1.3,0x7a2a22],[-2.7,1.6,0x2c4a63]])slab(g,cloth(c),x,.06,z,.11,.1,.28,.03,0,x)
    note(k,-2.6,['它聽得到腳步聲。\n脫鞋。','It hears footsteps.\nTake your shoes off.'],1.2)
    k.sound('gurgle',0,-.9)
  }},
  {id:'overgrown',zh:'被盆栽接管的辦公室',en:'The Office the Plants Took',w:2,d:3,h:4,doors:[['f',0],['b',1]],build(k){
    const {g,W,rand}=k, list:Leaf[]=[], stem=paint(0x4a5a2a,.8,0,0,'bark')
    for(const [x,z,a] of [[-1.7,-2.6,0],[1.8,-.4,PI/2],[-1.8,1.8,PI]])set(k,x,z,a,p=>{table(p,1.6,.8,.74,timber(0x8a7a5a));slab(p,enamel(0xc8c0a0),0,.95,-.1,.42,.36,.34,.03);box(p,glow(0x6ad08a,.9),0,.97,.075,.32,.24,.01);officeChair(p,.1,.75,2.8)},1.6,1,1)
    for(let i=0;i<20;i++){
      const s=i%2?1:-1, z=-5.5+i*.54+.5*rand(), x=s*(W-.12), top=2+1.8*rand(), reach=.5+2.6*rand()
      const path:[number,number,number][]=[[x,0,z],[x-s*.05,top*.6,z+.1],[x-s*reach*.35,top,z+.3*rand()],[x-s*reach,top-.35,z+.5*rand()]]
      tube(g,stem,path,[.05,.04,.03,.01],7,22)
      const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
      for(let q=0;q<130;q++){const p=curve.getPoint(rand()**.7),spread=.3+.5*rand();list.push([p.x+(rand()-.5)*spread,p.y+(rand()-.5)*spread,p.z+(rand()-.5)*spread*1.6,-s*.4,.8,rand()-.5,.12+.12*rand()])}
    }
    for(let i=0;i<420;i++)list.push([(rand()*2-1)*W,.02,(rand()*2-1)*5.8,0,1,0,.05+.05*rand()])
    leaves(g,list,rand)
    for(const [x,z] of [[-3.2,-4.7],[3,3.8],[3.1,-3.6]]){fern(at(g,x,z),1.1,rand);k.block(x,z,.4,.4,.5)}
    note(k,-2,['週一：澆水。\n週二：不用澆水了。','Monday: water the plants.\nTuesday: no need.'],1.2)
    k.sound('bird',0,0);k.sound('drip',2,-2)
  }},
]
