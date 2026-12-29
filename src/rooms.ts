import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, cabinet, carton, door, fire, floorLamp, officeChair, picture, plainChair, plant, shelf, sign, snow, sofa, table, tv } from './furniture'
import { blob, both, cushion, limb, rope, sheet, type Bar } from './shapes'
import { trolley } from './nooks'
import { inView } from './view'
import type { Kit, Scene } from './kit'

// Landmarks a few rooms across.
const {PI,sin,cos}=Math
const white=()=>paint(0xe9e4d6,.5,0), steel=()=>paint(0x8a8a84,.35,.7), black=()=>paint(0x1a1a18,.6,.1), oak=()=>paint(0x6b4327,.6,0)
const glow=(color=0xffc98a,power=6)=>paint(color,.5,0,power)

// Bulbs on a wire that sags between two points.
export function bulbs(k:{g:T.Object3D},x0:number,z0:number,x1:number,z1:number,y:number,colors=[0xffc98a]){
  const n=9, p=(i:number)=>[x0+(x1-x0)*i/n,y-.35*sin(PI*i/n),z0+(z1-z0)*i/n]
  for(let i=0;i<n;i++){
    const [a,b,c]=p(i), [d,e,f]=p(i+1)
    rod(k.g,black(),a,b,c,d,e,f,.006,4)
    if(i)ball(k.g,glow(colors[i%colors.length],14),a,b-.06,c,.07,.08,.07)
  }
}
export function mannequin(g:T.Object3D,color=0xd9c7a8){
  // Moulded in one piece, without a face.
  blob(g,paint(color,.42,0),'mannequin',()=>[
    [0,1.62,.005,0,1.68,-.005,.082,.09],[0,1.57,.035,0,1.6,.04,.05,.06],[0,1.4,-.012,0,1.56,0,.054,.046],
    [-.085,1.29,0,.085,1.29,0,.115,.115],[0,1.2,0,0,1.06,-.005,.12,.108],[-.07,.94,-.005,.07,.94,-.005,.112,.112],
    ...both([.1,1.375,-.01,.175,1.36,-.01,.055,.055],[.185,1.35,-.01,.235,1.1,-.025,.05,.036],[.235,1.1,-.025,.245,.86,.05,.036,.024],
      [.245,.85,.052,.24,.77,.08,.026,.027],[.24,.77,.08,.235,.69,.09,.022,.014],[.225,.8,.075,.205,.74,.1,.013,.01],
      [.085,.88,0,.1,.5,.012,.09,.054],[.1,.5,.012,.102,.32,-.02,.05,.053],[.102,.32,-.02,.1,.08,-.01,.05,.031],[.1,.045,-.02,.106,.03,.13,.036,.026])
  ],.03,.02)
  rod(g,steel(),0,0,-.02,0,.015,-.02,.24,20)
}

