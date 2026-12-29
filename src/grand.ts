import * as T from 'three'
import { ball, box, paint, rod } from './parts'
import { at, bed, cabinet, carton, door, floorLamp, officeChair, picture, plainChair, sign, snow, tv } from './furniture'
import { limb } from './shapes'
import type { Scene } from './kit'

// The great halls, whose ceilings rise far above the ordinary 2.75 m.
const {PI,sin,cos}=Math
const light=(power=6)=>paint(0xfff2d2,.4,0,power)

export const grand:Scene[]=[
  {id:'cathedral',zh:'嗡鳴大教堂',en:'Cathedral of the Hum',w:5,d:7,h:12,doors:[['f',2],['l',5],['r',5]],build(k){
    const oak=paint(0x5a3a22,.6,0)
    for(const x of [-5,5])for(const z of [-10,-5,0,5,10]){
      k.wall(x-1,x+1,z-1,z+1)
      for(const y of [.25,11.7])box(k.g,paint(0xb9aa7c,.6,0),x,y,z,2.3,.5,2.3)
    }
    for(const x of [-2.3,2.3])for(let z=-6;z<7;z+=1.6){
      box(k.g,oak,x,.44,z,2.4,.06,.42)
      box(k.g,oak,x,.78,z+.22,2.4,.5,.05)
      for(const s of [-1.1,1.1])box(k.g,oak,x+s,.22,z,.07,.44,.42)
      k.block(x,z,2.4,.5,1)
    }
    // An organ whose pipes are fluorescent tubes.
    for(let i=-12;i<=12;i++){
      const top=9.6-Math.abs(i)*.42+(i%2?.5:0)
      rod(k.g,light(5),i*.3,1.5,-k.D+.35,i*.3,top,-k.D+.35,.07,10)
      rod(k.g,paint(0x8a8a84,.35,.7),i*.3,1.2,-k.D+.35,i*.3,1.5,-k.D+.35,.1,10)
    }
    box(k.g,oak,0,.6,-k.D+.45,8.2,1.2,.8)
    k.block(0,-k.D+.45,8.2,.9,1.2)
    officeChair(k.g,0,-k.D+1.7,0)
    k.block(0,-k.D+1.7,.6,.6,1)
    k.sound('static',0,-k.D+1)
  }},
  {id:'well',zh:'千門之井',en:'Well of a Thousand Doors',w:5,d:5,h:13,doors:[['f',2],['b',2],['l',2],['r',2]],build(k){
    const colors=[0x5f6a5c,0x7a3b2c,0x6b4327,0x8a8358,0x3e5566,0x9a927a]
    for(let side=0;side<4;side++)for(let floor=0;floor<4;floor++){
      const g=at(k.g,0,0,side*PI/2,3.05+floor*2.45)
      box(g,paint(0xb9aa7c,.6,0),0,-.06,-k.W+.25,2*k.W,.1,.5)
      for(let i=-4;i<=4;i++){
        const color=colors[Math.floor(k.rand()*6)], open=k.rand()<.12
        door(at(g,i*2.1,-k.W+.08),color,2.05,open?-1:0)
        if(open)box(g,paint(0x050504,1,0),i*2.1,1.02,-k.W+.02,.8,2,.02)
      }
    }
    // One more stands on its own in the middle, slightly open on nothing.
    door(at(k.g,0,0,.35),0x9b2f22,2.05,-.7)
    k.block(0,0,1.2,.9,2.1)
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4, x=5*cos(a), z=5*sin(a)
      officeChair(k.g,x,z,-a-PI/2)
      k.block(x,z,.5,.5,.9)
    }
  }},
  {id:'stairs',zh:'通往天花板的大階梯',en:'Grand Stair to the Ceiling',w:4,d:6,h:11,doors:[['f',1],['l',4],['r',4]],build(k){
    const tread=paint(0xa8996a,.95,0), side=paint(0xc7ba84,.85,0), brass=paint(0xb08a45,.35,.7), n=20
    for(let i=0;i<n;i++){
      const z=6-(i+.5)*.375, y=(i+1)*.2
      box(k.g,tread,0,y/2,z,6,y,.376)
      box(k.g,brass,0,y-.01,z+.18,6,.022,.03)
    }
    box(k.g,side,0,2,(-1.5-k.D)/2,2*k.W,4,k.D-1.5)
    box(k.g,tread,0,4.005,(-1.5-k.D)/2,2*k.W,.012,k.D-1.5)
    k.rise(-3,3,-1.5,6,4,0)
    k.rise(-k.W,k.W,-k.D,-1.5,4)
    for(const s of [-1,1]){
      for(let i=0;i<=5;i++)rod(k.g,brass,s*2.93,i*.8,6-i*1.5,s*2.93,i*.8+1,6-i*1.5,.025)
      rod(k.g,brass,s*2.93,1,6,s*2.93,5,-1.5,.035)
      rod(k.g,brass,s*2.93,5,-1.5,s*k.W,5,-1.5,.035)
      for(let x=3;x<8;x+=1.2)rod(k.g,brass,s*x,4,-1.5,s*x,5,-1.5,.025)
    }
    // The second flight runs on into the ceiling with nothing to hold it.
    for(let i=0;i<30;i++)box(k.g,tread,-4+i*.36,5.4+i*.19,-9,.37,.2,2.2)
    door(at(k.g,4.5,-k.D+.1,0,4),0x5f6a5c)
    box(k.g,paint(0xd0c48b,.9,0),4.5,5.03,-k.D+.17,.8,2,.03)
    sign(k.g,['再上一層就到了','Just one more floor'],1.3,.3,4.5,6.5,-k.D+.03)
    officeChair(at(k.g,-4.5,-3,0,4),0,0,PI)
    k.block(-4.5,-3,.5,.5,5)
    floorLamp(at(k.g,-5.6,-3.2,0,4))
  }},
  {id:'chairs',zh:'椅子山',en:'Chair Mountain',w:5,d:5,h:9,doors:[['f',2],['l',2],['r',2]],build(k){
    const colors=[0x39403c,0x6b4327,0x8a3b2a,0x53656f,0xa08a55,0x2b2a28]
    // A dark heap inside closes the gaps.
    k.g.add(new T.Mesh(new T.ConeGeometry(5.6,5.8,20).translate(0,2.9,0),paint(0x1d1812,.95,0)))
    for(let i=0;i<430;i++){
      const r=6*Math.sqrt(k.rand()), top=6.6*(1-r/6.3)**1.15, a=k.rand()*2*PI
      const color=colors[Math.floor(k.rand()*6)], g=at(k.g,r*cos(a),r*sin(a),0,Math.max(0,top-.25))
      g.rotation.set((k.rand()-.5)*2.4,k.rand()*6,(k.rand()-.5)*2.4)
      if(i%5)plainChair(g,color)
      else officeChair(g,0,0,0,color)
    }
    // One upright on the very top.
    plainChair(at(k.g,0,0,.4,6.6),0xb5140e)
    k.block(0,0,12,5,5)
    k.block(0,0,5,12,5)
    k.block(0,0,9,9,5)
  }},
  {id:'giants',zh:'巨人的書房',en:"Giant's Study",w:5,d:5,h:10,doors:[['f',2],['l',1],['r',4]],build(k){
    const oak=paint(0x6b4327,.55,0), top=6.2
    box(k.g,oak,-1,top,-3,13,.5,8)
    for(const x of [-6.8,4.8])for(const z of [-6.3,.3]){
      box(k.g,oak,x,top/2,z,.8,top,.8)
      k.block(x,z,.8,.8,6)
    }
    // A chair as tall as a house, a pencil and a dropped coin.
    const chair=at(k.g,3,5.2,PI+.3)
    for(const x of [-1.7,1.7])for(const z of [-1.7,1.7])box(chair,paint(0x8a3b2a,.6,0),x,1.8,z,.4,3.6,.4)
    box(chair,paint(0x8a3b2a,.6,0),0,3.7,0,4,.4,4)
    for(const y of [5,6.4,7.8])box(chair,paint(0x8a3b2a,.6,0),0,y,-1.8,4,.8,.3)
    for(const x of [-1.8,1.8])box(chair,paint(0x8a3b2a,.6,0),x,6,-1.8,.4,4.6,.4)
    for(const x of [-1.7,1.7])for(const z of [-1.7,1.7]){
      const a=PI+.3
      k.block(3+x*cos(a)+z*sin(a),5.2-x*sin(a)+z*cos(a),.7,.7,4)
    }
    rod(k.g,paint(0xd9a72e,.5,0),-8,.22,3,-3.5,.22,6.5,.22,6)
    rod(k.g,paint(0xe3c79a,.8,0,0,'wood'),-3.5,.22,6.5,-3,.22,6.9,.13,6)
    for(let i=0;i<8;i++)k.block(-7.7+i*.6,3.25+i*.46,.6,.55,.45)
    rod(k.g,paint(0xb08a45,.3,.8),6.5,0,-6.5,6.5,.1,-6.5,1,32)
    // His mug stands on the table's edge, his lamp beside it.
    rod(k.g,paint(0xe9e2cf,.35,0),1,top+.25,-1.5,1,top+2.1,-1.5,.85,24)
    rod(k.g,light(4),-4.5,top+.9,-3,-4.5,top+2.4,-3,1.1,24)
    const book=at(k.g,-7.6,-7.8,.2)
    box(book,paint(0x2f4a5c,.8,0),0,.5,0,3,1,2.4)
    box(book,paint(0xe9e2cf,.9,0),.06,.5,.06,2.95,.8,2.4)
    k.block(-7.6,-7.8,3.5,3,1)
  }},
  {id:'abyss',zh:'無底十字橋',en:'Crossing over the Abyss',w:5,d:5,h:11,doors:[['f',2],['b',2],['l',2],['r',2]],build(k){
    for(const x of [-4.4,4.4])for(const z of [-4.4,4.4])k.pit(x,z,3.6)
    const post=paint(0x55534c,.5,.5), tape=paint(0xd9a72e,.6,0)
    for(const sx of [-1,1])for(const sz of [-1,1])for(const [x,z] of [[8.3,8.3],[8.3,.6],[.6,8.3]]){
      rod(k.g,post,sx*x,0,sz*z,sx*x,1,sz*z,.03)
      box(k.g,tape,sx*x,.95,sz*z,.09,.1,.09)
    }
    // A single tube hangs over the middle.
    rod(k.g,post,0,11,0,0,4.6,0,.012,5)
    box(k.g,light(9),0,4.55,0,1.2,.06,.16)
    sign(k.g,['掉下去的人\n沒有回來過','Those who fell\nnever came back'],1.4,.7,3,1.7,k.D-.02,{turn:PI})
  }},
  {id:'archive',zh:'無人檔案庫',en:'Unattended Archive',w:4,d:5,h:8,doors:[['f',1],['b',2]],build(k){
    const greens=[0x7f8274,0x6d7466,0x8d8a78]
    for(const x of [-6.5,-3.6,0,3.6,6.5])for(let z=-7;z<=5;z+=.5){
      if(Math.abs(z+1)<.8)continue
      const high=2+Math.floor(k.rand()*4)
      for(let level=0;level<high;level++)for(const s of [-1,1]){
        const g=at(k.g,x+s*.3,z,s*PI/2,level*1.33)
        if(level===high-1&&k.rand()<.3)carton(g,.42,.32,.4)
        else cabinet(g,4,greens[Math.floor(k.rand()*3)])
      }
    }
    for(const x of [-6.5,-3.6,0,3.6,6.5]){
      k.block(x,-4.5,1.25,5.5,6)
      k.block(x,2.5,1.25,5.6,6)
    }
    // Every folder has the same name on it.
    for(const x of [-1.8,1.8])for(let i=0;i<22;i++)box(k.g,paint(0xe9e0c4,.9,0),x+(k.rand()-.5)*1.4,.006+i*.0004,-6+k.rand()*11,.21,.002,.297,0,k.rand()*3)
    sign(k.g,['檔案 1 – 600,000,000\n全部是你','FILES 1 – 600,000,000\nALL OF THEM YOU'],2.6,.7,0,3.4,k.D-.02,{turn:PI})
  }},
  {id:'sun',zh:'室內太陽',en:'The Indoor Sun',w:4,d:4,h:9,light:'none',doors:[['f',1],['l',2]],build(k){
    k.floor(paint(0xd8bd83,.98,0))
    // A disc of panels, warm enough to lie under.
    rod(k.g,paint(0xffc46a,.4,0,9),0,8.6,0,0,8.8,0,3,40)
    for(let i=0;i<20;i++){
      const a=i*PI/10
      box(k.g,paint(0xffdf9e,.4,0,5),4.4*cos(a),8.85,4.4*sin(a),1.9,.08,.16,0,-a)
    }
    for(const [x,z,turn,color] of [[-2.2,-1,.5,0xd06a42],[0,-2,0,0x4f8a8c],[2.3,-.8,-.5,0xd9a72e],[-4.6,-4,.8,0x7d9a55]]){
      const g=at(k.g,x,z,turn), pole=paint(0xc9a877,.6,0,0,'wood')
      box(g,paint(color,.9,0),0,.34,.25,.6,.03,1.2,-.1)
      box(g,paint(color,.9,0),0,.66,-.58,.6,.03,.85,-1)
      for(const s of [-.33,.33]){
        rod(g,pole,s,0,.8,s,.98,-.85,.02)
        rod(g,pole,s,0,-.7,s,.4,.5,.02)
      }
      k.block(x,z,1.1,1.5,.7)
    }
    for(const [x,z] of [[4.8,-4.6],[-5.4,3.4]]){
      for(let i=0;i<9;i++)rod(k.g,paint(i%2?0x9a7a4a:0x8a6a3c,.9,0,0,'bark'),x+.02*i*i,i*.45,z,x+.02*(i+1)**2,(i+1)*.45,z,.14,8)
      for(let i=0;i<8;i++){
        const a=i*PI/4
        for(let j=0;j<4;j++)box(k.g,paint(0x5d7538,.8,0),x+1.6+(j+.5)*.5*cos(a),4.05+.12*j-.11*j*j,z+(j+.5)*.5*sin(a),.55,.02,.3-.05*j,0,-a,-.25*j+.1)
      }
      k.block(x,z,.4,.4,4)
    }
    ball(k.g,paint(0xd06a42,.5,0),2.4,.22,3,.22,.22,.22)
    sign(k.g,['今天也是晴天','Sunny again today'],1.8,.4,0,2.1,-k.D+.02,{written:true})
  }},
  {id:'pool',zh:'淹水的柱廊',en:'Drowned Colonnade',w:5,d:4,h:5.5,doors:[['f',2],['b',1]],build(k){
    const tile=paint(0xb7c4b4,.25,0)
    k.line(tile,1.6)
    k.water(-k.W+.02,k.W-.02,-k.D+.02,k.D-1.4)
    for(const x of [-6,-2,2,6])for(const z of [-3.5,.5])k.wall(x-.5,x+.5,z-.5,z+.5)
    // A lifeguard's chair, turned to the wall.
    const g=at(k.g,8.2,-6,PI/2), white=paint(0xe4e0d0,.5,0)
    for(const x of [-.4,.4])for(const z of [-.4,.4])rod(g,white,x*1.4,0,z*1.4,x,1.9,z,.035)
    box(g,white,0,1.9,0,.85,.06,.85)
    box(g,white,0,2.4,-.4,.85,.9,.05)
    for(let y=.4;y<1.9;y+=.35)box(g,white,0,y,.52-.06*y,.8,.05,.05)
    k.block(8.2,-6,1.2,1.2,2.5)
    for(const [x,z,c] of [[-4,-1.6,0xd06a42],[0,-5.6,0xd9a72e],[4,-1.4,0x4f8a8c]]){
      const ring=new T.Mesh(new T.TorusGeometry(.38,.13,10,28).rotateX(PI/2),paint(c,.4,0))
      ring.position.set(x,.12,z)
      k.g.add(ring)
    }
    sign(k.g,['水深：？','DEPTH: ?'],1,.36,4.3,2,-k.D+.05,{fg:'#f3f0e0',bg:'#2f5a66'})
    k.sound('drip',-3,-2)
    k.sound('drip',5,3)
  }},
  {id:'tree',zh:'地毯裡長出的枯樹',en:'Tree through the Carpet',w:4,d:4,h:10,doors:[['f',2],['r',1]],build(k){
    const bark=[paint(0x5a4834,.95,0,0,'bark'),paint(0x5a4834,.95,0,0,'bark')]
    const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
    // Each bough bends on into a thinner one and sends out others along its way.
    const grow=(from:T.Vector3,dir:T.Vector3,length:number,r:number,depth:number)=>{
      const n=depth>2?5:3, points=[from.clone()], d=dir.clone()
      for(let i=1;i<=n;i++){
        const bend=.34/n
        d.add(V((k.rand()-.5)*bend*3,.05+(k.rand()-.4)*bend,(k.rand()-.5)*bend*3)).normalize()
        points.push(points[i-1].clone().addScaledVector(d,length/n))
      }
      const end=depth?.62:.15
      const radii=points.map((_,i)=>r*(1-(1-end)*i/n))
      if(depth===6)radii[0]*=1.45
      limb(k.g,bark[depth%2],points.map(p=>p.toArray()),radii,depth>4?16:depth>2?9:5,depth>2?12:4)
      const tip=points[n]
      if(!depth||tip.y>9.3)return
      grow(tip,d,length*(.74+.1*k.rand()),r*end,depth-1)
      for(let i=0;i<2;i++){
        const p=points[n-1-i%2], a=k.rand()*6.28+i*2.6
        grow(p,d.clone().multiplyScalar(.75).add(V(cos(a),.15+.3*k.rand(),sin(a)).multiplyScalar(.85)).normalize(),length*(.6+.2*k.rand()),r*end*.72,depth-1)
      }
    }
    grow(V(0,-.05,0),V(.05,1,.03).normalize(),2.7,.42,6)
    for(let i=0;i<9;i++){
      const a=i*.7, b=a+.5*(k.rand()-.5), r=1.7+k.rand()
      limb(k.g,bark[0],[[.12*cos(a),.75,.12*sin(a)],[.5*cos(a),.2,.5*sin(a)],[r*.6*cos(b),.07,r*.6*sin(b)],[r*cos(a),-.06,r*sin(a)]],[.16,.17,.1,.05],9,12)
    }
    k.block(0,0,1.3,1.3,3)
    // The carpet has torn up around it, and its leaves are scraps of wallpaper.
    for(let i=0;i<90;i++){
      const a=k.rand()*6.28,r=.8+6*Math.sqrt(k.rand())
      box(k.g,paint([0xd0c48b,0xb5a679,0xc4b26a][i%3],.95,0),r*cos(a),.008+(i%7)*.001,r*sin(a),.12,.003,.09,0,k.rand()*6)
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2+.4
      box(k.g,paint(0x6b4327,.7,0),2.9*cos(a),.42,2.9*sin(a),1.4,.05,.36,0,PI/2-a)
      for(const s of [-.55,.55])box(k.g,paint(0x24221e,.6,.1),2.9*cos(a)-s*sin(a),.2,2.9*sin(a)+s*cos(a),.05,.4,.3,0,PI/2-a)
      k.block(2.9*cos(a),2.9*sin(a),1,1,.5)
    }
  }},
  {id:'clock',zh:'倒著走的巨鐘',en:'The Clock that Runs Back',w:4,d:4,h:10,doors:[['f',1],['r',2]],build(k){
    const z=-k.D+.15, y=6
    rod(k.g,paint(0x5a3a22,.5,0),0,y,z-.1,0,y,z+.08,3.3,48)
    rod(k.g,paint(0xe9e0c4,.7,0),0,y,z-.1,0,y,z+.12,3,48)
    for(let i=0;i<60;i++){
      const a=i*PI/30, big=i%5===0
      box(k.g,paint(0x2b2618,.7,0),2.65*sin(a),y+2.65*cos(a),z+.13,big?.14:.05,big?.5:.22,.03,0,0,-a)
    }
    const hand=(length:number,wide:number,period:number,out:number)=>k.move(0,y,z+out,0,g=>{
      box(g,paint(0x2b2618,.6,.2),0,length/2-.3,0,wide,length,.04)
    },(g,t)=>{g.rotation.z=t*2*PI/period})
    hand(1.7,.2,3600,.18)
    hand(2.5,.13,300,.24)
    hand(2.7,.04,60,.3)
    ball(k.g,paint(0xb08a45,.3,.8),0,y,z+.35,.16,.16,.08)
    // The pendulum hangs free, below the face.
    k.move(0,3.4,z+.75,0,g=>{
      rod(g,paint(0xb08a45,.3,.8),0,0,0,0,-2.3,0,.03)
      rod(g,paint(0xb08a45,.3,.8),0,-2.35,-.05,0,-2.35,.05,.42,32)
    },(g,t)=>{g.rotation.z=.32*sin(t*PI/1.6)})
    k.block(0,z+.6,2.6,1.4,3)
    for(let i=0;i<5;i++)for(const s of [-1,1]){
      plainChair(at(k.g,s*(1.2+.2*i),-1+i*1.1,PI+s*.2),0x6b4327)
      k.block(s*(1.2+.2*i),-1+i*1.1,.5,.5,.9)
    }
    k.sound('tick',0,z+1)
  }},
  {id:'televisions',zh:'雪花電視塔',en:'Tower of Static',w:4,d:4,h:8,light:'none',doors:[['f',2],['b',1]],build(k){
    const screens=Array.from({length:3},()=>picture(new T.Group(),.6,.46,0,0,0,snow,{glow:1.8}).material as T.Material), off=paint(0x14181a,.15,.1)
    // Four sides, narrowing upwards.
    for(let level=0;level<9;level++){
      const n=6-Math.ceil(level*.6), r=n*.4+.1
      for(let side=0;side<4;side++)for(let i=0;i<n;i++){
        const w=.62+.12*k.rand(), g=at(k.g,0,0,side*PI/2,level*.66)
        tv(at(g,(i-(n-1)/2)*.8,r,(k.rand()-.5)*.25),w,k.rand()<.68?screens[Math.floor(k.rand()*3)]:off)
      }
    }
    k.block(0,0,5.6,5.6,6)
    for(const [x,z,turn] of [[-5,-5,.8],[5.2,5,-2.3],[5,-4.6,-.9]]){
      tv(at(k.g,x,z,turn),.8,screens[0])
      k.block(x,z,.9,.9,.8)
    }
    bed(at(k.g,-5.6,4.4),1,0x53656f)
    k.block(-5.6,4.4,1.1,2.1,.7)
    k.sound('static',0,0)
  }}
]
