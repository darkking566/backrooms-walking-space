import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, cabinet, carton, door, floorLamp, picture, plainChair, plant, shelf, sign, sofa, table } from './furniture'
import { cushion, sheet } from './shapes'
import { bulbs, mannequin } from './rooms'
import { bucket, cable, toolbox } from './sets1'
import { brass, candle, cloth, enamel, glow, iron, jar, lathe, mug, pane, steam, stone, stool, timber, torus } from './props2'
import { globe, tube, yellowRoom } from './wonders'
import type { Kit, Scene } from './kit'

// More landmarks of Level 0 that fill a single room.
const {PI,sin,cos}=Math
const nook=(id:string,zh:string,en:string,light:Scene['light'],build:Scene['build'],arch=false):Scene=>({id,zh,en,w:1,d:1,light,build,arch})
const set=(k:Kit,x:number,z:number,turn:number,make:(g:T.Group)=>void,w:number,d=w,h=1)=>{
  make(at(k.g,x,z,turn))
  k.block(x,z,w,d,h)
}
const note=(k:Kit,x:number,y:number,words:[string,string],w=1)=>sign(k.g,words,w,w*.4,x,y,-k.D+.02,{written:true})
const rug=(k:Kit,color:number,w:number,d:number,x=0,z=0)=>{box(k.g,cloth(color),x,.008,z,w,.016,d);box(k.g,cloth(new T.Color(color).multiplyScalar(1.35).getHex()),x,.012,z,w-.24,.016,d-.24)}
const lamp=(k:Kit,x:number,z:number,power=8)=>set(k,x,z,0,p=>{floorLamp(p,1.5,power)},.36,.36,1.5)
const card=(color=0xcdb965)=>paint(color,.92,0,0,'card')
const each=(n:number,f:(i:number)=>void)=>{for(let i=0;i<n;i++)f(i)}