export const rooms:Scene[]=[
  {id:'party',zh:'沒有人來的派對',en:'The Party Nobody Came To',w:3,d:2,light:'warm',build(k){
    k.floor(paint(0x7d6fa0,.95,0))
    table(at(k.g,0,-1),4.4,1.1,.74,paint(0xf0ead6,.7,0))
    k.block(0,-1,4.5,1.2,.8)
    for(let i=0;i<5;i++)for(const s of [-1,1]){
      const x=(i-2)*.85
      plainChair(at(k.g,x,-1+s*.85,s>0?PI:0),[0xd06a42,0x4f8a8c,0xd9a72e,0x9b4a6b,0x7d9a55][i])
      rod(k.g,white(),x,.74,-1+s*.33,x,.752,-1+s*.33,.11,16)
      const hat=new T.Mesh(new T.ConeGeometry(.07,.17,12).translate(x+.14,.82,-1+s*.3),paint([0xd9a72e,0xb5140e,0x4f8a8c][i%3],.6,0))
      k.g.add(hat)
    }
    k.block(0,-1,3.9,2.3,.8)
    // The cake: one slice is missing, the candles still burn.
    rod(k.g,paint(0xf2d9d3,.6,0),0,.74,-1,0,.92,-1,.24,24)
    rod(k.g,paint(0xb5434a,.6,0),0,.92,-1,0,1.04,-1,.17,24)
    for(let i=0;i<6;i++)rod(k.g,white(),.11*cos(i*PI/3),1.04,-1+.11*sin(i*PI/3),.11*cos(i*PI/3),1.13,-1+.11*sin(i*PI/3),.008,5)
    for(let i=0;i<6;i++)ball(k.g,glow(0xffb040,20),.11*cos(i*PI/3),1.155,-1+.11*sin(i*PI/3),.012,.024,.012)
    sign(k.g,['生 日 快 樂 = )','HAPPY BIRTHDAY = )'],3.6,.55,0,2.15,-k.D+.02,{fg:'#b5140e',bg:'#f5e6a8',written:true})
    bulbs(k,-k.W,-k.D+.1,k.W,-k.D+.1,2.6,[0xff6a4a,0xffc04a,0x6ad08a,0x6aa8ff])
    for(let i=0;i<14;i++){
      const x=(k.rand()-.5)*10.6, z=(k.rand()-.5)*6.6, color=[0xb5140e,0xd9a72e,0x4f8a8c,0x9b4a6b][i%4], phase=i*1.3
      k.move(x,2.45,z,0,g=>{
        ball(g,paint(color,.3,0),0,0,0,.17,.21,.17)
        rod(g,white(),0,-.21,0,.03,-1,.02,.003,4)
      },(g,t)=>{g.position.y=2.45+.05*sin(t*.7+phase)})
    }
  }},
  {id:'carousel',zh:'自己轉的旋轉木馬',en:'The Carousel That Turns Itself',w:3,d:3,h:5.5,light:'few',doors:[['f',1],['l',1]],build(k){
    for(const s of [-1,1]){
      bulbs(k,s*k.W,-k.D,s*k.W,k.D,3.9)
      bulbs(k,-k.W,s*k.D,k.W,s*k.D,3.9)
    }
    k.block(0,0,6.2,2.6,4)
    k.block(0,0,2.6,6.2,4)
    k.block(0,0,4.6,4.6,4)
    k.move(0,0,0,0,g=>{
      const gold=paint(0xc89a3c,.35,.6), cream=paint(0xf0e3c0,.5,0), red=paint(0xa8322a,.5,0)
      rod(g,red,0,.05,0,0,.25,0,3,36)
      rod(g,gold,0,.25,0,0,3.6,0,.42,12)
      const roof=new T.Mesh(new T.ConeGeometry(3.2,1.1,24).translate(0,4.2,0),red)
      g.add(roof)
      rod(g,cream,0,3.45,0,0,3.68,0,3.2,24)
      rod(g,gold,0,.06,0,0,.12,0,3.04,36)
      for(let i=0;i<32;i++){
        const a=i*PI/16
        ball(g,i%2?cream:red,3.2*cos(a),3.44,3.2*sin(a),.31,.24,.025).rotation.y=PI/2-a
      }
      for(let i=0;i<8;i++){
        const a=i*PI/4, p=at(g,.46*cos(a),.46*sin(a),PI/2-a)
        box(p,cream,0,1.9,-.03,.33,2.7,.03)
        for(const s of [-1,1])box(p,gold,s*.17,1.9,-.01,.035,2.8,.04)
        ball(p,red,0,1.9,0,.07,.4,.02)
      }
      for(let i=0;i<24;i++){
        const a=i*PI/12
        ball(g,glow(0xffc46a,10),3.22*cos(a),3.56,3.22*sin(a),.05,.05,.05)
      }
      for(let i=0;i<10;i++){
        const a=i*PI/5, h=at(g,2.3*cos(a),2.3*sin(a),-a,.95+.25*sin(i*2)), coat=paint([0xe9e2cf,0x6b4327,0x2f2a26,0xb08a5a][i%4],.5,0)
        rod(h,gold,0,-.8,0,0,2.4,0,.025)
        horse(h,coat,[0x2f2a26,0xe9e2cf,0x8a6236][i%3],[red,paint(0x2f5a86,.5,0)][i%2],gold)
      }
    },(g,t)=>{g.rotation.y=t*.22})
    k.sound('musicbox',0,0)
  }},
  {id:'mannequins',zh:'轉頭的展示間',en:'Showroom That Looks Back',w:3,d:2,light:'few',build(k){
    for(const [x,z] of [[-4.6,-2.6],[-3,-1.2],[-1.6,-3],[.4,-1.8],[1.9,-3],[3.4,-1],[4.8,-2.7],[-4.7,1]]){
      k.block(x,z,.5,.5,1.7)
      const c=cos(k.turn), s=sin(k.turn), here={x:k.x+x*c+z*s,z:k.z-x*s+z*c}
      // They only move while nobody is looking.
      k.move(x,0,z,k.rand()*6,g=>mannequin(g),(g,_t,me,view)=>{
        if(!inView(here,view)&&Math.hypot(me.x-here.x,me.z-here.z)<12)g.rotation.y=Math.atan2(me.x-here.x,me.z-here.z)
      })
    }
    k.lamp(0,-1.6)
    sign(k.g,['新到貨\n請勿背對展示品','NEW ARRIVALS\nDo not turn your back'],1.7,.7,0,1.75,-k.D+.02)
    for(const s of [-1,1])box(k.g,paint(0x8a3b2a,.95,0),s*3.2,1.35,-k.D+.05,1.6,2.7,.08)
  }},
  {id:'camp',zh:'流浪者營地',en:"Wanderers' Camp",w:3,d:2,light:'none',build(k){
    const canvasColors=[0x6a7a4a,0xb0653a,0x4d6b7a]
    for(const [i,[x,z,turn]] of [[-4.2,-1.8,.5],[4,-2,-.5],[0,-2.9,0]].entries()){
      const g=at(k.g,x,z,turn)
      const canvas=paint(canvasColors[i],.95,0), pole=paint(0xb08a5a,.6,0,0,'wood')
      // Two sides that sag between the poles, a back, and flaps tied open.
      for(const s of [-1,1]){
        sheet(g,canvas,(u,v)=>{
          const a=s>0?u:1-u, slack=sin(PI*v)*(.05+.05*sin(PI*a))
          return [s*(.95*v-slack*.8),1.36*(1-v)-.045*sin(PI*a)*(1-v)-slack*.55+.012*sin(a*21)*v,.95-1.9*a]
        },24,12)
        sheet(g,canvas,(u,v)=>{
          const a=s>0?u:1-u, tie=.24+.42*Math.abs(v-.55)
          return [s*v*(.94-.5*a*tie),1.34*(1-v),.95+.05*sin(a*16)*v*(1-.6*sin(PI*v))+.03]
        },16,14,.008)
        rope(g,white(),[0,1.36,s*.95],[s*.12,.02,s*1.3])
        rod(g,pole,s*.12,0,s*1.3,s*.13,.09,s*1.33,.011,6)
        rod(g,pole,0,0,s*.93,0,1.42,s*.93,.018,8)
      }
      rod(g,pole,0,1.37,-1.02,0,1.37,1.02,.016,8)
      sheet(g,canvas,(u,v)=>[(1-2*u)*.93*v,1.34*(1-v),-.94+.04*sin(PI*v)*sin(PI*u)],12,10,.008)
      const bag=paint([0x7a3b2c,0x3e5566,0x8a8358][i],.95,0)
      cushion(g,bag,-.12,.09,-.02,.62,.17,1.6)
      for(let q=0;q<5;q++)cushion(g,bag,-.12,.125,-.36+q*.24,.6,.13,.25)
      cushion(g,paint(0xe9e2cf,.96,0),-.12,.18,-.66,.46,.13,.28,.15)
      ball(g,glow(0xffc070,7),.5,.2,.4,.09,.13,.09)
      k.block(x,z,1.9,1.9,1.4)
    }
    // A stove made of a filing cabinet drawer, with chairs around it.
    box(k.g,steel(),0,.16,.5,.6,.3,.45)
    fire(k,0,.32,.5,.9)
    k.block(0,.5,.7,.6,.5)
    for(const [x,z,t] of [[-1.3,.4,PI/2],[1.3,.6,-PI/2],[.6,1.7,PI]]){
      box(k.g,paint(0x8a6a3c,.9,0),x,.17,z,.5,.34,.36,0,t)
      k.block(x,z,.5,.5,.35)
    }
    bulbs(k,-k.W,-1,k.W,-1,2.55)
    bulbs(k,-k.W,2.4,k.W,1.2,2.6)
    sign(k.g,['這裡很安全。\n水在藍色桶子，請留一點給下一個人。\n— 第 41 個住過的人','It is safe here.\nWater is in the blue drum. Leave some.\n— the 41st to stay'],1.7,.8,-1.9,1.5,-k.D+.02,{written:true})
    rod(k.g,paint(0x2f5a86,.4,0),5.2,0,.6,5.2,.9,.6,.3,18)
    k.block(5.2,.6,.6,.6,.9)
    for(const x of [-4,0,4])k.lamp(x,2,{warm:true})
    k.sound('fire',0,.5)
  }},
  {id:'cinema',zh:'永遠在播空片的電影院',en:'Cinema Showing Nothing',w:3,d:3,h:5,light:'none',doors:[['f',0]],build(k){
    k.line(paint(0x4a1f22,.95,0))
    k.floor(paint(0x3a1c20,.98,0))
    picture(k.g,8.4,3.5,0,2.7,-k.D+.06,(c,W,H)=>{
      const g=c.createRadialGradient(W/2,H/2,10,W/2,H/2,W*.6)
      g.addColorStop(0,'#fff6e0')
      g.addColorStop(1,'#a89a7c')
      c.fillStyle=g
      c.fillRect(0,0,W,H)
      c.strokeStyle='#5a523f'
      c.lineWidth=3
      for(const r of [.38,.3]){c.beginPath();c.arc(W/2,H/2,H*r,0,7);c.stroke()}
      c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke()
      c.fillStyle='#2b2618'
      c.font=`bold ${H*.5}px Arial`
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillText('0',W/2,H/2)
    },{glow:1.8})
    const red=paint(0x8a2226,.95,0)
    for(let row=0;row<4;row++){
      const z=-1.7+row*1.35
      for(let i=0;i<9;i++){
        const x=-2.2+i*.72
        box(k.g,red,x,.4,z,.6,.16,.5)
        box(k.g,red,x,.8,z+.27,.6,.75,.12,.12)
        box(k.g,black(),x+.36,.55,z,.07,.08,.5)
      }
      k.block(.68,z+.05,6.6,.7,1.1)
    }
    ball(k.g,glow(0xfff0c8,20),0,3.9,k.D-.15,.12,.12,.06)
  }},
  {id:'market',zh:'杏仁水超市',en:'Almond Water Supermarket',w:3,d:3,h:3.5,doors:[['f',0],['r',2]],build(k){
    k.floor(paint(0xd8d4c6,.35,0))
    for(const x of [-2.6,.3,3.2]){
      for(const s of [-1,1])for(const z of [-3.6,-1.8,0])shelf(at(k.g,x+s*.17,z,s*PI/2),1.75,1.95,k.rand,'bottles',steel())
      k.block(x,-1.8,.75,5.5,2)
    }
    sign(k.g,['杏仁水　今日特價　免費','ALMOND WATER · TODAY: FREE'],5,.5,0,2.85,-k.D+.03,{fg:'#fff8e0',bg:'#2f6a4a',glow:1.6})
    for(const [x,z,t] of [[-4.6,1.2,.3],[-4.9,-3.8,1.2],[1.6,3.6,2]]){
      trolley(at(k.g,x,z,t))
      k.block(x,z,.9,.9,1)
    }
    box(k.g,oak(),4.7,.5,-2.6,.7,1,1.8)
    box(k.g,black(),4.7,1.1,-2.2,.35,.25,.4)
    k.block(4.7,-2.6,.7,1.8,1.1)
  }},
  {id:'playground',zh:'室內遊樂場',en:'Indoor Playground',w:3,d:3,h:5,doors:[['f',1]],build(k){
    k.floor(paint(0x7d9a55,.98,0))
    const red=paint(0xb5342a,.35,.1), blue=paint(0x2f5a86,.35,.1), yellow=paint(0xd9a72e,.35,.1)
    // Slide.
    const g=at(k.g,-3.8,-2.4)
    for(const x of [-.35,.35]){
      rod(g,blue,x,0,-1.7,x,2.9,-1.1,.035)
      rod(g,blue,x,0,-.2,x,2,-.2,.035)
      rod(g,red,x*1.1,2.2,-.6,x*1.1,.42,2.6,.04)
    }
    for(let y=.3;y<2;y+=.3)rod(g,blue,-.35,y,-1.7+.207*y,.35,y,-1.7+.207*y,.02)
    box(g,yellow,0,2,-.75,.75,.05,1.1)
    box(g,red,0,1.13,1.03,.72,.03,3.65,.507)
    k.block(-3.8,-2,1,4.6,2.5)
    // Two swings. One of them never stops.
    for(const z of [-1.3,1.3])for(const s of [-1,1])rod(k.g,yellow,3.4,2.9,z,3.4+s*1,0,z,.045)
    rod(k.g,yellow,3.4,2.9,-1.4,3.4,2.9,1.4,.045)
    for(const [z,going] of [[-.6,0],[.6,1]])k.move(3.4,2.9,z,0,g=>{
      for(const s of [-.22,.22])rod(g,steel(),0,0,s,0,-2.35,s,.008,4)
      box(g,black(),0,-2.36,0,.24,.03,.5)
    },(g,t)=>{g.rotation.z=going*.42*sin(t*2)})
    k.block(3.4,0,2.2,2.9,3)
    // Ball pit.
    const colors=[0xb5342a,0x2f5a86,0xd9a72e,0x7d9a55,0x9b4a6b].map(c=>paint(c,.35,0))
    box(k.g,yellow,.2,.25,-4.4,3.6,.5,.12)
    for(const x of [-1.6,2])box(k.g,yellow,x,.25,-5.15,.12,.5,1.5)
    for(let i=0;i<230;i++)ball(k.g,colors[i%5],-1.5+k.rand()*3.4,.16+.32*k.rand(),-5.8+1.3*k.rand(),.085,.085,.085)
    k.block(.2,-5.1,3.8,1.6,.5)
    sign(k.g,['限 12 歲以下','UNDER 12 ONLY'],1.5,.35,.2,1.6,-k.D+.02,{fg:'#fff',bg:'#2f5a86'})
  }},
  {id:'garden',zh:'假草皮溫室',en:'Artificial Greenhouse',w:2,d:3,h:3.5,light:'few',doors:[['f',0]],build(k){
    k.floor(paint(0x5d7a3a,.98,0))
    for(const z of [-4,-1.6,.8]){
      box(k.g,paint(0x7a5a3a,.9,0,0,'wood'),1.9,.25,z,3.4,.5,1)
      box(k.g,paint(0x3a2a1c,1,0,0,'stone'),1.9,.5,z,3.2,.03,.85)
      for(let i=0;i<5;i++)plant(at(k.g,.6+i*.65,z,i,.35),.75+.5*k.rand(),k.rand)
      // Grow lights.
      box(k.g,glow(0xffb0e0,5),1.9,2.3,z,3,.05,.12)
      for(const x of [.6,3.2])rod(k.g,black(),x,2.3,z,x,3.5,z,.008,4)
      k.block(1.9,z,3.5,1.1,.9)
    }
    for(const z of [-5.2,-2.8])plant(at(k.g,-3.3,z),1.7,k.rand)
    k.block(-3.3,-4,.6,2.9,1)
    box(k.g,oak(),-3.4,.42,.4,.45,.05,1.5)
    for(const z of [-.2,1])box(k.g,oak(),-3.4,.2,z,.4,.4,.06)
    k.block(-3.4,.4,.5,1.6,.5)
    k.sound('drip',1,-2)
  }},
  {id:'laundry',zh:'還在洗的洗衣店',en:'Laundromat, Still Running',w:3,d:2,build(k){
    k.floor(paint(0xc9ccc2,.3,0))
    for(let i=0;i<10;i++){
      const x=-5+i*1.02+.4, g=at(k.g,x,-k.D+.36)
      slab(g,white(),0,.45,0,.94,.9,.7,.03)
      slab(g,white(),0,1.36,0,.94,.9,.7,.03)
      for(const y of [.45,1.36]){
        rod(g,steel(),0,y,.34,0,y,.375,.29,24)
        rod(g,paint(0x26343a,.1,.2),0,y,.37,0,y,.385,.23,24)
      }
    }
    k.block(0,-k.D+.36,10.6,.75,1.9)
    // Something red goes round in the fourth.
    k.move(-1.54,.45,-k.D+.755,0,g=>{
      for(let i=0;i<4;i++)ball(g,paint(i?0xb5342a:0xe9e2cf,.8,0),.12*cos(i*1.4),.12*sin(i*1.4),0,.08,.06,.012)
    },(g,t)=>{g.rotation.z=-t*2.6})
    for(const x of [-2.6,.2,3]){
      box(k.g,paint(0x4f8a8c,.6,0),x,.42,.2,1.9,.05,.45)
      for(const s of [-.8,.8])box(k.g,steel(),x+s,.2,.2,.05,.4,.4)
      k.block(x,.2,1.9,.5,.5)
    }
    for(let i=0;i<7;i++)ball(k.g,white(),4.6+.4*sin(i*2),.25+.05*i,.5+.35*cos(i*2),.3,.2,.28)
    k.block(4.7,.5,1.2,1.1,.6)
    k.sound('tick',-1.5,-3)
  }},
  {id:'model',zh:'Level 0 的模型',en:'A Model of Level 0',w:2,d:2,light:'few',build(k){
    // Turned back to face the same way as the real thing.
    const g=at(k.g,0,-.5,-k.turn), scale=1/52
    table(g,2.9,2.9,.8,oak())
    box(g,paint(0xab9d6e,.95,0),0,.805,0,2.8,.01,2.8)
    k.plan(g,scale,.81)
    k.block(0,-.5,2.95,2.95,.8)
    const c=cos(k.turn), s=sin(k.turn), X=k.x-.5*s, Z=k.z-.5*c
    k.move(0,.81,-.5,-k.turn,m=>{
      rod(m,paint(0xe02818,.4,0,3),0,.05,0,0,.17,0,.003,5)
      ball(m,paint(0xe02818,.4,0,3),0,.18,0,.017,.017,.017)
    },(m,_t,me)=>{m.position.set(X+me.x*scale,.81,Z+me.z*scale)})
    sign(k.g,['紅點是你','THE RED DOT IS YOU'],1.4,.3,-1.6,1.7,-k.D+.02)
    floorLamp(at(k.g,3.3,-3.3),1.5,9)
    k.lamp(-2,1.2)
    k.lamp(2,1.2)
    k.block(3.3,-3.3,.4,.4,1.5)
  }},
  {id:'car',zh:'卡進牆裡的轎車',en:'Sedan Clipped into the Wall',w:2,d:2,build(k){
    sedan(at(k.g,.2,-1.72,.16),x=>(1.72-k.D-.02+x*sin(.16))/cos(.16))
    k.block(.24,-1.8,2.3,4.4,1.4)
    sign(k.g,['我只是倒車而已','I was only reversing'],1,.3,-2.6,1.5,-k.D+.02,{written:true})
  }},
  {id:'weightless',zh:'失重辦公室',en:'Weightless Office',w:3,d:2,h:5,doors:[['f',1]],build(k){
    for(let i=0;i<16;i++){
      const x=(k.rand()-.5)*10.4,z=-3.2+k.rand()*5.6,y=1.9+k.rand()*2.4,phase=k.rand()*6,spin=(k.rand()-.5)*.16,kind=i%5
      k.move(x,y,z,k.rand()*6,g=>{
        g.rotation.x=(phase-3)*.3
        const o=at(g,0,0,0,-.45)
        if(kind===0)officeChair(o,0,0,0)
        else if(kind===1)table(o,1.1,.6)
        else if(kind===2)cabinet(o,2)
        else if(kind===3)carton(o,.45,.35,.4)
        else tv(o,.5,paint(0x26343a,.1,.2))
      },(g,t)=>{
        g.position.y=y+.14*sin(t*.4+phase)
        g.rotation.y=phase+t*spin
      })
    }
    for(let i=0;i<26;i++)box(k.g,white(),(k.rand()-.5)*10,1.5+k.rand()*3,(k.rand()-.5)*6.4,.21,.002,.297,k.rand()*3,k.rand()*3,k.rand()*3)
  }},
  {id:'doors',zh:'門之森林',en:'Forest of Doors',w:3,d:3,doors:[['f',1],['b',1],['l',1]],build(k){
    const colors=[0x5f6a5c,0x7a3b2c,0x6b4327,0x3e5566,0x9a927a,0xd9c27a]
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      if((i===2&&(j===0||j===4))||(j===2&&i===0))continue
      const x=(i-2)*2.2+(k.rand()-.5)*.5, z=(j-2)*2.2+(k.rand()-.5)*.5, turned=k.rand()<.5
      door(at(k.g,x,z,turned?PI/2:0),colors[Math.floor(k.rand()*6)],2.05,k.rand()<.35?-.5-k.rand():0)
      k.block(x,z,turned?.3:1.05,turned?1.05:.3,2.1)
    }
  }},
  {id:'upside',zh:'上下顛倒的客廳',en:'Living Room, Upside Down',w:2,d:2,h:3.5,light:'none',build(k){
    const g=new T.Group()
    g.rotation.z=PI
    g.position.y=k.h
    k.g.add(g)
    box(g,paint(0x7a3b2c,.98,0),0,.01,-.4,3,.02,2.4)
    sofa(at(g,0,-1.9),2.1,0x4d6b7a)
    table(at(g,0,-.4),1.1,.6,.42)
    tv(at(g,0,1.5,PI,.4),.7,picture(new T.Group(),.5,.4,0,0,0,snow,{glow:1.8}).material as T.Material)
    table(at(g,0,1.5),1.2,.5,.4)
    plant(at(g,2.8,-2.6),1.3,k.rand)
    floorLamp(at(g,-1.9,-2),1.5,7)
    shelf(at(g,-3.6,0,PI/2),1.6,1.9,k.rand)
    // What should hang from the ceiling stands on the floor.
    for(const x of [-2,2]){
      box(k.g,paint(0xcfc8b0,.5,0),x,.03,-1.2,1,.06,.5)
      box(k.g,glow(0xfff2d2,7),x,.062,-1.2,.94,.01,.44)
      k.block(x,-1.2,1,.5,.1)
    }
    rod(k.g,black(),0,0,-2.4,0,1.1,-2.4,.01,5)
    ball(k.g,glow(0xffc98a,9),0,1.2,-2.4,.13,.15,.13)
    k.block(0,-2.4,.3,.3,1.3)
  }},
  {id:'lifts',zh:'哪也不去的電梯廳',en:'Lifts to Nowhere',w:3,d:2,build(k){
    k.floor(paint(0x9a958a,.18,0))
    const names=['0','0','−0','0']
    for(let i=0;i<4;i++){
      const x=(i-1.5)*2.6, g=at(k.g,x,-k.D+.05)
      box(g,steel(),0,1.12,0,1.5,2.24,.08)
      for(const s of [-1,1])box(g,paint(0xb0aea4,.22,.8),s*(i===2?.44:.305),1.05,.05,i===2?.32:.6,2.1,.03)
      if(i===2)box(g,black(),0,1.05,.045,.6,2.1,.02)
      sign(g,[names[i],names[i]],.34,.2,0,2.42,.02,{fg:'#ff5a3a',bg:'#1a0c08',glow:2.5})
      box(g,steel(),.95,1.1,.01,.1,.2,.03)
      ball(g,glow(0xffa040,5),.95,1.13,.03,.018,.018,.01)
    }
    plant(at(k.g,-5.2,-3.2),1.3,k.rand)
    plant(at(k.g,5.2,-3.2),1.3,k.rand)
    for(const x of [-5.2,5.2])k.block(x,-3.2,.5,.5,1.2)
  }},
  {id:'busstop',zh:'室內公車站',en:'Indoor Bus Stop',w:3,d:2,h:3.5,light:'few',build(k){
    k.floor(paint(0x3c3c3a,.95,0,0,'stone'),-k.W,k.W,-1,1.4)
    for(let x=-5;x<6;x+=2)box(k.g,paint(0xe0d8b8,.8,0),x,.015,.2,1,.006,.12)
    box(k.g,paint(0x8f8d84,.9,0,0,'stone'),0,.04,-2.45,2*k.W,.08,2.9)
    const post=paint(0x2f5a4a,.4,.4)
    for(const x of [-1.7,1.7])rod(k.g,post,x,0,-3.4,x,2.4,-3.4,.04)
    box(k.g,post,0,2.42,-2.9,3.8,.06,1.5)
    box(k.g,oak(),0,.5,-3.1,2.8,.06,.4)
    k.block(0,-3.2,3.6,.7,.6)
    rod(k.g,post,3,0,-1.7,3,2.5,-1.7,.04)
    sign(k.g,['0 路　往 Level 0\n下一班：從未','ROUTE 0 to Level 0\nNEXT BUS: NEVER'],.95,.55,3,2.3,-1.65,{fg:'#fff',bg:'#2f5a86'})
    k.block(3,-1.7,.2,.2,2.5)
    // A street lamp, and a suitcase that someone gave up on.
    rod(k.g,post,-4.4,0,-1.8,-4.4,3,-1.8,.05)
    rod(k.g,post,-4.4,3,-1.8,-4.4,3.05,-1,.035)
    ball(k.g,glow(0xffc070,18),-4.4,2.95,-.95,.32,.16,.32)
    k.block(-4.4,-1.8,.2,.2,3)
    slab(k.g,paint(0x6b3a26,.6,0),1.9,.42,-2.4,.6,.62,.24,.05)
    k.block(1.9,-2.4,.6,.3,.8)
  }},
  {id:'redroom',zh:'紅室',en:'The Red Room',w:2,d:3,light:'none',doors:[['f',0]],build(k){
    k.line(paint(0xa3120d,.7,0))
    k.floor(paint(0x8a0f0b,.6,0))
    for(const z of [-4,-1,2.4])for(const x of [-2,2])k.lamp(x,z,{red:2})
    for(let i=0;i<26;i++){
      const z=-5.8+k.rand()*8, s=k.rand()<.5?-1:1, w=.2+k.rand()*.6, h=.4+k.rand()*1.6
      box(k.g,paint(0xb5a679,.9,0),s*(k.W-.04),k.rand()*(2.7-h)+h/2,z,.012,h,w,.1*(k.rand()-.5))
    }
    plainChair(at(k.g,0,-4.6),0x3a0806)
    k.block(0,-4.6,.5,.5,.9)
    sign(k.g,['現在還來得及回頭','You can still turn back'],1.2,.35,1.8,1.5,k.D-.05,{turn:PI,fg:'#f3d9c0',bg:'#3a0806',written:true})
    k.hazard('red',-k.W,k.W,-k.D,-.4)
  }},
  {id:'livewire',zh:'漏電積水',en:'Live Wire in the Water',w:3,d:2,light:'few',doors:[['f',1]],build(k){
    k.water(-3.6,3.6,-2.9,1)
    k.hazard('shock',-3.4,3.4,-2.7,.8)
    const tape=paint(0xd9a72e,.6,0)
    // Broken panels hang from their cables into the water.
    for(const [x,z,tilt] of [[-1.4,-1.3,.7],[1.7,-.6,-.9]]){
      box(k.g,paint(0xcfc8b0,.5,0),x,1.5,z,1,.05,.5,.3,.4,tilt)
      for(const s of [-.35,.35])rod(k.g,black(),x+s,1.5+s*tilt,z,x+s*.6,2.75,z,.012,5)
      rod(k.g,black(),x,1.45,z,x+.3,.05,z+.2,.014,5)
      ball(k.g,glow(0x9fd0ff,18),x+.3,.1,z+.2,.05,.05,.05)
      k.sound('spark',x+.3,z+.2)
    }
    for(const [x,z] of [[-4,1.3],[0,1.6],[4,1.3],[-4.2,-1],[4.2,-1]]){
      const cone=new T.Mesh(new T.ConeGeometry(.15,.5,14).translate(x,.28,z),paint(0xd0561e,.6,0))
      k.g.add(cone)
      box(k.g,black(),x,.02,z,.38,.04,.38)
      k.block(x,z,.36,.36,.5)
    }
    for(const x of [-4,0])rod(k.g,tape,x,.45,x?1.3:1.6,x+4,.45,x?1.6:1.3,.018,5)
    sign(k.g,['⚡ 積水帶電\n不要踩進去','⚡ LIVE WATER\nDo not step in'],1.3,.6,0,1.6,-k.D+.02,{bg:'#f0c02e'})
  }},
  {id:'collapse',zh:'塌陷的地板',en:'The Floor Gave Way',w:3,d:3,light:'few',doors:[['f',1],['b',1]],build(k){
    const holes=[[-3.9,-3.8,1],[3.9,-3.8,1.1],[.2,-1.9,.8],[-2.3,1.6,1.2],[2.6,1,.8],[-4.9,4.8,.6],[4.2,4.4,1.2]]
    for(const [x,z,r] of holes){
      k.pit(x,z,r)
      // Splintered boards stick out over the edge.
      for(let i=0;i<8;i++){
        const a=i*PI/4+k.rand()*.5, q=r+.12
        const ex=Math.max(-q,Math.min(q,q*1.4*cos(a))), ez=Math.max(-q,Math.min(q,q*1.4*sin(a)))
        box(k.g,paint(0x7a5a3a,.95,0,0,'wood'),x+ex*.93,.012,z+ez*.93,.12+.1*k.rand(),.02,.5,0,PI/2-a,0)
      }
    }
    sign(k.g,['地板變軟了就往回走','If the floor feels soft, go back'],1.5,.35,-3,1.5,-k.D+.02,{written:true})
  }},
  {id:'glasscity',zh:'日光燈管迷陣',en:'Field of Standing Tubes',w:3,d:3,h:3.5,light:'none',doors:[['f',1],['r',1]],build(k){
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=(i-2.5)*1.75, z=(j-2.5)*1.75
      if(k.rand()<.12)continue
      rod(k.g,k.rand()<.82?paint(0xfff2d2,.4,0,3.4):paint(0x77735f,.35,0),x,.1,z,x,1.5+.9*sin(i*.8)*cos(j*.7)+.4,z,.055,8)
      rod(k.g,steel(),x,0,z,x,.1,z,.1,10)
      k.block(x,z,.2,.2,2)
    }
  }},
  {id:'aquarium',zh:'沒有魚的水族館',en:'Aquarium without Fish',w:3,d:2,light:'none',build(k){
    k.line(paint(0x26343a,.8,0))
    k.floor(paint(0x2a3236,.7,0))
    const blue=(c:CanvasRenderingContext2D,W:number,H:number)=>{
      const g=c.createLinearGradient(0,0,0,H)
      g.addColorStop(0,'#8fe0e6')
      g.addColorStop(1,'#0f4a66')
      c.fillStyle=g
      c.fillRect(0,0,W,H)
      c.strokeStyle='#d8ffff50'
      for(let i=0;i<40;i++){
        c.beginPath()
        c.arc(k.rand()*W,k.rand()*H,1+k.rand()*6,0,7)
        c.stroke()
      }
      c.fillStyle='#0b3a44'
      for(let i=0;i<26;i++)c.fillRect(k.rand()*W,H*(.55+.4*k.rand()),4+k.rand()*8,H)
    }
    for(const x of [-3.9,0,3.9]){
      picture(k.g,3.4,1.7,x,1.45,-k.D+.06,blue,{glow:2.6})
      box(k.g,black(),x,.55,-k.D+.1,3.6,.1,.16)
      box(k.g,black(),x,2.35,-k.D+.1,3.6,.1,.16)
    }
    for(const s of [-1,1])picture(k.g,3,1.7,s*(k.W-.05),1.45,-1.2,blue,{glow:2.6,turn:-s*PI/2})
    box(k.g,oak(),0,.42,-.9,2.4,.06,.5)
    for(const s of [-1,1])box(k.g,oak(),s,.2,-.9,.08,.4,.45)
    k.block(0,-.9,2.4,.5,.5)
    sign(k.g,['牠們昨天還在','They were here yesterday'],1.4,.28,0,.32,-k.D+.05,{fg:'#cfe8ea',bg:'#16282e',written:true})
    k.sound('drip',0,-3)
  }},
  {id:'train',zh:'玩具火車的房間',en:'The Toy Railway',w:2,d:2,light:'warm',build(k){
    k.floor(paint(0x4d6b7a,.98,0))
    const r=2, rail=steel(), sleeper=oak()
    for(let i=0;i<48;i++){
      const a=i*PI/24, b=a+PI/24
      box(k.g,sleeper,r*cos(a),.02,-.6+r*sin(a),.3,.015,.05,0,-a)
      for(const q of [r-.08,r+.08])rod(k.g,rail,q*cos(a),.04,-.6+q*sin(a),q*cos(b),.04,-.6+q*sin(b),.008,4)
    }
    for(let car=0;car<4;car++)k.move(0,0,-.6,0,g=>{
      const c=at(g,r,0,0,.05), color=paint([0xb5342a,0x2f5a86,0xd9a72e,0x5d7538][car],.4,0)
      if(car)box(c,color,0,.13,0,.17,.15,.34)
      else{
        rod(c,color,0,.14,-.2,0,.14,.1,.075,12)
        box(c,color,0,.2,.13,.18,.24,.14)
        rod(c,black(),0,.2,-.13,0,.3,-.13,.02)
      }
      for(const z of [-.11,.11])rod(c,black(),-.09,.045,z,.09,.045,z,.045,10)
    },(g,t)=>{g.rotation.y=t*.5-car*.2})
    // A town of wooden blocks in the middle, and a bear watching it.
    for(let i=0;i<16;i++){
      const a=k.rand()*6.28,q=.2+k.rand()*1.1,h=.12+k.rand()*.4
      box(k.g,paint([0xd9c27a,0xb5342a,0x7d9a55,0x4f8a8c][i%4],.6,0),q*cos(a),h/2,-.6+q*sin(a),.16,h,.16,0,k.rand()*3)
    }
    k.block(0,-.6,2.8,2.8,.6)
    bear(at(k.g,0,-3.4,0))
    k.block(0,-3.4,.6,.5,.7)
    k.sound('musicbox',0,-.6)
  }}
]

