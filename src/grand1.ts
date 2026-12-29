import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, bed, cabinet, carton, officeChair, picture, sign, sofa, table, plant } from './furniture'
import { blob, limb, sheet, type Bar } from './shapes'
import { bulbs, sedan } from './rooms'
import { cone, cracks, crate, dark, drum, fern, flag, gauge, hoarding, rebar, rust, stack, steel, valve } from './props1'
import { airUnit, cable, duct, leaves, neon, type Leaf } from './sets1'
import { bench, brass, campLamp, candle, cloth, container, enamel, glow, glowSign, hazardTape, iron, lantern, lathe, mug, pane, rail, stone, stool, timber, torus, truss, steam } from './props2'
import type { Kit, Scene } from './kit'

// The great landmarks around the old map of Level 1.
const {PI,sin,cos}=Math
const carColors=[0x8e1f1c,0x23405e,0xc9cac4,0x15171a,0x7a2a26,0x31506e]
const ring=(n:number,f:(a:number,i:number)=>void)=>{for(let i=0;i<n;i++)f(i*2*PI/n,i)}
// Things stacked up to the height f gives, seen from outside only.
const heap=(k:Kit,x0:number,x1:number,z0:number,z1:number,top:number,size=1.2)=>{
  const nx=Math.round((x1-x0)/size), nz=Math.round((z1-z0)/size), ny=Math.round(top/size), a=(x1-x0)/nx, b=(z1-z0)/nz, c=top/ny
  for(let y=0;y<ny;y++)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(i===0||j===0||i===nx-1||j===nz-1)
    crate(at(k.g,x0+(i+.5)*a,z0+(j+.5)*b,Math.floor(k.rand()*4)*PI/2+(k.rand()-.5)*.03,y*c),a*.985,c*.985,b*.985)
}