export const oddments:Scene[]=[
  // ---- Cosy.
  nook('knitting','織不完的圍巾','The Endless Scarf','none',k=>{
    const {g}=k
    rug(k,0x5a3a4a,2.6,2)
    set(k,.8,-1,-.5,p=>{for(const s of [-1,1])tube(p,timber(0x7a5230),[[s*.33,.05,.5],[s*.33,.02,0],[s*.33,.13,-.55]],[.025,.025],8,12);cushion(p,cloth(0x6a7a4a),0,.42,0,.7,.16,.6);cushion(p,cloth(0x6a7a4a),0,.82,-.3,.7,.8,.16,-.2);for(const s of [-1,1]){rod(p,timber(),s*.33,.06,.28,s*.33,.62,.28,.025);rod(p,timber(),s*.33,.62,.3,s*.33,.66,-.3,.03)}},.9,1,1)
    // From the lap, round the room, and up the wall.
    const path=new T.CatmullRomCurve3(([[.8,.55,-.85],[.55,.5,-.45],[.3,.05,-.1],[-.5,.04,.35],[-1.2,.04,-.1],[-.7,.04,-.8],[-1.3,.05,-1.25],[-1.68,.5,-1.5],[-1.72,1.5,-1.72],[-1.3,2.3,-1.84],[-.2,2.05,-1.85],[.9,2.4,-1.85],[1.8,2.7,-1.84]] as const).map(p=>new T.Vector3(...p)))
    each(26,i=>sheet(g,cloth([0xb5482a,0xd9a72e,0x3e6a7a,0xe0d6c0][i%4]),(u,v)=>{const p=path.getPointAt((i+u)/26),up=p.y>.6;return [p.x,p.y+(up?(v-.5)*.32:.02*sin(v*9)),p.z+(up?.02*sin(u*7):(v-.5)*.34)]},8,5,.018))
    each(7,i=>{const x=-1.5+.24*(i%4),z=.95+.25*(i>>2);ball(g,cloth([0xb5482a,0xd9a72e,0x3e6a7a,0x7a4a6a][i%4]),x,.11,z,.11,.11,.11);torus(g,cloth(0xe0d6c0),x,.11,z,.105,.008)})
    k.block(-1.15,1.05,1,.5,.3)
    lamp(k,1.55,-1.6,12);set(k,1.5,-.2,0,p=>{table(p,.5,.5,.5);mug(p,0,.5,0)},.5,.5,.6)
  },true),
  nook('soup','慢慢滾的湯','Soup on a Low Flame','none',k=>{
    const {g}=k
    k.line(paint(0xd8c89a,.6,0,0,'stone'),1.3)
    set(k,0,-1.5,0,p=>{slab(p,enamel(0x8a2f22),0,.45,0,1.1,.9,.7,.03);box(p,paint(0x14100c,.3,.2),0,.42,.355,.7,.4,.01);box(p,glow(0xff8a30,1.6),0,.3,.362,.6,.06,.004);each(5,i=>rod(p,brass(),-.4+i*.2,.78,.35,-.4+i*.2,.78,.39,.03,12));each(16,i=>ball(p,glow(0x5a9aff,10),-.2+.13*cos(i*PI/8),.93,.13*sin(i*PI/8),.012,.024,.012));lathe(at(p,-.2,0,0,.95),iron(0x3a4a5a),[[0,0],[.22,.02],[.25,.1],[.24,.3],[.27,.31]],28);rod(p,paint(0xc87a2a,.25,0),-.2,1.2,0,-.2,1.215,0,.235,24);rod(p,timber(),-.12,1.1,.02,.12,1.55,.16,.012)},1.2,.75,1.2)
    // Steam, puff after puff.
    each(5,i=>k.move(-.2+.04*sin(i*3),1.2,-1.5+.03*cos(i*2),0,m=>globe(m,steam(0xe8e2d0,.9,.25),0,0,0,.1,.13,.1),(m,t)=>{const q=(t*.3+i/5)%1;m.position.y=1.22+q*.8;m.scale.setScalar(Math.max(.01,sin(q*PI)))}))
    set(k,1.35,-.4,0,p=>{table(p,.8,.9,.74,timber());each(3,i=>{lathe(at(p,-.15+.15*i,-.2+.22*i,0,.75),enamel(0xe9e4d6),[[0,0],[.05,.005],[.11,.06],[.1,.06],[.04,.02]],22)})},.8,.9,.8)
    each(6,i=>jar(g,-1.7,1.5+.4*Math.floor(i/3),-.6+.35*(i%3),[0xb5482a,0x6a7a3a,0xd9a72e][i%3],.2,.07))
    for(const y of [1.48,1.88])box(g,timber(),-1.7,y,-.25,.26,.03,1.2)
    pane(g,1.1,1.8,-k.D+.05,.7,.8);note(k,-1.25,2.2,['等人回來就可以吃了','Ready when they get back'],.9);k.lamp(0,-.2,{warm:true});k.sound('fire',0,-1.4)
  }),
  nook('hammock','掛在走廊的吊床','A Hammock','none',k=>{
    const {g,W,D}=k
    k.line(paint(0x7a8a6a,.9,0))
    sheet(g,cloth(0xd8c89a),(u,v)=>{const s=(u-.5)*2;return [s*1.5,.65+.85*s*s+.16*(2*v-1)**2*(1-s*s),-1+(v-.5)*(1.05-.8*Math.abs(s)**3)]},28,12,.02)
    for(const s of [-1,1])each(5,i=>rod(g,cloth(0x8a7a5a),s*1.48,1.47,-1+(i-2)*.05,s*W,1.95,-1,.006,4))
    cushion(g,cloth(0xb5482a),-1,1.07,-1,.42,.14,.34,0,0,-.55)
    k.block(0,-1,2.6,.8,1.2)
    bulbs(k,-W,-D+.1,W,-D+.1,2.5);bulbs(k,-W,-.2,W,-.2,2.55)
    for(const [x,z] of [[-1.5,-1.65],[1.55,.5]]){plant(at(g,x,z),1.2,k.rand);k.block(x,z,.4,.4,1)}
    each(3,i=>box(g,card([0x7a2f26,0x3e5566,0x8a6a35][i]),.5,.03+.045*i,-.2,.24,.04,.17,0,i*.4))
    lamp(k,-1.6,.6,10)
  },true),
  nook('teahouse','一個人的茶席','Tea for One','none',k=>{
    const {g,D}=k
    k.line(paint(0xb5a272,.95,0,0,'stone'))
    each(4,i=>{const x=i%2?.95:-.95,z=i>1?.95:-.95;box(g,paint(0xa8a05a,.95,0,0,'cloth'),x,.02,z,1.86,.04,1.86);box(g,cloth(0x2a3a2a),x+(i%2?.9:-.9),.024,z,.07,.042,1.86)})
    slab(g,timber(0x3a2618),0,.32,-.5,1.2,.05,.6,.02);for(const s of [-1,1])box(g,timber(0x3a2618),s*.5,.17,-.5,.06,.28,.5);k.block(0,-.5,1.2,.6,.5)
    lathe(at(g,-.2,-.5,0,.345),iron(0x2a2c2a),[[0,0],[.09,.01],[.12,.07],[.08,.14],[.02,.15],[.02,.18],[0,.19]],24);tube(g,iron(0x2a2c2a),[[-.32,.44,-.5],[-.2,.62,-.5],[-.08,.44,-.5]],[.008,.008],6,16)
    lathe(at(g,.25,-.42,0,.345),enamel(0x6a7a5a),[[0,0],[.03,0],[.045,.07],[.04,.07],[.02,.02]],20)
    for(const z of [.3])cushion(g,cloth(0x6a2f3a),0,.09,z,.56,.12,.56)
    // The alcove: a scroll, one branch, light behind paper.
    each(3,i=>{for(let q=0;q<4;q++)box(g,glow(0xffe0a8,1.6),-1.35,.5+q*.48,-D+.03,.8,.44,.02)});each(5,i=>box(g,timber(0x3a2618),-1.35,.27+i*.48,-D+.05,.88,.03,.04));for(const x of [-1.78,-1.35,-.92])box(g,timber(0x3a2618),x,1.23,-D+.05,.03,1.96,.04)
    sign(g,['嗡\n鳴\n無\n聲','the\nhum\nis\nstill'],.42,1.3,.65,1.55,-D+.02,{bg:'#efe6cc',written:true})
    lathe(at(g,1.35,-1.55),stone(0x4a4a44),[[0,0],[.12,.02],[.15,.2],[.06,.38],[.07,.42]],22);tube(g,paint(0x4a3626,.9,0,0,'bark'),[[1.35,.35,-1.55],[1.4,.8,-1.5],[1.15,1.2,-1.45],[.95,1.35,-1.4]],[.018,.013,.006],6,18);each(11,i=>ball(g,cloth(0xe0a0a8),1.4-.045*i,.72+.062*i,-1.5+.05*sin(i*3),.03,.03,.03));k.block(1.35,-1.55,.4,.4,1)
    k.lamp(0,-.4,{warm:true})
  }),
  nook('diner','只有兩個位子的吧台','A Counter with Two Stools','none',k=>{
    const {g,D}=k
    k.line(paint(0x7a2a26,.5,0),1.1)
    each(36,i=>{const x=i%6,z=Math.floor(i/6);if((x+z)%2)box(g,paint(0x1c1a18,.3,0,0,'stone'),-1.58+x*.633,.006,-1.58+z*.633,.633,.012,.633)})
    set(k,0,-1,0,p=>{slab(p,enamel(0xe9e0c8),0,.5,0,2.8,1,.5,.05);for(const y of [.25,.5,.75])box(p,paint(0xb8bcb8,.2,.8),0,y,.255,2.7,.03,.02);slab(p,paint(0xb8bcb8,.2,.7),0,1.03,.03,3,.05,.64,.02);jar(p,.9,1.06,.05,0xb5281a,.18,.035);jar(p,1.05,1.06,.05,0xd9a72e,.18,.035);mug(p,-.5,1.06,.1);rod(p,enamel(0xe9e4d6),.35,1.06,.08,.35,1.075,.08,.13,24);torus(p,paint(0xc07a34,.7,0),.35,1.1,.08,.055,.03)},3,.64,1.2)
    for(const x of [-.55,.4])set(k,x,-.3,0,p=>stool(p),.4,.4,.8)
    each(2,s=>{box(g,timber(),0,1.5+s*.42,-D+.14,2.8,.03,.24);each(11,i=>s?mug(g,-1.25+i*.25,1.935,-D+.14):jar(g,-1.25+i*.25,1.515,-D+.14,[0xc8a040,0x6a7a4a,0x8a3a2a][i%3],.22,.06))})
    for(const x of [-.55,.4]){rod(g,iron(),x,2.05,-.9,x,2.75,-.9,.008,4);lathe(at(g,x,-.9,0,1.9),enamel(0xb5281a),[[.2,0],[.17,.08],[.04,.17],[.03,.2]],24);ball(g,glow(0xffd090,16),x,1.93,-.9,.06,.06,.06)}
    sign(g,['營業中\n從來沒關過','OPEN\nNever closed'],.9,.36,0,2.45,-D+.03,{bg:'#2a1614',fg:'#ffb070',glow:1.2});k.lamp(0,.6,{warm:true})
  },true),
  nook('letters','寄不出去的信','Letters, Unsent','none',k=>{
    const {g,D,rand}=k
    each(48,i=>{const x=-1.32+(i%12)*.24,y=.85+Math.floor(i/12)*.3;box(g,timber(),x,y+.13,-D+.16,.225,.02,.3);box(g,timber(),x-.12,y,-D+.16,.016,.28,.3);each(1+i%4,q=>box(g,paint(0xeee4c8,.9,0,0,'card'),x-.05+q*.03,y-.02,-D+.17,.012,.18+.03*rand(),.24,0,0,.12))})
    box(g,timber(),0,.68,-D+.16,2.92,.03,.32);k.block(0,-D+.2,3,.5,2.2)
    set(k,.7,-.45,-.3,p=>{table(p,1.2,.6,.74,timber());picture(p,.24,.32,-.1,.762,.03,(c,w,h)=>{c.fillStyle='#f2ead2';c.fillRect(0,0,w,h);c.fillStyle='#2a2a4a';for(let i=0;i<14;i++)c.fillRect(w*.12,h*(.12+i*.055),w*(.5+.28*Math.abs(sin(i*3))),h*.012)}).rotation.x=-PI/2;jar(p,.3,.75,-.1,0x20264a,.07,.035);candle(p,-.45,.75,-.1,.2)},1.2,.7,.9)
    set(k,.7,.2,2.9,p=>plainChair(p,0x6b4327),.45,.45,.9)
    each(60,i=>box(g,paint(i%5?0xeee4c8:0xd8c49a,.9,0,0,'card'),-1.75+1.3*rand(),.006+.006*(i%9),-.8+2.2*rand(),.24,.006,.15,0,rand()*6))
    lamp(k,1.6,-1,10);note(k,1.2,2.3,['收件人：外面','To: Outside'],.8)
  }),
  // ---- Fun.
  nook('dinosaur','紙箱恐龍','The Cardboard Dinosaur','warm',k=>{
    const {g}=k, b=(x:number,y:number,z:number,w:number,h:number,d:number,turn=0,tilt=0)=>{slab(g,card(0xb08850),x,y,z,w,h,d,.012,0,turn,tilt);box(g,card(0xd0b480),x,y+h/2+.002,z,w*.98,.003,.05,0,turn,tilt)}
    b(-.1,1.05,-1,.95,.7,.65,0,.12);b(.45,1.5,-1,.42,.5,.42,0,-.3);b(.75,1.95,-1,.72,.32,.42);b(.85,1.72,-1,.5,.08,.36,0,-.2)
    each(6,i=>b(-.72-.24*i,.95-.13*i,-1,.3,.36-.045*i,.36-.045*i,.12*i))
    for(const s of [-1,1]){b(-.1,.5,-1+s*.24,.32,.55,.24);b(.02,.13,-1+s*.24,.46,.2,.26);b(.55,1.2,-1+s*.26,.26,.07,.07,0,-.5);ball(g,paint(0x14100c,.3,0),.92,2.03,-1+s*.215,.045,.045,.012)}
    each(7,i=>{const c=new T.Mesh(new T.ConeGeometry(.022,.07,4),enamel(0xf0e8d0));c.position.set(.65+i*.07,1.77,-.8);c.rotation.z=PI;g.add(c)})
    each(8,i=>{const c=new T.Mesh(new T.ConeGeometry(.09,.2,4),card(0x5a8a4a));c.position.set(.25-.24*i,1.55-.13*Math.max(0,i-1),-1);g.add(c)})
    k.block(-.3,-1,2.7,.8,2)
    set(k,1.4,.4,.5,p=>carton(p,.5,.42,.4),.5,.5,.5);box(g,timber(0xd9a72e),1.3,.45,.4,.2,.015,.03,0,.4)
    note(k,-1.3,2.25,['吼','RAWR'],.7)
  }),
  nook('duck','天花板高的鴨子','The Duck','warm',k=>{
    const {g}=k, y=paint(0xf6cf1c,.25,0,0,'plastic')
    globe(g,y,-.05,.66,-.9,1.02,.72,.78);globe(g,y,.35,1.7,-.9,.58,.56,.56);tube(g,y,[[-.7,.9,-.9],[-1.05,1.25,-.9],[-1.2,1.5,-.9]],[.4,.24,.05],14,18)
    for(const s of [-1,1]){globe(g,y,-.2,.8,-.9+s*.68,.58,.34,.2);tube(g,y,[[-.5,.82,-.9+s*.72],[-.8,.98,-.9+s*.72],[-.98,1.16,-.9+s*.68]],[.24,.14,.04],10,14);globe(g,paint(0x14100c,.15,0),.62,1.86,-.9+s*.44,.085,.1,.06);ball(g,enamel(0xffffff),.65,1.9,-.9+s*.49,.025,.028,.015)}
    globe(g,paint(0xe8761a,.3,0,0,'plastic'),.95,1.68,-.9,.32,.06,.27);globe(g,paint(0xd05f14,.3,0,0,'plastic'),.9,1.58,-.9,.26,.05,.22)
    k.block(0,-.9,2.2,1.6,2.5)
    each(9,i=>{const a=i*.7,x=-1.5+.38*i,z=.5+.35*sin(i*2.1);const p=at(g,x,z,a);ball(p,y,0,.05,0,.07,.05,.055);ball(p,y,.045,.115,0,.035,.035,.035);box(p,paint(0xd86a1a,.4,0),.085,.11,0,.03,.01,.03)})
    note(k,-1.25,2.3,['嘎','Quack'],.7)
  }),
  nook('jenga','抽到一半的疊疊樂','The Tower Nobody Finished','warm',k=>{
    const {g,rand}=k
    each(18,i=>{for(let q=-1;q<2;q++){if(rand()<.2&&q)continue;const o=q*.29+(rand()-.5)*.03,y=.07+i*.137,p=at(g,.08*sin(i*.45),-.8+.05*cos(i*.6),(i%2?PI/2:0)+(rand()-.5)*.09);slab(p,timber([0xc89a5a,0xb8864a,0xd8b070][Math.floor(rand()*3)]),o,y,0,.28,.13,.88,.012)}})
    k.block(0,-.8,1,1,2.6)
    each(10,i=>slab(g,timber(0xc89a5a),-1.5+.5*(i%3)+.1*rand(),.07+.13*Math.floor(i/6),.3+.32*Math.floor(i/3)%1.1,.28,.13,.88,.012,0,rand()*3))
    k.block(-1.3,.7,1.1,1,.3)
    set(k,1.4,-.2,-1.2,p=>stool(p,0x3e6a7a,.5),.4,.4,.6)
    note(k,1.2,1.7,['輪到誰了？','Whose turn is it?'],.9)
  }),
  nook('arcade0','沒插電的大型電玩','Arcade, Unplugged','none',k=>{
    const {g}=k
    each(3,i=>set(k,-1.2+i*1.2,-1.4,0,p=>{
      const c=[0x7a2a4a,0x2a4a7a,0x3a6a3a][i]
      for(const s of [-1,1]){const shape=new T.Shape([[-.35,0],[.35,0],[.35,.85],[.45,.95],[.2,1.15],[.12,1.7],[.35,1.85],[.35,2.05],[-.35,2.05]].map(([x,y])=>new T.Vector2(x,y)));const m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:false}),enamel(c));m.rotation.y=-PI/2;m.position.x=s*.37+.015;p.add(m)}
      box(p,paint(0x16161a,.5,0),0,.45,.3,.72,.9,.04);box(p,paint(0x16161a,.5,0),0,1,-.33,.72,2,.03);box(p,paint(0x16161a,.5,0),0,1.0,.33,.72,.04,.34,.35)
      picture(p,.6,.46,0,1.42,.17,(x,w,h)=>{x.fillStyle='#0a0e14';x.fillRect(0,0,w,h);if(i===0)yellowRoom(x,w,h,2);if(i===1){x.fillStyle='#ffe060';for(let q=0;q<26;q++)x.fillRect(w*(.08+.1*(q%9)),h*(.2+.2*Math.floor(q/9)),w*.05,h*.06);x.fillRect(w*.45,h*.85,w*.1,h*.05)}if(i===2){x.fillStyle='#60ff90';x.font=`bold ${h*.15}px monospace`;x.textAlign='center';x.fillText('GAME',w/2,h*.4);x.fillText('OVER?',w/2,h*.6);x.fillText('00:00',w/2,h*.85)}},{glow:2.2,tilt:-.15})
      sign(p,[['後室跑者','THE HUM','無出口'][i],['ROOM RUNNER','THE HUM','NO EXIT'][i]],.68,.17,0,1.95,.36,{glow:2,bg:'#30101a',fg:'#ffd060'})
      rod(p,iron(),-.18,1.02,.32,-.18,1.13,.3,.01);ball(p,enamel(0xb5281a),-.18,1.15,.3,.03,.03,.03);each(4,q=>rod(p,glow([0xff4a3a,0xffd040,0x40c0ff,0x60ff80][q],2),.05+q*.07,1.03,.32-.03*(q%2),.05+q*.07,1.05,.32-.03*(q%2),.02,12))
    },.78,.8,2.1))
    // The plugs lie in a neat heap, a metre from any socket.
    each(3,i=>{cable(g,[-1.2+i*1.2,.02,-1.05],[-.1+i*.1,.02,.3],.0,.012);slab(g,paint(0x141414,.5,0),-.1+i*.1,.03,.33,.05,.04,.07,.01);for(const s of [-1,1])box(g,brass(),-.1+i*.1+s*.012,.03,.385,.006,.012,.04)})
    k.lamp(0,.2,{warm:true});k.sound('static',0,-1.4)
  }),
  nook('balloon','想離開的氣球','The Balloon That Wants Out','warm',k=>{
    const {g,rand}=k
    each(34,i=>{const x=(rand()*2-1)*1.7,z=(rand()*2-1)*1.6-.1,c=[0xb5281a,0xd9a72e,0x3e6a9a,0x5a8a4a,0x9a4a7a][i%5],s=.8+.35*rand();ball(g,paint(c,.2,0,0,'plastic'),x,2.58-.05*rand(),z,.17*s,.2*s,.17*s);rod(g,enamel(0xe9e4d6),x,2.4,z,x+.06*(rand()-.5),1.3+.7*rand(),z,.002,3)})
    k.move(.3,1.3,-.4,0,m=>{globe(m,paint(0xb5281a,.2,0,0,'plastic'),0,.35,0,.2,.24,.2);tube(m,enamel(0xe9e4d6),[[0,.1,0],[.03,-.4,.02],[-.02,-.8,0]],[.003,.003],4,12)},(m,t,me,_v,dt)=>{
      // It drifts after whoever comes in.
      if(Math.hypot(me.x-k.x,me.z-k.z)<3)for(const a of ['x','z'] as const)m.position[a]+=(k[a]+Math.max(-1.3,Math.min(1.3,(me[a]-k[a])*.6))-m.position[a])*Math.min(1,dt*.7)
      m.position.y=1.3+.07*sin(t*.9)
    })
    set(k,1.45,-1.45,0,p=>{rod(p,enamel(0x4a7a5a),0,0,0,0,1.05,0,.12,20);ball(p,enamel(0x4a7a5a),0,1.05,0,.12,.1,.12);rod(p,brass(),0,1.12,0,0,1.26,0,.02);torus(p,iron(),0,1.24,0,.05,.01)},.4,.4,1.3)
    note(k,-.6,1.6,['生日 0 歲快樂','Happy 0th Birthday'],1.2)
  }),
  nook('origami','一千隻紙鶴','A Thousand Cranes','warm',k=>{
    const {g,rand}=k, mats=[0xd8b84a,0xcdb965,0xe9e0c0,0xb5482a,0x3e6a7a].map(c=>card(c))
    // One folded bird: a body and two wings, cheap enough to hang by the hundred.
    const wing=(s:number)=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,-.05,s*.13,.06,0,0,0,.05, 0,0,.05,s*.13,.06,0,0,0,-.05],3))
    const body=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,-.02,-.05,0,.07,-.12,0,.02,.05, 0,.02,.05,0,.07,-.12,0,-.02,-.05, 0,-.02,.05,0,.1,.12,0,.02,-.05, 0,.02,-.05,0,.1,.12,0,-.02,.05],3))
    const bird=T.BufferGeometry.prototype.clone.call(wing(1)) as T.BufferGeometry
    const all=[wing(1),wing(-1),body].flatMap(b=>Array.from(b.getAttribute('position').array as Float32Array))
    bird.setAttribute('position',new T.Float32BufferAttribute(all,3));bird.setAttribute('uv',new T.Float32BufferAttribute(new Array(all.length/3*2).fill(.5),2));bird.computeVertexNormals()
    each(52,i=>{const x=-1.6+(i%8)*.45+.1*rand(),z=-1.65+Math.floor(i/8)*.36;if(z>.2&&Math.abs(x)<.7)return;const low=z>-.6?1.75:.9;rod(g,enamel(0xe9e4d6),x,2.75,z,x,low,z,.0015,3)
      for(let y=low;y<2.65;y+=.13){const m=new T.Mesh(bird,mats[Math.floor(rand()*5)]);m.position.set(x,y,z);m.rotation.y=rand()*6;m.scale.setScalar(.75);g.add(m)}})
    set(k,0,-1.35,0,p=>{table(p,1.3,.55,.6,timber());each(22,()=>box(p,mats[Math.floor(rand()*3)],-.4+.8*rand(),.61+.02*rand(),(rand()-.5)*.35,.14,.002,.14,0,rand()*3))},1.3,.6,.9)
    note(k,0,1.55,['999。還差一隻。','999. One to go.'],1)
  }),
  // ---- Strange.
  nook('mirror','比你慢一拍的鏡子','The Mirror, a Moment Late','warm',k=>{
    const {g,D}=k
    slab(g,brass(),0,1.35,-D+.04,1.5,2.3,.07,.03)
    picture(g,1.32,2.12,0,1.35,-D+.08,(c,w,h)=>{yellowRoom(c,w,h,0);c.fillStyle='#0c0b09ee';c.beginPath();c.ellipse(w*.5,h*.35,w*.068,h*.052,0,0,7);c.fill();c.beginPath()
      // Head and shoulders, arms at the sides, feet together.
      const outline=[[.035,.39],[.045,.415],[.14,.435],[.165,.47],[.175,.58],[.165,.69],[.135,.69],[.13,.56],[.115,.5],[.105,.66],[.1,.82],[.085,.97],[.02,.97],[.012,.72]]
      outline.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](w*(.5+x),h*y));[...outline].reverse().forEach(([x,y])=>c.lineTo(w*(.5-x),h*y));c.fill();const q=c.createLinearGradient(0,0,w,h);q.addColorStop(.3,'#ffffff00');q.addColorStop(.42,'#ffffff40');q.addColorStop(.5,'#ffffff00');c.fillStyle=q;c.fillRect(0,0,w,h)})
    set(k,1.45,-1.4,-.3,p=>{table(p,.8,.4,.78,timber());candle(p,-.2,.78,0,.16);each(3,i=>jar(p,.05+i*.12,.78,.03,[0xd8a0a0,0xa0b8c8,0xd8c88a][i],.1+.03*i,.03))},.8,.5,1)
    for(const x of [-1,1])for(const z of [-1,0])rod(g,glow(0xffe0b0,10),x*.86,1+z*.0+.55*(z+1),-D+.1,x*.86,1.06+.55*(z+1),-D+.1,.045,12)
    rug(k,0x4a2f3a,1.6,1.2,0,-.8);note(k,-1.4,1.7,['不要跟它比快','Do not race it'],.7)
  },true),
  nook('chairwall','長在牆上的椅子','Chairs Growing from the Wall','panel',k=>{
    const {g,W,D,rand}=k
    each(17,i=>{const wall=i%3,p=new T.Group();p.position.set(wall===0?-1.5+3*rand():wall===1?-W+.05:W-.05,.5+1.7*rand(),wall===0?-D+.05:-1.5+2*rand());p.rotation.set(wall===0?PI/2:0,0,wall===1?-PI/2:wall===2?PI/2:0);p.rotateY(rand()*6);plainChair(p,[0x6b4327,0x8a6236,0xc8a870][i%3]);p.children[0].position.y=-.25*rand();g.add(p)})
    k.block(0,-D+.3,3.7,.7,2.4)
    k.block(-W+.3,-.6,.7,2.4,2.4);k.block(W-.3,-.6,.7,2.4,2.4)
    note(k,0,2.45,['請坐','Please, sit'],.7)
  }),
  nook('footprints','走上天花板的腳印','Footprints, Up and Over','panel',k=>{
    const {g,D}=k, ink=paint(0x2a2016,.95,0)
    const foot=(x:number,y:number,z:number,rx:number,side:number)=>{const p=new T.Group();p.position.set(x+side*.11,y,z);p.rotation.x=rx;g.add(p);ball(p,ink,0,0,-.05,.05,.003,.085);ball(p,ink,0,0,.09,.036,.003,.045);each(5,i=>ball(p,ink,-.04+i*.02,0,-.155+.008*Math.abs(i-1.5),.012,.003,.015))}
    each(7,i=>foot(0,.006,1.4-i*.46,0,i%2?1:-1));each(6,i=>foot(.03*i,.25+i*.45,-D+.006,PI/2,i%2?-1:1));each(7,i=>foot(.2+.05*i,2.744,-1.6+i*.42,PI,i%2?1:-1))
    set(k,-1.35,-1.3,.4,p=>{for(const s of [-1,1])slab(p,paint(0x3a2a1a,.6,0),s*.09,.05,0,.1,.1,.28,.03)},.4,.4,.2);note(k,1.25,1.6,['我去看看上面。\n馬上回來。','Just checking upstairs.\nBack in a minute.'],1)
  }),
  nook('mannequintea','等人倒茶的他們','They Are Waiting for Tea','none',k=>{
    const {g}=k
    set(k,0,-.75,0,p=>{table(p,1.2,.8,.72,timber());sheet(p,cloth(0xe9e0c8),(u,v)=>[(u-.5)*1.45,.735-Math.max(0,Math.abs(u-.5)-.4)*2.2,(v-.5)*.84],12,6);for(const x of [-.4,.4])mug(p,x,.74,0);lathe(at(p,0,0,0,.74),enamel(0x6a8aa0),[[0,0],[.09,.01],[.12,.08],[.07,.16],[0,.18]],22)},1.3,.9,.9)
    for(const [x,z,a] of [[-1.35,-.8,PI/2],[1.35,-.8,-PI/2],[0,-1.55,0]])set(k,x,z,a,p=>mannequin(p,[0xd9c7a8,0xc8b898][x>0?1:0]),.5,.5,1.8)
    rod(g,iron(),0,1.95,-.75,0,2.75,-.75,.008,4);lathe(at(g,0,-.75,0,1.75),cloth(0x8a3a2a),[[.28,0],[.12,.22],[.03,.24]],26);ball(g,glow(0xffd090,18),0,1.8,-.75,.07,.07,.07)
    note(k,-1.25,2.3,['再等一下','Just a little longer'],.8);k.lamp(0,.6,{warm:true})
  }),
  nook('umbrellas','只有這裡在下雨','It Rains Only Here','panel',k=>{
    const {g,rand}=k
    k.water(-1.5,1.5,-1.5,.5)
    const umbrella=(p:T.Object3D,c:number)=>{sheet(p,cloth(c),(u,v)=>{const a=u*2*PI,r=.02+.55*v;return [r*cos(a),.95-.28*v*v-.03*Math.abs(sin(a*4))*v,r*sin(a)]},32,7,.006);rod(p,iron(),0,0,0,0,1,0,.009);each(8,i=>rod(p,iron(),0,.93,0,.55*cos(i*PI/4),.66,.55*sin(i*PI/4),.004,3));tube(p,timber(),[[0,.03,0],[0,-.08,0],[.05,-.12,0],[.09,-.07,0]],[.014,.014],7,14)}
    for(const [x,z,c,a] of [[-1.2,-1,0xb5281a,.5],[.1,-1.25,0x2f4a5c,-.3],[1.2,-.7,0xd9a72e,.4]]){const p=at(g,x,z,x);p.position.y=.75;p.rotation.z=a;umbrella(p,c);k.block(x,z,.35,.35,1.5)}
    // Three storeys of the same drops, so the fall can begin again unseen.
    k.move(0,0,0,0,m=>{const drop=paint(0xc8d8e0,.1,0,.4);each(45,()=>{const x=(rand()*2-1)*1.5,z=-1.5+2*rand(),y=rand()*1.35;each(3,s=>rod(m,drop,x,y+s*1.35,z,x,y+s*1.35+.12,z,.003,3))})},(m,t)=>{m.position.y=-(t*4%1.35)})
    each(5,i=>ball(g,paint(0x8a7a3a,.95,0),-1+i*.5,2.748,-.9+.4*sin(i*2),.35,.006,.3))
    set(k,1.6,1.35,0,p=>{lathe(p,iron(0x3a4a3a),[[.16,0],[.18,.55],[.17,.55],[.15,.02]],20);for(const s of [-1,1])rod(p,cloth(s>0?0x7a2a4a:0x2a5a4a),s*.05,.1,0,s*.1,.95,.03,.035)},.4,.4,.9)
    k.sound('drip',0,-.5)
  }),
  nook('elevatorbtn','按鈕很多的牆','The Wall of Buttons','few',k=>{
    const {g,D}=k, plate=paint(0xb8b4a0,.3,.7,0,'metal')
    slab(g,plate,0,1.4,-D+.04,3,2.1,.06,.02)
    each(165,i=>{const x=-1.32+(i%15)*.188,y=.5+Math.floor(i/15)*.18,on=i%23===7;rod(g,plate,x,y,-D+.06,x,y,-D+.085,.064,18);rod(g,on?glow(0xffb040,5):enamel(0xe9e0c8),x,y,-D+.08,x,y,-D+.1,.05,18);if(i%3===0)sign(g,['0','0'],.05,.05,x,y,-D+.102,{bg:on?'#ffc060':'#e9e0c8'})})
    sign(g,['▲ 全部都到 0 樓','▲ ALL FLOORS: 0'],1.6,.18,0,2.57,-D+.06,{glow:1.6,bg:'#1a0e08',fg:'#ffb040'})
    set(k,1.4,-.9,-.7,p=>stool(p,0x7a2a26,.5),.4,.4,.6);k.sound('tick',0,-1.6)
  }),
  nook('elevensocks','少一隻的襪子','Every Lost Sock','warm',k=>{
    const {g,rand,W}=k
    each(4,r=>{const z=-1.5+r*.55;rod(g,enamel(0xe9e4d6),-W,2.3,z,W,2.3,z,.004,4);each(10,i=>{const x=-1.65+i*.36,c=cloth([0xb5281a,0x3e6a7a,0xd9a72e,0x5a7a4a,0xe0d6c0,0x6a4a7a][Math.floor(rand()*6)]);tube(g,c,[[x,2.27,z],[x+.01,2.02,z],[x+.02,1.93,z+.03],[x+.02,1.9,z+.17]],[.045,.043,.05,.04],10,16);box(g,timber(),x,2.29,z,.015,.07,.02)})})
    each(46,i=>{const a=rand()*6.3,r=.75*rand()**.7;const p=at(g,-.9+r*cos(a),-1+r*sin(a),rand()*6,.05+.36*(1-r/.75)*rand());tube(p,cloth([0xb5281a,0x3e6a7a,0xd9a72e,0x5a7a4a,0xe0d6c0,0x6a4a7a][i%6]),[[-.13,0,0],[.02,.02,.01],[.1,0,.04],[.09,-.01,.15]],[.045,.04,.045,.035],8,12)})
    k.block(-.9,-1,1.2,1.2,.5);note(k,1.1,1.45,['都在這裡。','So this is where they go.'],1)
  }),
  nook('keys','沒有鎖的鑰匙','Keys without Locks','warm',k=>{
    const {g,D,W,rand}=k, metal=[brass(),iron(0xc0c2bc),iron(0xb08a5a)]
    const key=(p:T.Object3D,m:T.Material)=>{const o=new T.Mesh(new T.TorusGeometry(.032,.008,6,14),m);o.position.y=-.04;p.add(o);box(p,m,0,-.12,0,.012,.11,.008);for(const y of [-.15,-.17])box(p,m,.015,y,0,.024,.01,.006)}
    slab(g,timber(0x5a3a22),0,1.45,-D+.03,3.5,2,.04,.01)
    each(180,i=>{const p=new T.Group();p.position.set(-1.62+(i%18)*.19,2.38-Math.floor(i/18)*.2,-D+.075);p.rotation.z=(rand()-.5)*.3;p.scale.setScalar(.85+.3*rand());g.add(p);rod(p,metal[0],0,0,-.03,0,0,.01,.005,5);if(i!==83)key(p,metal[Math.floor(rand()*3)])})
    each(26,i=>{const p=at(g,(rand()*2-1)*1.5,-1.3+1.3*rand(),rand()*6,.01);p.rotation.x=PI/2;key(p,metal[i%3])})
    set(k,W-.35,-.6,-PI/2,p=>{slab(p,timber(0x7a5230),0,1,0,.8,2,.08,.01);ball(p,brass(),.3,1,.06,.035,.035,.03);sign(p,['沒有鎖','NOT LOCKED'],.4,.14,0,1.5,.045)},.3,.9,2)
  }),
  nook('library0','一本書的圖書館','Library with One Book','none',k=>{
    const {g}=k
    for(const s of [-1,1])set(k,s*1.68,-.7,-s*PI/2,p=>shelf(p,2.2,2.4,k.rand,'none',timber(0x5a3a22)),.4,2.3,2.4)
    set(k,0,-1.1,0,p=>{lathe(p,timber(0x5a3a22),[[.28,0],[.24,.06],[.07,.14],[.06,.9],[.16,.98]],22);slab(p,timber(0x5a3a22),0,1.03,0,.6,.04,.44,.01,.35);for(const s of [-1,1])sheet(p,paint(0xf2ead2,.9,0,0,'card'),(u,v)=>[s*.24*u,1.07+.035*sin(u*PI*.8)-(v-.5)*.13,(v-.5)*.33],8,3,.03);box(p,card(0x7a2a22),0,1.05,0,.52,.012,.36,.35)},.6,.6,1.2)
    const cone=glow(0xffe0a0,20);rod(g,iron(),0,2.3,-1.1,0,2.75,-1.1,.01,5);lathe(at(g,0,-1.1,0,2.12),enamel(0x2a4a3a),[[.17,0],[.05,.16],[.02,.2]],24);ball(g,cone,0,2.13,-1.1,.05,.05,.05)
    note(k,0,1.75,['已借出：全部\n歸還：1','On loan: all\nReturned: 1'],1);k.lamp(0,-1.1,{warm:true});k.lamp(0,.4,{warm:true})
  },true),
  // ---- Dangerous, or at least unwelcoming.
  nook('nails','地板上的釘子','Nails, Pointing Up','panel',k=>{
    const {g,rand}=k
    each(230,()=>{const x=(rand()*2-1)*1.7,z=-1.75+1.95*rand();rod(g,iron(0x6a5a4a),x,0,z,x+.03*(rand()-.5),.09+.09*rand(),z+.03*(rand()-.5),.006,4)})
    // More of them in the wall, all but where somebody stood.
    each(2600,()=>{const x=(rand()*2-1)*1.75,y=.12+2.5*rand(),a=Math.abs(x)
      const body=Math.hypot(x,y-1.62)<.17||y>.8&&y<1.45&&a<.27-.1*Math.abs(y-1.2)||y<=.8&&a>.03&&a<.2||y>.85&&y<1.42&&a>.3+(1.42-y)*.35&&a<.42+(1.42-y)*.35
      if(!body)rod(g,iron(0x4a4038),x,y,-k.D,x,y,-k.D+.035,.021,6)})
    k.block(0,-.8,3.7,2,1);for(const s of [-1,1])rod(g,timber(),s*1.8,.45,.3,0,.45+.05*s,.32,.02);sign(at(g,0,.36),['赤腳請繞路','NOT BAREFOOT'],.8,.26,0,.46,0,{bg:'#e0b020'})
    each(3,i=>{const p=at(g,-1+i,-1.1,i);slab(p,timber(0x7a5a3a),0,.03,0,.9,.04,.16,.005,0,0,.05*i);each(5,q=>rod(p,iron(),-.35+q*.17,.02,0,-.35+q*.17,.14,0,.005,4))})
    set(k,1.4,1.1,.4,p=>toolbox(p),.5,.4,.5)
  }),
  nook('drill','往下挖的人','Somebody Dug Down','none',k=>{
    const {g,rand}=k
    k.pit(-.35,-.85,.68)
    each(40,i=>{const a=i*.7,r=.95+.4*rand();ball(g,stone([0x8a7a5a,0x6a6458,0xa89a72][i%3]),-.35+Math.max(-.95,Math.min(.95,r*1.3*cos(a)))*1.05,.04,-.85+r*Math.sign(sin(a))*Math.max(.75,Math.abs(sin(a))),.06+.09*rand(),.05+.05*rand(),.06+.08*rand())})
    for(const s of [-.2,.2])rod(g,timber(),-.35+s,-1.9,-1.4,-.35+s,.95,-1.6,.025);each(9,i=>rod(g,timber(),-.55,-1.7+i*.3,-1.415-i*.021,-.15,-1.7+i*.3,-1.415-i*.021,.018))
    set(k,1.4,-1.2,0,p=>bucket(p),.4,.4,.4);rod(g,timber(),1.75,.05,-.5,1.8,1.3,-.8,.017);slab(g,iron(),1.745,.14,-.47,.2,.28,.02,.01,.2)
    set(k,1.3,.2,.3,p=>{rod(p,enamel(0xd9a72e),0,0,0,0,.05,0,.14,20);rod(p,iron(),0,.05,0,0,1.1,0,.018);slab(p,enamel(0xd9a72e),0,1.2,0,.42,.28,.1,.02,-.4);box(p,glow(0xfff0d0,26),0,1.18,-.055,.36,.22,.01,-.4)},.4,.4,1.4)
    note(k,1.05,1.9,['第 41 天\n底下還是地毯','Day 41\nMore carpet underneath'],1);k.lamp(.4,.4,{warm:true});k.sound('wind',-.35,-.85)
  }),
  nook('cocoon','牆角的繭','Something in the Corner','few',k=>{
    const {g,rand}=k, silk=paint(0xd8d0b4,.95,0,0,'fur')
    tube(g,silk,[[-1.05,2.75,-1.2],[-1.05,2.35,-1.2],[-1,1.75,-1.15],[-1.02,1.05,-1.15],[-1.05,.6,-1.2]],[.03,.18,.38,.34,.06],14,34)
    each(70,i=>{const a=rand()*6.3,y=.75+1.7*rand(),t=i%2;const e:[number,number,number]=t?[-1.86,rand()*2.7,-1.86+2.6*rand()]:[-1.86+2.8*rand(),rand()*2.7,-1.86];rod(g,silk,-1.03+.3*cos(a),y,-1.17+.3*sin(a),...e,.004,3)})
    each(12,i=>tube(g,silk,[[-1.35,.95+i*.12,-1.05],[-1.02,1+i*.12,-.78],[-.7,.93+i*.12,-1.1]],[.012,.016,.012],5,10))
    k.block(-1.15,-1.25,1.2,1.1,2.7);for(const [x,z,s] of [[1.1,-1.3,.12],[1.35,-1.05,.09],[.9,-1.05,.08]])ball(g,silk,x,s,z,s,s*1.3,s)
    slab(g,cloth(0x7a5a2a),.2,.12,-.9,.34,.24,.2,.05,0,.4);note(k,1.1,1.6,['它在做夢。小聲。','It is dreaming. Quietly.'],1)
  }),
  nook('traps','抓什麼用的捕獸夾','Traps, Set for What?','few',k=>{
    const {g,rand}=k
    each(8,i=>{const x=-1.35+.9*(i%4),z=-1.4+.75*(i>>2)+.1*rand(),p=at(g,x,z,rand()*3,.03),m=iron(0x5a4a3c);torus(p,m,0,0,0,.2,.012);for(const s of [-1,1])each(9,q=>{const a=q*PI/9+.17,c=new T.Mesh(new T.ConeGeometry(.013,.07,5),m);c.position.set(.2*cos(a)*s,.04,.2*sin(a)*s);p.add(c)});rod(p,m,0,0,0,0,.02,0,.07,16);box(p,m,0,0,0,.6,.012,.04);k.block(x,z,.4,.4,.3)})
    slab(g,card(0xd9a72e),1.05,.07,-.62,.16,.1,.12,.02);note(k,0,1.7,['誘餌：杏仁水\n結果：0','Bait: almond water\nCaught: 0'],1.1)
  }),
  nook('watchers','滿牆的窺視孔','The Peepholes','few',k=>{
    const {g,W,D,rand}=k
    const eye=(p:T.Object3D,x:number,y:number,on:boolean)=>{const r=.03+.02*rand();rod(p,brass(),x,y,-.01,x,y,.02,r,16);on?(ball(p,enamel(0xf0ece0),x,y,.016,r*.75,r*.75,.012),ball(p,paint(0x2a4a3a,.2,0),x+.006,y,.025,r*.35,r*.35,.006),ball(p,paint(0x050505,.1,0),x+.006,y,.029,r*.17,r*.17,.004)):rod(p,paint(0x050505,.2,0),x,y,.015,x,y,.024,r*.7,14)}
    for(const p of [at(g,0,-D+.01),at(g,-W+.01,0,PI/2),at(g,W-.01,0,-PI/2)])each(62,i=>eye(p,-1.7+3.4*rand(),.3+2.2*rand(),i%4===0))
    set(k,0,-.9,PI,p=>plainChair(p,0x6b4327),.5,.5,.9);note(k,0,2.5,['房客須知：請保持安靜','Tenants: please keep quiet'],1)
  }),
  nook('doorstack','被堵住的門','What They Kept Out','none',k=>{
    const {g,D,rand}=k
    door(at(g,-.1,-D+.05),0x5a3a2a);cable(g,[-.6,1.25,-D+.16],[.5,1.25,-D+.16],.05,.02,0x8a8c88)
    set(k,-.5,-1.35,.1,p=>cabinet(p,4,0x6a6c5a),.7,.7,1.4);set(k,.55,-1.3,-.15,p=>{table(p,1.1,.6,.74);const q=new T.Group();q.position.set(0,.98,0);q.rotation.set(PI,0,.1);p.add(q);plainChair(q,0x8a6236)},1.2,.7,1.2)
    sofa(at(g,-.1,-.75,.08),1.7,0x6a5a3a);k.block(-.1,-.75,1.8,.9,.9)
    each(5,i=>box(g,timber([0x8a6236,0x7a5230][i%2]),-.1,.45+i*.42,-D+.13,1.5,.13,.03,0,0,(rand()-.5)*.35))
    for(const [x,z] of [[1.45,.2],[-1.5,.4]])set(k,x,z,x,p=>carton(p,.5,.4,.45),.55,.5,.5)
    lamp(k,1.6,-.75,7);note(k,1.35,1.9,['它只敲三下。\n不要數出聲。','It only knocks three times.\nDo not count aloud.'],.9);k.lamp(-.4,.4,{warm:true});k.sound('tick',0,-1.7)
  }),
]
