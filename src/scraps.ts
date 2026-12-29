import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, cabinet, carton, floorLamp, officeChair, picture, plainChair, sign, snow, tv } from './furniture'
import { blob, cushion, limb, sheet, type Bar } from './shapes'

// Things left lying in the corners of ordinary rooms. Each stands on the
// origin, fits in a circle of 45 cm, and says how large a square to walk around.
type Scrap=(g:T.Object3D,rand:()=>number)=>{size:number,h?:number}
const steel=()=>paint(0x8a8a84,.4,.6), black=()=>paint(0x1a1a18,.6,.1), paper=()=>paint(0xe9e0c4,.9,0), tile=()=>paint(0xe2dcc6,.9,0)
// Water that has soaked into the carpet, and dirty water in a bucket. The
// finishes are drawn in materials.ts.
const soaked=new T.MeshStandardMaterial({color:0x17130a,transparent:true})
soaked.userData.finish='puddle'
const murky=new T.MeshStandardMaterial({color:0x2c3226,roughness:.06,metalness:0})
murky.userData.finish='water'
// An uneven round, with u running from the middle to the rim.
export function puddle(g:T.Object3D,x:number,z:number,r:number,seed:number){
  const shape=new T.CircleGeometry(r,56), {position:p,uv}=shape.attributes
  uv.setXY(0,0,0)
  for(let i=1;i<p.count;i++){
    const a=(i-1)/56*2*Math.PI, k=1+.2*Math.sin(2*a+seed*40)+.12*Math.sin(3*a+seed*90)+.06*Math.sin(5*a+seed*170)
    p.setXY(i,p.getX(i)*k,p.getY(i)*k)
    uv.setXY(i,1,0)
  }
  g.add(new T.Mesh(shape.rotateX(-Math.PI/2).translate(x,.004,z),soaked))
}
const lathe=(g:T.Object3D,mat:T.Material,points:number[][],sides=20)=>{
  const m=new T.Mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),sides),mat)
  g.add(m)
  return m
}
// A flat piece with the given outline, lying with its underside at y=0.
const flat=(g:T.Object3D,mat:T.Material,outline:number[][],thick:number)=>{
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false}).rotateX(-Math.PI/2),mat)
  g.add(m)
  return m
}
// Where a sheet of the ceiling is missing: dark, inside its metal frame.
function gap(g:T.Object3D,w:number,d:number){
  box(g,paint(0x050504,1,0),0,2.747,0,w,.008,d)
  for(const s of [-1,1]){
    box(g,paint(0xb8b19a,.5,.3),0,2.741,s*d/2,w+.024,.014,.024)
    box(g,paint(0xb8b19a,.5,.3),s*w/2,2.741,0,.024,.014,d)
  }
}
// A sheet of paper screwed up into a ball.
let screwed:T.BufferGeometry
function wad(g:T.Object3D,x:number,y:number,z:number,r:number){
  if(!screwed){
    screwed=new T.IcosahedronGeometry(1,2)
    const p=screwed.attributes.position, v=new T.Vector3()
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i)
      p.setXYZ(i,...v.multiplyScalar(.84+.16*Math.sin(v.x*9+v.y*5)*Math.sin(v.y*8-v.z*7+1)+.09*Math.sin(v.z*17+v.x*13)).toArray())
    }
    screwed.computeVertexNormals()
  }
  const m=new T.Mesh(screwed,paper())
  m.position.set(x,y,z)
  m.scale.setScalar(r)
  m.rotation.set(x*40,z*50,y*30)
  g.add(m)
}
// A canvas shoe, 28 cm long, with its toe towards +z.
const last:Bar[]=[[0,.05,-.085,0,.095,-.095,.037,.032],[0,.046,-.085,0,.042,.05,.036,.041],[0,.042,.05,0,.036,.1,.041,.036],[0,.06,.035,0,.1,-.035,.037,.03]]
const footprint=Array.from({length:28},(_,i)=>{
  const a=i/28*2*Math.PI, z=Math.cos(a)
  return [Math.sin(a)*(.041+.007*Math.sin(z*1.6)-.006*Math.cos(z*Math.PI)),z*.143]
})
function shoe(g:T.Object3D,side:number){
  const canvas=paint(0x7a2f2a,.96,0), rubber=paint(0xddd3b8,.7,0), lace=paint(0xe6dfca,.95,0)
  blob(g,canvas,'shoe',()=>last,.03,.0095)
  flat(g,rubber,footprint,.024)
  ball(g,rubber,0,.032,.103,.0415,.03,.039)
  ball(g,paint(0x15110e,1,0),0,.124,-.07,.0225,.007,.04)
  for(let i=0;i<4;i++){
    const z=.052-i*.024, y=.089+i*.0125
    limb(g,lace,[[-.026,y-.012,z],[0,y+.003,z-.004],[.026,y-.012,z]],[.0032,.0032],5,8)
  }
  limb(g,lace,[[side*.01,.128,-.022],[side*.04,.125,.005],[side*.058,.06,.02],[side*.075,.006,.05],[side*.12,.005,.04]],[.0026,.0026],5,18)
}
export const scraps:Scrap[]=[
  g=>{officeChair(g,0,0,0);return {size:.5,h:.9}},
  (g,rand)=>{const c=plainChair(g,0x6b4327);c.rotation.x=-Math.PI/2;c.position.set(0,.22,.3*rand());return {size:.6}},
  (g,rand)=>{
    carton(g,.5,.38,.42)
    carton(at(g,.02,.02,.4+rand(),.38),.36,.28,.32)
    return {size:.55,h:.7}
  },
  (g,rand)=>{cabinet(g,2+Math.floor(rand()*3));return {size:.6,h:1.2}},
  // A sheet of the ceiling that has come down.
  (g,rand)=>{
    // It broke across the middle, and left its place above open.
    const crack=[[-.02,-.3],[.05,-.2],[-.03,-.09],[.06,.02],[.0,.12],[.07,.2],[.03,.3]], core=paint(0x9a8a66,1,0,0,'stone')
    const half=(p:T.Object3D,s:number)=>{
      const edge=[[s*.3,-.3],...crack,[s*.3,.3]]
      flat(p,core,edge,.02)
      flat(p,tile(),edge.map(([x,z])=>[x*.985+s*.004,z*.985]),.0235)
      for(let i=0;i<16;i++)rod(p,core,s*(.09+.19*((i*.618)%1)),.02,.27*Math.sin(i*2.4),s*(.09+.19*((i*.618)%1)),.0242,.27*Math.sin(i*2.4),.005,6)
    }
    const a=at(g,-.05,.02,.1), b=at(g,.07,-.04,-.22,.012)
    b.rotation.z=.07
    half(a,-1)
    half(b,1)
    for(let i=0;i<6;i++){
      const p=at(g,(rand()-.5)*.8,(rand()-.5)*.8,rand()*3), r=.022+.007*i
      flat(p,i%2?tile():core,[[-r,-r*.6],[r*.3,-r],[r,-r*.1],[r*.4,r*.8],[-r*.7,r*.6]],.018)
    }
    gap(g,.6,.6)
    return {size:0}
  },
  (g,rand)=>{for(let i=0;i<12;i++)box(g,paper(),(rand()-.5)*.8,.004+i*.0008,(rand()-.5)*.8,.21,.0016,.297,0,rand()*6);return {size:0}},
  // Damp that never dries.
  (g,rand)=>{
    const seed=rand()
    puddle(g,0,0,.34+.12*seed,seed)
    for(let i=0;i<3;i++)puddle(g,.52*Math.cos(seed*30+i*2.3),.52*Math.sin(seed*30+i*2.3),.05+.02*i,seed+i)
    return {size:0}
  },
  g=>{
    const yellow=paint(0xe0b020,.5,0)
    for(const s of [-1,1])box(g,yellow,0,.3,s*.1,.28,.62,.018,s*-.32)
    sign(g,['小心地滑','WET FLOOR'],.22,.1,0,.4,.082,{tilt:-.32,bg:'#e0b020'})
    sign(at(g,0,0,Math.PI),['小心地滑','WET FLOOR'],.22,.1,0,.4,.082,{tilt:-.32,bg:'#e0b020'})
    return {size:.35,h:.6}
  },
  g=>{
    const profile=[[0,0],[.115,0],[.148,.27],[.158,.272],[.158,.287],[.141,.287],[.109,.012],[0,.012]].map(([x,y])=>new T.Vector2(x,y))
    g.add(new T.Mesh(new T.LatheGeometry(profile,28),paint(0x5a6a78,.5,.2)))
    g.add(new T.Mesh(new T.CircleGeometry(.132,28).rotateX(-Math.PI/2).translate(0,.2,0),murky))
    // The wire handle has fallen to one side.
    limb(g,steel(),[[0,.26,-.155],[-.13,.235,-.11],[-.185,.225,0],[-.13,.235,.11],[0,.26,.155]],[.004,.004],6,16)
    rod(g,paint(0xb08a5a,.7,0),.05,.1,0,.32,1.15,.06,.014,6)
    return {size:.4}
  },
  (g,rand)=>{
    tv(g,.55,rand()<.3?picture(at(g,0,0),.01,.01,0,-.3,0,snow,{glow:2}).material as T.Material:paint(0x3c463e,.12,0))
    // A frame round the screen, the tube behind, and rabbit ears.
    const frame=paint(0x8a7a5c,.5,0,0,'plastic')
    for(const s of [-1,1]){
      box(g,frame,-.0385,.231+s*.17,.168,.45,.022,.016)
      box(g,frame,-.0385+s*.214,.231,.168,.022,.36,.016)
      rod(g,steel(),0,.45,-.08,s*.2,.78,-.13,.0035,5)
    }
    for(let i=0;i<5;i++)box(g,steel(),.209,.11+i*.018,.146,.07,.006,.004)
    slab(g,black(),0,.23,-.29,.38,.32,.14,.05)
    ball(g,black(),0,.45,-.08,.05,.03,.04)
    limb(g,black(),[[.1,.1,-.35],[.13,.01,-.4],[.24,.008,-.36],[.34,.008,-.22]],[.005,.005],5,14)
    return {size:.6}
  },
  g=>{floorLamp(g,1.4,4);return {size:.36,h:1.5}},
  g=>{
    const hide=paint(0x7a4a2c,.62,0,0,'plastic'), worn=paint(0x4a2a1a,.6,0,0,'plastic'), brass=paint(0xa8905a,.35,.8)
    slab(g,hide,0,.075,0,.62,.13,.44,.03)
    slab(g,hide,0,.18,0,.62,.07,.44,.03)
    box(g,black(),0,.143,0,.605,.012,.425)
    for(const x of [-1,1]){
      for(const z of [-1,1])for(const [y,h] of [[.075,.134],[.18,.074]])slab(g,worn,x*.281,y,z*.191,.068,h,.068,.03)
      slab(g,worn,x*.17,.112,0,.036,.214,.45,.01)
      box(g,brass,x*.17,.125,.227,.05,.04,.006)
      box(g,worn,x*.17,.125,.2305,.03,.02,.004)
      box(g,brass,x*.09,.143,.222,.04,.036,.008)
      rod(g,brass,x*.075-.012,.085,.222,x*.075+.012,.085,.222,.012,8)
    }
    limb(g,worn,[[-.075,.085,.224],[-.07,.088,.262],[0,.09,.275],[.07,.088,.262],[.075,.085,.224]],[.008,.011,.013,.011,.008],8,18)
    // What is left of the labels.
    box(g,paper(),-.03,.2155,.05,.13,.001,.09,0,.3)
    box(g,paint(0x3f6a7a,.7,0),.06,.2158,-.09,.1,.001,.07,0,-.2)
    return {size:.6,h:.25}
  },
  // A pair of shoes, one kicked over.
  g=>{
    shoe(at(g,-.1,0,.3),-1)
    const over=at(g,.13,.09,-.6,.047)
    over.rotation.z=-1.45
    shoe(at(over,0,0,0,-.045),1)
    return {size:0}
  },
  // Empty tins and bottles.
  (g,rand)=>{
    const tin=paint(0xa8a69c,.3,.8), labels=[0xa8402e,0x4f7a4a,0xc79a35]
    for(let i=0;i<5;i++){
      const [x,z,turn,lie]=[rand()*.7-.35,rand()*.7-.35,rand()*6,rand()], p=at(g,x,z,turn), label=paint(labels[i%3],.8,0)
      const down=at(p,0,0)
      if(i%2){
        down.rotation.x=Math.PI/2
        down.position.set(0,.033,-.1)
        lathe(down,paint(0xa9bdb0,.1,0),[[0,.004],[.024,0],[.033,.008],[.033,.045],[.0305,.05],[.033,.055],[.033,.125],[.0295,.145],[.014,.172],[.0125,.178],[.0125,.194],[0,.194]],18)
        lathe(down,label,[[.0336,.062],[.0336,.116]],18)
        if(lie>.4)rod(down,paint(0x2f5a86,.5,0),0,.182,0,0,.199,0,.0155,14)
        else rod(p,paint(0x2f5a86,.5,0),.07,0,.03,.07,.015,.03,.0155,14)
      }else{
        if(lie<.6){
          down.rotation.x=Math.PI/2
          down.position.y=.0385
        }
        lathe(down,tin,[[0,.001],[.036,0],[.038,.003],[.0365,.006],[.0365,.104],[.0382,.108],[.0355,.108],[.0355,.006],[0,.006]],20)
        lathe(down,label,[[.0371,.014],[.0371,.096]],20)
        rod(down,paint(0x3a2416,.9,0,0,'stone'),0,.004,0,0,.012,0,.035,16)
        // The lid still hangs on by a corner.
        const lid=at(down,0,-.036,0,.108)
        lid.rotation.x=-1.9
        rod(lid,tin,0,0,.035,0,.0015,.035,.034,16)
      }
    }
    return {size:0}
  },
  // Cables that hang out of the ceiling.
  (g,rand)=>{
    gap(g,.8,.42)
    const sheath=[black(),paint(0x8a2f26,.55,0,0,'plastic'),paint(0x77756a,.6,0,0,'plastic'),paint(0xb08a2a,.55,0,0,'plastic')], copper=paint(0xb5683a,.35,.9)
    for(let i=0;i<4;i++){
      const x=-.27+i*.17, y=.9+rand()*1.3, a=rand(), b=rand(), s=i%2?-1:1, r=i?.0075:.011, end=x+.16*(b-.5)
      limb(g,sheath[i],[[x,2.77,0],[x+.02*s,2.5,.03*s],[x+.09*(a-.3),(y+2.6)/2,.08*s],[x+.13*(a-.5),y+.3,.04],[end+.02,y+.08,.05*s],[end,y,.06*s]],[r,r],7,34)
      for(let q=0;q<4;q++)limb(g,copper,[[end,y+.01,.06*s],[end+.004*Math.cos(q*1.6),y-.02,.06*s+.004*Math.sin(q*1.6)],[end+.017*Math.cos(q*1.6),y-.05,.06*s+.017*Math.sin(q*1.6)]],[.0017,.0014],4,5)
    }
    // One that sags out of the hole and back up into it.
    limb(g,sheath[0],[[-.33,2.77,-.1],[-.3,2.45,-.12],[-.05,2.16,-.1],[.22,2.42,-.12],[.27,2.77,-.1]],[.012,.012],7,30)
    return {size:0}
  },
  g=>{
    // Someone slept here: a blanket folded in three, with the end pulled loose.
    const fold=new T.CatmullRomCurve3([[.25,.022],[0,.022],[-.24,.022],[-.285,.045],[-.24,.068],[0,.07],[.24,.068],[.285,.092],[.24,.115],[.02,.121],[-.2,.12],[-.285,.108],[-.325,.055],[-.35,.02],[-.42,.014]].map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal')
    const lie=(u:number,v:number,out=0):[number,number,number]=>{
      const p=fold.getPoint(u), loose=Math.max(0,(u-.6)/.4)
      return [p.x+loose*.05*Math.sin(v*5+1),p.y+out+loose*(.007*Math.sin(v*19+u*30)+.006*Math.sin(v*8-u*40)),(v-.5)*(.56+.05*loose)+loose*.025*Math.sin(u*25)-.03]
    }
    sheet(g,paint(0x5f6b58,.98,0),(u,v)=>lie(u,v),84,16,.036)
    for(const q of [.1,.17,.83,.9])sheet(g,paint(0xc9b98c,.98,0),(u,v)=>lie(.995*u,q+(v-.5)*.035,.0),84,2,.0385)
    cushion(g,paint(0xd2c5a2,.96,0),.06,.185,-.1,.42,.14,.27,.04,.2,.03)
    // A candle on a saucer, far enough from the wool.
    const c=at(g,.16,.36), wax=paint(0xe9dfc2,.45,0,0,'plastic')
    lathe(c,paint(0xb9b2a0,.3,0,0,'stone'),[[0,.002],[.035,0],[.062,.012],[.064,.015],[.036,.006],[0,.006]],24)
    lathe(c,wax,[[0,.005],[.03,.006],[.024,.011],[.0205,.02],[.02,.078],[.0165,.083],[.012,.079],[0,.077]],18)
    for(let i=0;i<4;i++){
      const a=i*1.9, x=Math.cos(a), z=Math.sin(a), low=.02+.012*i
      limb(c,wax,[[.017*x,.081,.017*z],[.0205*x,.07,.0205*z],[.021*x,low,.021*z]],[.003,.0035,.0055],6,8)
    }
    limb(c,black(),[[0,.076,0],[.001,.087,0],[.003,.093,.001]],[.0013,.001],4,4)
    limb(c,paint(0xff9a30,.4,0,14),[[.002,.088,0],[0,.1,0],[.001,.118,0],[0,.135,0]],[.003,.0085,.0095,.006,.0005],9,10)
    return {size:.65,h:.25}
  },
  // Fluorescent tubes. One is still lit.
  (g,rand)=>{
    const cap=paint(0xb0aea4,.3,.8), pin=paint(0xa8905a,.35,.8)
    for(let i=0;i<4;i++){
      const y=.02+.034*i, z0=(rand()-.5)*.4, z1=(rand()-.5)*.4, long=Math.hypot(.8,z1-z0), p=at(g,0,(z0+z1)/2,Math.atan2(z0-z1,.8),y)
      rod(p,i?paint(0xd6d2c0,.18,0):paint(0xfff2d2,.4,0,2.5),-long/2,0,0,long/2,0,0,.017,16)
      for(const s of [-1,1]){
        rod(p,cap,s*(long/2-.012),0,0,s*(long/2+.012),0,0,.0182,16)
        // The ends of a used one have gone black.
        if(i)rod(p,paint(0x4a463c,.3,0),s*(long/2-.05),0,0,s*(long/2-.012),0,0,.0173,16)
        for(const q of [-1,1])rod(p,pin,s*(long/2+.012),0,q*.0065,s*(long/2+.026),0,q*.0065,.0017,5)
      }
    }
    return {size:0}
  },
  // A wire basket, overflowing.
  g=>{
    const wire=paint(0x55564f,.45,.6), n=26
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const a=i/n*2*Math.PI, b=a+s*.5
      rod(g,wire,.125*Math.cos(a),.02,.125*Math.sin(a),.168*Math.cos(b),.42,.168*Math.sin(b),.0022,4)
    }
    lathe(g,wire,[[0,0],[.128,0],[.131,.03],[.127,.03],[.124,.006],[0,.006]],28)
    lathe(g,wire,[[.163,.405],[.172,.405],[.174,.425],[.165,.425],[.163,.405]],28)
    for(let i=0;i<13;i++){
      const a=i*2.4, r=i<11?.075*Math.sqrt((i%5+.3)/5):0
      wad(g,r*Math.cos(a),.07+.033*i,r*Math.sin(a),.05+.008*(i%3))
    }
    wad(g,.25,.045,.1,.05)
    wad(g,-.1,.04,.27,.046)
    return {size:.36,h:.65}
  }
]