export const grand:Scene[]=[
  // The one under the open sky. It lies before the garden and lets the sun into it.
  {id:'court',zh:'天光終見的中庭',en:'The Courtyard Where Daylight Came',w:12,d:8,h:12,arch:true,light:'none',doors:[['l',3],['r',4],['b',3],['b',6]],look:['garden','lawn','none'],build(k){
    const {g,rand}=k, bark=paint(0x5a4632,.95,0,0,'bark'), list:Leaf[]=[]
    // A path of slabs from the garden to the tree, and on to both gates.
    const way=(ax:number,az:number,bx:number,bz:number)=>{
      const l=Math.hypot(bx-ax,bz-az), n=Math.round(l/1.15)
      for(let i=0;i<=n;i++)slab(g,stone(i%2?0xb4b0a2:0xa39f92),ax+(bx-ax)*i/n+(rand()-.5)*.2,.02,az+(bz-az)*i/n+(rand()-.5)*.2,1+.2*rand(),.06,.85+.2*rand(),.03,0,rand()*.5)
    }
    way(-10,-15.4,-1,-3)
    way(2,-15.4,-1,-3)
    way(-23.4,-2,-4,1)
    way(23.4,2,4,2)
    // The great tree, with a house in it.
    limb(g,bark,[[0,-.3,0],[.2,1.6,.1],[-.1,3.4,-.1],[.3,5.4,.2],[0,7,0]],[1.15,.8,.66,.5,.26],18,24)
    k.block(0,0,1.9,1.9,6)
    ring(8,(a,i)=>limb(g,bark,[[.5*cos(a),.7,.5*sin(a)],[1.3*cos(a+.1),.16,1.3*sin(a+.1)],[(2.2+rand())*cos(a+.2),-.04,(2.2+rand())*sin(a+.2)]],[.36,.2,.03],9,9))
    const crowns:[number,number,number,number][]=[[0,8.6,0,2.5]]
    ring(9,(a,i)=>{
      const r=3.2+1.6*rand(), y=5.6+1.7*rand(), b=4.2+(i%3)*.8
      limb(g,bark,[[.2*cos(a),b,.2*sin(a)],[r*.5*cos(a),b+.9,r*.5*sin(a)],[r*cos(a),y,r*sin(a)]],[.32,.2,.05],9,10)
      crowns.push([r*cos(a),y+.6,r*sin(a),1.7+.6*rand()])
    })
    for(const [x,y,z,r] of crowns){
      ball(g,paint(0x31491f,.95,0,0,'cloth'),x,y,z,r*.66,r*.48,r*.66)
      for(let i=0;i<1100;i++){
        const a=rand()*6.28, u=rand()*2-1, s=Math.sqrt(1-u*u), q=r*(.72+.34*rand())
        list.push([x+q*s*cos(a),y+q*u*.76,z+q*s*sin(a),s*cos(a),u+.35,s*sin(a),.12+.09*rand()])
      }
    }
    // Lawn, longer round the tree, with flowers in drifts.
    for(let i=0;i<9000;i++){
      const x=(rand()*2-1)*(k.W-.2), z=(rand()*2-1)*(k.D-.2)
      list.push([x,.03+.05*rand(),z,rand()-.5,.9,rand()-.5,.07+.06*rand()])
    }
    leaves(g,list,rand)
    const drift=(x:number,z:number,color:number,n:number)=>{
      for(let i=0;i<n;i++){
        const r=1.6*Math.sqrt(rand()), a=rand()*6.28, X=x+r*cos(a), Z=z+r*sin(a), h=.22+.25*rand()
        rod(g,paint(0x557038,.7,0),X,0,Z,X+.03,h,Z,.006,4)
        ball(g,paint(color,.7,0),X+.03,h,Z,.045,.03,.045)
        ball(g,paint(0xe0b030,.6,0),X+.03,h+.02,Z,.018,.018,.018)
      }
    }
    for(const [x,z,c] of [[-6,-8,0xe9e4f0],[7,-9,0xd9607a],[-14,5,0xe9c040],[13,8,0x8a6ad0],[-9,10,0xd9607a],[17,-6,0xe9e4f0],[-19,-9,0x8a6ad0],[4,11,0xe9c040]])drift(x,z,c,46)
    // Sunflowers along the far wall.
    for(let i=0;i<26;i++){
      const x=-20+i*1.6+rand(), z=k.D-1.2-rand()*.8, h=1.5+.9*rand()
      limb(g,paint(0x5d7538,.8,0),[[x,0,z],[x+.05,h*.6,z],[x,h,z-.12]],[.03,.024,.018],6,7)
      rod(g,paint(0x3a2616,.95,0),x,h,z-.12,x,h+.02,z-.19,.13,14)
      ring(12,a=>box(g,paint(0xe9b020,.7,0),x+.19*cos(a),h+.01+.19*sin(a),z-.15,.13,.06,.012,0,0,a))
      for(const s of [-1,1])box(g,paint(0x557038,.7,0),x+s*.16,h*.5,z,.3,.01,.14,0,.3,s*.4)
    }
    // The house: planks, a roof, a ladder and a lamp in its window.
    const hut=at(g,-2.4,1.5,.3,4.1)
    box(hut,timber(0x7a5a36),0,0,0,2.7,.12,2.3)
    for(const [x,z,w,d] of [[0,-.95,2.1,.08],[-1,0,.08,1.9],[1,0,.08,1.9]])for(let i=0;i<6;i++)box(hut,timber(i%2?0x9a744a:0x8a6640),x,.2+i*.25,z,w,.235,d)
    for(const s of [-1,1])box(hut,timber(s>0?0x9a744a:0x8a6640),s*.72,.88,.95,.66,1.6,.08)
    for(const s of [-1,1])for(let i=0;i<5;i++)box(hut,paint(i%2?0x8a3b2a:0x9a4634,.8,0,0,'wood'),s*(.13+i*.25),2.12-i*.17,0,.32,.035,2.5,0,0,-s*.6)
    box(hut,glow(0xffd79a,3),-1.05,1,0,.02,.5,.6)
    for(const s of [-.2,.2])rod(g,timber(),-2.1+s,0,3.4,-2.1+s,4.2,2.75,.03)
    for(let i=1;i<13;i++)rod(g,timber(),-2.3,i*.32,3.4-i*.05,-1.9,i*.32,3.4-i*.05,.02,6)
    // A swing on the longest bough, moving a little though there is no wind.
    limb(g,bark,[[.2,4.7,.3],[2.6,5.2,2],[4.6,5,3.4]],[.3,.2,.12],9,10)
    k.move(3.9,5.05,2.9,.6,p=>{
      for(const s of [-.32,.32])rod(p,paint(0xb09a6a,.95,0),s,0,0,s,-4.5,0,.012,5)
      box(p,timber(0xa07a4a),0,-4.52,0,.8,.04,.28)
    },(p,t)=>{p.rotation.x=.12*sin(t*1.5)})
    k.block(3.9,2.9,.8,.8,1)
    // A picnic nobody has cleared away, benches, and a pond.
    const cloth1=at(g,-8.5,3.4,.3)
    for(let i=0;i<8;i++)for(let j=0;j<6;j++)box(cloth1,paint((i+j)%2?0xe9e4d6:0xb5342a,.95,0,0,'cloth'),(i-3.5)*.3,.075,(j-2.5)*.3,.3,.012,.3)
    slab(cloth1,timber(0xa8824a),.6,.2,-.3,.46,.24,.32,.03)
    for(let i=0;i<5;i++)mug(cloth1,-.7+i*.3,.08,.3-.2*(i%2),[0xe9e2cf,0x4a7a9a,0xc9602a][i%3])
    ball(cloth1,paint(0xb5231a,.35,0),-.1,.13,-.3,.055,.055,.055)
    ball(cloth1,paint(0xb5231a,.35,0),.08,.13,-.38,.055,.055,.055)
    for(const [x,z,turn] of [[-12,-6.5,.6],[9,3.8,-1.9],[10.5,-7.5,2.6]]){
      bench(at(g,x,z,turn))
      k.block(x,z,1.5,1.3,.9)
    }
    k.water(12,18.5,8.6,12.6)
    for(let i=0;i<30;i++){
      const a=i*2*PI/30, x=15.25+3.5*cos(a), z=10.6+2.25*sin(a)
      slab(g,stone(i%3?0x9a978c:0x86837a),x,.12,z,.75,.34,.55,.1,0,-a+rand(),.1)
      k.block(x,z,.55,.55,.4)
    }
    for(let i=0;i<9;i++){
      const x=13.2+4*rand(), z=9.4+2.4*rand()
      rod(g,paint(0x4f7a2a,.6,0),x,.05,z,x,.062,z,.2+.1*rand(),14)
      if(i%3===0)ring(7,a=>box(g,paint(0xe9c4d0,.7,0),x+.07*cos(a),.12,z+.07*sin(a),.1,.012,.05,0,-a,.6))
    }
    // White sheets drying in the sun.
    for(const x of [-18.5,-13.5])rod(g,timber(),x,0,9,x,2.2,9,.05)
    rod(g,dark(),-18.5,2.1,9,-13.5,2.1,9,.008,4)
    for(let i=0;i<4;i++)sheet(g,cloth([0xf0ece0,0xd8e2ea,0xf0ece0,0xe9d8c4][i]),(u,v)=>[-18+i*1.18+u*1,2.1-1.5*v,9+.08*sin(u*7+i)*v],14,10,.012)
    k.block(-16,9,5,.3,2)
    for(let i=0;i<30;i++)fern(at(g,(rand()*2-1)*22,(rand()<.5?-1:1)*(k.D-.7-rand()),rand()*6),.5+.4*rand(),rand)
    sign(at(g,-4.2,-6,.5),['我們數過了：\n走了兩千層，\n只有這裡看得見天。','We counted: two thousand\nstoreys, and only here\ncan you see the sky.'],1.1,.6,0,1.15,.04,{written:true})
    box(g,timber(),-4.2,.6,-6,.07,1.2,.05,0,.5)
    k.block(-4.2,-6,.4,.4,1.2)
    for(const [x,z] of [[0,-6],[-14,-10],[14,2]])k.sound('bird',x,z)
    k.sound('wind',0,4)
  }},
  {id:'storeys',zh:'兩千層的天井',en:'Shaft of Two Thousand Storeys',w:5,d:5,h:13,arch:true,light:'none',doors:[['f',2],['b',2],['l',2],['r',2]],look:['concrete','slab','dusk'],build(k){
    const {g}=k, R=4.5, edge=stone(0x8d8f8a), inner=stone(0x6a6c69), deep=46
    k.pit(0,0,R)
    // Down it goes, storey under storey, each with its own ring of lamps.
    const wall=new T.LatheGeometry([new T.Vector2(R,-deep),new T.Vector2(R,-.1)],56)
    wall.scale(-1,1,1)
    g.add(new T.Mesh(wall,inner))
    for(let n=0;n<11;n++){
      const y=-3.2-n*4
      torus(g,edge,0,y,0,R-.08,.2,true,48)
      ring(18,(a,i)=>{if((i*7+n*5)%11)box(g,glow(i%6===n%6?0xffb45a:0xdff0ff,11),(R-.12)*cos(a),y-.34,(R-.12)*sin(a),.1,.12,.8,0,-a)})
      ring(6,(a,i)=>box(g,dark(),(R-.03)*cos(a+.3),y+1.1,(R-.03)*sin(a+.3),.05,2.1,1.1,0,-a-.3))
      const p=at(g,0,-R+.06,0,y+.9)
      sign(p,[String(1996-n),String(1996-n)],1.5,.6,0,0,.02,{bg:'#20221f',fg:'#ffd27a',glow:2.4})
    }
    rod(g,paint(0x010101,1,0),0,-deep-.1,0,0,-deep,0,R,40)
    // The parapet, and the place where it is gone.
    torus(g,edge,0,.04,0,R+.12,.16,true,56)
    ring(44,(a,i)=>{
      const x=(R+.5)*cos(a), z=(R+.5)*sin(a), gone=i===6||i===5
      if(!gone){
        rod(g,steel(),x,0,z,x,1.08,z,.024)
        k.block(x,z,.55,.55,1)
        const b=a+2*PI/44
        if(i!==4)for(const y of [.55,1.08])rod(g,steel(),x,y,z,(R+.5)*cos(b),y,(R+.5)*sin(b),.022)
      }
    })
    rebar(at(g,(R+.2)*cos(5.5*2*PI/44),(R+.2)*sin(5.5*2*PI/44),-PI/2,.1),k.rand,6)
    for(const [x,z] of [[4.4,5.6],[5.6,4.2]])cone(at(g,x,z))
    // Galleries go up the walls as well, with cars that were left on them.
    for(let n=0;n<3;n++){
      const y=3.9+n*3
      for(let side=0;side<4;side++){
        const p=at(g,0,0,side*PI/2,y)
        box(p,edge,0,0,-k.W+1.15,2*k.W,.3,2.3)
        rail(p,-k.W+2.3,-k.W+2.25,k.W-2.3,-k.W+2.25,.15,1)
        for(let i=-3;i<=3;i++)box(p,i%2?dark():iron(0x5a6262),i*2.5,1.3,-k.W+.03,1.1,2.1,.05)
        for(const s of [-1,1])if((n*3+side+(s>0?1:0))%4)box(p,glow([0xfff0d2,0xdff0ff,0xffc27a][(n+side)%3],15),s*3.6,-.19,-k.W+1.2,1.6,.05,.16)
        sign(p,[String(1998+n),String(1998+n)],1,.4,0,-.02,-k.W+2.32,{bg:'#c39a28',fg:'#24221e'})
      }
    }
    for(const [x,y,z,turn,c] of [[-6,4.05,-8.7,PI/2,0],[8.75,4.05,4,0,1],[5,7.05,8.75,PI/2,2],[-8.75,7.05,-3,.1,3],[2,10.05,-8.7,PI/2,4]])sedan(at(g,x,z,turn,y),()=>-2.5,carColors[c],true)
    // One of them did not stop in time.
    {
      const p=at(g,-1.5,6.2,PI,7)
      p.rotation.order='YXZ'
      p.rotation.x=.5
      sedan(p,()=>-2.5,0xc9cac4,true)
      for(const s of [-.6,.6])rod(g,steel(),-1.5+s,7.4,7.4,-1.5+s,12.9,7.4,.02)
    }
    for(const [a,b] of [[-3,-1],[2,2],[1,-3],[-2,3]])cable(g,[a,12.9,b],[a*.7,-14,b*.7],0,.02)
    for(const [x,z] of [[-7.8,-7.8],[7.8,7.8],[-7.8,7.8],[7.8,-7.8]])k.lamp(x,z,{kind:'hang',y:3.2,power:1.6})
    for(const [x,z] of [[-5.5,0],[5.5,0],[0,5.5],[0,-5.5]])k.lamp(x,z,{kind:'box',y:12.2,tone:'cold',power:2.6})
    sign(g,['往下丟東西，\n聽不到落地的聲音','Drop something in.\nIt never lands.'],1.5,.5,-6.4,1.7,-k.D+.05,{written:true})
    k.sound('wind',0,0)
  }},
  {id:'mount',zh:'箱子山',en:'Mount Crate',w:5,d:5,h:12,arch:true,light:'none',doors:[['f',0],['r',4],['b',4]],look:['pale','worn','sheet'],build(k){
    const {g,rand}=k, plank=timber(0xa08055)
    // Up along one side, across the back, up the other side to the summit.
    k.rise(-7,-4.8,-4.2,5.6,2.4,0)
    k.rise(-7,7,-7,-4.2,2.4)
    k.rise(4.8,7,-4.2,5.2,2.4,4.8)
    k.rise(-3.6,7,5.2,7.2,4.8)
    k.rise(-3.6,4.8,-3,5.2,4.8)
    heap(k,-3.6,4.8,-3,7.2,4.7)
    heap(k,-7,7,-7,-4.2,2.3,1.15)
    for(let i=0;i<8;i++)crate(at(g,5.9,-3.6+i*1.18),2.1,2.3+i*.29,1.16)
    for(let i=0;i<6;i++)crate(at(g,-5.9,-3.6+i*1.18),2.1,Math.max(.2,2.15-i*.29),1.16)
    const lay=(x:number,w:number,z0:number,z1:number,y0:number,y1:number)=>{
      const n=Math.round(w/.27), l=Math.hypot(z1-z0,y1-y0), a=Math.atan2(y1-y0,z1-z0)
      for(let i=0;i<n;i++)box(g,timber([0xa08055,0x8f7048,0xb09062][i%3]),x-w/2+(i+.5)*w/n,(y0+y1)/2-.025,(z0+z1)/2,w/n-.012,.05,l,-a)
      if(y0!==y1)for(let q=.05;q<1;q+=.09)box(g,timber(0x6b4a2a),x,y0+(y1-y0)*q+.012,z0+(z1-z0)*q,w,.03,.05,-a)
    }
    lay(-5.9,2.2,-4.2,5.6,2.4,.01)
    lay(0,14,-7,-4.2,2.4,2.4)
    lay(5.9,2.2,-4.2,5.2,2.4,4.8)
    lay(1.7,10.6,5.2,7.2,4.8,4.8)
    lay(.6,8.4,-3,5.2,4.8,4.8)
    for(const [a,b,c,d,y] of [[-7,-7,7,-7,2.4],[-3.6,-3,4.7,-3,4.8],[-3.6,-3,-3.6,7.2,4.8],[-3.6,7.2,7,7.2,4.8],[7,5.2,7,7.2,4.8]])rail(g,a,b,c,d,y,1,timber(0x7a5a36))
    // The camp at the summit.
    const y=4.8
    flag(at(g,.6,-2.6,0,y),2.4,1.6,2.6)
    for(const s of [-1.3,1.3])rod(g,steel(),.6+s,y,-2.65,.6+s,y+4.4,-2.65,.03)
    sofa(at(g,2.6,1,-PI/2,y),1.7,0x7a5a3a)
    k.block(2.6,1,.95,1.7,6)
    crate(at(g,1.1,1,.1,y),.9,.45,.7)
    k.block(1.1,1,.8,.95,6)
    campLamp(g,1.1,y+.45,1.1,26)
    mug(g,.9,y+.45,.8)
    bulbs({g},-3.4,-2.8,4.6,5,y+3)
    bulbs({g},4.6,-2.8,-3.4,5,y+3)
    for(const [x,z] of [[-3.5,-2.9],[4.7,-2.9],[4.7,5.1],[-3.5,5.1]])rod(g,timber(),x,y,z,x,y+3.05,z,.04)
    sign(at(g,-1.8,-2.55,0,y),['頂峰：4 公尺 80\n昨天是 4 公尺 60','THE SUMMIT: 4.8 m\nYesterday it was 4.6'],1.2,.5,0,1.5,0,{bg:'#a6804f'})
    // More of it up to the ceiling, where no way leads.
    for(let i=0;i<34;i++){
      const s=i%2?-1:1, z=-8.9+i*.52, h=1+Math.floor(rand()*4)
      if(z>k.D-3.2||z<-k.D+3.4&&s>0||Math.abs(z)<9.3&&i%3===0)continue
      for(let q=0;q<h;q++)crate(at(g,s*(k.W-.7),z,(rand()-.5)*.16,q*1.02),1.05,1,.98)
      k.block(s*(k.W-.7),z,1.2,1.1,2)
    }
    for(const z of [-6,0,6])truss(g,-k.W,k.W,10.6,z)
    for(const [x,z] of [[-6,-7],[6,-7],[-6,2],[6,2],[0,-1],[-2,8.4],[6.5,8.4]])k.lamp(x,z,{kind:'box',y:9.6,tone:'warm',power:2.4})
    k.sound('fire',1.1,1)
  }},
  {id:'turbines',zh:'停不下來的渦輪廳',en:'Turbine Hall That Will Not Stop',w:4,d:7,h:13,arch:true,light:'none',doors:[['f',1],['b',2],['l',5]],look:['brick','dark','dusk'],build(k){
    const {g}=k, green=paint(0x5a7a6a,.45,.3,0,'metal'), cream=paint(0xc9c2a8,.5,.2,0,'metal'), black=iron(0x26292a)
    // Tall arched windows on one side, with evening behind them that never ends.
    for(let i=0;i<5;i++){
      const z=-10.4+i*5.2, p=at(g,k.W-.02,z,-PI/2)
      box(p,glow(0xff9a48,3.2),0,5.4,0,2.6,6,.03)
      rod(p,glow(0xff9a48,3.2),0,8.4,-.015,0,8.4,.015,1.3,36)
      for(const x of [-1.3,-.43,.43,1.3])box(p,black,x,5.9,.04,.09,7.2,.08)
      for(let y=2.4;y<9.4;y+=1)box(p,black,0,y,.04,2.6,.07,.08)
      box(p,stone(0xa9a496),0,2.25,.12,3.1,.24,.4)
    }
    // Three of them, one behind the other.
    for(let i=0;i<3;i++){
      const z=-8.6+i*8, p=at(g,1.2,z)
      box(p,stone(0x77766f),0,.35,0,4.2,.7,6)
      const body=at(p,0,0,0,2.1)
      body.rotation.x=PI/2
      lathe(body,green,[[0,-2.5],[.7,-2.5],[.75,-2.2],[1.5,-1.9],[1.62,-1.6],[1.62,-.2],[1.35,0],[1.1,.3],[1.1,.9],[1.4,1.05],[1.45,1.3],[1.45,2.1],[1.2,2.3],[.5,2.45],[0,2.45]],40)
      for(const y of [-1.6,-.9,-.2,1.3,2.1])torus(body,cream,0,y,0,y>1?1.47:1.63,.07,true,40)
      for(const y of [-1.6,-.2])ring(24,a=>rod(body,steel(),1.72*cos(a),y-.12,1.72*sin(a),1.72*cos(a),y+.12,1.72*sin(a),.035,6))
      box(p,cream,0,.95,0,3.2,.55,4.6)
      // Steam in and out.
      duct(g,[[2.6,3,z-1],[2.6,5.2,z-1],[-1,6.4,z-1],[-1,12.8,z-1]],.42,0x8f8a7a,1.4)
      duct(g,[[-.1,2.6,z+1.6],[-2.2,2.6,z+1.6],[-2.2,.2,z+1.6]],.26,0x7a4a30,1)
      valve(at(g,-.95,z+1.2,-PI/2,1.4),.3)
      for(const q of [-.8,-.35,.1])gauge(at(p,-1.62,q,-PI/2,1.35),1+i*.5+q,.16)
      k.block(1.2,z,4.3,6,4)
      sign(at(p,-1.62,-1.6,-PI/2),['一二三'[i]+' 號機',`UNIT ${i+1}`],.8,.26,0,1.25,.01,{bg:'#2e3b45',fg:'#e9e6d2'})
      // The shaft between them still turns.
      k.move(1.2,2.1,z+(i<2?3.3:-3.3),0,m=>{
        rod(m,steel(),0,0,-.9,0,0,.9,.2,20)
        rod(m,rust(),0,0,-.28,0,0,.28,.62,28)
        ring(8,a=>rod(m,brass(),.48*cos(a),.48*sin(a),-.34,.48*cos(a),.48*sin(a),.34,.055,8))
        box(m,paint(0xd9d6c8,.5,0),0,.52,0,.1,.18,.58)
      },(m,t)=>{m.rotation.z=t*(i===1?3.1:2.2)})
    }
    // The gallery over the lane, with its desks, and the crane high up.
    box(g,iron(0x5c5a50),-6.3,4.4,0,3,.14,2*k.D)
    for(let z=-13;z<13;z+=.5)box(g,black,-6.3,4.49,z,3,.03,.06)
    rail(g,-4.8,-k.D,-4.8,k.D,4.5)
    for(let z=-12;z<13;z+=4)rod(g,black,-4.9,0,z,-4.9,4.4,z,.09,12),k.block(-4.9,z,.3,.3,4)
    for(const z of [-8,0,8]){
      const p=at(g,-7.3,z,PI/2,4.5)
      slab(p,cream,0,.5,0,2.2,1,.6,.03)
      box(p,black,0,1.15,-.1,2.2,.5,.1,-.3)
      for(let i=0;i<9;i++)rod(p,glow([0xff5030,0xffc04a,0x6ad08a][(i*5+z)%3|0]??0xffc04a,9),-.9+i*.22,1.2,-.02,-.9+i*.22,1.2,.03,.03,10)
    }
    for(const x of [-k.W+.3,k.W-.3])box(g,iron(0x6a5a3a),x,10.2,0,.3,.5,2*k.D)
    for(const o of [-.7,.7])box(g,paint(0xc79a2a,.5,.2,0,'metal'),0,10.7,3+o,2*k.W-.4,.6,.3)
    slab(g,paint(0xc79a2a,.5,.2,0,'metal'),1,11.2,3,1.6,.6,1.8,.06)
    for(const o of [-.2,.2])rod(g,dark(),1+o,10.9,3,1+o,6.6,3,.02)
    limb(g,dark(),[[1,6.6,3],[1,6.2,3],[1.25,5.9,3],[1,5.65,3],[.78,5.85,3]],[.12,.1,.09,.08,.03],10,14)
    hazardTape(g,-1.4,-k.D+.4,-1.4,k.D-.4)
    for(const z of [-12.6,12])set2(k,-7.2,z,p=>cabinet(p,4,0x5a6a6c),.6,.7)
    for(let z=-11;z<13;z+=5.5)k.lamp(-3.2,z,{kind:'box',y:9.4,tone:'warm',power:1.7})
    for(let z=-12;z<13;z+=4)k.lamp(-6.3,z,{kind:'hang',y:3.9,power:1.2,tone:'gold',turn:PI/2})
    sign(g,['1896 年停用。\n沒有人告訴它們。','Shut down in 1896.\nNobody told them.'],1.5,.5,-3.4,1.7,k.D-.05,{written:true,turn:PI})
    for(const z of [-8.6,-.6,7.4])k.sound('engine',1.2,z)
  }},
  {id:'gale',zh:'巨扇風井',en:'The Great Fan',w:4,d:4,h:11,arch:true,light:'none',doors:[['f',1]],look:['concrete','slab','dusk'],build(k){
    const {g}=k, z=-k.D+1.6, y=5.4, R=4.4, hull=iron(0x3d4344)
    // Daylight of a sort, far behind the blades.
    rod(g,glow(0xbfe0ff,5.5),0,y,-k.D+.03,0,y,-k.D+.06,R,48)
    ring(12,a=>box(g,dark(),(R/2)*cos(a),y+(R/2)*sin(a),-k.D+.2,R,.07,.12,0,0,a))
    for(const r of [1.4,2.8])torus(g,dark(),0,y,-k.D+.2,r,.05,false,40)
    const throat=new T.LatheGeometry([[R+.55,-1.5],[R+.55,.95],[R+.1,.6],[R,.2],[R,-1.5]].map(([a,b])=>new T.Vector2(a,b)),56)
    throat.rotateX(PI/2)
    const collar=new T.Mesh(throat,hull)
    collar.position.set(0,y,z)
    g.add(collar)
    ring(28,a=>rod(g,rust(),(R+.4)*cos(a),y+(R+.4)*sin(a),z+.8,(R+.4)*cos(a),y+(R+.4)*sin(a),z+1.02,.07,8))
    k.move(0,y,z,0,m=>{
      const blade=iron(0x23282a)
      rod(m,iron(0x55595a),0,0,-.5,0,0,.55,.7,30)
      ball(m,iron(0x55595a),0,0,.5,.66,.66,.4)
      ring(6,a=>{
        const p=new T.Group()
        p.rotation.z=a
        m.add(p)
        sheet(p,blade,(u,v)=>{
          const r=.55+u*(R-.75), w=(.42+.75*Math.sin(PI*Math.min(1,u*1.15))*.9), q=(v-.5)*2*w, twist=.75-.42*u
          return [r,q*cos(twist)+.18*u*u,q*sin(twist)]
        },12,6,.05)
      })
    },(m,t)=>{m.rotation.z=-t*.85})
    // The bars in front, one torn open.
    for(let i=-7;i<=7;i++)if(i!==3)rod(g,steel(),i*.6,.15,z+1.5,i*.6,y*2-.6,z+1.5,.03)
    limb(g,steel(),[[1.8,.15,z+1.5],[1.9,2,z+1.6],[2.5,3.3,z+2.3]],[.03,.03,.03],7,12)
    for(const h of [.4,y,10.2])box(g,hull,0,h,z+1.5,9.4,.12,.1)
    k.block(0,z+.4,2*k.W,2.6,4)
    // What it has drawn in and held against the bars, and what flies towards it.
    for(let i=0;i<70;i++){
      const a=k.rand()*6.28, r=4*Math.sqrt(k.rand())
      box(g,paint([0xd9d4c4,0xc9b586,0xe4e0d4][i%3],.92,0,0,'card'),r*cos(a),Math.max(.3,y+r*sin(a)),z+1.56+k.rand()*.04,.21,.29,.004,(k.rand()-.5)*.5,(k.rand()-.5)*.6,k.rand()*3)
    }
    for(let i=0;i<9;i++)k.move((k.rand()-.5)*9,1+k.rand()*5,2+k.rand()*3,0,m=>{box(m,paint(0xd9d4c4,.92,0,0,'card'),0,0,0,.21,.004,.29)},(m,t)=>{
      const q=(t*.11+i*.37)%1
      m.children[0].position.set(.5*sin(q*14+i),.4*sin(q*9+i*2),2.5-q*9)
      m.children[0].rotation.set(q*21+i,q*13,q*17)
    })
    for(const s of [-1,1]){
      duct(g,[[s*6.9,1.2,-6.8],[s*6.9,1.2,6]],.5,0x7f8482,1.5)
      duct(g,[[s*6.9,2.5,-6.8],[s*6.9,2.5,7.6]],.34,0x6a6f6d,1.5)
      k.block(s*6.9,-.4,1.1,13,3)
    }
    for(let x=-5.6;x<6;x+=.4)box(g,hull,x,.012,.6,.05,.024,8.4)
    hazardTape(g,-5.6,-2.6,5.6,-2.6,.2)
    for(const x of [-3.4,3.4])k.lamp(x,3.4,{kind:'hang',y:6.6,tone:'gold',power:1.5})
    sign(at(g,3.6,k.D-.05,PI),['它吸進去的\n比吹出來的多','It draws in more\nthan it blows out'],1.4,.5,0,1.8,0,{bg:'#c39a28',fg:'#24221e'})
    k.sound('wind',0,-3)
    k.sound('engine',0,-6)
  }},
  {id:'cistern',zh:'地下蓄水宮',en:'The Sunken Cistern',w:5,d:6,h:9,arch:true,light:'none',doors:[['f',2],['b',2],['l',3],['r',3]],look:['block','dark','dusk'],build(k){
    const {g}=k, pale=stone(0xa8a08a), old=stone(0x8a8474)
    k.water(-k.W,-1.7,-k.D,.3)
    k.water(1.7,k.W,-k.D,.3)
    k.water(-k.W,-1.7,3.7,k.D)
    k.water(1.7,k.W,3.7,k.D)
    // Causeways of slabs between the ways in.
    const kerb=(x:number,z:number,w:number,d:number)=>box(g,pale,x,.09,z,w,.18,d)
    for(let z=-k.D+.6;z<k.D;z+=1.2)for(const x of [-.85,.85])slab(g,stone(0x7d7a70),x,.02,z,1.62,.05,1.12,.02)
    for(let x=-9;x<10;x+=1.2)if(Math.abs(x)>1.8)for(const z of [1.15,2.85])slab(g,stone(0x7d7a70),x,.02,z,1.12,.05,1.62,.02)
    for(const s of [-1,1]){
      kerb(s*1.75,(-k.D+.3)/2,.2,k.D+.3)
      kerb(s*1.75,(3.7+k.D)/2,.2,k.D-3.7)
      kerb(s*(1.75+k.W)/2,.25,k.W-1.75,.2)
      kerb(s*(1.75+k.W)/2,3.75,k.W-1.75,.2)
    }
    // Rows of columns, no two capitals from the same building, joined by arches.
    const xs=[-7.4,-3.6,3.6,7.4], zs=[-9.6,-5.8,-2,6,9.8]
    for(const x of xs)for(const [j,z] of zs.entries()){
      const kind=(xs.indexOf(x)*3+j)%4
      lathe(at(g,x,z),kind%2?pale:old,[[.72,0],[.72,.3],[.6,.34],[.62,.5],[.5,.56],[.46,3],[.42,5],[.52,5.1],[.46,5.2],...kind<2?[[.5,5.3],[.82,5.8]]:[[.66,5.3],[.6,5.5],[.85,5.75]]],26)
      box(g,pale,x,5.95,z,1.75,.3,1.75)
      if(kind===1)ring(12,a=>limb(at(g,x,z),pale,[[.5*cos(a),5.2,.5*sin(a)],[.7*cos(a),5.6,.7*sin(a)],[.95*cos(a),5.55,.95*sin(a)]],[.05,.07,.03],6,8))
      k.block(x,z,1.1,1.1)
    }
    const arch=(ax:number,az:number,bx:number,bz:number)=>{
      const n=12, r=Math.hypot(bx-ax,bz-az)/2, along=Math.atan2(-(bz-az),bx-ax)
      for(let i=0;i<n;i++){
        const a=(i+.5)*PI/n, p=at(g,(ax+bx)/2+cos(along)*r*.92*cos(a),(az+bz)/2-sin(along)*r*.92*cos(a),along,6.1+Math.min(2.1,r)*sin(a))
        p.rotation.z=a-PI/2
        box(p,i%2?paint(0x8a5a44,.88,0,0,'stone'):old,0,.16,0,r*.92*PI/n*1.12,.5,.7)
      }
    }
    for(const z of zs)for(const [a,b] of [[-7.4,-3.6],[-3.6,3.6],[3.6,7.4]])arch(a,z,b,z)
    for(const x of xs)for(const [a,b] of [[-9.6,-5.8],[-5.8,-2],[-2,6],[6,9.8]])arch(x,a,x,b)
    // A boat with a lantern, a head lying on its side, and coins on the bottom.
    const boat=at(g,-5.4,-3.8,.7,.02), hull=timber(0x5a3a22)
    sheet(boat,hull,(u,v)=>{const z=(u-.5)*3.4, w=.55*(1-Math.abs(u*2-1)**2.6), a=(v-.5)*PI;return [w*sin(a)*1.1,.42-.36*cos(a)+.16*Math.abs(u*2-1)**3,z]},20,12,.05)
    for(const z of [-.8,.3])box(boat,hull,0,.32,z,.9,.04,.24)
    rod(boat,hull,0,.2,1.4,0,1.7,1.5,.025)
    lantern(boat,0,1.35,1.5,1.68,0xffc070,.14,14)
    k.block(-5.4,-3.8,2.4,2.8,.6)
    const face=at(g,5.5,8,.5,.35)
    face.rotation.z=PI/2-.15
    blob(face,pale,'fallenhead',()=>[[0,0,0,0,.4,-.05,.55,.66],[0,.1,.42,0,.32,.5,.2,.12],[-.24,.36,.42,.24,.36,.42,.1,.1],[0,-.18,.38,0,-.18,.42,.16,.14],[0,-.7,-.12,0,-.3,-.1,.4,.36],[-.4,.5,-.2,.4,.5,-.2,.42,.42]],.12,.07)
    k.block(5.5,8,1.6,1.4,1)
    for(let i=0;i<40;i++){const x=2.3+3*k.rand(), z=-1.8*k.rand();rod(g,brass(),x,.045,z,x,.052,z,.02,12)}
    for(const x of [-5.5,5.5])for(const z of [-7.7,-3.9,7.9])k.lamp(x,z,{kind:'hang',y:4.6,tone:'gold',power:1.9,steady:true})
    for(const z of [-10,-4,2,9])lantern(g,0,3.6,z,8.9,0xffb45a,.26,11)
    for(const x of [-7,7])lantern(g,x,3.4,2,8.9,0xffb45a,.22,11)
    for(const [x,z] of [[-8.6,-10.6],[8.7,-6],[-8.7,8]])box(g,glow(0x4ad0c0,2.2),x,.05,z,1.2,.02,1.2)
    sign(g,['第 1997 層供水。\n沒有人找到過進水口。','Water for storey 1997.\nNobody has found where\nit comes in.'],1.5,.6,3.9,1.7,k.D-.05,{written:true,turn:PI})
    for(const [x,z] of [[-5,-7],[5,-3],[0,8]])k.sound('drip',x,z)
  }},
  {id:'reactor',zh:'還亮著的反應爐',en:'The Reactor, Still Lit',w:5,d:5,h:12,arch:true,light:'none',doors:[['f',2],['l',1]],look:['pale','slab','sheet'],build(k){
    const {g}=k, R=3.7, white=enamel(0xd5d8d4), blue=(p:number)=>glow(0x2a8cff,p)
    // The pool: a rim to lean on, and light that has no lamp.
    const rim=new T.LatheGeometry([[R,.12],[R,.98],[R+.12,1.06],[R+.5,1.06],[R+.6,.98],[R+.6,0]].map(([a,b])=>new T.Vector2(a,b)),56)
    g.add(new T.Mesh(rim,white))
    ring(16,a=>k.block((R+.25)*cos(a),(R+.25)*sin(a),1.4,1.4,1.05))
    k.block(0,0,2*R,4.4,1.05)
    k.block(0,0,4.4,2*R,1.05)
    rod(g,blue(1.5),0,.05,0,0,.12,0,R,56)
    const water=new T.MeshStandardMaterial({color:0x0c4a8a,emissive:0x1a78ff,emissiveIntensity:1.1,roughness:.05,metalness:0})
    water.userData.finish='water'
    const top=new T.Mesh(new T.CircleGeometry(R,56).rotateX(-PI/2),water)
    top.position.y=.86
    g.add(top)
    // The core stands in the water; its rods come out of it.
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<12){
      box(g,blue((i+j)%2?7:4.5),i*.42,.8,j*.42,.3,.2,.3)
      if((i+j)%2===0)rod(g,steel(),i*.42,.8,j*.42,i*.42,2.5+.4*((i*i+j)%3),j*.42,.035,8)
      if((i+j)%2===0)rod(g,enamel(0xc23a22),i*.42,2.5+.4*((i*i+j)%3),j*.42,i*.42,2.72+.4*((i*i+j)%3),j*.42,.07,10)
    }
    // The bridge over it, and the crane that hangs the rods.
    for(const z of [-.75,.75])box(g,iron(0x6a7072),0,3.6,z,2*k.W,.3,.14)
    for(let x=-9.6;x<9.8;x+=.42)box(g,iron(0x4a4f50),x,3.78,0,.06,.04,1.5)
    for(const z of [-.78,.78])rail(g,-k.W,z,k.W,z,3.8,1,paint(0xc79a2a,.5,.2))
    slab(g,paint(0xc79a2a,.5,.2,0,'metal'),0,5.4,0,1.6,.9,1.4,.08)
    for(const [a,b] of [[-.6,-.4],[.6,-.4],[-.6,.4],[.6,.4]])rod(g,steel(),a,5,b,a*.6,3.2,b*.6,.02)
    for(const x of [-1,1])rod(g,iron(0x6a7072),x*.5,5.8,0,x*3,11.9,0,.09,12)
    // A shell of white panels overhead, like the inside of a lid.
    ring(24,(a,i)=>{
      const p=at(g,7.4*cos(a),7.4*sin(a),-a-PI/2,9.6)
      box(p,i%2?white:enamel(0xbfc4c2),0,0,0,1.96,2.6,.08,.5)
      if(i%3===0)box(p,glow(0xdff0ff,8),0,-1.42,.15,1.2,.08,.12)
    })
    torus(g,iron(0x6a7072),0,8.4,0,7,.16,true,60)
    torus(g,iron(0x6a7072),0,10.9,0,6.2,.12,true,60)
    // The control desk. Someone has kept their place at it.
    for(let i=0;i<5;i++){
      const a=PI/2+(i-2)*.28+PI, p=at(g,8.3*cos(a)*.95,8.3*sin(a),-a-PI/2)
      slab(p,enamel(0x9fb0a4),0,.45,0,2.2,.9,.8,.04)
      box(p,enamel(0x8a9a90),0,1.05,-.2,2.2,.62,.1,-.42)
      for(let q=0;q<10;q++)for(let r=0;r<3;r++)rod(p,glow([0xff5030,0xffc04a,0x6ad08a,0xdff0ff][(q*3+r*5+i)%4],q%4?1.2:10),-.95+q*.21,.9+r*.15,-.09-r*.065,-.95+q*.21,.92+r*.15,-.055-r*.065,.03,8)
      if(i%2===0)gauge(at(p,.6,.02,0,1.35),1.4,.15)
      k.block(8.3*cos(a)*.95,8.3*sin(a),1.9,1.1,1.3)
    }
    officeChair(g,.3,-6.7,.4,0x8a3b2a)
    k.block(.3,-6.7,.5,.5,.9)
    mug(g,.55,.91,-7.4)
    for(const [x,z,turn] of [[k.W-.03,-4,-PI/2],[-k.W+.03,4.5,PI/2]])picture(at(g,x,z,turn),1.4,1.4,0,2.1,0,(c,W,H)=>{
      c.fillStyle='#d9b020';c.fillRect(0,0,W,H)
      c.fillStyle='#1c1a14'
      for(let i=0;i<3;i++){c.beginPath();c.moveTo(W/2,H/2);c.arc(W/2,H/2,W*.38,i*2.094-.52-PI/2,i*2.094+.52-PI/2);c.fill()}
      c.fillStyle='#d9b020';c.beginPath();c.arc(W/2,H/2,W*.12,0,7);c.fill()
      c.fillStyle='#1c1a14';c.beginPath();c.arc(W/2,H/2,W*.08,0,7);c.fill()
    })
    for(const [x,z] of [[7.6,6.4],[8.3,6.9],[8.2,5.9],[-8.3,-7.6]])drum(at(g,x,z),0xc79a2a),k.block(x,z,.6,.6,.9)
    hazardTape(g,-5.4,5.4,5.4,5.4)
    for(const [x,z] of [[-7,-3],[7,3],[-6,7],[6,7]])k.lamp(x,z,{kind:'hang',y:3.3,tone:'cold',power:.9,steady:true})
    sign(g,['不要看水裡。\n水裡也有人在看。','Do not look into the water.\nIt has someone looking out.'],1.6,.5,-3.6,1.7,k.D-.05,{written:true,turn:PI})
    k.sound('engine',0,0)
  }},
  {id:'platform',zh:'最後一個月台',en:'The Last Platform',w:4,d:7,h:5.6,arch:true,light:'none',doors:[['r',1],['r',5],['f',2]],look:['pale','slab','dusk'],build(k){
    const {g,D}=k, tile=paint(0xd8dcd2,.22,0,0,'plastic'), band=paint(0x2a6a5a,.25,0,0,'plastic'), silver=paint(0xa9b0b0,.35,.6), red=enamel(0xa3281e)
    // The train came in, and the wall closed on its first carriage.
    const tx=-4.9, W=1.42, z0=-D+.05, z1=9.6, L=z1-z0, mz=(z0+z1)/2, fl=.28
    k.rise(tx-W,tx+W,z0,z1,fl)
    box(g,iron(0x33383a),tx,fl/2,mz,2*W,fl,L)
    box(g,paint(0x8a8578,.6,0,0,'stone'),tx,fl+.004,mz,2*W-.1,.01,L-.1)
    const doors=[-9.5,-3.2,3.1,8]
    for(const s of [-1,1]){
      const x=tx+s*W, open=(z:number)=>s>0&&doors.some(d=>Math.abs(z-d)<.75)
      let from=z0
      const wall=(a:number,b:number)=>{
        const w=b-a, m=(a+b)/2
        if(w<.05)return
        box(g,silver,x,.72,m,.09,.9,w)
        box(g,red,x+s*.05,1.06,m,.012,.16,w)
        box(g,silver,x,2.36,m,.09,.42,w)
        for(let q=a+.5;q<b-.2;q+=1.5){
          const l=Math.min(1.3,b-q-.1)
          box(g,glow(0xfff0c8,1.5),x,1.66,q+l/2-.1,.02,.9,l)
          box(g,silver,x,1.66,q+l+.02-.1,.1,1,.14)
        }
        box(g,silver,x,1.66,a+.1,.1,1,.2)
        k.block(x,m,.14,w,2.4)
      }
      for(const d of s>0?doors:[]){
        wall(from,d-.7)
        from=d+.7
        for(const e of [-1,1])box(g,silver,x-.06,1.32,d+e*1.02,.05,2.02,.66)
        box(g,glow(0xffa030,5),x+.06,2.5,d,.03,.08,.3)
      }
      wall(from,z1)
    }
    sheet(g,silver,(u,v)=>{const a=(v-.5)*PI;return [tx+(W+.05)*sin(a),2.5+.5*cos(a),z0+L*u]},2,14,.05)
    box(g,paint(0xd9d6c8,.6,0),tx,2.5,mz,2*W-.1,.04,L)
    for(let z=z0+1.4;z<z1;z+=2.6)box(g,glow(0xfff0d2,13),tx,2.46,z,.22,.04,1.7)
    for(const s of [-1,1])for(let z=z0+.8;z<z1-.4;z+=.52)if(!(s>0&&doors.some(d=>Math.abs(z-d)<1.1))){
      slab(g,cloth(0x3a5a6a),tx+s*1.08,fl+.42,z,.5,.12,.48,.03)
      slab(g,cloth(0x3a5a6a),tx+s*1.32,fl+.74,z,.1,.55,.48,.03)
    }
    for(const s of [-1,1])k.block(tx+s*1.1,-6.3,.55,4,1),k.block(tx+s*1.1,0,.55,4,1),k.block(tx+s*1.1,5.5,.55,3,1)
    for(const z of [-11,-6.4,-1.6,3.1,7]){
      rod(g,brass(),tx,fl,z,tx,2.48,z,.02)
      for(const s of [-.6,.6])for(let q=0;q<3;q++){
        rod(g,cloth(0xe9e2cf),tx+s,2.46,z+q*.5,tx+s,2.1,z+q*.5,.01,4)
        torus(g,cloth(0xe9e2cf),tx+s,2.03,z+q*.5,.07,.012,false,14)
      }
    }
    // The end that stands clear: lamps, a sign, and an empty cab.
    box(g,silver,tx,1.3,z1,2*W+.05,2.4,.1)
    box(g,paint(0x11161a,.1,.2),tx,1.9,z1+.06,2.1,.85,.02)
    sign(g,['Level 2','Level 2'],1.1,.24,tx,2.52,z1+.07,{bg:'#120c08',fg:'#ffb040',glow:4})
    for(const s of [-1,1])rod(g,glow(0xfff0c8,24),tx+s*.95,.86,z1+.02,tx+s*.95,.86,z1+.1,.13,20)
    k.block(tx,z1,2*W,.3,2.6)
    // Rails that run on under the wall, and the pit nobody can climb out of.
    for(const s of [-.7,.7])box(g,steel(),tx+s,.07,(z1+D)/2,.08,.12,D-z1)
    for(let z=z1+.4;z<D;z+=.6)box(g,timber(0x4a3a2a),tx,.02,z,2.4,.05,.26)
    k.block(tx,(z1+D)/2+.2,2*W,D-z1,1)
    const own=k.rand
    for(let i=0;i<3;i++)cracks(at(g,tx+(i-1)*1.4,-D+.02,0,2.4+.5*(i%2)),1.7,own,.2,8)
    // The platform: tiles, columns, seats, a clock that waits.
    for(let z=-D+.2;z<D;z+=.4)box(g,paint(0xc39a28,.6,0,0,'stone'),-3.1,.006,z,.3,.012,.36)
    for(const [a,b] of [[-D,-11.6],[-8.4,4.4],[7.6,D]]){
      box(g,tile,k.W-.02,1.5,(a+b)/2,.03,3,b-a)
      box(g,band,k.W-.03,1.95,(a+b)/2,.03,.5,b-a)
      for(let z=a+.15;z<b;z+=.3)box(g,paint(0xb9beb4,.4,0),k.W-.037,1.5,z,.004,3,.012)
      for(let y=.15;y<3;y+=.3)box(g,paint(0xb9beb4,.4,0),k.W-.037,y,(a+b)/2,.004,.012,b-a)
    }
    for(const z of [-6.8,-2,2.8]){
      const p=at(g,k.W-.05,z,-PI/2)
      sign(p,['第 1997 層','STOREY 1997'],2.2,.42,0,1.95,0,{bg:'#2a6a5a',fg:'#eef0e6'})
    }
    for(let z=-11;z<13;z+=5.5){
      rod(g,tile,1.2,0,z,1.2,5.5,z,.34,24)
      for(const y of [1.9,2.1])torus(g,band,1.2,y,z,.345,.03)
      k.block(1.2,z,.62,.62)
      bench(at(g,3.4,z+1.6,-PI/2),2)
      k.block(3.4,z+1.6,.6,2,.9)
    }
    for(const z of [-5.4,5.6]){
      const p=at(g,-1.4,z,PI/2,3.5)
      for(const s of [-1,1])rod(g,dark(),-1.4,3.9,z+s,-1.4,5.5,z+s,.02)
      slab(p,dark(),0,.1,0,2.6,.62,.16,.03)
      for(const s of [0,PI])sign(at(p,0,0,s),['下一班：0 分鐘','NEXT TRAIN: 0 MIN'],2.4,.42,0,.1,.09,{bg:'#0c0a08',fg:'#ffb040',glow:3.4})
    }
    rod(g,dark(),-.9,4,0,-.9,4,.24,.42,30)
    for(const s of [0,PI]){
      const p=at(g,-.9,.12,s,4)
      rod(p,paint(0xf0ead6,.4,0,.9),0,0,.12,0,0,.14,.37,30)
      box(p,dark(),0,.11,.145,.03,.24,.006)
      box(p,dark(),.02,.15,.15,.02,.32,.006)
    }
    slab(g,red,6.9,.95,-9.8,.9,1.9,.75,.04)
    box(g,glow(0xe9f4ff,2),6.44,1.15,-9.8,.02,1.1,.62)
    k.block(6.9,-9.8,1,1,1.9)
    slab(g,paint(0x5a4632,.9,0,0,'cloth'),3.3,.62,-3.1,.44,.36,.24,.04)
    for(let z=-12;z<13;z+=3)for(const x of [-1.6,4])if((z+12)/3%4!==2||x>0)k.lamp(x,z,{kind:'batten',y:5,power:1.9,turn:PI/2,tone:x>0?'warm':'cold'})
    k.sound('engine',tx,0)
    k.sound('tick',-.9,0)
  }},
  {id:'containers',zh:'貨櫃峽谷',en:'Container Canyon',w:5,d:5,h:12,arch:true,light:'none',doors:[['f',2],['b',2],['r',2]],look:['sheet','worn','sheet'],build(k){
    const {g,rand}=k, colors=[0x9a3a22,0x1f4a6a,0x2f6a4a,0xb8842a,0x7a7f7c,0x5a2a3a,0xa8552a], names=['ANX','B.N.T.G.','M.E.G.','KOL','ARIANE']
    const spots:[number,number,number][]=[[-8.5,-6.6,4],[-8.5,-.3,3],[-8.5,6,4],[-4.6,-6.4,3],[-4.6,5.8,2],[4.6,-6.2,4],[8.5,-6.6,3],[4.6,5.9,3],[8.5,6.3,4]]
    let n=0
    for(const [x,z,h] of spots){
      for(let y=0;y<h;y++){
        const open=y===0&&x===-4.6&&z>0
        container(at(g,x+(rand()-.5)*(y?.24:0),z+(rand()-.5)*(y?.5:0),y&&rand()<.3?.04*(rand()-.5):open||rand()<.5?0:PI,y*2.6),colors[(n*3+y)%7],open,n%2?names[(n+y)%5]:'')
        n++
      }
      if(!(x===-4.6&&z>0))k.block(x,z,2.44,6.1,2.6)
    }
    // Somebody lives in the open one.
    const hx=-4.6, hz=5.8
    k.block(hx-1.15,hz,.16,6,2.6)
    k.block(hx+1.15,hz,.16,6,2.6)
    k.block(hx,hz-2.95,2.4,.2,2.6)
    bed(at(g,hx-.65,hz-1.8,0,.16),.8,0x7a3b2c)
    k.block(hx-.65,hz-1.8,.85,2.1,.8)
    table(at(g,hx+.75,hz-1.9,PI/2,.16),1.1,.5,.7)
    k.block(hx+.75,hz-1.9,.55,1.1,1)
    campLamp(g,hx+.8,.86,hz-1.6,30)
    mug(g,hx+.7,.86,hz-2.1)
    for(let i=0;i<4;i++)ball(g,glow(0xffc98a,16),hx-.9+i*.6,2.35,hz+.2,.045,.05,.045)
    box(g,cloth(0x8a5a3a),hx,.175,hz+.6,1.3,.02,2)
    plant(at(g,hx+.8,hz+1.9,0,.16),.8,rand)
    k.block(hx+.85,hz+1.9,.4,.4,1)
    // One is on its way up, and has been for years.
    const crane=iron(0xb8842a)
    for(const z of [-9.2,8.6])for(const o of [-.4,.4])box(g,crane,0,11,z+o,2*k.W,.5,.12)
    for(const x of [-1,1])box(g,crane,x,11.4,0,.4,.35,2*k.D)
    slab(g,crane,0,11,-.4,2.6,.6,1.6,.06)
    k.move(0,10.8,-.4,.35,m=>{
      const p=at(m,0,0,0,-5.2)
      container(p,0xa8552a,false,'ANX')
      for(const a of [-1.1,1.1])for(const b of [-2.8,2.8])rod(m,dark(),a,-2.6,b,a*.3,0,b*.12,.02,5)
    },(m,t)=>{m.rotation.set(.02*sin(t*.5),.35+.1*sin(t*.21),.018*sin(t*.63))})
    for(const [x,z,s] of [[1.5,-8.8,0],[-1.8,1,1.4],[6.6,.8,.3]]){stack(at(g,x,z,s),rand);k.block(x,z,1.2,1.2,1.4)}
    for(const [x,z] of [[7.8,1.6],[8.5,1.1],[8.4,-1.2]])drum(at(g,x,z),0x3d5a6b),k.block(x,z,.6,.6,.9)
    for(let z=-9;z<9.6;z+=1.5)box(g,paint(0xc39a28,.7,0,0,'stone'),0,.003,z,.14,.005,.8)
    for(const [x,z] of [[0,-7],[0,2.6],[0,7.6],[6.5,.2],[-6.4,1.9]])k.lamp(x,z,{kind:'box',y:9.8,tone:x?'cold':'warm',power:3.4})
    for(const [x,z] of [[-2.9,-3],[2.8,3.2],[6.5,-9.3]])k.lamp(x,z,{kind:'hang',y:4.4,tone:'gold',power:1.4,steady:true})
    sign(at(g,1.9,9.7,PI),['收件地址都是同一個：\n「你剛剛離開的地方」','They are all addressed\nto the same place:\nwhere you just left.'],1.5,.6,0,1.7,0,{written:true})
  }},
  {id:'hotel',zh:'倒掛旅館',en:'The Hotel That Hangs',w:5,d:5,h:14,arch:true,light:'none',doors:[['f',2],['l',2],['r',2]],look:['concrete','slab','dusk'],build(k){
    const {g}=k, S=3.7, top=14, foot=3.6, face=paint(0xb09a7c,.8,0,0,'stone'), trim=stone(0xd0c4a8)
    // It grows down from the ceiling. Its roof is the lowest part.
    box(g,face,0,(top+foot)/2,0,2*S,top-foot,2*S)
    for(let n=0;n<4;n++)box(g,trim,0,foot+.12+n*2.5+(n?-.1:0),0,2*S+.36,n?.16:.4,2*S+.36)
    for(let side=0;side<4;side++){
      const p=at(g,0,0,side*PI/2)
      for(let floor=0;floor<4;floor++)for(let i=0;i<4;i++){
        const x=-2.6+i*1.73, y=foot+1.5+floor*2.5, lit=(side*7+floor*5+i*3)%8
        pane(p,x,y,S+.02,.95,1.35,0,lit<5?[0xffc67a,0xffb45a,0xffd8a0,0xff9a6a,0xcfe6ff][lit]:0,lit<5?3.4:0)
        box(p,trim,x,y+.78,S+.1,1.2,.1,.24)
        // Balconies, the right way for nobody.
        if((i+floor+side)%3===0){
          box(p,trim,x,y+.86,S+.45,1.4,.1,.9)
          for(let q=0;q<7;q++)rod(p,iron(),x-.62+q*.207,y+.8,S+.86,x-.62+q*.207,y-.05,S+.86,.014,5)
          rod(p,iron(),x-.65,y-.05,S+.86,x+.65,y-.05,S+.86,.022)
          if(floor%2){
            for(let q=0;q<5;q++)ball(p,paint(q%2?0x4f7a2a:0xb5342a,.8,0),x-.4+q*.2,y+.55-.05*(q%2),S+.7,.1,.13,.1)
          }
        }
        // A shadow at one of the windows.
        if(lit===2&&i%2){
          ball(p,dark(),x,y-.18,S+.035,.12,.15,.02)
          box(p,dark(),x,y+.24,S+.035,.36,.56,.02)
        }
      }
      if(side%2===0){
        const s=at(p,S*.99,S+.55,0,8.6)
        slab(s,dark(),0,0,0,.72,4.6,.2,.04)
        for(const [q,c] of ['旅','館','有','房'].entries()){
          const m=sign(s,[c,'INN '[q]||' '],.56,.86,0,1.55-q*1.04,.115,{bg:'#1a0a0c',fg:'#ff6a4a',glow:5})
          m.rotation.z=PI
        }
      }
    }
    // The roof garden, water tank and aerials, all pointing at the floor.
    rod(g,rust(),-1.6,foot-1.3,-1.4,-1.6,foot-.1,-1.4,.75,24)
    for(const a of [-1,1])for(const b of [-1,1])rod(g,iron(),-1.6+a*.5,foot-.2,-1.4+b*.5,-1.6+a*.5,foot,-1.4+b*.5,.05)
    rod(g,steel(),1.7,foot,.9,1.7,1.5,.9,.03)
    for(let i=0;i<5;i++)rod(g,steel(),1.7-.4+i*.05,1.7+i*.3,.9,2.1-i*.05,1.7+i*.3,.9,.014,6)
    box(g,face,1.4,foot-.8,-1.7,1.3,1.6,1.5)
    box(g,glow(0xffb45a,3),1.4,foot-.85,-.94,.6,1.1,.02)
    rod(g,glow(0xff3a2a,26),1.7,1.42,.9,1.7,1.52,.9,.05,10)
    // Below: the water that shows it the right way up, and seats to look at it.
    k.water(-3.4,3.4,-3.4,3.4)
    for(const s of [-1,1]){
      box(g,trim,s*3.5,.14,0,.24,.28,7.2)
      box(g,trim,0,.14,s*3.5,7,.28,.24)
      k.block(s*3.5,0,.3,7.2,.3)
      k.block(0,s*3.5,7.2,.3,.3)
    }
    for(const [x,z,turn] of [[-5.6,-4,PI/2],[5.6,4,-PI/2],[5.6,-4.4,-PI/2],[-5.6,4.4,PI/2]]){
      bench(at(g,x,z,turn),2)
      k.block(x,z,.7,2.1,.9)
      const s=Math.sign(x)
      rod(g,iron(0x26292a),x+s*.9,0,z,x+s*.9,2.8,z,.045,12)
      ball(g,glow(0xffd8a0,9),x+s*.9,3,z,.19,.19,.19)
      k.block(x+s*.9,z,.25,.25,3)
    }
    for(const [x,z] of [[-7.6,-7.6],[7.6,7.6],[7.6,-7.6],[-7.6,7.6]])k.lamp(x,z,{kind:'box',y:9,tone:'cold',power:4})
    // The bell for the porter, on a post. The key rack is full.
    sign(at(g,-3.5,k.D-.05,PI),['櫃台在三樓。\n請從天花板進來。','Reception is on the third floor.\nPlease use the ceiling.'],1.8,.5,0,1.8,0,{bg:'#5a1c14',fg:'#e9d8a8'})
    k.sound('musicbox',0,0)
  }},
  {id:'henge',zh:'車之巨石陣',en:'Carhenge',w:5,d:5,h:9,arch:true,light:'none',doors:[['f',2],['b',2],['l',2]],look:['concrete','worn','dusk'],build(k){
    const {g}=k, own=k.rand
    // Nose down in the slab, in a ring, with others laid across them.
    ring(8,(a,i)=>{
      const x=6.3*cos(a+PI/8), z=6.3*sin(a+PI/8), p=at(g,x,z,-a-PI/8+PI/2,1.75)
      p.rotation.order='YXZ'
      p.rotation.x=PI/2+(own()-.5)*.1
      sedan(p,()=>-2.5,carColors[i%6],true)
      k.block(x,z,2,2,4)
      const crack=at(g,x,z,0,.004)
      crack.rotation.x=-PI/2
      cracks(crack,1.7,own,.8,12)
      if(i%2===0){
        const b=a+PI/4, q=at(g,5.85*cos(b),5.85*sin(b),-b+PI,4.32)
        q.rotation.order='YXZ'
        q.rotation.z=PI
        sedan(at(q,0,0,PI/2,-.75),()=>-2.5,carColors[(i+3)%6],true)
      }
    })
    // In the middle, a fire in a hubcap and stones to sit on.
    rod(g,paint(0xb8b6ac,.3,.8),0,0,0,0,.14,0,.62,30)
    for(let i=0;i<20;i++)ball(g,glow(i%3?0xff5a18:0xffa030,15),.42*Math.sqrt(own())*cos(i*2.4),.17,.42*Math.sqrt(own())*sin(i*2.4),.07,.05,.07)
    for(let i=0;i<5;i++)k.move(.16*cos(i*1.3),.2,.16*sin(i*1.3),i,m=>{for(const [s,c,p] of [[1,0xff5a14,3],[.6,0xffa838,7]])limb(m,glow(c,p),[[0,0,0],[.03,.3*s,0],[-.03,.55*s,0],[.02,.8*s,0]],[.03,.13*s,.09*s,.002],8,9)},(m,t)=>{m.scale.y=1+.2*sin(t*8+i*2);m.rotation.y=t+i})
    k.block(0,0,1.2,1.2,.7)
    ring(5,(a,i)=>{
      const x=2.4*cos(a+.3), z=2.4*sin(a+.3)
      slab(g,stone(0x8a877c),x,.2,z,.75,.42,.55,.1,0,i,0)
      k.block(x,z,.7,.7,.5)
    })
    // Circles of white paint, for those who still keep the days.
    for(const [r,n] of [[3.6,40],[8.4,80]] as const)ring(n,(a,i)=>{if(i%7)box(g,paint(0xd9d8d0,.75,0,0,'stone'),r*cos(a),.003,r*sin(a),.08,.005,2*PI*r/n*.8,0,-a)})
    for(let i=0;i<14;i++)candle(g,1.1*cos(i*.45),.0,1.1*sin(i*.45),.08+.1*own())
    for(const [x,z] of [[-8,-8],[8,8],[8,-8],[-8,8]])k.lamp(x,z,{kind:'box',y:7.6,tone:'gold',power:4.5})
    k.lamp(0,0,{kind:'box',y:8.2,tone:'warm',power:7})
    sign(at(g,3.4,9.7,PI),['鑰匙都還插著。\n車頭朝下，指著 Level 0。','The keys are still in them.\nThey all point down,\nat Level 0.'],1.5,.6,0,1.7,0,{written:true})
    k.sound('fire',0,0)
  }},
  {id:'hand',zh:'托燈的巨手',en:'The Hand That Holds the Light',w:4,d:4,h:11,arch:true,light:'none',doors:[['f',1],['l',2]],look:['dusk','dark','dusk'],build(k){
    const {g}=k, mat=stone(0xa39f94)
    // Cast in one pour, up through the floor. Its shuttering was never found.
    blob(g,mat,'greathand',():Bar[]=>[
      [0,-.6,.1,0,2.1,0,1.02,.86],[-.75,3.2,0,.7,3.3,0,.78,.72],[-.6,4.1,-.1,.65,4.2,-.1,.7,.66],
      [-1.15,4.7,0,-1.55,6.1,.1,.42,.36],[-1.55,6.1,.1,-1.35,7,.55,.36,.27],
      [-.35,4.9,-.15,-.5,6.6,-.1,.44,.38],[-.5,6.6,-.1,-.36,7.7,.4,.38,.28],
      [.45,4.9,-.15,.55,6.5,-.1,.43,.37],[.55,6.5,-.1,.42,7.55,.4,.37,.27],
      [1.15,4.6,0,1.55,5.8,.1,.38,.32],[1.55,5.8,.1,1.4,6.7,.5,.32,.23],
      [.95,2.7,.3,1.95,3.7,1,.5,.42],[1.95,3.7,1,1.7,4.8,1.5,.42,.3]
    ],.5,.11)
    ball(g,glow(0xffd79a,9),.15,5.9,1.25,.95,.95,.95)
    k.block(0,0,2.6,2.6)
    ring(12,(a,i)=>{
      const p=at(g,2*cos(a),2*sin(a),0,.004)
      p.rotation.x=-PI/2
      if(i%3===0)cracks(p,2.2,k.rand,.2,6)
      slab(g,stone(0x7f7c73),(1.5+.5*k.rand())*cos(a),.16,(1.5+.5*k.rand())*sin(a),.6,.36,.45,.05,k.rand(),k.rand()*6,.3)
    })
    for(const y of [.8,1.7])for(const x of [-.5,.5])rebar(at(g,x*1.4,1,0,y),k.rand,3)
    // What people have left at its foot.
    for(let i=0;i<34;i++){
      const a=k.rand()*6.28, r=2.5+.9*k.rand()
      candle(g,r*cos(a),0,r*sin(a),.06+.16*k.rand())
    }
    for(const [x,z] of [[2.6,2],[-2.4,2.3],[.4,3]])ring(6,(a,i)=>ball(g,paint([0xd9607a,0xe9e4d6,0xe0b020][i%3],.7,0),x+.09*cos(a),.2+.04*(i%2),z+.09*sin(a),.045,.035,.045)),rod(g,paint(0x4f7a2a,.7,0),x,0,z,x,.2,z,.05,8)
    // Moths have found it.
    for(let i=0;i<7;i++)k.move(.15,5.9,1.25,i,m=>{
      for(const s of [-1,1])box(m,paint(0xb09a7a,.95,0,.4,'cloth'),s*.09,0,1.35+.16*(i%4),.16,.006,.12,0,0,s*.5)
    },(m,t)=>{m.rotation.set(.5*sin(t*.7+i*2),t*(.5+.13*i)+i,.4*cos(t*.9+i))})
    for(const [x,z] of [[-6.2,-6.2],[6.2,-6.2]])k.lamp(x,z,{kind:'hang',y:3.4,power:1.6,tone:'cold'})
    sign(g,['每次停電之後，\n它就握得更緊一點。','After each blackout\nit holds on a little tighter.'],1.6,.5,3.4,1.7,-k.D+.05,{written:true})
  }},
  {id:'viaduct',zh:'斷掉的高架橋',en:'The Broken Overpass',w:4,d:7,h:11,arch:true,light:'none',doors:[['f',1],['b',2],['l',6]],look:['concrete','slab','dusk'],build(k){
    const {g,D}=k, H=4.2, road=paint(0x3a3b3a,.88,0,0,'stone'), side=stone(0xa3a198), x=-2, w=2.5
    k.rise(x-w,x+w,-1,D-1.2,H,0)
    k.rise(x-w,x+w,-5,-1,H)
    // The ramp, the deck, and where it stops.
    const a=Math.atan2(H,D-.2)
    const shape=(pts:number[][],depth:number,mat:T.Material,px:number)=>g.add(new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pts.map(([z,y])=>new T.Vector2(z,y))),{depth,bevelEnabled:false}).rotateY(-PI/2).translate(px,0,0),mat))
    shape([[-1,H-.02],[D-1.2,-.02],[-1,-.02]],2*w,side,x+w)
    box(g,road,x,H/2+.0,(D-2.2)/2,2*w-.5,.05,Math.hypot(D-.2,H),a,0,0)
    box(g,side,x,H-.36,-3,2*w,.7,4)
    box(g,road,x,H+.0,-3,2*w-.5,.05,4)
    for(const s of [-1,1]){
      box(g,side,x+s*(w-.12),H+.45,-2.9,.24,.9,4.2)
      box(g,side,x+s*(w-.12),H/2+.45,(D-2.2)/2,.24,.9,Math.hypot(D-.2,H),a,0,0)
    }
    for(let q=0;q<9;q++)box(g,paint(0xd9c060,.75,0,0,'stone'),x,H*(1-(q+.5)/9)+.04,-1+(q+.5)*(D-.2)/9,.14,.02,.75,a,0,0)
    box(g,paint(0xd9c060,.75,0,0,'stone'),x,H+.032,-2.4,.14,.02,1.6)
    for(let i=0;i<5;i++)rebar(at(g,x-2+i,-5,PI,H-.25-.2*(i%2)),k.rand,5)
    for(let i=0;i<26;i++)slab(g,stone(i%2?0x8a877e:0x9a978e),x+(k.rand()-.5)*5,.15,-7.4+(k.rand()-.5)*4,.3+.7*k.rand(),.25+.3*k.rand(),.3+.5*k.rand(),.04,k.rand(),k.rand()*6,k.rand()*.6)
    k.block(x,-7.4,4.4,2.6,1)
    // Its other half comes out of the far wall and points the wrong way.
    const far=at(g,x+.5,-D,.16,H+.5)
    box(far,side,0,-.36,1.6,2*w,.7,3.4)
    box(far,road,0,.0,1.6,2*w-.5,.05,3.4)
    for(const s of [-1,1])box(far,side,s*(w-.12),.45,1.6,.24,.9,3.4)
    for(let i=0;i<5;i++)rebar(at(far,-2+i,3.3,0,-.3),k.rand,5)
    // Piers under the deck, and a car that stopped just in time.
    for(const z of [-4.2]){
      for(const s of [-1,1])rod(g,side,x+s*1.5,0,z,x+s*1.5,H-.6,z,.5,24),k.block(x+s*1.5,z,1,1)
      box(g,side,x,H-.9,z,4.4,.5,1.1)
    }
    sedan(at(g,x-.9,-2.7,PI,H+.03),()=>-2.5,0xc9cac4,true)
    k.block(x-.9,-2.8,2,4,6)
    for(const s of [-.55,.55])sheet(g,steam(0xfff0c0,.16,.5),(u,v)=>{const r=.1+.9*u, q=v*2*PI;return [x-.9+s+r*.5*cos(q),H+.6+r*.35*sin(q)-.4*u,-4.7-u*4.5]},6,10,.01)
    hoarding(at(g,x+1.2,-4.6,0,H),1.9)
    k.block(x+1.2,-4.6,1.9,.3,6)
    k.block(x,-5.1,5,.2,6)
    // Street lamps that lean over the road; one lies on the floor.
    for(const [z,y] of [[-2,H],[4,H*(1-5/(D-.2))],[9.6,H*(1-10.6/(D-.2))]]){
      const X=x+w+.02
      limb(g,iron(0x5a6062),[[X,y-.4,z],[X,y+3.4,z],[X-.3,y+4,z],[X-1.5,y+4.15,z]],[.075,.06,.05,.045],10,16)
      slab(g,iron(0x5a6062),X-1.7,y+4.12,z,.8,.12,.3,.04)
      box(g,glow(0xffb45a,20),X-1.7,y+4.045,z,.62,.03,.2)
    }
    limb(g,iron(0x5a6062),[[5.6,.12,-2],[5.4,.16,3],[5.2,.4,3.8],[5.9,.5,4.6]],[.075,.06,.05,.045],10,16)
    k.block(5.5,1,.5,6,.4)
    const sg=at(g,3.6,-10.5,.2)
    for(const s of [-1.3,1.3])rod(sg,steel(),s,0,0,s,4.6,0,.06)
    slab(sg,paint(0x1d5a3a,.5,.1),0,3.6,.08,3.4,1.7,.06,.04)
    sign(sg,['Level 1　直行\nLevel 1　右轉\nLevel 1　迴轉','LEVEL 1  AHEAD\nLEVEL 1  RIGHT\nLEVEL 1  U-TURN'],3.2,1.5,0,3.6,.12,{bg:'#1d6b41',fg:'#f2f4f0',glow:.5})
    for(const s of [-1.3,1.3])k.block(3.6+s,-10.5,.3,.4)
    for(const [q,z] of [[4.4,-7],[4.4,0],[4.4,7]])k.lamp(q,z,{kind:'box',y:8.8,tone:'cold',power:6})
    for(const z of [-9,-3,3,9])k.lamp(-6.3,z,{kind:'box',y:8.8,tone:'cold',power:5})
    for(const [q,z] of [[3.6,6.4],[4.6,7.2]])cone(at(g,q,z))
    k.sound('wind',x,-6)
  }},
  {id:'bell',zh:'找到的那口鐘',en:'The Bell You Could Hear',w:4,d:4,h:13,arch:true,light:'none',doors:[['f',2],['r',1]],look:['gothic','dark','gothic'],build(k){
    const {g}=k, oak=timber(0x4a3220), y=4.3
    // It hangs in a frame of beams as thick as a car is wide.
    for(const s of [-1,1]){
      for(const z of [-2.6,2.6]){
        box(g,oak,s*3.6,4.6,z,.5,9.4,.5)
        k.block(s*3.6,z,.6,.6)
      }
      box(g,oak,s*3.6,9.3,0,.6,.6,6.4)
      box(g,oak,s*3.6,6,0,.4,3.6,.3,.9)
      box(g,oak,s*3.6,6,0,.4,3.6,.3,-.9)
    }
    box(g,oak,0,9.8,0,8.2,.7,.8)
    for(const z of [-2.6,2.6])box(g,oak,0,9.3,z,7.6,.5,.4)
    k.move(0,9.4,0,0,m=>{
      const bronze=paint(0x7a6238,.38,.7), p=at(m,0,0,0,y-9.4)
      lathe(p,bronze,[[0,3.9],[.7,3.88],[1.02,3.6],[1.12,3],[1.22,2.1],[1.42,1.1],[1.75,.4],[2.05,.05],[2.05,-.06],[1.9,-.02],[1.6,.4],[1.28,1.1],[1.08,2.1],[.96,3.2],[0,3.6]],56)
      for(const q of [3.35,3.1,1.35,1.15,.3])torus(p,bronze,0,q,0,q>3?1.13:q>1?1.4+(1.35-q)*.3:1.82,.05,true,56)
      for(let i=0;i<4;i++)torus(p,bronze,.22*cos(i*1.57),4.1,.22*sin(i*1.57),.26,.08,false,18)
      sign(p,['我聽得見你','I HEAR YOU'],1.5,.3,0,2.5,1.2,{bg:'#6a5530',fg:'#c9a45a',tilt:-.12})
      rod(m,iron(),0,-1.3,0,0,.2,0,.12,14)
      box(m,iron(),0,.1,0,1.4,.3,.5)
    },(m,t)=>{m.rotation.x=.035*sin(t*.8)})
    // The clapper has fallen. It cannot be what one hears.
    limb(g,iron(0x3a3632),[[-1.6,.35,.6],[.4,.3,.9],[1.5,.42,1]],[.12,.13,.17],14,14)
    ball(g,iron(0x3a3632),1.6,.46,1.02,.46,.46,.46)
    k.block(0,.85,3.8,1,.9)
    const crack=at(g,1.6,1.02,0,.004)
    crack.rotation.x=-PI/2
    cracks(crack,2.2,k.rand,.3,11)
    limb(g,paint(0xb09a6a,.95,0,0,'cloth'),[[3.1,9.4,0],[3.05,5,.1],[2.9,2,.05],[2.6,.05,.5],[2.2,.04,1.4],[2.9,.04,1.9]],[.035,.035,.035,.035,.035,.05],8,30)
    // Rows of small ones along the wall, one for each who came to listen.
    for(let r=0;r<3;r++){
      rod(g,oak,-k.W+1,2.2+r*.9,-k.D+.35,k.W-1,2.2+r*.9,-k.D+.35,.05)
      for(let i=0;i<13;i++){
        const x=-6+i,h=.16+.05*((i*3+r)%4)
        rod(g,cloth(0x8a3b2a),x,2.2+r*.9,-k.D+.35,x,1.98+r*.9,-k.D+.35,.008,4)
        const b=lathe(g,brass(),[[0,h],[h*.4,h],[h*.5,h*.4],[h*.72,0]],16)
        b.position.set(x,1.98+r*.9-h,-k.D+.35)
      }
    }
    for(const [x,z] of [[-6,5.6],[6,5.8],[-6,-4],[6,-4.6],[-6,1],[1.2,-5]]){
      rod(g,iron(0x26292a),x,0,z,x,1.5,z,.025)
      ring(5,a=>{limb(g,iron(0x26292a),[[x,1.35,z],[x+.2*cos(a),1.3,z+.2*sin(a)],[x+.26*cos(a),1.5,z+.26*sin(a)]],[.014,.014,.014],6,8);candle(g,x+.26*cos(a),1.5,z+.26*sin(a),.16)})
      ball(g,glow(0xffb45a,9),x,1.78,z,.07,.1,.07)
      k.block(x,z,.5,.5,1.7)
    }
    for(const z of [-3.6,3.6])k.lamp(0,z,{kind:'box',y:11.6,tone:'gold',power:11})
    for(const x of [-6,6])k.lamp(x,0,{kind:'hang',y:3.6,tone:'gold',power:2.6})
    k.sound('bell',0,0)
  }},
  {id:'street',zh:'霓虹夜市街',en:'Neon Night Street',w:4,d:7,h:10,arch:true,light:'none',doors:[['f',1],['b',1],['f',2],['b',2]],look:['legend','dark','dusk'],build(k){
    const {g,D,rand}=k, wood=timber(0x4a1a12), black=dark()
    // Two rows of houses that were never outside.
    const names:[string,string,string][]=[['麵','NOODLES','#ffb43a'],['茶','TEA','#6affb0'],['當','PAWN','#ff4a5a'],['藥','MEDICINE','#5ad0ff'],['酒','BAR','#ff5ac8'],['旅社','ROOMS','#ffd24a'],['鐘錶','CLOCKS','#8a9aff'],['理髮','BARBER','#ff6a4a']]
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const z=-D+2+i*3.95, deep=k.W-3.3, n=i+(s>0?7:0), h=6+((n*5)%4)*.9, color=[0x6a2a1c,0x3a4a4a,0x7a5a34,0x4a2a3a,0x2f4a3a,0x5a4632][n%6]
      const p=at(g,s*3.3,z,-s*PI/2), wall=paint(color,.8,0,0,n%2?'wood':'stone')
      // The front of one house: shop below, rooms above, a roof edge over the street.
      box(p,wall,0,h/2+1.35,-deep/2,3.9,h-2.7,deep)
      box(p,wood,0,2.72,.12,3.9,.2,.5)
      for(const q of [-1.88,1.88])box(p,wood,q,1.35,.02,.16,2.7,.2)
      const open=n%3!==2
      if(open){
        box(p,glow([0xffb060,0xffd8a0,0xff8a5a,0xa0e0d0][n%4],1.1),0,1.4,-1.25,3.5,2.4,.05)
        box(p,wood,0,.45,-.1,3.4,.9,.5)
        box(p,timber(0x8a5a34),0,.92,-.05,3.6,.05,.7)
        for(let q=0;q<11;q++)jar(p,q,rand)
        for(let r=0;r<2;r++){
          box(p,wood,0,1.55+r*.5,-1.05,3.3,.04,.3)
          for(let q=0;q<12;q++)rod(p,paint([0x8a3a2a,0xc9a45a,0x3a6a5a,0xe9e2cf][(q+r+n)%4],.3,0),-1.5+q*.27,1.57+r*.5,-1.05,-1.5+q*.27,1.77+r*.5+.06*(q%3),-1.05,.05+.02*(q%2),8)
        }
        // A curtain over the opening.
        for(let q=0;q<4;q++)sheet(p,cloth([0x23405e,0x7a2a22,0x2f4f34][n%3]),(u,v)=>[-1.55+q*.79+u*.75,2.6-.55*v,.16+.03*sin(u*8+q)*v],8,5,.01)
      }else{
        box(p,paint(0x8d918d,.5,.4,0,'metal'),0,1.3,.02,3.6,2.6,.06)
        for(let y=.1;y<2.6;y+=.11)box(p,paint(0x7a7e7a,.5,.4,0,'metal'),0,y,.06,3.6,.05,.03)
        glowSign(p,['本日公休','CLOSED TODAY'],.9,.28,0,1.5,.08,'#ff5a4a',0,2)
      }
      for(let f=0;3.4+f*2.5<h;f++)for(const q of [-1,1]){
        const lit=(n*3+f*2+q)%4
        pane(p,q*.95,3.95+f*2.4,.03,1.05,1.25,0,lit?[0,0xffc67a,0xff9a5a,0xcfe6ff][lit]:0,2.8)
        if((n+f)%2)box(p,wood,q*.95,3.2+f*2.4,.36,1.4,.08,.7),rail(p,q*.95-.65,.68,q*.95+.65,.68,3.24+f*2.4,.6,iron(0x26292a))
      }
      for(let q=0;q<13;q++)box(p,paint(q%2?0x23282a:0x2e3436,.7,0,0,'stone'),-1.8+q*.3,h+.12,.25,.26,.09,1.2,.25)
      if(n%2)airUnit(at(p,1.2,.25,0,3.1))
      // Upright signs, out over the walk.
      const [zh,en,c]=names[n%8], up=at(g,s*2.55,z+1.55*(n%2?1:-1),0,4.3+(n%3)*.35)
      slab(up,black,0,0,0,.86,zh.length>1?1.75:1.05,.18,.04)
      for(const q of [0,PI])sign(at(up,0,0,q),[[...zh].join('\n'),en],.74,zh.length>1?1.6:.9,0,0,.1,{bg:'#0e0a10',fg:c,glow:6})
      const hex=parseInt(c.slice(1),16)
      neon(up,[[-.42,.5,.11],[.42,.5,.11],[.42,-.5,.11],[-.42,-.5,.11],[-.42,.5,.11]],hex)
      k.block(s*(3.3+deep/2),z,deep+.2,3.95)
    }
    // Over the street: lanterns, wires and washing.
    for(let i=0;i<9;i++){
      const z=-D+1.8+i*3
      cable(g,[-3.2,5.2+.3*(i%3),z],[3.2,5+.4*(i%2),z+.4],.4,.012)
      for(const q of [-1.6,0,1.6])lantern(g,q,4.35-.12*Math.abs(q)+.12*(i%2),z+.2,5,[0xff4a2a,0xffb040,0xff4a2a][(i+q+2|0)%3],.21,6)
    }
    for(const [z,y] of [[-7,7.2],[3,7.6],[9,6.9]]){
      cable(g,[-3.2,y,z],[3.2,y+.2,z],.2,.008)
      for(let i=0;i<5;i++)sheet(g,cloth([0xe9e2cf,0x9a3a34,0x3e5566,0xd9b060,0x5d6b4a][(i+z+9)%5|0]),(u,v)=>[-2+i*.95+u*.7,y+.02-.9*v,z+.06*sin(u*8+i)*v],8,7,.01)
    }
    // The stall in the middle of it all.
    const st=at(g,0,.4)
    box(st,timber(0x7a3a1e),0,.45,0,1.5,.9,2.8)
    box(st,timber(0xa8703a),0,.93,0,1.9,.06,3.1)
    for(const a of [-.85,.85])for(const b of [-1.45,1.45])rod(st,wood,a,0,b,a,2.5,b,.04)
    for(let i=0;i<8;i++)box(st,paint(i%2?0xb5342a:0xe9e2cf,.95,0,0,'cloth'),-1.05+i*.3,2.55,0,.3,.05,3.5)
    for(let i=0;i<4;i++)lantern(st,.95,2.1,-1.2+i*.8,2.55,0xffb040,.13,12)
    rod(st,iron(0x26292a),0,.96,-.7,0,1.25,-.7,.3,24)
    rod(st,glow(0xffa860,1.4),0,1.24,-.7,0,1.26,-.7,.27,24)
    for(const [a,b] of [[.6,.2],[.6,.9],[-.6,.5]]){
      lathe(st,enamel(0xe9e4d6),[[.05,0],[.07,.02],[.13,.09]],16).position.set(a,.96,b)
      rod(st,paint(0xc98a3a,.3,0),a,1.02,b,a,1.035,b,.11,14)
      for(const q of [0,.03])rod(st,wood,a-.02+q,1.06,b-.16,a+.05+q,1.08,b+.16,.006,4)
    }
    for(const s of [-1,1])for(const b of [-.8,.2,1.2])stool(at(g,s*1.35,.4+b),0xa3281e,.62),k.block(s*1.35,.4+b,.36,.36,.7)
    k.block(0,.4,1.6,2.9,1)
    // A wet street, rubbish and a cat.
    for(const [x,z,w,d] of [[-1.7,-7.5,1.5,3],[1.6,6.4,1.7,2.6],[.2,-11.6,2.4,1.5]])k.water(x-w/2,x+w/2,z-d/2,z+d/2)
    for(const [x,z] of [[-2.75,-4.4],[2.8,8.8],[2.7,-10.6]]){
      drum(at(g,x,z),0x3d4a4a)
      carton(at(g,x*.93,z+.7,.4),.5,.35,.4)
      k.block(x,z+.3,.7,1.2,.9)
    }
    for(const z of [-9,-2,5,11])k.lamp(0,z,{kind:'box',y:9.2,tone:'cold',power:.7})
    k.sound('fire',0,-.3)
    k.sound('musicbox',-3,6)
    k.sound('static',3,-6)
  }}
]
function jar(p:T.Object3D,q:number,rand:()=>number){
  const h=.12+.14*rand()
  rod(p,paint([0xc9a45a,0x8a3a2a,0x5a7a5a,0xd8c8a0][q%4],.25,0),-1.5+q*.3,.945,-.05,-1.5+q*.3,.945+h,-.05,.07,10)
}
function set2(k:Kit,x:number,z:number,make:(g:T.Group)=>void,w:number,d:number){
  make(at(k.g,x,z,PI/2))
  k.block(x,z,w,d,1.4)
}