// It gallops towards +z round a pole through its back.
function horse(g:T.Object3D,coat:T.Material,hair:number,tack:T.Material,gold:T.Material){
  blob(g,coat,'horse',()=>[
    [0,.01,-.26,0,.02,.2,.165,.17],[0,.05,-.3,0,.05,-.3,.175,.175],[0,.03,.27,0,.03,.27,.17,.17],
    [0,.12,.33,0,.34,.47,.135,.095],[0,.34,.47,0,.53,.56,.095,.075],
    [0,.55,.59,0,.43,.79,.082,.052],[0,.42,.8,0,.395,.85,.05,.042],
    ...both([.036,.62,.555,.045,.7,.54,.022,.006],
      [.09,-.04,.28,.1,-.24,.46,.085,.045],[.1,-.24,.46,.1,-.44,.36,.04,.027],[.1,-.44,.36,.1,-.5,.4,.032,.03],
      [.095,.0,-.3,.11,-.24,-.2,.12,.058],[.11,-.24,-.2,.11,-.42,-.42,.046,.03],[.11,-.42,-.42,.11,-.52,-.4,.033,.03])
  ],.05,.021)
  const dark=paint(hair,.9,0,0,'fur')
  for(let i=0;i<9;i++){
    const a=i/8, y=.66-.44*a, z=.5-.23*a
    limb(g,dark,[[0,y,z],[.05,y+.02,z-.035],[.1+.02*sin(i*2),y-.09,z-.03],[.115,y-.2,z+.01]],[.02,.032,.028,.004],6,6)
  }
  limb(g,dark,[[0,.67,.55],[0,.67,.62],[.015,.58,.68]],[.02,.028,.004],6,5)
  limb(g,dark,[[0,.13,-.44],[0,.17,-.56],[.02,.02,-.68],[-.01,-.2,-.7],[.03,-.38,-.63]],[.028,.05,.07,.055,.003],9,14)
  for(const s of [-1,1]){
    ball(g,black(),s*.068,.545,.645,.014,.016,.018)
    rod(g,black(),s*.1,-.5,.4,s*.1,-.56,.415,.036,10)
    rod(g,black(),s*.11,-.52,-.4,s*.11,-.58,-.39,.036,10)
    rod(g,gold,s*.066,.52,.6,s*.05,.43,.79,.007,5)
    rod(g,gold,s*.05,.43,.79,s*.13,.26,.3,.006,5)
    rod(g,steel(),s*.2,.02,.03,s*.215,-.2,.05,.007,5)
    rod(g,gold,s*.215,-.21,.01,s*.215,-.21,.1,.014,6)
  }
  rod(g,gold,-.052,.43,.79,.052,.43,.79,.009,6)
  // A cloth across the back and a saddle on it.
  const over=(r:number,z0:number,z1:number,reach:number)=>(u:number,v:number):[number,number,number]=>{
    const a=(u-.5)*reach
    return [r*sin(a),.015+r*cos(a),z1+(z0-z1)*v]
  }
  sheet(g,tack,over(.192,-.24,.22,2.7),18,4,.016)
  for(const z of [-.24,.22])limb(g,gold,Array.from({length:7},(_,i)=>over(.197,z,z,2.7)(i/6,0)),[.009,.009],5,16)
  cushion(g,paint(0x4a2a1a,.5,0,0,'plastic'),0,.235,-.02,.25,.1,.34)
  cushion(g,paint(0x4a2a1a,.5,0,0,'plastic'),0,.28,-.16,.24,.13,.08,-.2)
}

