import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, bed, cabinet, carton, floorLamp, picture, plainChair, plant, shelf, sign, sofa, table } from './furniture'
import { blob, both, cushion, limb, sheet } from './shapes'
import { bulbs, mannequin, sedan } from './rooms'
import { cone, crate, dark, flag, gauge, hoarding, rack, rebar, rust, steel, truck, valve, worklight } from './props1'
import { bareWires, breakers, bucket, cable, cot, extinguisher, foldingChair, foldingTable, thermometer, toolbox } from './sets1'
import { barrel, bench, brass, campLamp, candle, cat, cloth, enamel, glow, glowSign, hazardTape, iron, jar, lantern, lathe, mug, pane, poster, rail, stone, stool, timber, torus, washing, steam } from './props2'
import type { Kit, Scene } from './kit'

// Landmarks around Level 1 that are a few rooms across.
const {PI,sin,cos}=Math
const ring=(n:number,f:(a:number,i:number)=>void)=>{for(let i=0;i<n;i++)f(i*2*PI/n,i)}
const set=(k:Kit,x:number,z:number,turn:number,make:(g:T.Group)=>void,w:number,d=w,h=1)=>{
  make(at(k.g,x,z,turn))
  k.block(x,z,w,d,h)
}
// Words on the back wall, or on another one.
const note=(k:Kit,x:number,words:[string,string],w=1.1,y=1.6,side:'b'|'l'|'r'='b')=>{
  const p=side==='b'?at(k.g,x,-k.D+.03):at(k.g,side==='l'?-k.W+.03:k.W-.03,x,side==='l'?PI/2:-PI/2)
  sign(p,words,w,w*.38,0,y,0,{written:true})
}
const check=(k:Kit,a:number,b:number,s=.5,x0=-k.W,x1=k.W,z0=-k.D,z1=k.D)=>{
  const m=paint(a,.3,0,0,'plastic'), n=paint(b,.3,0,0,'plastic'), nx=Math.round((x1-x0)/s), nz=Math.round((z1-z0)/s)
  k.floor(m,x0,x1,z0,z1)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if((i+j)%2)box(k.g,n,x0+(i+.5)*(x1-x0)/nx,.006,z0+(j+.5)*(z1-z0)/nz,(x1-x0)/nx,.004,(z1-z0)/nz)
}
const booth=(g:T.Object3D,color:number)=>{
  for(const s of [-1,1]){
    slab(g,timber(0x5a3a22),0,.2,s*.92,1.5,.4,.5,.03)
    cushion(g,enamel(color),0,.46,s*.9,1.5,.16,.54)
    cushion(g,enamel(color),0,.85,s*1.16,1.5,.7,.16,s*-.1)
  }
  slab(g,enamel(0xe9e4d6),0,.75,0,1.4,.05,.72,.02)
  rod(g,steel(),0,0,0,0,.74,0,.05,12)
}