const cub:()=>Bar[]=()=>[
  [0,.17,0,0,.33,0,.165,.13],[0,.57,.02,0,.57,.02,.145,.145],
  ...both([.105,.685,.005,.112,.69,.005,.045,.045],[.13,.38,.03,.2,.25,.17,.058,.054],[.1,.09,.06,.15,.085,.26,.078,.072])
]
export function bear(g:T.Object3D,color=0x8a6236){
  const pale=paint(new T.Color(color).lerp(new T.Color(0xf0dcb8),.5),.98,0,0,'fur'), dark=paint(0x14110e,.22,0)
  blob(g,paint(color,.98,0,0,'fur'),'bear',cub,.03,.017)
  ball(g,pale,0,.53,.135,.068,.054,.055)
  ball(g,pale,0,.24,.085,.115,.13,.09)
  ball(g,dark,0,.555,.187,.022,.016,.012)
  rod(g,dark,0,.545,.19,0,.518,.19,.003,4)
  for(const s of [-1,1]){
    ball(g,pale,s*.11,.688,.034,.028,.028,.022)
    ball(g,pale,s*.157,.088,.322,.045,.048,.014)
    ball(g,dark,s*.055,.605,.148,.016,.018,.012)
    rod(g,dark,0,.518,.19,s*.022,.51,.184,.003,4)
    // A bow at the neck.
    cushion(g,paint(0xa8322a,.6,0,0,'cloth'),s*.05,.435,.135,.085,.06,.03,0,0,s*.25)
  }
  ball(g,paint(0xa8322a,.6,0,0,'cloth'),0,.435,.147,.017,.02,.014)
}

// Pointing at +z, cut off behind where the wall has it: at z=back(x).
// `rough` halves the count of its facets, for cars in heaps.
export function sedan(g:T.Object3D,back:(x:number)=>number,color=0x7a2a26,rough=false){
  const body=paint(color,.25,.4), glass=paint(0x141b1f,.06,.2), chrome=paint(0xb8b6ac,.18,.9), rubber=paint(0x171614,.85,0), seam=paint(0x1c0c0a,.7,0)
  const mix=(a:number,b:number,q:number)=>a+(b-a)*q, wheels=[1.02,-1.53]
  // A cross-section from the middle of the top (t=0) round a corner down to the edge (t=1).
  const section=(t:number,X:number,top:number,r:number,X1:number,low:number,z:number):[number,number,number]=>{
    const s=t<0?-1:1, q=Math.abs(t)
    r=Math.min(r,X)
    let x=(X-r)*q/.4, y=top+.025*(1-(x/(X||1))**2)*Math.min(1,X/.5)
    if(q>.6){const k=(q-.6)/.4;x=mix(X,X1,k)+.025*sin(PI*k)*X;y=mix(top-r,low,k)}
    else if(q>.4){const a=(q-.4)/.2*PI/2;x=X-r+r*sin(a);y=top-r+r*cos(a)}
    return [s*x,y,Math.max(z,back(s*x))]
  }
  // Bonnet and sides. The lower edge climbs over the wheels.
  const hull=(z:number,t:number,nose=0)=>{
    const over=Math.max(0,...wheels.map(w=>.37**2-(z-w)**2)), low=over?.31+Math.sqrt(over):.2
    const a=nose*PI/2, X=.86*(nose?Math.max(0,cos(a))**.35:1)*(1-.05*Math.max(0,(z-.9)/.9)**2)
    return section(t,X,.93-.15*Math.max(0,(z-.5)/1.35)**1.6-.05*sin(a)**4,.075,X*.965,low,z+.28*sin(a)**.7*(nose?1:0))
  }
  sheet(g,body,(u,v)=>{
    const q=u/.12
    return q<1?hull(1.57,v*2-1,1-q):hull(mix(1.57,-2.5,(u-.12)/.88),v*2-1)
  },rough?50:132,rough?16:30)
  box(g,rubber,0,.42,.81+back(0)/2,1.2,.4,1.62-back(0))
  // A car that is not cut off by a wall needs its tail: the hull ends open there.
  if(back(0)<=-2.5){
    sheet(g,body,(u,v)=>{
      const [x,y]=hull(-2.5,v*2-1), a=u*PI/2, q=Math.max(0,cos(a))**.35
      return [x*q,.2+(y-.2)*q,-2.5-.13*sin(a)**.7]
    },rough?8:16,rough?16:30)
    for(const s of [-1,1]){
      slab(g,rubber,s*.57,.68,-2.615,.4,.17,.06,.02)
      slab(g,paint(0xa01812,.2,0,.25),s*.63,.68,-2.63,.24,.13,.05,.02)
      slab(g,paint(0xd9761e,.2,0),s*.46,.68,-2.63,.08,.13,.05,.015)
      rod(g,chrome,s*.5,.22,-2.4,s*.5,.22,-2.7,.026,10)
    }
    limb(g,chrome,[[-.885,.4,-2.2],[-.88,.4,-2.46],[-.74,.4,-2.66],[-.35,.4,-2.71],[.35,.4,-2.71],[.74,.4,-2.66],[.88,.4,-2.46],[.885,.4,-2.2]],[.045,.06,.06,.06,.06,.06,.045],10,rough?18:36)
    sign(at(g,0,-2.645,PI),['B4C-R00M','B4C-R00M'],.46,.13,0,.62,0)
    slab(g,chrome,0,.79,-2.625,.2,.03,.03,.01)
  }
  // The cabin, with the panes lying a little proud of it.
  const line=[[.66,.9],[.3,1.13],[0,1.32],[-.16,1.385],[-.5,1.42],[-.95,1.39],[-1.12,1.33],[-1.4,1.13],[-1.72,.92]]
  const roof=new T.CatmullRomCurve3(line.map(([z,y])=>new T.Vector3(0,y,z)),false,'centripetal')
  const cabin=(u:number,t:number)=>{
    const {y,z}=roof.getPoint(Math.min(1,Math.max(0,u)))
    return section(t,.77-(y-.88)*.36,y,Math.min(.07,Math.max(.004,(y-.89)*.4)),.77,.87,z)
  }
  sheet(g,body,(u,v)=>cabin(u,v*2-1),rough?18:44,rough?14:26)
  const pane=(u0:number,u1:number,t0:number,t1:number)=>sheet(g,glass,(u,v)=>cabin(mix(u0,u1,u),mix(t0,t1,v)),16,10,.026)
  pane(.03,.33,-.37,.37)
  pane(.77,.97,-.37,.37)
  for(const s of [-1,1]){
    pane(.2,.475,s*.64,s*.96)
    pane(.515,.77,s*.64,s*.96)
    // Gaps round the doors and the bonnet, a rubbing strip, and the gutter over the windows.
    const run=(mat:T.Material,r:number,n:number,f:(q:number)=>[number,number,number])=>limb(g,mat,Array.from({length:n},(_,i)=>f(i/(n-1))),[r,r],5,n*2)
    for(const z of [.5,-.42,-1.12])run(seam,.0055,8,q=>{const p=hull(z,s*mix(.52,.985,q));return [p[0]+s*.005,p[1],p[2]]})
    run(seam,.0055,10,q=>{const p=hull(mix(.62,1.6,q),s*.36);return [p[0],p[1]+.006,p[2]]})
    run(rubber,.016,12,q=>{const p=hull(mix(1.42,-2.45,q),s*.83);return [p[0]+s*.008,.52,p[2]]})
    run(chrome,.007,12,q=>{const p=cabin(mix(.14,.86,q),s*.6);return [p[0]+s*.012,p[1],p[2]]})
    run(chrome,.007,8,q=>{const p=cabin(mix(.1,.86,q),s*.985);return [p[0]+s*.012,p[1]+.012,p[2]]})
    for(const z of [-.27,-.97])slab(g,chrome,s*.878,.755,z,.03,.028,.15,.012)
    // Mirror.
    rod(g,rubber,s*.75,.93,.4,s*.9,.965,.41,.014,8)
    slab(g,body,s*.95,.985,.42,.17,.115,.075,.03)
    box(g,chrome,s*.95,.985,.38,.145,.09,.006)
    // Lamps, with an indicator at the corner.
    slab(g,chrome,s*.575,.625,1.825,.36,.165,.06,.02)
    slab(g,glow(0xfff0c0,16),s*.575,.625,1.838,.32,.125,.05,.02)
    slab(g,paint(0xd9761e,.2,0),s*.795,.625,1.715,.045,.12,.13,.015,0,s*.45)
    for(const z of wheels)if(z>back(s*.8)-.2)wheel(g,s,z,rubber,chrome)
    rod(g,rubber,s*.1-.12,.93,.655,s*.1+.32*s-.1,1.065,.44,.007,5)
  }
  run2(g,seam,hull)
  slab(g,rubber,0,.625,1.83,.72,.15,.05,.015)
  for(let i=0;i<5;i++)box(g,chrome,0,.57+i*.0275,1.856,.7,.009,.012)
  rod(g,chrome,0,.625,1.855,0,.625,1.872,.04,20)
  // Bumper round the corners, then the plate on it.
  limb(g,chrome,[[-.885,.4,1.42],[-.88,.4,1.68],[-.74,.4,1.86],[-.35,.4,1.915],[.35,.4,1.915],[.74,.4,1.86],[.88,.4,1.68],[.885,.4,1.42]],[.045,.06,.06,.06,.06,.06,.045],10,36)
  slab(g,rubber,0,.26,1.78,1.5,.13,.12,.04)
  box(g,rubber,0,.4,1.978,.54,.16,.01)
  sign(g,['B4C-R00M','B4C-R00M'],.5,.14,0,.4,1.988)
  rod(g,chrome,-.72,.88,.72,-.74,1.55,.62,.003,5)
}
// The gap in front of the bonnet.
const run2=(g:T.Object3D,mat:T.Material,hull:(z:number,t:number)=>[number,number,number])=>
  limb(g,mat,Array.from({length:9},(_,i)=>{const p=hull(1.6,(i/4-1)*.36);return [p[0],p[1]+.006,p[2]] as [number,number,number]}),[.0055,.0055],5,16)
let tyre:T.BufferGeometry, rim:T.BufferGeometry
function wheel(g:T.Object3D,s:number,z:number,rubber:T.Material,chrome:T.Material){
  const lathe=(points:number[][])=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),36)
  tyre??=lathe([[.2,-.1],[.27,-.105],[.3,-.09],[.312,-.06],[.312,-.022],[.303,-.02],[.303,-.012],[.312,-.01],[.312,.01],[.303,.012],[.303,.02],[.312,.022],[.312,.06],[.3,.09],[.27,.105],[.205,.1],[.2,.07]])
  rim??=lathe([[.2,-.09],[.2,.07],[.208,.098],[.2,.104],[.188,.09],[.18,.045],[.06,.03],[.06,.055],[.045,.07],[0,.074]])
  const w=new T.Group()
  w.position.set(s*.735,.31,z)
  w.rotation.z=-s*PI/2
  g.add(w)
  w.add(new T.Mesh(tyre,rubber),new T.Mesh(rim,chrome))
  for(let i=0;i<10;i++){
    const a=i*PI/5
    rod(w,rubber,.125*cos(a),.03,.125*sin(a),.125*cos(a),.0415,.125*sin(a),.025,12)
  }
}