export const rooms:Scene[]=[
  // ---- Where it is warm.
  {id:'diner',zh:'Tom 的餐館',en:'Tom’s Diner',w:3,d:2,h:3.6,light:'none',look:['pale','slab','white'],build(k){
    const {g,W,D}=k, red=enamel(0xb5281e), cream=enamel(0xf0e8d4)
    check(k,0xe9e2d0,0x2a2624,.48)
    k.line(paint(0x8fc0b0,.4,0,0,'plastic'),1.1)
    for(const y of [1.12,1.2])for(const z of [-D+.04])box(g,steel(),0,y,z,2*W,.035,.05)
    // The counter with its row of stools, and all that stands on it.
    slab(g,red,-.6,.5,-1.3,6.6,1,.7,.05)
    for(const y of [.25,.5,.75])box(g,steel(),-.6,y,-.94,6.6,.04,.02)
    slab(g,cream,-.6,1.04,-1.3,6.9,.06,.86,.03)
    k.block(-.6,-1.3,6.9,.86,1.1)
    for(let i=0;i<6;i++)set(k,-3.4+i*1.1,-.5,0,p=>stool(p,0xb5281e),.36,.36,.7)
    const burger=(x:number,z:number,y:number)=>{
      rod(g,cream,x,y,z,x,y+.012,z,.13,20)
      rod(g,paint(0xc98a44,.6,0),x,y+.014,z,x,y+.04,z,.06,16)
      rod(g,paint(0x5a7a2a,.7,0),x,y+.04,z,x,y+.05,z,.07,12)
      rod(g,paint(0x4a2616,.8,0),x,y+.05,z,x,y+.075,z,.062,16)
      box(g,paint(0xe9a82a,.4,0),x,y+.079,z,.11,.006,.11,0,.5)
      ball(g,paint(0xc98a44,.5,0),x,y+.085,z,.063,.04,.063)
      for(let i=0;i<9;i++)box(g,paint(0xe0b04a,.7,0),x+.07+.03*k.rand(),y+.025+.01*(i%3),z-.05+.012*i,.012,.012,.08,0,k.rand())
    }
    const shake=(x:number,z:number,y:number,c:number)=>{
      lathe(at(g,x,z,0,y),paint(c,.2,0),[[.035,0],[.025,.02],[.045,.17],[0,.17]],16)
      ball(g,paint(0xf6efe4,.8,0),x,y+.18,z,.045,.035,.045)
      ball(g,paint(0xc01a1a,.25,0),x,y+.22,z,.013,.013,.013)
      rod(g,red,x+.01,y+.12,z,x+.05,y+.28,z,.005,6)
    }
    burger(-3.4,-1.05,1.07)
    shake(-3.1,-1.1,1.07,0xe9a0b0)
    burger(-1.2,-1.05,1.07)
    shake(-.9,-1.15,1.07,0xb58a5a)
    // Behind it: the grill, the hatch, bottles and the pie case.
    slab(g,steel(),-2.6,.48,-D+.42,2.6,.94,.7,.02)
    box(g,dark(),-2.6,.97,-D+.42,1.6,.03,.55)
    for(let i=0;i<4;i++)rod(g,paint(0x4a2616,.8,0),-3.1+i*.32,.985,-D+.4,-3.1+i*.32,1.01,-D+.4,.07,14)
    k.block(-2.6,-D+.42,2.6,.72,1)
    k.sound('fire',-2.6,-D+.5)
    for(const y of [1.65,2.05]){
      box(g,steel(),1,y,-D+.18,3.4,.03,.28)
      for(let i=0;i<14;i++)jar(g,-.55+i*.235,y+.015,-D+.18,[0xb5281e,0xe0b030,0x6a8a4a,0x8a5a34,0xd8d0c0][i%5],.18+.05*(i%3),.045)
    }
    glowSign(g,['TOM 的餐館','TOM’S'],2.3,.62,-2.7,2.55,-D+.06,'#ff4a3a',0,6)
    sign(g,['起司漢堡　1 瓶\n奶昔　　　1 瓶\n薯條　　　半瓶\n故事　　　免費','CHEESEBURGER 1 bottle\nMILKSHAKE 1 bottle\nFRIES half\nSTORIES free'],1.7,.95,1.3,2.75,-D+.03,{bg:'#1d2a24',fg:'#f0ead2'})
    // Booths by the front, each under its own lamp.
    for(const x of [-4.2,4.2])set(k,x,2.4,PI/2,p=>booth(p,0xb5281e),2.6,1.5,.9)
    for(const x of [-4.2,4.2]){
      k.lamp(x,2.4,{kind:'hang',y:2.1,tone:'gold',power:1.2,steady:true})
      mug(g,x,.78,2.6)
      burger(x+.2,2.2,.78)
    }
    set(k,4.9,-1.6,-PI/2,p=>{
      // The juke-box.
      slab(p,timber(0x6a3420),0,.55,0,.85,1.1,.55,.06)
      const arch=(r:number,c:number,z:number)=>{for(let i=0;i<14;i++){const a=(i+.5)*PI/14;box(p,glow(c,5),r*cos(a),1.08+r*sin(a),z,.05,r*PI/14*1.1,.05,0,0,a)}}
      arch(.4,0xffb030,.25)
      arch(.33,0xff4a7a,.26)
      rod(p,glow(0xffd8a0,1.5),0,1.08,.2,0,1.08,.25,.29,28)
      for(let i=0;i<9;i++)box(p,cream,-.24+i*.06,.86,.29,.045,.09,.01)
      box(p,steel(),0,.5,.29,.6,.4,.02)
    },.6,.9,1.5)
    k.sound('musicbox',4.9,-1.6)
    for(const x of [-3.6,-1.2,1.2])lantern(g,x,2.55,-1.2,3.6,0xffd8a0,.16,14)
    k.lamp(1.4,1.4,{kind:'hang',y:3,tone:'gold',power:1.4,steady:true})
    k.lamp(-1.6,1.4,{kind:'hang',y:3,tone:'gold',power:1.4,steady:true})
  }},
  {id:'amber',zh:'琥珀營',en:'Camp Amber',w:3,d:3,h:4.6,arch:true,light:'none',doors:[['f',1],['b',0]],look:['concrete','worn','sheet'],build(k){
    const {g,W,D,rand}=k, amber=0xffa838
    // Jars of something golden, on every ledge there is.
    const rackOf=(x:number,z:number,turn:number)=>{
      const p=at(g,x,z,turn)
      for(const y of [.45,.95,1.45,1.95]){
        box(p,timber(0x6b4a2a),0,y,0,2.4,.04,.34)
        for(let i=0;i<9;i++)if(rand()<.9)jar(p,-1.05+i*.26,y+.02,0,[0xffa838,0xff8a20,0xffc050][i%3],.2+.1*(i%2),.07,2.4)
      }
      for(const s of [-1.18,1.18])box(p,timber(0x4a3220),s,1.05,0,.05,2.1,.36)
      k.block(x,z,turn?.4:2.5,turn?2.5:.4,2)
    }
    rackOf(-W+.3,-1.5,PI/2)
    rackOf(-W+.3,2.6,PI/2)
    rackOf(W-.3,-3.6,-PI/2)
    // Tents in a half circle.
    for(const [x,z,turn,c] of [[3.6,-.2,-PI/2,0xb8742a],[2.6,3.8,-2.5,0x8a5a2a],[-2.6,-3.6,.5,0xc98a3a]] as const){
      const p=at(g,x,z,turn), m=paint(c,.95,0,.35,'cloth')
      sheet(p,m,(u,v)=>[(u*2-1)*1.15,1.55*(1-Math.abs(u*2-1))+.03*sin(v*20),(v-.5)*2.3],20,12,.012)
      sheet(p,m,(u,v)=>[(u*2-1)*1.15*(1),1.55*(1-Math.abs(u*2-1))*v,-1.15],16,4,.012)
      cushion(p,cloth(0x7a3b2c),.1,.1,0,.75,.14,1.9)
      cushion(p,cloth(0xe9e2cf),.1,.22,-.7,.5,.14,.32)
      campLamp(p,-.55,.0,.7,12,amber)
      k.block(x,z,2,2,1.3)
    }
    // Round the fire: logs, a pot, someone's guitar.
    ring(11,(a,i)=>slab(g,stone(i%2?0x77746a:0x8a877c),.62*cos(a),.1,.62*sin(a),.3,.22,.24,.06,0,-a))
    for(let i=0;i<5;i++)rod(g,paint(0x2a1c12,.95,0,0,'bark'),.4*cos(i*1.26),.08,.4*sin(i*1.26),-.1*cos(i*1.26),.34,-.1*sin(i*1.26),.05,8)
    for(let i=0;i<14;i++)ball(g,glow(i%2?0xff6a18:0xffb040,18),.36*Math.sqrt(rand())*cos(i*2.4),.07,.36*Math.sqrt(rand())*sin(i*2.4),.05,.035,.05)
    for(let i=0;i<4;i++)k.move(.12*cos(i*1.6),.1,.12*sin(i*1.6),i,m=>{for(const [s,c,p] of [[1,0xff5a14,3],[.6,0xffa838,7]])limb(m,glow(c,p),[[0,0,0],[.03,.25*s,0],[-.03,.48*s,0],[.01,.68*s,0]],[.03,.12*s,.08*s,.002],8,9)},(m,t)=>{m.scale.y=1+.2*sin(t*8+i*2);m.rotation.y=t+i})
    ring(3,a=>rod(g,iron(),.7*cos(a),0,.7*sin(a),0,1.5,0,.018,7))
    lathe(at(g,0,0,0,.75),iron(0x26292a),[[0,0],[.18,.02],[.22,.14],[.2,.26],[.18,.26],[.19,.14],[0,.04]],20)
    rod(g,iron(),0,1,0,0,1.5,0,.006,5)
    k.block(0,0,1.4,1.4,1.4)
    k.sound('fire',0,0)
    for(const [x,z,turn] of [[-1.7,.6,PI/2-.2],[.5,1.8,.2],[1.3,-1.4,.9]] as const){
      const p=at(g,x,z,turn)
      rod(p,paint(0x5a4632,.95,0,0,'bark'),-.65,.21,0,.65,.21,0,.2,14)
      for(const s of [-1,1])rod(p,timber(0xa8824a),s*.65,.21,0,s*.655,.21,0,.18,14)
      k.block(x,z,turn>1.2?.45:1.2,turn>1.2?1.3:.8,.4)
    }
    bulbs({g},-W+.2,-D+.4,W-.2,D-.4,3.9,[0xffa838])
    bulbs({g},W-.2,-D+.4,-W+.2,D-.4,3.9,[0xffb850])
    lantern(g,-1.2,2.5,-1.6,4.6,amber,.2,16)
    lantern(g,1.5,2.6,1.4,4.6,amber,.2,16)
    k.lamp(0,0,{kind:'hang',y:4,tone:'gold',power:1.2,steady:true})
    note(k,3,['這裡的琥珀會發光，\n因為裡面還有一點時間。','The amber glows because\nthere is still some time in it.'],1.5)
    flag(at(g,W-.05,1.9,-PI/2),1,.7,2.4)
  }},
  {id:'tavern',zh:'沒有打烊的酒吧',en:'The Bar Without Last Orders',w:3,d:2,h:3.6,light:'none',look:['legend','boards','dusk'],build(k){
    const {g,W,D}=k, wood=timber(0x4a2616), rail0=brass()
    k.line(timber(0x3a1f14),1.2)
    // Bottles before a mirror, lit from underneath.
    box(g,paint(0x5a6a6a,.06,.9),0,2.05,-D+.05,5.4,1.5,.02)
    for(const y of [1.35,1.8,2.25]){
      box(g,wood,0,y-.03,-D+.24,5.6,.05,.3)
      box(g,glow(0xffa850,5),0,y-.004,-D+.12,5.4,.012,.04)
      for(let i=0;i<24;i++){
        const h=.2+.07*((i*7)%3), c=[0x2f5a34,0x8a4a1c,0xb8862a,0x7a1f1c,0xc9c2a8,0x23405e][(i*5+y*20|0)%6], x=-2.6+i*.226
        rod(g,paint(c,.1,0,.25),x,y,-D+.26,x,y+h*.65,-D+.26,.042,10)
        rod(g,paint(c,.1,0,.25),x,y+h*.65,-D+.26,x,y+h,-D+.26,.016,8)
      }
    }
    slab(g,wood,0,.54,-1.5,6,1.08,.6,.03)
    for(let i=0;i<8;i++)box(g,timber(0x5e3320),-2.62+i*.75,.55,-1.18,.62,.8,.03)
    slab(g,timber(0x7a4524),0,1.1,-1.45,6.3,.07,.8,.03)
    rod(g,rail0,-3,.2,-1.02,3,.2,-1.02,.025)
    k.block(0,-1.5,6.3,.9,1.15)
    for(let i=0;i<6;i++)set(k,-2.5+i,-.55,0,p=>stool(p,0x5a1c14,.78),.36,.36,.78)
    for(const x of [-.35,-.1,.15]){rod(g,rail0,x,1.13,-1.6,x,1.42,-1.6,.018);rod(g,wood,x,1.42,-1.6,x,1.6,-1.6,.025)}
    for(const [x,c] of [[-1.9,0xc98a2a],[1.4,0x7a1f1c],[1.9,0xc98a2a]] as const){
      rod(g,paint(c,.1,0),x,1.14,-1.25,x,1.25,-1.25,.035,12)
      rod(g,paint(0xf0e8d4,.7,0),x,1.25,-1.25,x,1.275,-1.25,.036,12)
    }
    // Round tables, a small stage and a piano nobody admits to playing.
    for(const [x,z] of [[-3.6,1.2],[3.5,.9]] as const){
      set(k,x,z,0,p=>{rod(p,iron(),0,0,0,0,.03,0,.28,24);rod(p,iron(),0,0,0,0,.72,0,.04);rod(p,wood,0,.72,0,0,.76,0,.42,28);candle(p,.05,.76,.02);rod(p,paint(0x7a1f1c,.1,0),-.18,.76,.1,-.18,.88,.1,.032,12)},.8,.8,.8)
      for(const a of [.6,2.7,4.6])set(k,x+.85*cos(a),z+.85*sin(a),-a-PI/2,p=>plainChair(p,0x4a2616),.42,.42,.9)
      k.lamp(x,z,{kind:'hang',y:2.3,tone:'gold',power:1,steady:true})
    }
    set(k,4.9,2.9,-2.4,p=>{
      slab(p,paint(0x1c1210,.2,.1,0,'wood'),0,.62,-.1,1.45,1.24,.5,.03)
      slab(p,paint(0x1c1210,.2,.1,0,'wood'),0,.7,.25,1.45,.08,.32,.02)
      for(let i=0;i<26;i++)box(p,paint(0xe9e4d6,.3,0),-.65+i*.052,.75,.28,.048,.02,.22)
      for(let i=0;i<25;i++)if(i%7!==2&&i%7!==6)box(p,dark(),-.624+i*.052,.768,.23,.026,.025,.13)
      stool(at(p,0,.8),0x5a1c14,.5)
    },1.4,1.4,1.2)
    k.sound('piano',4.9,2.9)
    glowSign(g,['營業中','OPEN'],1,.36,-W+.06,2.2,.9,'#5affc0',PI/2,6)
    glowSign(g,['最後一杯：永遠不是','LAST CALL: NEVER'],2,.34,3.9,2.75,-D+.06,'#ff5ac8',0,5)
    for(const x of [-2,0,2])k.lamp(x,-1.2,{kind:'hang',y:2.6,tone:'gold',power:.9,steady:true})
    set(k,-W+.55,-D+.6,.6,p=>barrel(p),.6,.6,.9)
    box(g,cloth(0x6a1f1c),-3.6,.008,1.2,2.4,.012,2.4)
    box(g,cloth(0x2f4a3a),3.5,.008,.9,2.4,.012,2.4)
  }},
  {id:'caravan',zh:'開不走的露營車',en:'The Caravan That Stayed',w:3,d:2,h:4,arch:true,light:'none',look:['tan','lawn','sheet'],build(k){
    const {g,D,W,rand}=k, shell=enamel(0xe6dcc2), stripe=enamel(0xc9682a)
    const p=at(g,-.6,-1.6), L=4.6, body=(z:number,w:number,mat:T.Material)=>{
      const s=new T.Shape()
      s.moveTo(-L/2+.3,.45);s.lineTo(L/2-.3,.45);s.quadraticCurveTo(L/2,.45,L/2,.9);s.quadraticCurveTo(L/2,2.45,L/2-.9,2.5);s.lineTo(-L/2+.7,2.5);s.quadraticCurveTo(-L/2,2.45,-L/2,1.2);s.quadraticCurveTo(-L/2,.45,-L/2+.3,.45)
      p.add(new T.Mesh(new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:14}).translate(0,0,z),mat))
    }
    body(-1,2,shell)
    box(p,stripe,0,1.02,1.055,L-.12,.16,.012)
    box(p,stripe,0,.82,1.055,L-.05,.06,.012)
    pane(p,-1.3,1.65,1.06,1.05,.62,0,0xffc67a,4)
    pane(p,1.45,1.65,1.06,.8,.62,0,0xffc67a,4)
    const leaf=at(p,.02,1.08,-1.9)
    slab(leaf,enamel(0xd8ccae),.34,1.42,0,.66,1.75,.05,.02)
    box(p,glow(0xffc67a,3),.36,1.42,1.052,.66,1.75,.01)
    for(const x of [-.9,.9])for(const z of [-.9,.96]){rod(p,paint(0x171614,.85,0),x,.36,z-.1,x,.36,z+.12,.34,26);rod(p,steel(),x,.36,z+.1,x,.36,z+.14,.18,20)}
    rod(p,steel(),L/2-.1,.5,0,L/2+.8,.42,0,.04)
    box(p,timber(),.36,.2,1.4,.8,.05,.45)
    box(p,timber(),.36,.1,1.4,.75,.2,.4)
    k.block(-.6,-1.6,4.75,2.25,2.6)
    // An awning, chairs on a rug, and the grass that has come up round it.
    sheet(g,paint(0xe0d4b4,.95,0,0,'cloth'),(u,v)=>[-3+u*4.4,2.62-.28*v-.05*sin(u*PI*3)**2*v,-.5+v*2.1],24,8,.012)
    for(let i=0;i<8;i++)sheet(g,cloth(0xc9682a),(u,v)=>[-3+(i+.25+u*.5)*.55,2.63-.28*v-.05*sin((i+.25+u*.5)/8*PI*3)**2*v,-.5+v*2.1],4,8,.014)
    for(const x of [-2.95,1.35])rod(g,steel(),x,0,1.55,x,2.35,1.55,.02)
    box(g,cloth(0x3e5566),-1.4,.05,.95,2.6,.012,1.4)
    for(const [x,t] of [[-2.1,.4],[-.7,-.4]] as const)set(k,x,1,t,q=>foldingChair(q,0xa8552a),.45,.45,.8)
    set(k,-1.4,.85,0,q=>{rod(q,steel(),0,0,0,0,.44,0,.02);rod(q,enamel(0xe9e4d6),0,.44,0,0,.47,0,.26,24);mug(q,-.08,.47,.05,0xb5342a);mug(q,.1,.47,-.03,0x3e5566)},.4,.4,.5)
    set(k,2.9,1.2,.4,q=>{lathe(q,iron(0x26292a),[[.02,.6],[.2,.62],[.27,.74],[.27,.78],[.25,.78],[.2,.66],[0,.64]],22);ring(3,a=>rod(q,iron(),.12*cos(a),.64,.12*sin(a),.28*cos(a),0,.28*sin(a),.012,6));for(let i=0;i<8;i++)ball(q,glow(0xff6a20,14),.15*cos(i*2.4)*(i/8),.72,.15*sin(i*2.4)*(i/8),.035,.025,.035)},.55,.55,.8)
    k.sound('fire',2.9,1.2)
    for(const [x,z,s] of [[4.6,-2.4,2],[-5,-2.6,1.7],[-5.1,1.9,1.1]] as const)set(k,x,z,0,q=>plant(q,s,rand),.5,.5,1)
    bulbs({g},-W+.2,2.8,W-.2,-.2,3.2,[0xffc98a,0xff8a6a,0x8ad0ff])
    bulbs({g},-W+.2,-.2,W-.2,2.8,3.3,[0xffc98a,0x8affb0])
    k.lamp(-.8,.6,{kind:'hang',y:3.4,tone:'gold',power:1.3,steady:true})
    k.lamp(3.8,.4,{kind:'hang',y:3.4,tone:'gold',power:1,steady:true})
    sign(at(g,4.3,D-.03,PI),['第 1 號營位\n已住：41 年','PITCH 1\nTaken: 41 years'],.9,.42,0,1.6,0,{bg:'#4a5a34',fg:'#f0ead2'})
    cat(at(g,-3.4,.7,.6),0xb8742a)
  }},
  {id:'bookvan',zh:'貨車書店',en:'The Lorry Bookshop',w:2,d:3,h:4.2,light:'none',doors:[['f',0]],look:['white','boards','sheet'],build(k){
    const {g,W,D,rand}=k
    truck(at(g,1.7,-5.2,0))
    k.block(1.7,-2.5,2.4,5.5,2.8)
    // Its goods: shelves against every wall, and piles on the floor.
    for(const z of [-4.6,-2.4,-.2,2])set(k,-W+.24,z,PI/2,p=>shelf(p,2,2.5,rand,'books'),.36,2,2.4)
    for(const x of [-1.9])set(k,x,-D+.24,0,p=>shelf(p,1.8,2.5,rand,'books'),1.8,.36,2.4)
    set(k,2.7,D-.3,PI,p=>shelf(p,1.8,2.1,rand,'books'),1.8,.4,2.2)
    for(let n=0;n<14;n++){
      const x=n<7?-.4+.55*(n%4)*rand():1+2.4*rand(), z=n<7?-4.8+.6*n:1.2+.5*rand(), m=3+Math.floor(rand()*9)
      if(n<7&&n>2)continue
      for(let i=0;i<m;i++)box(g,paint([0x7a2a22,0x23405e,0x2f4f34,0xb8862a,0x5a3a4a,0xd8ccb0][Math.floor(rand()*6)],.8,0,0,'card'),x,.02+i*.042,z,.19,.04,.27,0,rand()*.6)
    }
    k.block(2.2,1.45,2.6,.8,.5)
    // Up from the tail, a ramp of planks and a lamp to read by.
    set(k,1.1,3.2,-.7,p=>{
      cushion(p,cloth(0x8a4a2a),0,.4,0,.85,.24,.8)
      cushion(p,cloth(0x8a4a2a),0,.85,-.36,.85,.75,.2,-.15)
      for(const s of [-1,1])cushion(p,cloth(0x7a3e22),s*.47,.55,.02,.18,.42,.8)
      box(p,paint(0xd8ccb0,.8,0,0,'card'),.05,.55,.1,.3,.03,.22,.1,.3)
    },1.1,1,.9)
    set(k,2.2,3.5,0,p=>floorLamp(p,1.55,12,0xffc070),.3,.3,1.5)
    box(g,cloth(0x5a2a2a),.4,.01,2.6,3.4,.014,2.6)
    box(g,cloth(0xb08a5a),.4,.012,2.6,3,.014,2.2)
    cat(at(g,.1,2.2,1),0xe0d8c8)
    for(const z of [-4,-1,2])lantern(g,-.6,2.9,z,4.2,0xffd8a0,.17,16)
    k.lamp(1.6,2.6,{kind:'hang',y:3.4,tone:'gold',power:1.4,steady:true})
    k.lamp(-1,-3,{kind:'hang',y:3.4,tone:'gold',power:1,steady:true})
    sign(at(g,1.7,-.42),['看完請放回\n任何一層樓','Return books to\nany storey'],1.3,.5,.95,2.05,1.25-1.2,{bg:'#23405e',fg:'#f0ead2'})
    note(k,4.4,['每本書的最後一頁\n都是同一張地圖。','The last page of every book\nis the same map.'],1.2,1.7,'l')
  }},
  {id:'school',zh:'紅十字小學堂',en:'The Red Cross School',w:3,d:2,h:3.4,light:'none',look:['pale','boards','white'],build(k){
    const {g,W,D}=k
    k.line(paint(0x7fae9a,.6,0,0,'plastic'),1)
    // The board, still with today's lesson.
    picture(g,3.6,1.25,0,1.75,-D+.04,(c,w,h)=>{
      c.fillStyle='#23382f';c.fillRect(0,0,w,h)
      c.fillStyle='#ffffff14'
      for(let i=0;i<14;i++)c.fillRect((i*97)%w,(i*53)%h,w*.3,h*.04)
      c.fillStyle=c.strokeStyle='#eef2e8';c.lineWidth=h*.012
      c.font=`${h*.13}px sans-serif`;c.textBaseline='top'
      ;['1. 不要跑','2. 停電時不要出聲','3. 微笑的不是朋友'].forEach((t,i)=>c.fillText(t,w*.05,h*(.12+i*.24)))
      c.font=`${h*.08}px sans-serif`
      ;['Do not run','Keep quiet in the dark','Whatever smiles is no friend'].forEach((t,i)=>c.fillText(t,w*.075,h*(.25+i*.24)))
      c.strokeRect(w*.62,h*.18,w*.3,h*.55)
      for(let i=1;i<4;i++){c.beginPath();c.moveTo(w*.62,h*(.18+i*.1375));c.lineTo(w*.92,h*(.18+i*.1375));c.stroke()}
      c.beginPath();c.arc(w*.77,h*.85,h*.07,0,7);c.stroke()
      c.beginPath();c.arc(w*.77,h*.85,h*.035,.3,2.8);c.stroke()
    })
    box(g,timber(),0,1.1,-D+.08,3.7,.05,.1)
    set(k,-2.9,-2.4,.3,p=>{table(p,1.3,.65);mug(p,.4,.76,0);for(let i=0;i<4;i++)box(p,paint([0xb5342a,0x23405e,0xb8862a,0x2f4f34][i],.8,0,0,'card'),-.3,.78+i*.035,0,.2,.033,.27,0,i*.2);ball(p,paint(0xb5231a,.3,0),0,.8,.12,.045,.042,.045)},1.3,.9,.8)
    // Twelve desks for one and a half people's worth of legs.
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=-3.3+i*2.2, z=-.4+j*1.7
      if(i===1&&j===1)continue
      set(k,x,z,PI,p=>{
        slab(p,timber(0xb08a5a),0,.6,0,.62,.035,.44,.01)
        for(const s of [-1,1])for(const q of [-1,1])rod(p,iron(0x3e6a5a),s*.27,0,q*.18,s*.27,.59,q*.18,.013)
        slab(p,timber(0xb08a5a),0,.36,-.5,.34,.03,.32,.01)
        slab(p,timber(0xb08a5a),0,.62,-.65,.34,.2,.025,.01,-.1)
        for(const s of [-1,1]){rod(p,iron(0x3e6a5a),s*.15,0,-.36,s*.15,.36,-.38,.011);rod(p,iron(0x3e6a5a),s*.15,0,-.64,s*.15,.7,-.65,.011)}
        box(p,paint(0xf0ead6,.9,0,0,'card'),.05,.622,0,.2,.006,.28,0,.2)
        rod(p,paint(0xe0b030,.6,0),-.17,.625,.02,-.05,.625,.1,.005,6)
      },.66,1.2,.6)
    }
    // Drawings in a row, all of the same tall figure.
    for(let n=0;n<7;n++)picture(at(g,-W+.03,-2.6+n*.84,PI/2),.62,.46,0,1.6+.05*(n%2),0,(c,w,h)=>{
      c.fillStyle=['#f4efe0','#eef0f4','#f6ecd8'][n%3];c.fillRect(0,0,w,h)
      c.lineCap='round';c.lineWidth=h*.025
      c.fillStyle='#6a9a4a';c.fillRect(0,h*.82,w,h*.18)
      c.strokeStyle=['#c0392b','#2a5a8a','#8a5a2a'][n%3];c.strokeRect(w*.12,h*.5,w*.26,h*.32)
      c.beginPath();c.moveTo(w*.08,h*.5);c.lineTo(w*.25,h*.3);c.lineTo(w*.42,h*.5);c.stroke()
      c.strokeStyle='#111';c.lineWidth=h*.03;const x=w*(.55+.05*n)
      c.beginPath();c.moveTo(x,h*.2);c.lineTo(x,h*.62);c.lineTo(x-w*.04,h*.88);c.moveTo(x,h*.62);c.lineTo(x+w*.04,h*.88);c.moveTo(x-w*.09,h*.6);c.lineTo(x,h*.3);c.lineTo(x+w*.09,h*.6);c.stroke()
      c.fillStyle='#111';c.beginPath();c.arc(x,h*.16,h*.07,0,7);c.fill()
      c.fillStyle='#e9b92a';c.beginPath();c.arc(w*.9,h*.14,h*.09,0,7);c.fill()
    })
    set(k,W-.35,-2.2,-PI/2,p=>shelf(p,1.6,1.4,k.rand,'books'),.42,1.6,1.4)
    set(k,W-.55,1.2,-PI/2,p=>{for(let i=0;i<3;i++)cushion(p,cloth([0xb5342a,0x3e7a9a,0xe0b030][i]),-.7+i*.7,.12,0,.6,.2,.6)},.7,2.1,.3)
    for(const x of [-4,-1.4,1.4,4])for(const z of [-1.4,1.8])k.lamp(x,z,{kind:'batten',y:3.33,power:1.1,steady:x<0})
    // The bunting.
    for(let i=0;i<22;i++){const x=-W+.3+i*.52, m=new T.Mesh(new T.CircleGeometry(.13,3).rotateZ(-PI/2),paint([0xb5342a,0xe0b030,0x3e7a9a,0x5a8a4a][i%4],.95,0,0,'cloth'));m.material.side=T.DoubleSide;m.position.set(x,2.95-.12*sin(PI*((i%7)/6)),.6);g.add(m)}
    box(g,paint(0xe9e4d6,.6,0),W-.03,2.4,3,.03,.6,.6)
    for(const [a,b] of [[.42,.13],[.13,.42]])box(g,paint(0xb5231a,.6,0),W-.05,2.4,3,.03,a,b)
  }},
  {id:'beach',zh:'停車場沙灘',en:'Car Park Beach',w:3,d:3,h:4.6,arch:true,light:'none',look:['sky','sand','sheet'],build(k){
    const {g,W,D,rand}=k
    // A painted horizon and a sun on a chain.
    picture(g,2*W-.1,3.6,0,2,-D+.03,(c,w,h)=>{
      const s=c.createLinearGradient(0,0,0,h*.62)
      s.addColorStop(0,'#5a9ad0');s.addColorStop(1,'#f6d9b0')
      c.fillStyle=s;c.fillRect(0,0,w,h)
      const m=c.createLinearGradient(0,h*.6,0,h)
      m.addColorStop(0,'#2a7a9a');m.addColorStop(1,'#7ad0c8')
      c.fillStyle=m;c.fillRect(0,h*.6,w,h*.4)
      c.fillStyle='#ffffff60'
      for(let i=0;i<60;i++)c.fillRect((i*173)%w,h*(.62+.36*((i*37)%100)/100),w*(.02+.04*((i*7)%5)/5),h*.006)
      c.fillStyle='#ffffffb0'
      for(let i=0;i<9;i++){const x=w*((i*.13)%1),y=h*(.1+.05*(i%4));for(let q=0;q<4;q++){c.beginPath();c.ellipse(x+q*w*.02,y,w*.025,h*.022,0,0,7);c.fill()}}
      c.fillStyle='#8a5a3a';c.fillRect(w*.72,h*.56,w*.012,h*.05)
      c.fillStyle='#f4efe0';c.beginPath();c.moveTo(w*.732,h*.36);c.lineTo(w*.732,h*.55);c.lineTo(w*.78,h*.55);c.fill()
    })
    ball(g,glow(0xffe0a0,20),2.6,3.3,-3.6,.62,.62,.62)
    rod(g,dark(),2.6,3.9,-3.6,2.6,4.6,-3.6,.01,4)
    k.water(-W,W,-D,-3.4)
    // Foam where the wave has stopped.
    for(let i=0;i<34;i++)ball(g,paint(0xf4f4ee,.9,0),-W+.2+i*.34,.03,-3.4+.18*sin(i*.9),.24,.04,.14)
    const umbrella=(x:number,z:number,a:number,b:number)=>{
      const p=at(g,x,z)
      p.rotation.z=.12
      rod(p,enamel(0xe9e4d6),0,0,0,0,2.3,0,.022)
      ring(12,(q,i)=>sheet(p,cloth(i%2?a:b),(u,v)=>{const w=q+u*PI/6;return [1.35*v*cos(w),2.3-.5*v*v,1.35*v*sin(w)]},4,8,.012))
      k.block(x,z,.2,.2,2)
    }
    const lounger=(x:number,z:number,turn:number,c:number)=>{
      const p=at(g,x,z,turn)
      for(const s of [-.3,.3])rod(p,timber(),s,.3,-.9,s,.3,.9,.025)
      for(const [a,b] of [[-.7,-.3],[-.7,.3],[.7,-.3],[.7,.3]])rod(p,timber(),b,0,a,b,.3,a,.022)
      cushion(p,cloth(c),0,.36,.25,.62,.09,1.35)
      cushion(p,cloth(c),0,.58,-.66,.62,.09,.72,.65)
      k.block(x,z,.75,1.9,.5)
    }
    umbrella(-2.9,.2,0xc9402a,0xf0e8d4)
    umbrella(3.2,1,0x2a7a9a,0xf0e8d4)
    lounger(-3.7,.5,.12,0xe0a030)
    lounger(-2,.5,-.1,0xd9607a)
    lounger(3.9,1.4,-.2,0x5a9a8a)
    // A sand castle, a ball, a bucket and footprints that go in.
    const sand=paint(0xd0ae74,1,0,0,'stone'), s=at(g,.9,-1.6,.3)
    slab(s,sand,0,.12,0,1.3,.24,1.3,.05)
    for(const a of [-.5,.5])for(const b of [-.5,.5]){rod(s,sand,a,0,b,a,.55,b,.17,16);const m=new T.Mesh(new T.ConeGeometry(.2,.26,16),sand);m.position.set(a,.68,b);s.add(m)}
    slab(s,sand,0,.42,0,.6,.5,.6,.03)
    rod(s,timber(),0,.65,0,0,1.05,0,.008);box(s,paint(0xb5231a,.9,0,0,'cloth'),.1,.98,0,.2,.13,.006)
    k.block(.9,-1.6,1.5,1.5,.6)
    bucket(at(g,2.1,-1.9),0xc9302a)
    ball(g,enamel(0xf0e8d4),-.6,.3,2.4,.3,.3,.3)
    ring(3,a=>{const m=torus(g,enamel(0xc9302a),-.6,.3,2.4,.298,.025,false);m.rotation.y=a/2})
    for(let i=0;i<8;i++)for(const q of [-1,1])slab(g,paint(0x9a7c4c,1,0,0,'stone'),-.4+q*.1,.012,2+(-i*.62)+q*.15,.09,.012,.22,.004)
    for(let i=0;i<50;i++)ball(g,paint([0xe9e0cc,0xd8a890,0xc0b0a0][i%3],.5,0),(rand()*2-1)*W*.95,.015,-3+rand()*8,.03,.018,.04)
    set(k,-4.9,3.9,.7,p=>{box(p,timber(0x7a5a36),0,.55,0,1.8,1.1,.6);box(p,timber(0xa8824a),0,1.12,0,2,.05,.8);for(const s of [-.9,.9])rod(p,timber(),s,0,.35,s,2.5,.35,.035);for(let i=0;i<26;i++)rod(p,paint(0xb09a5a,.95,0,0,'cloth'),-1.1+i*.088,2.5,.5-(i%3)*.2,-1.1+i*.088,2.05-.1*(i%2),.75-(i%3)*.1,.02,5);for(let i=0;i<5;i++)jar(p,-.7+i*.3,1.15,0,[0xe9a030,0xd9607a,0x5ab0a0][i%3],.2,.045,.6)},1.8,1.8,1.2)
    // It is as warm as it looks.
    thermometer(at(g,W-.02,2.6,-PI/2,1.9),'34 °C')
    for(const [x,z] of [[-3,-1],[3,-1],[-3,3],[3,3.6]])k.lamp(x,z,{kind:'box',y:4.3,tone:'warm',power:2.2,steady:true})
    k.sound('drip',0,-4)
    k.sound('bird',3,-4)
  }},
  {id:'umbrellas',zh:'傘的雲',en:'A Cloud of Umbrellas',w:3,d:2,h:4.8,arch:true,light:'none',doors:[['f',1],['b',1]],look:['white','slab','white'],build(k){
    const {g,W,D,rand}=k, tones=[0xb5342a,0xe0a030,0x3e7a9a,0x5a9a6a,0xd9607a,0x7a5a9a,0xe9e0c8]
    let n=0
    for(let x=-W+.8;x<W-.3;x+=1.18)for(let z=-D+.8;z<D-.3;z+=1.16){
      const c=tones[n++%7], y=3+.55*rand(), p=at(g,x+(rand()-.5)*.25,z+(rand()-.5)*.25,rand()*6,y)
      p.rotation.x=(rand()-.5)*.5
      p.rotation.z=(rand()-.5)*.5
      const mat=paint(c,.8,0,.5,'cloth')
      ring(8,a=>sheet(p,mat,(u,v)=>{const w=a+u*PI/4;return [.62*v*cos(w),.34-.32*v*v-.04*v*sin(PI*u),.62*v*sin(w)]},4,6,.008))
      rod(p,dark(),0,-.4,0,0,.42,0,.01,6)
      limb(p,timber(0x5a3420),[[0,-.4,0],[0,-.5,0],[.05,-.55,0],[.09,-.48,0]],[.014,.015,.015,.013],7,10)
      rod(g,dark(),x,y+.3,z,x,4.8,z,.004,4)
    }
    // A few have come down and stand open on the floor.
    for(const [x,z,c,a] of [[-1.9,-.9,0x3e7a9a,.4],[1.7,-2.3,0xe0a030,2.2],[-3.9,-1.2,0xd9607a,4],[4.3,.6,0x5a9a6a,1.1]] as const)set(k,x,z,a,q=>{
      const p=at(q,0,0,0,.47)
      p.rotation.x=1.05
      const mat=paint(c,.8,0,.12,'cloth')
      ring(8,b=>sheet(p,mat,(u,v)=>{const w=b+u*PI/4;return [.72*v*cos(w),.37-.36*v*v-.05*v*sin(PI*u),.72*v*sin(w)]},4,6,.008))
      rod(p,dark(),0,-.5,0,0,.45,0,.011,6)
    },1.3,1.1,.9)
    // It has begun to drip through the holes, on to a row of buckets.
    for(const [x,z,c] of [[-3.6,.8,0x2c4a63],[3.4,-1,0x8a3b2a],[2.8,2,0x2f5a3a]] as const){
      set(k,x,z,0,p=>bucket(p,c),.36,.36,.3)
      k.sound('drip',x,z)
    }
    set(k,-W+.5,-2.4,PI/2,p=>{rod(p,iron(),0,0,0,0,.6,0,.2,20);for(let i=0;i<6;i++){const a=i*1.05;rod(p,cloth(tones[i]),.1*cos(a),.1,.1*sin(a),.2*cos(a),.95,.2*sin(a),.03,8);limb(p,timber(0x5a3420),[[.2*cos(a),.95,.2*sin(a)],[.22*cos(a),1.05,.22*sin(a)],[.3*cos(a),1.07,.3*sin(a)]],[.012,.013,.012],6,8)}},.5,.5,1)
    for(const x of [-4,-1.3,1.3,4])for(const z of [-2,2])k.lamp(x,z,{kind:'hang',y:4.7,power:2.4,tone:'warm',steady:true})
    set(k,W-.5,1.5,-PI/2,p=>bench(p,1.8),.6,1.8,.8)
    note(k,-3.4,['室內不下雨。\n我們還是撐著。','It never rains indoors.\nWe keep them open anyway.'],1.4)
  }},
  {id:'organ',zh:'管線管風琴',en:'The Pipe Organ',w:3,d:3,h:8,arch:true,light:'none',look:['brick','dark','dusk'],build(k){
    const {g,W,D}=k, metals=[brass(),steel(),paint(0x9a6a44,.4,.7),rust()]
    // Whatever ran along the walls has been bent upright and given a mouth.
    for(let i=0;i<27;i++){
      const x=-5.2+i*.4, q=Math.abs(i-13)/13, h=6.6-3.4*q+.5*((i*5)%3), r=.1+.07*(1-q)+.02*(i%2)
      const m=metals[i%4]
      rod(g,m,x,1.6,-D+.75,x,h,-D+.75,r,18)
      const foot=new T.Mesh(new T.CylinderGeometry(r,r*.4,.5,18),m)
      foot.position.set(x,1.36,-D+.75)
      g.add(foot)
      box(g,dark(),x,1.86,-D+.75+r*.93,r*1.1,.09,.05)
      torus(g,m,x,h,-D+.75,r,.02)
      if(i%3===1)rod(g,metals[(i+1)%4],x+.2,.9,-D+.4,x+.2,h*.92,-D+.4,r*.7,14)
    }
    for(const s of [-1,1])for(let i=0;i<6;i++)limb(g,metals[i%4],[[s*(3+i*.35),6.8-.3*i,-D+.4],[s*(4.2+i*.2),7.4-.25*i,-D+.9],[s*(5+.08*i),6.4-.3*i,-3+i*.3],[s*(5.3),4.8-.35*i,-1.5+i*.6]],[.09,.09,.09,.11],10,18)
    box(g,timber(0x3a2216),0,.55,-D+.8,11,1.1,1.1)
    for(let i=0;i<14;i++)box(g,timber(0x4a2c1c),-5+i*.77,.55,-D+1.37,.6,.8,.04)
    k.block(0,-D+.75,2*W,1.3,3)
    // The console: three rows of keys and a wheel for each stop.
    set(k,0,-2.7,0,p=>{
      slab(p,timber(0x4a2c1c),0,.5,0,2,1,.8,.03)
      box(p,timber(0x5a3624),0,1.25,-.35,2,.7,.12)
      for(let r=0;r<3;r++)for(let i=0;i<34;i++){
        box(p,paint(0xe9e2cf,.3,0),-.85+i*.052,1.03+r*.09,.26-r*.17,.047,.03,.16)
        if(i%7!==2&&i%7!==6)box(p,dark(),-.824+i*.052,1.055+r*.09,.22-r*.17,.025,.03,.09)
      }
      for(const s of [-1,1])for(let i=0;i<4;i++)valve(at(p,s*(.68+.2*(i>>1)),-.3,0,1.38+i%2*.24),.09)
      for(let i=0;i<5;i++)gauge(at(p,-.4+i*.2,-.29,0,1.45),.4+i*.6,.075)
      bench(at(p,0,.95,PI),1.1)
    },2.2,1.1,1.3)
    k.block(0,-1.8,1.1,.6,.8)
    k.sound('piano',0,-4)
    k.sound('gurgle',0,-5)
    for(const x of [-4.2,4.2])for(const z of [0,2.4])set(k,x,z,PI,p=>bench(p,2),2,.6,.8)
    for(const x of [-2,2])candle(g,x*.4,1.62,-3.05,.2)
    for(const [x,z] of [[-3.4,-2.6],[3.4,-2.6]])k.lamp(x,z,{kind:'hang',y:5,tone:'gold',power:2.6,steady:true})
    k.lamp(0,2,{kind:'hang',y:3.6,tone:'gold',power:1.6,steady:true})
    for(const s of [-1,1])for(let i=0;i<3;i++)box(g,glow(0xffa850,14),s*(1.8+i*1.4),1.15,-D+1.5,.5,.05,.05)
    note(k,1.5,['夜裡自己會響。\n是水錘，他們說。','It plays by itself at night.\nWater hammer, they say.'],1.5,1.7,'r')
  }},
  {id:'baths',zh:'鍋爐澡堂',en:'The Boiler Bath-House',w:3,d:3,h:3.8,light:'none',look:['tiles','tilefloor','white'],build(k){
    const {g,W,D}=k, tile=paint(0x8fb8b4,.2,0,0,'plastic'), rim=paint(0xe4e4da,.25,0,0,'plastic')
    // A pool sunk behind a tiled rim, steaming.
    const x0=-4.2,x1=2.2,z0=-4.6,z1=-.6
    for(const [x,z,w,d] of [[(x0+x1)/2,z0,x1-x0+.5,.5],[(x0+x1)/2,z1,x1-x0+.5,.5],[x0,(z0+z1)/2,.5,z1-z0],[x1,(z0+z1)/2,.5,z1-z0]]){
      slab(g,rim,x,.28,z,w,.56,d,.05)
      k.block(x,z,w,d,.6)
    }
    k.block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.5)
    const water=new T.MeshStandardMaterial({color:0x2a8a86,emissive:0x2a9a90,emissiveIntensity:.16,roughness:.05,metalness:0})
    water.userData.finish='water'
    box(g,water,(x0+x1)/2,.24,(z0+z1)/2,x1-x0,.44,z1-z0)
    for(let i=0;i<4;i++)ball(g,enamel(0xe9b92a),-3+i*1.4,.5,-1.6-.5*(i%3),.07,.055,.09),ball(g,enamel(0xe9b92a),-3+i*1.4,.585,-1.56-.5*(i%3),.045,.045,.045)
    // The mural of a mountain none of them had seen.
    picture(g,2*W-.2,1.9,0,2.75,-D+.03,(c,w,h)=>{
      const s=c.createLinearGradient(0,0,0,h)
      s.addColorStop(0,'#4a90c0');s.addColorStop(1,'#d8ece8')
      c.fillStyle=s;c.fillRect(0,0,w,h)
      c.fillStyle='#3a5a8a';c.beginPath();c.moveTo(w*.2,h);c.quadraticCurveTo(w*.42,h*.62,w*.47,h*.16);c.lineTo(w*.53,h*.16);c.quadraticCurveTo(w*.58,h*.62,w*.8,h);c.fill()
      c.fillStyle='#f2f4f0';c.beginPath();c.moveTo(w*.445,h*.38);c.lineTo(w*.47,h*.16);c.lineTo(w*.53,h*.16);c.lineTo(w*.555,h*.38);c.lineTo(w*.53,h*.32);c.lineTo(w*.515,h*.42);c.lineTo(w*.495,h*.33);c.lineTo(w*.47,h*.44);c.fill()
      c.fillStyle='#2f6a4a';for(let i=0;i<26;i++){c.beginPath();c.ellipse(w*i/25,h*.99,w*.035,h*(.12+.05*(i%3)),0,0,7);c.fill()}
      c.strokeStyle='#ffffff30';c.lineWidth=2;for(let x=0;x<w;x+=h*.11){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=h*.11){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    })
    // Two boilers that keep it at forty degrees, and the pipes to it.
    for(const z of [-4.2,-2.4]){
      rod(g,paint(0x8a4a2a,.55,.4,0,'metal'),4.7,0,z,4.7,2,z,.62,30)
      ball(g,paint(0x8a4a2a,.55,.4,0,'metal'),4.7,2,z,.62,.3,.62)
      for(const y of [.3,1,1.7])torus(g,steel(),4.7,y,z,.63,.025)
      rod(g,dark(),4.06,.6,z,4.1,.6,z,.22,20)
      rod(g,glow(0xff7a20,9),4.04,.6,z,4.07,.6,z,.17,20)
      gauge(at(g,4.06,z,-PI/2,1.4),1.4,.12)
      rod(g,steel(),4.7,2.2,z,4.7,3.8,z,.1,12)
      k.block(4.7,z,1.3,1.3,2.3)
    }
    limb(g,brass(),[[4.1,.3,-3.3],[3,.25,-3.3],[2.7,.8,-3.3],[2.1,.85,-3.3],[1.85,.6,-3.3]],[.07,.07,.07,.07,.07],10,22)
    k.sound('fire',4.3,-3)
    k.sound('drip',-1,-2.6)
    // Stools, basins, taps along the wall, and yellow buckets.
    for(let i=0;i<5;i++){
      const z=.6+i*.95, p=at(g,-W+.03,z,PI/2)
      box(p,rim,0,.62,.12,.8,.06,.24)
      rod(p,brass(),0,.85,0,0,.85,.16,.02);rod(p,brass(),0,.86,.16,0,.78,.17,.018)
      box(p,paint(0x6a7a7a,.05,.9),0,1.35,.01,.45,.55,.015)
      set(k,-W+.8,z,0,q=>{slab(q,enamel(0xe0b030),0,.24,0,.32,.05,.26,.02);for(const s of [-1,1])box(q,enamel(0xe0b030),s*.13,.11,0,.03,.22,.22)},.35,.35,.3)
      if(i%2)bucket(at(g,-W+.55,z+.4),0xe0b030)
    }
    set(k,4.6,3.2,-PI/2,p=>{for(let r=0;r<4;r++)for(let i=0;i<5;i++){box(p,timber(0xa8824a),-.8+i*.4,.3+r*.4,0,.37,.37,.35);if((r*5+i)%4)box(p,dark(),-.8+i*.4,.3+r*.4,.16,.31,.31,.04);else cushion(p,cloth([0xe9e4d6,0x3e7a9a,0xc9682a][i%3]),-.8+i*.4,.22+r*.4,.08,.28,.12,.24)}},.5,2.1,1.8)
    washing(g,0x23405e,-1.1,2.3,D-.4,1.1,.9)
    washing(g,0x23405e,.1,2.3,D-.4,1.1,.9)
    rod(g,timber(),-1.8,2.3,D-.4,.8,2.3,D-.4,.02)
    for(const [x,z] of [[-3.4,-2.6],[.6,-2.6],[-3,2.2],[2.2,2.2]])k.lamp(x,z,{kind:'hang',y:3.1,tone:'gold',power:1.5,steady:true})
    // Steam.
    for(let i=0;i<7;i++)k.move(-3.6+i*.85,.7,-2.6+.8*sin(i*2),0,m=>{const s=steam(0xe9f0ee,.26);for(let q=0;q<4;q++)ball(m,s,.2*q-.3,.25*q,.1*(q%2),.42,.3,.42)},(m,t)=>{const q=(t*.07+i*.31)%1;m.position.y=.5+1.7*q;m.scale.setScalar(.5+.9*q)})
  }},
  {id:'colony',zh:'恍閃據點與紀念牆',en:'Flicker Outpost and Its Wall of Names',w:4,d:3,h:4.4,arch:true,light:'none',doors:[['f',2],['l',1]],look:['tan','slab','sheet'],build(k){
    const {g,W,D,rand}=k
    // The wall: a name for each who was gone when the lights came back.
    slab(g,stone(0x26292a),0,1.45,-D+.3,9,2.9,.4,.03)
    k.block(0,-D+.3,9,.45,3)
    const names='林 陳 Ward 黃 Ellis 張 Okafor 王 Reyes 吳 Mori 劉 Hale 蔡 Novak 楊 Silva 許 Berg 鄭 Diaz 謝 Kim 洪 Rossi 郭 Chen 邱 Lund 曾 Costa 廖'.split(' ')
    picture(g,8.4,2.1,0,1.4,-D+.505,(c,w,h)=>{
      c.fillStyle='#26292a';c.fillRect(0,0,w,h)
      c.fillStyle='#b9a878';c.font=`${h*.047}px serif`;c.textBaseline='middle'
      for(let i=0;i<20;i++)for(let j=0;j<17;j++)c.fillText(names[(i*7+j*13)%names.length]+' '+String.fromCharCode(65+(i*3+j)%26)+'.',w*(.02+i*.049),h*(.05+j*.056))
    })
    sign(g,['二〇一六年二月一日，黑暗侵襲','1 FEBRUARY 2016 · THE DARK CAME IN'],5,.3,0,2.68,-D+.51,{bg:'#26292a',fg:'#d9c48a'})
    for(let i=0;i<40;i++)candle(g,-4.2+i*.215,0,-D+.72+.35*rand(),.06+.14*rand())
    for(let i=0;i<9;i++){const x=-3.8+i*.95;ring(5,(a,q)=>ball(g,paint([0xe9e4d6,0xd9607a,0xe0b020][(i+q)%3],.8,0),x+.08*cos(a),.14,-D+1.2+.08*sin(a),.045,.035,.045));rod(g,paint(0x4a6a3a,.8,0),x,0,-D+1.25,x,.13,-D+1.2,.03,6)}
    k.block(0,-D+1,8.8,.8,.3)
    // The outpost behind you: bunks, a radio desk, a stove, a generator of their own.
    for(const z of [.4,3])set(k,W-.62,z,0,p=>{for(const y of [0,1.05]){const b=at(p,0,0,0,y);bed(b,.85,[0x5a6a4a,0x3e5566][y?1:0])}for(const [a,b] of [[-.45,-1],[.45,-1],[-.45,1],[.45,1]])rod(p,steel(),a,0,b,a,1.9,b,.025)},1.05,2.1,1.9)
    set(k,-W+.55,3.1,PI/2,p=>{foldingTable(p,1.9,.75);slab(p,iron(0x3a443a),-.3,.95,-.1,.6,.36,.3,.02);for(let i=0;i<4;i++)rod(p,glow([0x6ad08a,0xffb040][i%2],8),-.5+i*.13,1.03,.05,-.5+i*.13,1.03,.07,.02,8);rod(p,steel(),-.55,1.1,-.2,-.55,2.3,-.2,.006,5);campLamp(p,.65,.75,0,16);mug(p,.35,.75,.15)},.8,1.9,1.3)
    set(k,-W+1.35,3.2,-PI/2,p=>foldingChair(p),.45,.45,.8)
    k.sound('static',-W+.6,3)
    set(k,1.2,3.6,.3,p=>{slab(p,iron(0xb8842a),0,.45,0,1.1,.6,.65,.05);rod(p,dark(),-.3,.45,.33,-.3,.45,.36,.2,18);box(p,dark(),.25,.5,.33,.36,.24,.02);for(const s of [-.5,.5])rod(p,dark(),s,.1,-.35,s,.1,.35,.1,14)},1.2,.8,.8)
    k.sound('engine',1.2,3.6)
    cable(g,[1.2,.4,3.3],[-3.5,.05,3.9],0,.015)
    flag(at(g,-W+.05,-.2,PI/2),1.3,.9,2.3)
    set(k,-3.2,.3,.2,p=>rack(p,2.8,rand),2.9,1.1,3.2)
    for(const [x,z] of [[-5.5,1.9],[-2.2,2.6],[2.6,1.9],[5,-1.4]])k.lamp(x,z,{kind:'hang',y:3.6,tone:'warm',power:1.7,steady:true})
    for(const x of [-3,0,3])k.lamp(x,-3.9,{kind:'hang',y:4,tone:'gold',power:1,steady:true})
    note(k,2.2,['80 人住在這裡。\n燈壞了要先喊一聲。','80 of us live here.\nCall out before you touch a lamp.'],1.3,1.7,'l')
  }},
  // ---- What one would not expect here.
  {id:'arcade',zh:'木門後的電玩廳',en:'The Arcade Behind the Wooden Door',w:2,d:3,h:3.6,light:'none',look:['dusk','carpet','dusk'],build(k){
    const {g,W,D}=k, tones=[0xff3a7a,0x3ad0ff,0xffc030,0x7aff5a,0xb05aff]
    const machine=(x:number,z:number,turn:number,n:number)=>set(k,x,z,turn,p=>{
      const c=tones[n%5], side=enamel([0x23263a,0x3a1c2a,0x1c3a34,0x3a2a14][n%4])
      for(const s of [-1,1]){
        box(p,side,s*.34,.45,-.05,.04,.9,.75)
        box(p,side,s*.34,1.3,-.15,.04,.9,.5)
        box(p,glow(c,3),s*.365,1.1,-.1,.006,1.4,.04)
      }
      box(p,side,0,.42,.27,.66,.8,.04)
      box(p,side,0,.9,.2,.66,.05,.36,.15)
      box(p,side,0,1.74,-.12,.72,.06,.6)
      box(p,side,0,.9,-.4,.66,1.75,.03)
      picture(p,.56,.46,0,1.27,.0,(q,w,h)=>{
        q.fillStyle='#05060c';q.fillRect(0,0,w,h)
        const hex='#'+c.toString(16).padStart(6,'0')
        q.fillStyle=hex
        if(n%3===0){for(let i=0;i<5;i++)for(let j=0;j<3;j++){q.fillRect(w*(.12+i*.16),h*(.15+j*.15),w*.09,h*.07);q.fillRect(w*(.14+i*.16),h*(.13+j*.15),w*.015,h*.12);q.fillRect(w*(.185+i*.16),h*(.13+j*.15),w*.015,h*.12)}q.fillStyle='#fff';q.fillRect(w*.45,h*.85,w*.1,h*.05);q.fillRect(w*.495,h*.6,w*.01,h*.1)}
        else if(n%3===1){q.strokeStyle=hex;q.lineWidth=h*.02;for(let i=0;i<5;i++){q.strokeRect(w*(.08+.09*i),h*(.08+.09*i),w*(.84-.18*i),h*(.84-.18*i))}q.fillStyle='#ffd23a';q.beginPath();q.arc(w*.28,h*.5,h*.06,.5,5.8);q.lineTo(w*.28,h*.5);q.fill()}
        else{q.fillStyle='#1a2a6a';q.fillRect(0,h*.55,w,h*.45);q.fillStyle='#333';q.beginPath();q.moveTo(w*.45,h*.55);q.lineTo(w*.55,h*.55);q.lineTo(w*.95,h);q.lineTo(w*.05,h);q.fill();q.fillStyle=hex;q.beginPath();q.arc(w*.5,h*.5,h*.18,PI,0);q.fill();q.fillStyle='#fff';for(let i=0;i<4;i++)q.fillRect(w*.49,h*(.6+i*.11),w*.02,h*.06)}
      },{glow:5,tilt:-.25})
      sign(p,[['太空','迷宮','公路'][n%3],['SPACE','MAZE','ROAD'][n%3]],.62,.17,0,1.62,.13,{bg:'#101018',fg:'#'+c.toString(16).padStart(6,'0'),glow:7})
      rod(p,steel(),-.16,.92,.22,-.16,1.04,.22,.01);ball(p,enamel(0xc01a1a),-.16,1.05,.22,.028,.028,.028)
      for(let i=0;i<3;i++)rod(p,glow(tones[(n+i)%5],3),.05+i*.09,.925,.23,.05+i*.09,.945,.23,.025,10)
      for(const s of [-.1,.1])box(p,dark(),s,.45,.295,.08,.12,.01)
    },turn%PI?.75:.72,turn%PI?.72:.75,1.8)
    for(let i=0;i<8;i++){
      machine(-W+.5,-4.6+i*1.2,PI/2,i)
      if(i!==3)machine(W-.5,-4.6+i*1.2,-PI/2,i+3)
    }
    for(const [x,z] of [[-.75,-2.6],[.0,-2.6],[.75,-2.6]])machine(x,z,0,Math.round(x*2+9))
    // The claw, full of toy robots.
    set(k,0,-5.2,0,p=>{
      slab(p,enamel(0xc9306a),0,.4,0,1.2,.8,.9,.04)
      slab(p,enamel(0xc9306a),0,1.95,0,1.2,.2,.9,.04)
      for(const a of [-.57,.57])for(const b of [-.42,.42])rod(p,steel(),a,.8,b,a,1.9,b,.02)
      for(let i=0;i<16;i++){const q=at(p,-.4+.27*(i%4),-.28+.19*(i>>2),i,.82+.06*(i%3));box(q,enamel(tones[i%5]),0,.07,0,.1,.12,.08);box(q,enamel(0xe9e4d6),0,.17,0,.08,.07,.07);for(const s of [-1,1])ball(q,glow(0x3ad0ff,3),s*.02,.175,.037,.01,.01,.006)}
      box(p,glow(0xfff0d8,14),0,1.84,0,.9,.02,.6)
      rod(p,steel(),.1,1.45,0,.1,1.84,0,.012);ring(3,a=>limb(p,steel(),[[.1,1.45,0],[.1+.1*cos(a),1.38,.1*sin(a)],[.1+.05*cos(a),1.27,.05*sin(a)]],[.012,.012,.008],6,8))
    },1.3,1,2)
    glowSign(g,['再一局','ONE MORE GAME'],2.2,.42,0,2.9,-D+.05,'#3ad0ff',0,6)
    for(const [i,c] of tones.entries())box(g,glow(c,7),0,3.5,-4.8+i*2.3,2*W-.4,.03,.04)
    for(const z of [-3.5,.3,3.8])k.lamp(0,z,{kind:'hang',y:3.4,tone:'cold',power:.4,steady:true})
    k.sound('musicbox',-W+.5,-3)
    k.sound('static',W-.5,1)
    set(k,-.2,2.2,0,p=>{slab(p,enamel(0x23263a),0,.7,0,.6,1.4,.4,.03);sign(p,['代幣\n一段記憶 = 3 枚','TOKENS\n1 memory = 3'],.5,.3,0,1.15,.21,{bg:'#101018',fg:'#ffc030',glow:4})},.65,.45,1.4)
  }},
  {id:'bowling',zh:'兩條球道',en:'Two Lanes',w:2,d:5,h:3.8,light:'none',look:['pale','boards','white'],build(k){
    const {g,D}=k, gutter=iron(0x3a3d3c)
    for(const s of [-1,1]){
      const x=s*1.45
      for(let i=0;i<9;i++)box(g,timber(i%2?0xb98a4e:0xc4975a),x-.52+(i+.5)*.1155,.03,-2.2,.113,.06,13.5)
      for(const q of [-1,1]){box(g,gutter,x+q*.66,.012,-2.2,.24,.02,13.5);rod(g,gutter,x+q*.8,.05,-8.9,x+q*.8,.05,4.5,.04,8)}
      for(let i=0;i<7;i++)box(g,dark(),x-.36+i*.12,.062,1.6-.16*Math.abs(3-i)*-1,.03,.004,.2)
      // Ten pins on the left, and three that will not go down on the right.
      let n=0
      for(let r=0;r<4;r++)for(let i=0;i<=r;i++){
        n++
        if(s>0&&![1,5,9].includes(n)){
          const m=at(g,x-.45+.1*n,-8.3+.13*(n%4),n,.12);m.rotation.z=PI/2
          pin(m)
          continue
        }
        pin(at(g,x+(i-r/2)*.26,-7.7-r*.23,0,.06))
      }
      k.block(x,-7.9,1.6,1.4,.5)
      box(g,dark(),x,.7,-D+.25,1.7,1.4,.1)
      picture(g,1.7,.95,x,2.0,-8.75,(c,w,h)=>{
        c.fillStyle='#1a2a4a';c.fillRect(0,0,w,h)
        for(let i=0;i<30;i++){c.fillStyle=['#e9b030','#d9406a','#3ad0c0'][i%3];c.beginPath();c.arc((i*89)%w,(i*61)%h,h*(.02+.03*(i%4)),0,7);c.fill()}
        c.fillStyle='#f4efe0';c.font=`bold ${h*.42}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s<0?'1':'2',w/2,h/2)
      },{glow:1.6})
      box(g,glow(0xfff0d8,16),x,1.42,-8.65,1.6,.04,.08)
    }
    function pin(p:T.Object3D){
      lathe(p,enamel(0xf0ece0),[[0,0],[.026,0],[.057,.11],[.045,.2],[.022,.27],[.032,.33],[.02,.375],[0,.38]],14)
      torus(p,enamel(0xb5231a),0,.265,0,.023,.005,true,14)
    }
    // The return, with its balls, and seats behind the foul line.
    set(k,0,5.4,0,p=>{
      slab(p,enamel(0x9a2a22),0,.35,0,.5,.7,1.5,.06)
      for(let i=0;i<5;i++){ball(p,paint([0x23405e,0x7a1f4a,0x1c1c1e,0xb5542a,0x2f5a3a][i],.08,0),0,.81,-.55+i*.27,.11,.11,.11)}
    },.5,1.5,.9)
    k.move(-1.45,.17,-1,0,m=>{ball(m,paint(0x23405e,.08,0),0,0,0,.11,.11,.11);for(const [a,b] of [[0,0],[.03,.02],[.03,-.02]])ball(m,dark(),a,.1,b,.011,.012,.011)},(m,t)=>{const q=(t*.12)%1;m.children[0].position.z=-6.6*q;m.children[0].rotation.x=0})
    for(const s of [-1,1]){
      set(k,s*3,6.6,-s*PI/2,p=>{for(let i=0;i<3;i++){slab(p,enamel([0xd96a2a,0x2a8a8a,0xe0b030][i]),-.6+i*.6,.44,0,.52,.05,.48,.03);slab(p,enamel([0xd96a2a,0x2a8a8a,0xe0b030][i]),-.6+i*.6,.76,-.24,.52,.5,.05,.03,-.15)}box(p,iron(),0,.35,0,1.9,.06,.08);for(const q of [-.8,.8])rod(p,iron(),q,0,0,q,.35,0,.03)},.7,2,.9)
    }
    set(k,-3,3.9,PI/2,p=>shelf(p,1.6,1.3,k.rand,'none'),.45,1.6,1.3)
    for(let r=0;r<3;r++)for(let i=0;i<4;i++)for(const q of [-.06,.06]){slab(g,paint([0xa02a22,0x23405e,0xe0d8c4][i%3],.5,0,0,'plastic'),-3,.2+r*.42,3.35+i*.36+q,.27,.09,.1,.03)}
    sign(at(g,0,-8.65,0),['鞋子請自備\n球會自己回來','Bring your own shoes\nThe ball comes back by itself'],1.6,.34,0,3.05,0,{bg:'#1a2a4a',fg:'#f0d890',glow:1.4})
    for(const z of [-7,-4,-1,2])for(const x of [-1.45,1.45])k.lamp(x,z,{kind:'batten',y:3.7,power:1.1,turn:PI/2,tone:'warm',steady:z>0})
    for(const x of [-2,2])k.lamp(x,6.4,{kind:'hang',y:3.2,tone:'gold',power:1.6,steady:true})
  }},
  {id:'drivein',zh:'汽車電影院',en:'The Drive-In',w:3,d:4,h:6,arch:true,light:'none',look:['dusk','worn','dusk'],build(k){
    const {g,W,D}=k
    // The screen shows the car park, a few seconds late.
    box(g,iron(),0,3.2,-D+.2,9.4,4.6,.12)
    picture(g,9,4.2,0,3.2,-D+.28,(c,w,h)=>{
      // One vanishing point; `q` is how far off a thing stands, 1 being right here.
      const X=(x:number,q:number)=>w/2+x*w/q, Y=(y:number,q:number)=>h*.46+y*h/q
      const quad=(fill:string,...p:number[][])=>{c.fillStyle=fill;c.beginPath();p.forEach(([x,y,q],i)=>c[i?'lineTo':'moveTo'](X(x,q),Y(y,q)));c.fill()}
      c.fillStyle='#8a9694';c.fillRect(0,0,w,h)
      quad('#4c5554',[-1,.6,.9],[1,.6,.9],[1,.6,14],[-1,.6,14])
      quad('#626c6a',[-1,-.5,.9],[1,-.5,.9],[1,-.5,14],[-1,-.5,14])
      for(let q=12;q>1;q-=1.1){
        const l=Math.round(70+q*6), tone=(m:number)=>`rgb(${l*m},${(l+6)*m},${(l+5)*m})`
        quad('#f2f7f4',[-.13,-.48,q],[.13,-.48,q],[.13,-.48,q*1.09],[-.13,-.48,q*1.09])
        for(const e of [-1,1]){
          quad('#c8cfca',[e*.3,.6,q],[e*.32,.6,q],[e*.8,.6,q*1.1],[e*.78,.6,q*1.1])
          // A car in every other bay, then the pillar before it.
          if(Math.round(q*3+e)%3){
            quad(tone(.42),[e*.42,.55,q],[e*.42,.38,q],[e*.5,.36,q],[e*.54,.24,q],[e*.72,.24,q],[e*.78,.36,q],[e*.86,.4,q],[e*.86,.55,q])
            quad(tone(.8),[e*.54,.34,q],[e*.56,.26,q],[e*.7,.26,q],[e*.73,.34,q])
          }
          quad(tone(.72),[e*.3,-.5,q],[e*.38,-.5,q],[e*.38,.6,q],[e*.3,.6,q])
          quad('#c9a436',[e*.3,.34,q],[e*.38,.34,q],[e*.38,.4,q],[e*.3,.4,q])
        }
      }
      // Somebody stands in it, with their back to us.
      quad('#0a0c0c',[-.035,.6,4.2],[-.05,.08,4.2],[.05,.08,4.2],[.035,.6,4.2])
      c.beginPath();c.arc(w/2,Y(0,4.2),h*.021,0,7);c.fill()
      c.fillStyle='#00000024';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
    },{glow:3.2})
    for(const s of [-4.4,4.4])rod(g,iron(),s,0,-D+.2,s,1,-D+.2,.08)
    k.block(0,-D+.25,9.4,.5,5)
    // The audience, all facing it. One has its lights on.
    for(const [x,z,c] of [[-3.6,-1,0x8e1f1c],[0,-.4,0x31506e],[3.6,-1.1,0xc9cac4],[-3.7,5,0x15171a],[3.7,4.9,0x5a6a3a]] as const){
      sedan(at(g,x,z,PI+(x*.012)),()=>-2.5,c,true)
      k.block(x,z+.3,1.9,4.6,1.5)
      set(k,x+1.35,z,0,p=>{rod(p,iron(),0,0,0,0,1.15,0,.03);slab(p,iron(0x6a7072),0,1.2,0,.2,.26,.12,.03);for(let i=0;i<4;i++)box(p,dark(),0,1.13+i*.04,.062,.14,.012,.004)},.2,.2,1.2)
    }
    k.sound('static',0,-D+1)
    k.sound('piano',0,-3)
    // Popcorn on a cart.
    set(k,1.6,6.7,PI-.5,p=>{
      slab(p,enamel(0xb5231a),0,.6,0,1,.7,.6,.04)
      for(const a of [-.45,.45])for(const b of [-.25,.25])rod(p,brass(),a,.95,b,a,1.75,b,.018)
      slab(p,enamel(0xb5231a),0,1.8,0,1.1,.12,.7,.04)
      for(let i=0;i<120;i++)ball(p,paint(i%5?0xf4e8c0:0xe0b858,.9,0),(k.rand()-.5)*.8,.97+.22*k.rand()**2,(k.rand()-.5)*.44,.03,.026,.03)
      box(p,glow(0xffd8a0,16),0,1.73,0,.7,.02,.3)
      for(const s of [-.38,.38])torus(p,iron(),s,.28,.32,.26,.02,false,24)
      sign(p,['爆米花','POPCORN'],.8,.2,0,.62,.31,{bg:'#b5231a',fg:'#f4e8c0'})
    },1.1,.8,1.8)
    for(const [x,z] of [[-5.4,2.4],[5.4,2.4],[0,2.6]])k.lamp(x,z,{kind:'hang',y:4.8,tone:'gold',power:1.7,steady:true})
    bulbs({g},-W+.2,6.6,W-.2,6.6,3.4)
  }},
  {id:'carwash',zh:'還在運轉的洗車道',en:'The Car Wash, Running',w:2,d:4,h:4.2,arch:true,light:'none',doors:[['f',0],['b',0]],look:['tiles','slab','sheet'],build(k){
    const {g,W,D}=k, blue=cloth(0x2a5ab0), red=cloth(0xb5342a)
    // The walk is on the left, behind a kerb; the lane on the right never stops.
    slab(g,stone(0xb8a848),-.2,.09,0,.18,.18,2*D-3,.03)
    rail(g,-.2,-D+1.6,-.2,D-1.6,.18,.9,enamel(0xc9a02a))
    k.block(-.2,0,.25,2*D-3,1)
    k.water(0,W,-D+1,D-1)
    sedan(at(g,1.8,.4),()=>-2.5,0xc9cac4,true)
    k.block(1.8,.2,1.9,4.7,1.5)
    const roller=(x:number,y:number,z:number,h:number,flat:boolean,mat:T.Material,speed:number)=>k.move(x,y,z,0,m=>{
      const p=new T.Group();m.add(p)
      if(flat)p.rotation.z=PI/2
      rod(p,steel(),0,-h/2,0,0,h/2,0,.05)
      for(let q=0;q<h/.16;q++)ring(9,(a,i)=>box(p,i%2?mat:cloth(0xe0a030),.3*cos(a+q*.4),-h/2+.08+q*.16,.3*sin(a+q*.4),.5,.13,.012,0,-a-q*.4,.12))
    },(m,t)=>{if(flat)m.rotation.x=t*speed;else m.rotation.y=t*speed})
    roller(.35,1.25,-3.6,2,false,blue,2.4)
    roller(3.35,1.25,-3.6,2,false,blue,-2.4)
    roller(1.85,2.35,-2.7,2.6,true,red,2)
    roller(.35,1.25,4,2,false,blue,2.4)
    roller(3.35,1.25,4,2,false,blue,-2.4)
    for(const z of [-3.6,-2.7,4]){
      for(const x of [.02,3.68])box(g,iron(0x6a7072),x,1.5,z,.12,3,.2)
      box(g,iron(0x6a7072),1.85,2.95,z,3.8,.18,.24)
    }
    // Strips of cloth to walk past, suds, and a sprinkle that never ends.
    for(let i=0;i<13;i++)sheet(g,i%2?blue:red,(u,v)=>[.15+i*.28+u*.22,2.9-1.8*v,5.6+.12*sin(v*4+i)*v],3,8,.01)
    for(let i=0;i<70;i++)ball(g,paint(0xeef4f4,.4,0),.3+3.2*k.rand(),.04+.12*k.rand(),-5+10*k.rand(),.09+.09*k.rand(),.07,.09+.08*k.rand())
    for(let i=0;i<26;i++){const x=.6+2.4*k.rand(), z=-1.6+3.6*k.rand();ball(g,paint(0xf4f8f8,.3,0),x,.95+.3*(Math.abs(z-.1)<1?1.5:0)+.02,z,.12,.05,.12)}
    k.sound('drip',1.8,-1)
    k.sound('engine',1.8,-3.4)
    sign(at(g,W-.03,1.2,-PI/2),['第一次：車\n第二次：影子\n第三次：你','1st WASH: the car\n2nd WASH: its shadow\n3rd WASH: you'],1.5,.8,0,2.3,0,{bg:'#2a5ab0',fg:'#f4f4ee'})
    for(let z=-6;z<7;z+=3){k.lamp(-2,z,{kind:'batten',y:4.1,power:1.4,turn:PI/2,tone:'cold'});k.lamp(1.9,z,{kind:'batten',y:4.1,power:1.8,turn:PI/2,tone:'cold',steady:true})}
    for(let i=0;i<6;i++)box(g,glow([0x3a9aff,0xff3a5a][i%2],7),W-.08,3.3,-6+i*2.4,.03,.06,1.6)
    set(k,-3.2,3.4,PI/2,p=>{for(const s of [-.3,.3])bucket(at(p,s,0),s<0?0x2c4a63:0x8a3b2a);cushion(p,paint(0xd9b04a,1,0,0,'cloth'),0,.08,.3,.24,.12,.16)},.5,1,.4)
  }},
  {id:'ring',zh:'白門後的擂台',en:'The Ring Behind the White Door',w:3,d:3,h:5,arch:true,light:'none',look:['block','slab','dusk'],build(k){
    const {g,W}=k, canvas=paint(0xcfc6ae,.95,0,0,'cloth')
    // A real ring, on a stage of crates, with nobody's blood on it.
    slab(g,timber(0x3a2a1c),0,.4,-.8,5.6,.8,5.6,.03)
    slab(g,canvas,0,.83,-.8,5.4,.06,5.4,.02)
    for(let i=0;i<12;i++)box(g,cloth(i%2?0x7a1f1c:0x23304a),-2.57+i*.467,.42,2.01,.44,.76,.02)
    for(const [x,z] of [[-2.5,-3.3],[2.5,-3.3],[-2.5,1.7],[2.5,1.7]]){
      const c=x*z>0?0xb5231a:0x23405e
      rod(g,steel(),x,.8,z,x,2.2,z,.05)
      for(const y of [1.25,1.6,1.95])cushion(g,enamel(c),x*.965,y,-.8+(z+.8)*.965,.22,.24,.22,0,PI/4)
    }
    for(const y of [1.25,1.6,1.95])for(const [a,b,c,d] of [[-2.5,-3.3,2.5,-3.3],[2.5,-3.3,2.5,1.7],[2.5,1.7,-2.5,1.7],[-2.5,1.7,-2.5,-3.3]])limb(g,cloth([0xb5231a,0xe9e4d6,0x23405e][Math.round((y-1.25)/.35)]),[[a,y,b],[(a+c)/2,y-.04,(b+d)/2],[c,y,d]],[.022,.022],8,10)
    k.block(0,-.8,5.7,5.7,3)
    for(const [x,z] of [[-1.7,.9],[1.8,-2.6]]){stool(at(g,x,z,0,.86),0x3a3d3c,.45);bucket(at(g,x*1.2,z+.35,0,.86),0x6a7072)}
    for(const s of [-1,1])blob(at(g,s*.25-.4,-.6,s,.95),enamel(0xb5231a),'glove',()=>[[0,0,-.06,0,.02,.06,.075,.085],[.07,.0,-.04,.075,.02,.03,.03,.03],[0,0,-.18,0,0,-.12,.05,.055]],.03,.02)
    // Lights in a square right above, chairs round about.
    for(const x of [-1.3,1.3])for(const z of [-2.1,.5])k.lamp(x,z,{kind:'box',y:4.3,tone:'warm',power:2.6,steady:true})
    for(const [x0,z0,dx,dz,turn,n] of [[-4.6,-3.4,0,.95,PI/2,6],[4.6,-3.4,0,.95,-PI/2,6],[-2.6,3.9,.95,0,PI,3],[1.6,3.9,.95,0,PI,3]] as const)for(let i=0;i<n;i++)set(k,x0+dx*i,z0+dz*i,turn+.2*(k.rand()-.5),p=>foldingChair(p,i%3?0x1c1d1e:0x5a2a22),.46,.46,.8)
    set(k,-4.9,4.6,.6,p=>{rod(p,brass(),0,1.2,0,0,1.24,0,.2,28);box(p,timber(),0,.6,0,.5,1.2,.3);rod(p,timber(),.2,1.22,.1,.35,1.28,.2,.015)},.6,.5,1.2)
    k.sound('bell',-4.9,4.6)
    k.move(4.6,3.2,3.9,0,m=>{rod(m,dark(),0,0,0,0,-.6,0,.012,5);rod(m,enamel(0x7a1f1c),0,-.6,0,0,-1.9,0,.2,20);for(const y of [-.75,-1.75])torus(m,dark(),0,y,0,.202,.02)},(m,t)=>{m.rotation.x=.06*sin(t*1.7)})
    rod(g,iron(),4.6,3.2,3.9,4.6,5,3.9,.03)
    k.block(4.6,3.9,.6,.6,2)
    poster(g,W-.03,2,-1,1.1,1.6,-PI/2,(c,w,h)=>{c.fillStyle='#e9dcb8';c.fillRect(0,0,w,h);c.fillStyle='#a3281e';c.fillRect(0,0,w,h*.2);c.fillRect(0,h*.86,w,h*.14);c.fillStyle='#24221e';c.textAlign='center';c.font=`bold ${h*.1}px sans-serif`;c.fillText('你',w*.5,h*.42);c.font=`bold ${h*.07}px sans-serif`;c.fillText('VS',w*.5,h*.54);c.font=`bold ${h*.1}px sans-serif`;c.fillText('昨天的你',w*.5,h*.7);c.fillStyle='#e9dcb8';c.font=`bold ${h*.08}px sans-serif`;c.fillText('998.2',w*.5,h*.13)})
    note(k,2.8,['規則一：不要問是誰贏了。','Rule one: do not ask who won.'],1.5)
  }},
  {id:'lostfound',zh:'失物招領處',en:'Lost Property',w:3,d:2,h:4,light:'none',look:['pale','slab','white'],build(k){
    const {g,W,D,rand}=k
    slab(g,timber(0x7a5a3a),0,.52,.2,8,1.04,.55,.02)
    slab(g,timber(0x9a7448),0,1.07,.2,8.3,.06,.72,.02)
    k.block(0,.2,8.3,.72,1.1)
    // Behind it, everything.
    for(let s=0;s<4;s++)set(k,-4.2+s*2.8,-D+.4,0,p=>{
      for(const y of [.15,.85,1.55,2.25,2.95])box(p,iron(0x5a6a6c),0,y,0,2.6,.04,.6)
      for(const x of [-1.28,1.28])for(const z of [-.27,.27])box(p,iron(0x3e4a4c),x,1.6,z,.05,3.2,.05)
      for(let r=0;r<4;r++)for(let i=0;i<6;i++){
        const x=-1.05+i*.42, y=.17+r*.7, n=(s*31+r*7+i*3)%9, q=at(p,x,0,(rand()-.5)*.6,y)
        if(n===0)slab(q,paint([0x5a3420,0x3e5566,0x7a2a22][i%3],.6,0,0,'cloth'),0,.17,0,.38,.3,.18,.03),limb(q,dark(),[[-.08,.32,0],[0,.38,0],[.08,.32,0]],[.012,.012],6,8)
        if(n===1)for(const u of [-.08,.08])slab(q,paint(0x2a2018,.4,0),u,.05,0,.1,.09,.26,.03)
        if(n===2){lathe(q,cloth(0x4a4a44),[[.19,.0],[.2,.015],[.11,.03],[.1,.14],[0,.15]],20)}
        if(n===3){ball(q,enamel([0xc9302a,0xe9b030,0x3a7ab0][i%3]),0,.13,0,.13,.13,.13)}
        if(n===4)for(let u=0;u<4;u++)box(q,paint([0x7a2a22,0x23405e,0x2f4f34,0xb8862a][u],.8,0,0,'card'),0,.02+u*.04,0,.2,.036,.28,0,u*.2)
        if(n===5){rod(q,cloth(0x23405e),-.18,.05,0,.2,.05,.02,.035,8);limb(q,timber(),[[.2,.05,.02],[.27,.05,.02],[.28,.1,.02]],[.012,.012,.012],6,6)}
        if(n===6){limb(q,enamel(0x26262a),[[-.1,.12,0],[0,.2,0],[.1,.12,0]],[.012,.012],6,10);for(const u of [-1,1])ball(q,enamel(0x26262a),u*.1,.09,0,.03,.05,.05)}
        if(n===7)jar(q,0,0,0,0xd8c8a0,.22,.06)
        if(n===8)carton(q,.34,.26,.34)
        box(q,paint(0xe9dcb0,.9,0,0,'card'),.1,.02,.24,.07,.1,.003,-.2)
      }
    },2.7,.7,3)
    // The counter: a bell, the ledger, a pair of glasses, and a hand's print in the dust.
    rod(g,brass(),-1.2,1.1,.3,-1.2,1.12,.3,.055,18);ball(g,brass(),-1.2,1.12,.3,.045,.035,.045)
    box(g,paint(0xf0ead6,.9,0,0,'card'),.3,1.115,.25,.62,.03,.4);box(g,paint(0x5a2a22,.8,0,0,'card'),.3,1.1,.25,.68,.012,.46)
    sign(at(g,.3,.25,0,1.133),['姓名','NAME'],.2,.06,-.18,0,.13,{tilt:-PI/2,bg:'#f0ead6'})
    for(const s of [-1,1])torus(g,dark(),2.2+s*.045,1.11,.3,.036,.004)
    campLamp(g,3.4,1.1,.2,14)
    set(k,2.6,-1.1,PI,p=>woodenStool(p),.4,.4,.6)
    function woodenStool(p:T.Object3D){slab(p,timber(0x6b4327),0,.6,0,.36,.05,.36,.03);for(const a of [-.13,.13])for(const b of [-.13,.13])rod(p,timber(0x6b4327),a*1.2,0,b*1.2,a,.58,b,.02,8)}
    sign(g,['失物招領\n遺失的人請往左','LOST PROPERTY\nLost persons to the left'],3,.62,0,3.4,.2,{bg:'#23405e',fg:'#f0ead2',glow:1.3})
    for(const s of [-1.4,1.4])rod(g,dark(),s,3.7,.18,s,4,.18,.01,4)
    for(const [x,t] of [[-4.6,.3],[-3.7,-.1],[4.4,-.3]] as const)set(k,x,2.8,PI+t,p=>plainChair(p,0x7a5a36),.45,.45,.9)
    set(k,-W+.4,-1.2,PI/2,p=>mannequin(p,0xb09a7a),.5,.5,1.7)
    sign(at(g,-W+.68,-1.2,PI/2),['無人認領\n1997','UNCLAIMED\n1997'],.24,.16,0,1.2,0)
    for(const x of [-4,0,4])for(const z of [-1.9,1.9])k.lamp(x,z,{kind:'batten',y:3.9,power:1.5,tone:'warm',steady:!x})
  }},
  {id:'toll',zh:'付不完的收費站',en:'The Endless Toll',w:4,d:2,h:4.2,arch:true,light:'none',doors:[['f',1],['b',1],['f',2],['b',2]],look:['concrete','worn','sheet'],build(k){
    const {g,D}=k
    for(const [n,x] of [[0,-5.4],[1,0],[2,5.4]]){
      slab(g,stone(0x9a9a92),x,.08,0,1.7,.16,6.4,.06)
      hazardTape(g,x-.88,-3.2,x-.88,3.2,.08)
      hazardTape(g,x+.88,-3.2,x+.88,3.2,.08)
      const p=at(g,x,.2)
      slab(p,enamel(0xc9a02a),0,.65,0,1.3,1,2,.05)
      for(const a of [-.6,.6])for(const b of [-.92,.92])box(p,iron(0x3e4a4c),a,1.75,b,.08,1.3,.08)
      for(const s of [-1,1])box(p,new T.MeshStandardMaterial({color:0x9ab8b8,roughness:.08,transparent:true,opacity:.22,metalness:0}),s*.62,1.75,0,.02,1.2,1.76)
      slab(p,enamel(0xc9a02a),0,2.48,0,1.7,.18,2.5,.05)
      box(p,glow(0xfff0d8,15),0,2.37,0,.4,.03,1)
      box(p,iron(0x3e4a4c),0,1.18,-.4,1.1,.06,.7)
      stool(at(p,0,.4,0,.15),0x3a3d3c,.75)
      sign(p,[['應付：1 年','應付：11 年','應付：111 年'][n],['DUE: 1 YEAR','DUE: 11 YEARS','DUE: 111 YEARS'][n]],1.2,.24,0,2.75,1.2,{bg:'#0c0a08',fg:'#ff5030',glow:6})
      for(const [z,s] of [[2.4,1],[-2.4,-1]])slab(g,enamel(0xc9a02a),x,.5,z+s*.3,.6,.7,.6,.1)
      k.block(x,0,1.75,6.4,2.4)
    }
    // Barriers, striped. One goes up and down for nobody.
    const arm=(m:T.Object3D,s:number)=>{for(let i=0;i<7;i++)box(m,enamel(i%2?0xb5231a:0xe9e4d6),s*(.25+i*.36),0,0,.36,.1,.05)}
    for(const [x,s] of [[.0,1],[5.4,-1]] as const){
      const X=x+s*1.02
      set(k,X,1.6,0,p=>slab(p,iron(0xc9a02a),0,.5,0,.24,1,.24,.03),.26,.26,1)
      if(x)k.move(X,.95,1.6,0,m=>arm(m,s),(m,t)=>{m.rotation.z=s*Math.max(0,1.25*sin(t*.45))})
      else{const p=at(g,X,1.6,0,.95);p.rotation.z=1.25;arm(p,1)}
    }
    sedan(at(g,-2.7,-1.1),()=>-2.5,0x7a2a26,true)
    k.block(-2.7,-1.2,1.95,4.7,1.5)
    for(const x of [2.7,-2.7])for(const s of [-1,1])for(let i=0;i<5;i++)box(g,paint(0xd9d8d0,.75,0,0,'stone'),x+s*1.5,.003,-3+i*1.5,.1,.005,.8)
    for(const [x,z] of [[1.7,-3],[3.7,3.1]])cone(at(g,x,z))
    for(const x of [-2.7,2.7]){
      box(g,dark(),x,3.6,D-.5,1.2,.5,.12)
      const ok=x>0
      for(const [a,b] of ok?[[-.12,.06],[.08,0]]:[[0,0],[0,0]])box(g,glow(ok?0x3aff7a:0xff3a2a,9),x+a,3.6+(ok?b-.03:0),D-.43,ok?.1:.42,ok?.3:.07,.02,0,0,ok?(a<0?.7:-.6):.785+(b?PI/2:0))
      if(!ok)box(g,glow(0xff3a2a,9),x,3.6,D-.43,.42,.07,.02,0,0,-.785)
    }
    for(const x of [-7,-2.7,2.7,7])for(const z of [-2.4,2.4])k.lamp(x,z,{kind:'batten',y:4.1,power:1.4,tone:'cold'})
    k.sound('tick',5.4,1.6)
  }},
  {id:'rain',zh:'室內雨',en:'Rain, Indoors',w:3,d:2,h:4.4,arch:true,light:'none',look:['concrete','slab','dusk'],build(k){
    const {g,W,D,rand}=k
    k.water(-W+.6,W-.6,-D+.3,1.9)
    const drop=new T.MeshStandardMaterial({color:0xb8d0d8,emissive:0x8ab0c0,emissiveIntensity:.35,transparent:true,opacity:.35,roughness:.1,metalness:0,depthWrite:false})
    // Three curtains of it that fall one through another.
    for(let n=0;n<3;n++)k.move(0,0,0,0,m=>{for(let i=0;i<110;i++){const x=(rand()*2-1)*(W-.9), z=-D+.5+rand()*5, y=rand()*4.4;for(const o of [0,4.4])box(m,drop,x,y+o,z,.006,.22,.006)}},(m,t)=>{m.position.y=-((t*(4.6+n*.7)+n*1.4)%4.4)})
    for(let i=0;i<9;i++)k.move((rand()*2-1)*(W-1.2),.05,-D+.8+rand()*4.4,0,m=>{torus(m,drop,0,0,0,.3,.008,true,24)},(m,t)=>{const q=(t*.9+i*.37)%1;m.scale.set(q*1.1+.05,1,q*1.1+.05)})
    // A tiled roof of sheet to stand under, with a chair and a lamp.
    set(k,3.9,-1.7,-.5,p=>{
      for(const a of [-1,1])for(const b of [-.8,.8])rod(p,timber(),a,0,b,a,2.2+.2*(b<0?1:0),b,.04)
      for(let i=0;i<12;i++)rod(p,rust(),-1.25+i*.227,2.45,-1,-1.25+i*.227,2.2,1.1,.07,8)
      bench(at(p,0,-.3),1.6)
      lantern(p,.6,1.8,.2,2.3,0xffc070,.13,20)
    },2.2,2,1)
    // A street lamp, a lost umbrella, and frogs' worth of leaves.
    limb(g,iron(0x26292a),[[-3.4,0,-1.6],[-3.4,2.8,-1.6],[-3.2,3.3,-1.6],[-2.6,3.4,-1.6]],[.06,.045,.04,.03],10,18)
    ball(g,glow(0xffcf90,22),-2.5,3.24,-1.6,.17,.15,.17)
    k.block(-3.4,-1.6,.3,.3,3)
    const u=at(g,-.8,-.6,.6,.35)
    u.rotation.z=2.2
    ring(8,a=>sheet(u,cloth(0x9a2a22),(q,v)=>{const w=a+q*PI/4;return [.6*v*cos(w),.3-.3*v*v,.6*v*sin(w)]},4,6,.008))
    rod(u,dark(),0,-.45,0,0,.32,0,.01,6)
    for(let i=0;i<5;i++){const s=stone(0x7d7a70);slab(g,s,-1.6+i*.95,.07,.9-(i%2)*.4,.65,.14,.55,.06,0,i)}
    for(const [x,z] of [[-2,-1],[1,-2],[2,1]])k.sound('drip',x,z)
    k.sound('wind',0,-2)
    k.lamp(2,2.6,{kind:'hang',y:3.6,tone:'cold',power:1.6,steady:true})
    k.lamp(-1,-2.6,{kind:'hang',y:4.2,tone:'cold',power:1.6})
    note(k,-3.8,['氣象：雨。\n已連續 9,125 天。','WEATHER: rain.\nDay 9,125.'],1.3,1.7,'r')
  }},
  {id:'thread',zh:'阿里阿德涅的線',en:'Ariadne’s Thread',w:2,d:2,h:3.6,light:'none',look:['tan','boards','white'],build(k){
    const {g,W,D,rand}=k, yarn=[0xb5231a,0xc9402a,0x9a1c1c]
    // Every wall is a map of pins, joined by red wool that runs right across the room.
    const spots:[number,number,number][]=[]
    for(let i=0;i<34;i++){
      const side=i%4, a=(rand()*2-1)*(W-.3), y=.7+rand()*2.5
      if(side===3&&Math.abs(a)<1.1)continue
      spots.push(side===0?[a,y,-D+.06]:side===1?[-W+.06,y,a]:side===2?[W-.06,y,a]:[a,Math.max(2.3,y),D-.06])
    }
    for(const [i,[x,y,z]] of spots.entries()){
      ball(g,steel(),x,y,z,.02,.02,.02)
      const [a,b,c]=spots[(i*7+5)%spots.length], low=b<2.1&&y<2.1&&(Math.hypot(a-x,c-z)>4)
      cable(g,[x,y,z],[a,low?2.2:b,c],.06,.004,yarn[i%3])
      if(i%2)sign(at(g,x*.995,z*.995,z<-D+.1?0:x<-W+.1?PI/2:x>W-.1?-PI/2:PI),[`第 ${1000+i*29} 層`,`Storey ${1000+i*29}`],.3,.12,0,y-.12,.0,{written:true})
    }
    // The one who winds it has just gone out.
    set(k,-1.4,-1.7,.5,p=>{sofa(p,1.3,0x5a6a5a)},1.4,1.1,.9)
    set(k,.3,-2.3,0,p=>{
      // A spinning wheel.
      torus(p,timber(0x6b4327),0,.85,0,.42,.03,false,32).rotation.y=PI/2
      for(let i=0;i<8;i++)rod(p,timber(0x6b4327),0,.85,0,0,.85+.42*sin(i*PI/4),.42*cos(i*PI/4),.012,6)
      slab(p,timber(0x6b4327),0,.4,.1,.26,.05,1.1,.02)
      for(const [a,b] of [[-.1,-.4],[.1,-.4],[0,.55]])rod(p,timber(0x6b4327),a,.4,b,a*2,0,b*1.2,.02,8)
    },.5,1.1,1.2)
    for(let i=0;i<26;i++){const x=1.2+1.9*rand(), z=-3+2.6*rand(), r=.09+.08*rand();ball(g,cloth([0xb5231a,0xc9402a,0xe0a030,0x3e7a9a,0xe9e0cc][i%5]),x,r+(i%5===0?.18:0),z,r,r,r);for(let q=0;q<2;q++)torus(g,cloth([0xb5231a,0xc9402a,0xe0a030,0x3e7a9a,0xe9e0cc][i%5]),x,r+(i%5===0?.18:0),z,r*1.005,.006,q>0,18).rotation.y=q+i}
    k.block(2.2,-1.8,2.2,2.6,.3)
    set(k,2.9,1.6,-PI/2,p=>{table(p,1.2,.6);campLamp(p,.35,.76,0,16);cushion(p,cloth(0xb5231a),-.2,.82,0,.42,.1,.36);for(const s of [-.03,.03])rod(p,timber(),-.3+s,.86,-.15,-.05+s*3,.88,.2,.006,5)},.65,1.2,1)
    cat(at(g,-1.2,.5,2),0x26221e)
    limb(g,cloth(0xb5231a),[[-1.2,.02,.6],[-.4,.02,1.2],[.2,.02,2.2],[-.1,.02,3.6]],[.008,.008],6,30)
    for(const [x,z] of [[-1.5,-1],[1.5,-1],[0,1.8]])k.lamp(x,z,{kind:'hang',y:3.1,tone:'gold',power:1.1,steady:true})
  }},
  {id:'icebox',zh:'結霜的金屬門',en:'Behind the Frosted Door',w:2,d:3,h:4,light:'none',look:['frost','frost','frost'],build(k){
    const {g,W,D,rand}=k, ice=paint(0xbfe0ee,.12,.05,.06,'plastic'), snowy=paint(0xeef4f8,.9,0,0,'stone')
    // Racks of what should have been kept cold, and has been.
    for(const [x,z] of [[-W+.6,-3.2],[-W+.6,1.4],[W-.6,-3.2],[W-.6,1.4]])set(k,x,z,x<0?PI/2:-PI/2,p=>rack(p,4,rand),1.1,4.2,3.2)
    for(let i=0;i<120;i++){const s=i%2?-1:1, z=-5.6+11*rand();if(Math.abs(z+.9)<.35)continue;const y=[.2,1.36,2.46][i%3];ball(g,snowy,s*(W-.4-.5*rand()),y+.42*rand(),z,.12+.12*rand(),.05,.12+.1*rand())}
    const icicle=(x:number,y:number,z:number,l:number)=>{const m=new T.Mesh(new T.ConeGeometry(.018+.02*l,l,7),ice);m.rotation.x=PI;m.position.set(x,y-l/2,z);g.add(m)}
    for(let i=0;i<150;i++)icicle((rand()*2-1)*W,4,(rand()*2-1)*D,.15+.55*rand()**2)
    for(let i=0;i<60;i++){const s=i%2?-1:1;icicle(s*(W-1.12),[1.24,2.34][i%4>1?1:0],-5.2+.18*i%10.4,.06+.16*rand())}
    // In the middle, a block of clear ice with something of ours in it.
    set(k,0,-3.6,.2,p=>{
      const clear=new T.MeshStandardMaterial({color:0xbfe4f0,roughness:.06,metalness:0,transparent:true,opacity:.3})
      slab(p,clear,0,1.15,0,1.3,2,1.1,.08)
      slab(p,timber(0x5a4630),0,.08,0,1.6,.16,1.3,.02)
      const m=at(p,0,0,.3,.3)
      mannequin(m,0x6a7a84)
      for(let i=0;i<16;i++)box(p,ice,(rand()-.5)*1.1,.3+1.7*rand(),(rand()-.5)*.9,.2*rand(),.008,.25*rand(),rand(),rand()*3,rand())
    },1.7,1.5,2.2)
    for(let i=0;i<24;i++){const a=rand()*6.28, r=.9+rand()*.7;ball(g,snowy,r*cos(a),.02,-3.6+r*sin(a),.3*rand()+.1,.08,.25)}
    set(k,.6,.9,.4,p=>{for(let i=0;i<4;i++){rod(p,steel(),-.5+.33*i,.0,0,-.5+.33*i,1.1,0,.12,18);ball(p,steel(),-.5+.33*i,1.1,0,.12,.09,.12);ball(p,snowy,-.5+.33*i,1.17,0,.1,.05,.1)}sign(p,['固態氮\n勿觸摸','SOLID NITROGEN\nDO NOT TOUCH'],.7,.26,0,.62,.13,{bg:'#d9e4ea',fg:'#1a3a5a'})},1.4,.4,1.2)
    thermometer(at(g,0,-D+.02,0,2.5),'−159 °C')
    box(g,glow(0x9ad8ff,3),0,.02,-D+.3,2*W,.02,.1)
    for(const z of [-4,-.8,2.4,4.8])k.lamp(0,z,{kind:'batten',y:3.9,power:1.5,tone:'cold',turn:PI/2,steady:z<0})
    k.sound('wind',0,-3)
  }},
  {id:'moths',zh:'死亡飛蛾的燈室',en:'The Moth Lamp',w:2,d:2,h:4.4,light:'none',look:['tan','worn','dusk'],build(k){
    const {g,W,D,rand}=k, wing=paint(0xb8a07a,.98,0,.15,'fur'), eye=paint(0x3a2418,.9,0,0,'fur')
    const moth=(m:T.Object3D,s:number)=>{
      for(const e of [-1,1]){
        sheet(m,wing,(u,v)=>[e*s*(.06+u*(.9-.25*v)),.02*s*sin(u*3),s*(-.45*v+.28*u+.12*sin(v*6)*u)],8,6,.006)
        ball(m,eye,e*s*.55,.03*s,-.05*s,s*.09,.008,s*.09)
      }
      ball(m,paint(0x8a7452,.98,0,0,'fur'),0,.02*s,-.05*s,s*.08,s*.08,s*.3)
      for(const e of [-1,1])limb(m,paint(0x5a4632,.9,0,0,'fur'),[[0,.04*s,.2*s],[e*.1*s,.1*s,.36*s],[e*.2*s,.08*s,.44*s]],[.008*s,.02*s,.004*s],5,8)
    }
    // The only lamp worth having, and what sits round it with its wings spread.
    rod(g,iron(),0,0,0,0,2.6,0,.05);ball(g,glow(0xfff0c8,60),0,2.85,0,.24,.24,.24);torus(g,iron(),0,2.62,0,.18,.03)
    rod(g,iron(),0,0,0,0,.05,0,.32,24)
    k.block(0,0,.7,.7,2.6)
    for(let i=0;i<30;i++){
      const side=i%3, a=(rand()*2-1)*(W-.5), y=1+rand()*3, s=.2+.35*rand(), p=at(g,side===0?a:side===1?-W+.03:W-.03,side===0?-D+.03:a,side===0?0:side===1?PI/2:-PI/2,y)
      const q=new T.Group();q.rotation.set(PI/2,0,(rand()-.5)*1.4,'ZXY');p.add(q);moth(q,s)
    }
    for(let i=0;i<8;i++)k.move(0,2.8,0,0,m=>{const q=at(m,.8+.12*i,0,0,.2*sin(i*2));moth(q,.16+.07*(i%3))},(m,t)=>{m.rotation.set(.35*sin(t*.7+i),t*(1.1+.17*i)*(i%2?1:-1)+i,.3*cos(t*.9+i*2));m.children[0].scale.x=.35+.65*Math.abs(sin(t*9+i))})
    // The largest rests on the ceiling. It is as wide as a door is high.
    const big=at(g,-1.6,-1.7,.7,4.3);big.rotation.x=PI;moth(big,1.25)
    for(let i=0;i<90;i++)box(g,paint(0xb8a07a,.98,0,0,'fur'),(rand()*2-1)*W*.95,.006,(rand()*2-1)*D*.95,.05,.004,.09,0,rand()*6)
    set(k,-W+.5,2.4,PI/2,p=>{cushion(p,cloth(0x8a7452),0,.25,0,1,.45,.6);for(let i=0;i<14;i++)ball(p,paint(0xe0d4b4,.8,0),-.4+rand()*.8,.5,-.2+rand()*.4,.035,.03,.05)},.7,1.1,.5)
    note(k,1.8,['不要帶手電筒進來。','Do not bring a torch in here.'],1.3)
  }},
  // ---- What it is better to keep out of.
  {id:'shreds',zh:'碎紙基地',en:'The Paper Shred Base',w:4,d:3,h:4,arch:true,light:'none',doors:[['f',0],['r',1]],look:['white','slab','white'],build(k){
    const {g,W,D,rand}=k, film=new T.MeshStandardMaterial({color:0xd8e4e0,roughness:.2,metalness:0,transparent:true,opacity:.24,side:T.DoubleSide}), frame=enamel(0xd8d8d0), yel=enamel(0xd9b020)
    // A tunnel of film on hoops through the closed ward.
    const x0=-4.6,x1=4.4,z=-1.6
    for(let i=0;i<=8;i++){const x=x0+(x1-x0)*i/8;limb(g,frame,[[x,0,z-1.1],[x,1.7,z-1.1],[x,2.4,z-.6],[x,2.55,z],[x,2.4,z+.6],[x,1.7,z+1.1],[x,0,z+1.1]],[.025,.025],8,26)}
    sheet(g,film,(u,v)=>{const a=v*PI;return [x0+(x1-x0)*u,2.56*sin(a)**.55,z-1.12*cos(a)]},24,18,.004)
    for(const s of [-1.12,1.12])k.block((x0+x1)/2,z+s,x1-x0,.1,2.4)
    // Beds under film, and paper that has come out of everything.
    for(const [x,zz] of [[-3,-4.6],[-.4,-4.6],[2.2,-4.6],[4.8,-4.6]])set(k,x,zz,0,p=>{cot(p,0xd8dcd6);sheet(p,film,(u,v)=>[(u-.5)*1.1,.5+1.3*sin(PI*v)**.5,(v-.5)*2.1],10,12,.004);rod(p,steel(),.6,0,-.8,.6,1.9,-.8,.012);slab(p,paint(0xd8b8a8,.2,0),.6,1.7,-.8,.12,.24,.05,.02)},1.2,2.1,1)
    for(let i=0;i<900;i++){const a=rand(), X=(rand()*2-1)*W*.97, Z=a<.6?1+rand()*4.4:(rand()*2-1)*D*.97;box(g,paint([0xe9e6da,0xd8d4c4,0xf2efe4][i%3],.95,0,0,'card'),X,.006+.012*rand(),Z,.008+.006*rand(),.003,.14+.16*rand(),.05*rand(),rand()*6)}
    for(const [x,zz,r] of [[-6,-3.6,1],[6.4,3.8,1.2],[-1.6,4.7,.8]] as const){for(let i=0;i<260;i++){const a=rand()*6.28,q=r*Math.sqrt(rand());box(g,paint([0xe9e6da,0xd8d4c4,0xf2efe4][i%3],.95,0,0,'card'),x+q*cos(a),.02+(r-q)*.75*rand()+.02,zz+q*sin(a),.012,.004,.2,rand()-.5,rand()*6,rand()-.5)}ball(g,paint(0xd8d4c4,.95,0,0,'card'),x,0,zz,r*.75,r*.5,r*.75);k.block(x,zz,r*1.3,r*1.3,.6)}
    set(k,.8,2.6,.2,p=>{slab(p,iron(0x3e4a4c),0,.5,0,.8,1,.5,.03);box(p,dark(),0,1.005,0,.6,.01,.03);for(let i=0;i<30;i++)box(p,paint(0xe9e6da,.95,0,0,'card'),-.3+i*.02,.35+.1*rand(),.27,.008,.6,.004,.1*rand())},.9,.6,1)
    // Suits on their pegs, one of them filled.
    for(let i=0;i<4;i++){
      const p=at(g,-W+.2,1.2+i*1.1,PI/2)
      blob(at(p,0,0,0,i===2?0:.25),yel,'suit',()=>[[0,1.5,.12,0,1.66,.1,.14,.15],[0,.95,.1,0,1.3,.1,.17,.2],...both([.17,1.34,.1,.27,.86,.12,.075,.055],[.09,.9,.1,.11,.14,.12,.1,.075])],.05,.035)
      ball(p,paint(0x1c2422,.08,.2),0,i===2?1.6:1.85,.235,.09,.07,.04)
      if(i===2)for(const s of [-1,1])ball(p,dark(),s*.11,.05,.17,.07,.05,.13)
      else rod(p,steel(),0,2,.0,0,2,.12,.012)
    }
    k.block(-W+.3,2.85,.6,4.2,2)
    for(const [x,t] of [[-6.4,0],[7.2,.4]] as const)hoarding(at(g,x*.9,.4,PI/2+t),1.6)
    for(const zz of [-3.1,.2])hazardTape(g,-4.6,zz-.0,4.6,zz,.08)
    sign(at(g,5.5,D-.03,PI),['K.R.O.　封閉中\n紙張會記得你','K.R.O. · CLOSED\nThe paper remembers you'],1.8,.6,0,1.9,0,{bg:'#d9b020',fg:'#1c1a14'})
    for(const x of [-6,-2,2,6])for(const zz of [-4.4,2.6])k.lamp(x,zz,{kind:'batten',y:3.9,power:1.5,tone:'cold',on:!(x===2&&zz>0)})
    for(const x of [-3,1,4])k.lamp(x,z,{kind:'batten',y:3.9,power:1.1,tone:'cold',steady:true})
    k.sound('static',.8,2.6)
  }},
  {id:'puddles',zh:'假水窪田',en:'Field of False Puddles',w:3,d:4,h:3.6,arch:true,light:'none',doors:[['f',1],['b',1]],look:['concrete','slab','sheet'],build(k){
    const {g}=k
    // They look the same as any other. The planks are where somebody has checked.
    for(const [x,z,r] of [[-3.9,-5.4,1],[-3.6,-1.4,1.2],[-4,3.2,1.05],[3.8,-4.4,1.15],[3.9,.2,1],[3.6,4.6,1.2],[-1.9,1.1,.75],[2,-2.2,.7],[-2.1,5.6,.7],[1.9,2.9,.7],[-1.8,-3.8,.65]])k.pit(x,z,r)
    const path=[[0,-7.4],[.1,-5.6],[.25,-3.8],[-.2,-2],[.1,0],[.1,1.7],[-.2,3.5],[0,5.3],[0,7.2]]
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1], [c,d]=path[i], l=Math.hypot(c-a,d-b)
      for(const s of [-1,0,1])box(g,timber([0xa08055,0x8f7048,0xb09062][s+1]),(a+c)/2+s*.27,.02,(b+d)/2,.25,.035,l+.06,0,Math.atan2(c-a,d-b))
      for(const s of [-1,1]){rod(g,steel(),a+s*.62,0,b,a+s*.62,.85,b,.014);cable(g,[a+s*.62,.82,b],[c+s*.62,.82,d],.05,.008,0xd9602a)}
    }
    // Real ones among them, so that one cannot tell; a chalk ring round each that has been tried.
    for(const [x,z,r] of [[-5,.9,.6],[5,-2.2,.55],[5,2.4,.5],[-5.1,-3.4,.5]])k.water(x-r,x+r,z-r*.8,z+r*.8)
    for(const [x,z] of [[-2.5,-6.3],[2.8,1.7],[-2.8,4.4]])cone(at(g,x,z))
    limb(g,cloth(0xb09a6a),[[1.35,.9,-1],[1.6,.3,-1.6],[2,.0,-2.2]],[.02,.02],7,14)
    slab(g,paint(0x3a4a3a,.9,0,0,'cloth'),-3.0,.2,1.8,.4,.38,.24,.06)
    sign(at(g,1.3,6.3,PI-.2),['水窪不會眨眼','PUDDLES DO NOT BLINK'],1.1,.34,0,1.1,0,{bg:'#c39a28',fg:'#24221e'})
    rod(g,steel(),1.3,0,6.33,1.3,1.2,6.33,.02);k.block(1.3,6.33,.2,.2,1.2)
    for(const [x,z] of [[-3,-5],[3,-3],[-3,0],[3,2],[-3,4.4],[0,-6.4],[0,6.4]])k.lamp(x,z,{kind:'batten',y:3.5,power:1.1,tone:'cold',on:x!==3||z<0})
    k.sound('gurgle',-3.6,-1.4)
    k.sound('gurgle',3.6,4.6)
  }},
  {id:'collapse',zh:'坍塌的搜救現場',en:'The Collapse',w:4,d:3,h:6,arch:true,light:'none',doors:[['f',0],['l',1]],look:['concrete','worn','dusk'],build(k){
    const {g,rand}=k, slabs=stone(0x8d8f88)
    // Two storeys' worth of slab, leaning on each other.
    for(const [x,y,z,w,d,a,b,c] of [[3.6,1.3,-2.6,5.4,4.6,.32,.2,.26],[4.6,2.6,-3,4.6,4,.42,-.3,-.18],[2.2,.6,-4,4,2.6,-.2,.5,.12],[6,.9,.2,3,2.8,.1,.9,-.35],[5.6,3.9,-4.2,3.6,3,.75,.1,.1]]){
      const p=at(g,x,z);p.position.y=y;p.rotation.set(a,b,c)
      box(p,slabs,0,0,0,w,.24,d)
      rebar(at(p,-w/2,0,-PI/2),rand,8)
      rebar(at(p,0,d/2),rand,9)
    }
    for(let i=0;i<130;i++){const x=.6+7*rand(), z=-5.6+7.6*rand(), s=.15+.6*rand()**2;slab(g,stone([0x8d8f88,0x7a7c76,0xa09f96][i%3]),x,s*.3+(x>3&&z<-1?.8*rand():0),z,s,s*.7,s*.9,.04,rand()*3,rand()*3,rand())}
    k.block(4.7,-2,6.6,6.8,3)
    // One car under it, its lamps still on.
    sedan(at(g,1.8,.9,-.5),()=>-2.5,0x23405e,true)
    k.block(1.5,.6,2.9,4,1.4)
    // The rescuers' side: props, a red-crossed tent, a list on a board.
    for(const [x,z] of [[1.1,-3.6],[1.1,-1.8],[3.9,1.9]]){rod(g,iron(0xc9682a),x,0,z,x,3.2,z,.05);box(g,timber(),x,3.25,z,1,.12,.3);box(g,steel(),x,.02,z,.2,.03,.2);k.block(x,z,.2,.2,3)}
    set(k,-5.4,-3.6,PI/2-.3,p=>{sheet(p,paint(0xe9e6da,.95,0,.2,'cloth'),(u,v)=>[(u*2-1)*1.7,2.1*(1-Math.abs(u*2-1)**1.6)+.02,(v-.5)*2.6],24,10,.012);for(const s of [-1,1])for(const [a,b] of [[.5,.16],[.16,.5]])box(p,paint(0xb5231a,.9,0,0,'cloth'),s*.95,1.32,.2,.03,a,b,0,0,s*.72)},3,3.4,2)
    for(const z of [-.9,.4])set(k,-3.2,z-2.2,.1,p=>{cot(p,0xb5542a);cushion(p,cloth(0xc9c2b0),0,.5,.1,.6,.14,1.5)},.8,2,.6)
    set(k,-6.9,2.6,PI/2,p=>{for(const s of [-.5,.5])rod(p,timber(),s,0,0,s,1.9,-.1,.025);sign(p,['救出：43\n還在裡面：聽得到聲音','BROUGHT OUT: 43\nSTILL INSIDE: we can hear them'],1.3,.85,0,1.4,.02,{bg:'#23382f',fg:'#eef2e8',written:false})},.5,1.2,1.8)
    for(const [x,z,t] of [[-1.4,-1.8,1.2],[-.8,3.4,2.4]])set(k,x,z,t,p=>worklight(p),.7,.7,1.8)
    k.lamp(-1.2,-1.8,{kind:'hang',y:2.6,tone:'warm',power:1.6,steady:true})
    for(const [x,z] of [[-3.6,3.6],[.8,4.4]])hoarding(at(g,x,z,.1),2),k.block(x,z,2,.4,1)
    for(const x of [-5,-1])k.lamp(x,1,{kind:'batten',y:5.6,power:2.4,tone:'cold'})
    // Dust that has not settled, and light down through the hole it left.
    box(g,glow(0xcfe0ee,5),4.6,5.93,-2.4,3,.05,2.6)
    for(let i=0;i<9;i++)rebar(at(g,3.2+i*.35,-1.05+.1*sin(i),0,5.7),rand,3)
    k.sound('static',-6.9,2.6)
    toolbox(at(g,-2.1,1.8,.5),0xc9682a)
  }},
  {id:'substation',zh:'帶電的配電房',en:'The Live Substation',w:2,d:3,h:4,light:'none',look:['block','slab','sheet'],build(k){
    const {g,W,D,rand}=k, cab=iron(0x7d8a86)
    for(let i=0;i<4;i++)set(k,-W+.45,-4.8+i*1.7,PI/2,p=>{
      slab(p,cab,0,1.05,0,1.5,2.1,.7,.02)
      for(let r=0;r<2;r++)for(let q=0;q<4;q++)rod(p,glow([0xff3a2a,0x3aff7a,0xffb040][(q+r+i)%3],(q+i)%3?1:10),-.5+q*.33,1.7+r*.15,.35,-.5+q*.33,1.7+r*.15,.37,.03,10)
      gauge(at(p,-.35,.35,0,1.35),1+i*.5,.12)
      gauge(at(p,.25,.35,0,1.35),2.1-i*.4,.12)
      for(let q=0;q<5;q++)box(p,dark(),0,.3+q*.08,.352,1,.03,.004)
      picture(p,.3,.26,.5,.95,.352,(c,w,h)=>{c.fillStyle='#e0b020';c.beginPath();c.moveTo(w/2,0);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#1a1814';c.beginPath();c.moveTo(w*.55,h*.25);c.lineTo(w*.38,h*.62);c.lineTo(w*.5,h*.62);c.lineTo(w*.45,h*.92);c.lineTo(w*.64,h*.52);c.lineTo(w*.52,h*.52);c.fill()})
    },.8,1.6,2.2)
    // Transformers behind a fence. The water has reached them.
    for(const z of [-4.2,-1.8]){
      const p=at(g,2.4,z)
      slab(p,iron(0x55625e),0,.95,0,1.2,1.3,1.5,.05)
      for(let i=0;i<9;i++)for(const s of [-1,1])box(p,iron(0x4a5652),s*.72,.95,-.6+i*.15,.26,1.1,.04)
      for(let i=0;i<3;i++){lathe(at(p,0,-.45+i*.45,0,1.6),paint(0x7a3a24,.25,0,0,'stone'),[[0,0],[.09,0],[.06,.07],[.1,.1],[.06,.17],[.1,.2],[.06,.27],[.05,.36],[0,.36]],16);cable(g,[2.4,1.96,z-.45+i*.45],[2.4+.3*(i-1),4,z-.45+i*.5],-.1,.02)}
    }
    k.water(.7,W-.05,-D+.2,-.6)
    k.hazard('shock',1,W,-D,-.8)
    // The gate in the fence hangs open. That is the danger.
    const mesh=(z0:number,z1:number)=>{for(let z=z0;z<=z1;z+=.12)rod(g,steel(),.72,0,z,.72,2.2,z,.006,4);for(const y of [.05,1.1,2.2])rod(g,steel(),.72,y,z0,.72,y,z1,.02,6);k.block(.72,(z0+z1)/2,.12,z1-z0,2.2)}
    mesh(-D+.1,-3.6)
    mesh(-2.3,-.6)
    for(let x=.72;x<W;x+=.12)rod(g,steel(),x,0,-.6,x,2.2,-.6,.006,4)
    for(const y of [.05,1.1,2.2])rod(g,steel(),.72,y,-.6,W,y,-.6,.02,6)
    k.block((.72+W)/2,-.6,W-.72,.12,2.2)
    hazardTape(g,.45,-D+.2,.45,-.4,.2)
    bareWires(at(g,1.8,-3,0,3.6),rand,7)
    cable(g,[1.8,3.5,-3],[2,.06,-2.9],-.1,.02,0x26221e)
    k.move(2,.12,-2.9,0,m=>{for(let i=0;i<4;i++)limb(m,glow(0x9ac8ff,40),[[0,0,0],[.1*cos(i*1.7),.12,.1*sin(i*1.7)],[.22*cos(i*1.7+.5),.05,.22*sin(i*1.7+.5)]],[.006,.005,.002],4,6)},(m,t)=>{const q=(t*.9)%3;m.scale.setScalar(q<.12||q>.3&&q<.36?1:.001);m.rotation.y=Math.floor(t*4)*1.9})
    k.sound('spark',2,-2.9)
    k.sound('engine',2.4,-3)
    set(k,W-.4,2.2,-PI/2,p=>breakers(p),.4,.7,2)
    set(k,2.4,4.6,PI-.3,p=>{table(p,1.2,.6);campLamp(p,.4,.76,0,8);toolbox(at(p,-.3,0,.3,.76))},1.2,.7,1)
    extinguisher(at(g,-W+.02,4.4,PI/2))
    sign(at(g,.68,-1.45,-PI/2),['高壓危險\n水裡有電','HIGH VOLTAGE\nTHE WATER IS LIVE'],1,.42,0,1.55,.02,{bg:'#e0b020',fg:'#1a1814'})
    for(const z of [-4.4,-1.6,1.6,4.4])k.lamp(-1,z,{kind:'batten',y:3.9,power:1.3,tone:'cold',turn:PI/2})
    k.lamp(2.4,-3,{kind:'batten',y:3.9,power:1.2,tone:'cold',turn:PI/2,steady:true})
  }},
  {id:'smilers',zh:'笑魘的黑房',en:'The Smilers’ Dark',w:2,d:3,h:4,light:'none',look:['soot','dark','soot'],build(k){
    const {g,W,rand}=k
    // One bulb at the door. Beyond it, only faces.
    const face=(m:T.Object3D,s:number)=>{
      const lit=glow(0xf2f6ea,3.4)
      for(const e of [-1,1])ball(m,lit,e*.13*s,.12*s,0,.055*s,.04*s,.012*s)
      for(let i=0;i<13;i++){const q=(i-6)/6, a=q*1.05;for(const r of [0,1])box(m,lit,.26*s*sin(a),-.05*s-.17*s*cos(a)*.85+.05*s*r*(1-q*q)*1.0,.0,.034*s,.042*s*(1-.45*Math.abs(q)),.012*s,0,0,a*.7)}
    }
    for(const [i,[x,y,z,s]] of ([[-1.6,1.6,-3.6,1],[1.5,1.9,-4.6,1.3],[2.8,1.1,-2.2,.8],[-2.9,2.6,-1.8,1.1],[.1,2.9,-5.4,1.7],[-2.7,.8,-5,.7]] as const).entries())k.move(x,y,z,0,m=>face(m,s),(m,t,me)=>{
      // They look at you, and draw back while you look at them.
      m.rotation.y=Math.atan2(me.x-m.position.x,me.z-m.position.z)
      const near=Math.hypot(me.x-m.position.x,me.z-m.position.z)
      m.scale.setScalar(near<2.6?.001:1+.03*sin(t*1.3+i*2))
    })
    set(k,-2.2,-3,.3,p=>{sofa(p,1.7,0x1c1a1a)},1.8,1,.9)
    set(k,2.4,-.6,-.4,p=>cabinet(p,4,0x1c1e1e),.6,.7,1.4)
    set(k,.8,-3.4,1,p=>{table(p,1.2,.7,.74,dark());foldingChair(at(p,.2,.7,PI),0x141414)},1.4,1.4,1)
    for(let i=0;i<24;i++){const x=(rand()*2-1)*W*.9;slab(g,paint(0x3a3630,.95,0,0,'cloth'),x,.03,-5.4+5.6*rand(),.3,.05,.14,.02,0,rand()*6)}
    hazardTape(g,-W+.2,1.3,W-.2,1.3,.22)
    sign(at(g,-W+.03,3.2,PI/2),['燈不要關。\n不要回以微笑。','Leave the light on.\nDo not smile back.'],1.3,.5,0,1.7,0,{written:true})
    k.lamp(0,4,{kind:'hang',y:3.2,tone:'gold',power:1.1,steady:true})
    campLamp(g,-W+.5,.0,1.9,7)
    set(k,3,4.4,-PI/2,p=>{crate(p,.9,.6,.7);for(let i=0;i<6;i++)rod(p,enamel(i%2?0xd9a020:0x26262a),-.3+i*.12,.64,0,-.3+i*.12,.64,.22,.03,10)},.8,1,.7)
    k.sound('static',0,-4)
  }},
  {id:'den',zh:'獵犬的窩',en:'The Hounds’ Den',w:2,d:2,h:3.4,light:'none',look:['rough','worn','dusk'],build(k){
    const {g,W,D,rand}=k, bone=paint(0xd8d0b8,.6,0,0,'stone')
    // Seats torn out of cars, trodden into a ring.
    ring(11,(a,i)=>{const x=-.9+1.5*cos(a), z=-1.4+1.35*sin(a);if(a>1.1&&a<2)return;cushion(g,cloth([0x4a3a2c,0x3a4048,0x5a3a30][i%3]),x,.22,z,.85,.38,.6,.2*sin(i),-a+PI/2,.2*cos(i*2));for(let q=0;q<4;q++)ball(g,paint(0xc9b98a,.98,0,0,'fur'),x+(rand()-.5)*.6,.36,z+(rand()-.5)*.5,.12,.05,.1)})
    k.block(-.9,-1.6,3.6,2.9,.6)
    for(let i=0;i<26;i++){const x=-.9+(rand()-.5)*5,z=-.6+(rand()-.5)*5, a=rand()*6, l=.12+.2*rand();rod(g,bone,x,.03,z,x+l*cos(a),.04,z+l*sin(a),.013,7);for(const q of [0,1])for(const s of [-1,1])ball(g,bone,x+q*l*cos(a)-s*.014*sin(a),.035,z+q*l*sin(a)+s*.014*cos(a),.018,.016,.018)}
    // Claw marks: four and four, and one long set at the height of a man's head.
    const claw=(x:number,y:number,z:number,turn:number,s:number,lean:number)=>{const p=at(g,x,z,turn,y);p.rotation.z=lean;for(let i=0;i<4;i++)limb(p,paint(0x141210,1,0,0,'stone'),[[(i-1.5)*.07*s,.4*s,.0],[(i-1.5)*.08*s+.02,0,.008],[(i-1.5)*.07*s,-.42*s+.05*i,.0]],[.003,.012*s,.002],5,10)}
    claw(-1.6,1.5,-D+.02,0,1,.4);claw(.4,1.1,-D+.02,0,1.2,-.3);claw(1.8,1.8,-D+.02,0,1.7,.2);claw(-W+.02,1.2,-.4,PI/2,1.2,.3);claw(-W+.02,1.9,1.4,PI/2,1,-.2);claw(W-.02,1.4,-1.2,-PI/2,1.5,.35)
    // A locker they come out of. It is deeper than the wall.
    set(k,W-.35,1.6,-PI/2,p=>{box(p,iron(0x5e6b66),0,1.05,0,1.3,2.1,.6);box(p,paint(0x020202,1,0),.0,1.02,.301,.56,1.9,.01);const l=at(p,-.3,.32,-1.9);box(l,iron(0x7e8b85),.29,1.02,0,.56,1.9,.03);for(const s of [-1,1])box(p,iron(0x7e8b85),s*.47,1.02,.31,.34,1.9,.03);for(const s of [-1,1])ball(p,glow(0xffb040,3),s*.055,.9,.312,.018,.012,.008)},.7,1.4,2)
    limb(g,iron(),[[-2.4,.04,.9],[-1.6,.05,1.3],[-.7,.03,1.2],[.1,.05,1.8]],[.022,.022],6,20)
    torus(g,cloth(0x7a1f1c),.2,.03,1.85,.14,.022)
    for(let i=0;i<13;i++){const x=1.4-.1*i+(i%2?.16:-.16)*.6, z=3.2-i*.32;ball(g,paint(0x2a2420,1,0,0,'stone'),x,.003,z,.07,.004,.08);for(let q=0;q<4;q++)ball(g,paint(0x2a2420,1,0,0,'stone'),x+(q-1.5)*.045,.003,z-.1+.02*Math.abs(q-1.5),.02,.004,.028)}
    k.lamp(.6,1.9,{kind:'hang',y:2.8,tone:'gold',power:1.7,steady:true})
    k.lamp(-1.6,-1.6,{kind:'hang',y:3.2,tone:'gold',power:.8})
    note(k,.3,['牠們怕被盯著看。\n所以不要眨眼。','They hate being stared at.\nSo do not blink.'],1.2,1.75,'l')
  }},
  {id:'worms',zh:'管道蠕蟲巢',en:'The Pipe Worm Nest',w:2,d:2,h:3.6,light:'none',look:['rough','dark','dusk'],build(k){
    const {g,W,D,rand}=k, worm=paint(0x6a9a3a,.3,0,.12,'plastic'), pale=paint(0x9ac05a,.3,0,.12,'plastic')
    const pipes=[rust(),steel(),paint(0x7a6a4a,.6,.4,0,'metal')]
    for(let i=0;i<9;i++){const y=.3+i*.36, r=.09+.05*(i%3);rod(g,pipes[i%3],-W,y,-D+.2,W,y,-D+.2,r,14);for(let q=0;q<5;q++)rod(g,pipes[(i+1)%3],-W+.6+q*1.6,y,-D+.2,-W+.7+q*1.6,y,-D+.2,r*1.25,14)}
    for(let i=0;i<7;i++){const x=-3.2+i*1.05;rod(g,pipes[(i+1)%3],x,0,-D+.5,x,3.6,-D+.5,.07+.03*(i%2),12)}
    // One main has burst, and what lives in it has come to look.
    const hole=at(g,.2,-2.6,0,1.25)
    rod(hole,rust(),-1.6,0,0,1.6,0,0,.42,28)
    k.block(.2,-2.6,3.4,1,2)
    rod(hole,paint(0x050604,1,0),.1,0,.36,.1,0,.432,.3,18)
    ring(10,(a,i)=>box(hole,rust(),.1+.33*cos(a),.33*sin(a)*.95,.46,.16,.05,.02,0,.5*cos(a),a+.2*(i%2)))
    const crawl=(m:T.Object3D,s:number,mat:T.Material)=>{limb(m,mat,[[0,0,0],[.05*s,.03*s,.09*s],[-.04*s,.05*s,.18*s],[.04*s,.03*s,.27*s],[0,.05*s,.36*s]],[.03*s,.035*s,.035*s,.033*s,.026*s],10,26);for(let q=0;q<5;q++)torus(m,pale,(q%2?-.03:.04)*s,.045*s,(.05+q*.07)*s,.036*s,.004*s,false,12);ring(6,a=>{const c=new T.Mesh(new T.ConeGeometry(.005*s,.02*s,5),paint(0xe9e4cc,.4,0));c.position.set(.014*s*cos(a),.05*s+.014*s*sin(a),.37*s);c.rotation.x=PI/2;m.add(c)})}
    for(let i=0;i<9;i++)k.move(.1+.24*cos(i*2.4)*(i/9)+.2,1.25+.22*sin(i*2.4)*(i/9),-2.3,(rand()-.5)*1.2,m=>crawl(at(m,0,0),1+.5*rand(),i%2?worm:pale),(m,t)=>{m.rotation.set(.25*sin(t*1.7+i),m.rotation.y,.3*sin(t*1.2+i*2));m.children[0].position.z=.1*sin(t*.8+i)})
    for(let i=0;i<20;i++)crawl(at(g,(rand()*2-1)*3,-1.9+rand()*2.8*(i%3?.5:1),rand()*6,.01),.7+.4*rand(),i%3?worm:pale)
    for(let i=0;i<26;i++)ball(g,paint(0x8ab04a,.08,0,.2,'plastic'),.3+(rand()-.5)*1.8,.02,-1.8+rand()*1.6,.1+.12*rand(),.015,.1+.1*rand())
    // Somebody keeps a pot on for them.
    set(k,-2.7,1.3,.4,p=>{ring(3,a=>rod(p,iron(),.2*cos(a),0,.2*sin(a),.13*cos(a),.36,.13*sin(a),.012,6));for(let i=0;i<7;i++)ball(p,glow(0xff6a20,16),.09*cos(i*2.4),.06,.09*sin(i*2.4),.04,.03,.04);lathe(at(p,0,0,0,.36),iron(0x26292a),[[0,0],[.2,0],[.23,.24],[.21,.24],[.19,.03],[0,.03]],22);rod(p,paint(0x7a8a3a,.25,0),0,.55,0,0,.57,0,.2,20);for(let i=0;i<4;i++)limb(p,worm,[[.05*i-.1,.57,-.08],[.05*i-.08,.62,0],[.05*i-.1,.57,.08]],[.018,.02,.014],8,10);rod(p,timber(),.1,.55,.05,.35,.95,.2,.012,6)},.5,.5,.8)
    k.sound('fire',-2.7,1.3)
    k.sound('gurgle',.2,-2.6)
    crate(at(g,-3.2,2.5,.3),.6,.4,.5)
    k.block(-3.2,2.5,.7,.6,.5)
    note(k,1,['管道蠕蟲燉菜：\n先把頭拔掉。','PIPE WORM STEW:\nfirst pull off the heads.'],1.2,1.7,'l')
    for(const [x,z] of [[-1.6,-.6],[1.8,.8]])k.lamp(x,z,{kind:'hang',y:3,tone:'gold',power:2})
    k.lamp(.3,-1.6,{kind:'hang',y:3.3,tone:'gold',power:.8,steady:true})
  }}
]
