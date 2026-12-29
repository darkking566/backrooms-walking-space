import * as T from 'three'
import { ball, box, paint, rod, slab } from './parts'
import { at, bed, cabinet, carton, door, fire, floorLamp, officeChair, picture, plainChair, plant, shelf, sign, snow, sofa, table, tv, woodChair } from './furniture'
import { bear } from './rooms'
import { blob, both, cushion, limb, sheet, type Bar } from './shapes'
import type { Kit, Scene } from './kit'

// Landmarks that fit in a single room. The one doorway is in the middle of the
// front, so everything stands along the other three sides.
const {PI,sin,cos}=Math
const white=()=>paint(0xe9e4d6,.5,0), steel=()=>paint(0x8a8a84,.35,.7), black=()=>paint(0x1a1a18,.6,.1), oak=()=>paint(0x6b4327,.6,0)
const glow=(color=0xffc98a,power=6)=>paint(color,.5,0,power)
const rug=(k:Kit,color:number,w=2.2,d=1.6,x=0,z=0)=>{
  box(k.g,paint(color,.98,0),x,.008,z,w,.016,d)
  box(k.g,paint(color,.9,0),x,.01,z,w-.24,.016,d-.24)
}
const lampAt=(k:Kit,x:number,z:number,power=6)=>{
  floorLamp(at(k.g,x,z),1.5,power)
  k.block(x,z,.36,.36,1.5)
}
const view=(top:string,middle:string,low:string,hills:string)=>(c:CanvasRenderingContext2D,W:number,H:number)=>{
  const g=c.createLinearGradient(0,0,0,H*.75)
  g.addColorStop(0,top)
  g.addColorStop(.7,middle)
  g.addColorStop(1,low)
  c.fillStyle=g
  c.fillRect(0,0,W,H)
  for(const [y,a,color] of [[.62,.07,hills+'90'],[.75,.05,hills]] as [number,number,string][]){
    c.fillStyle=color
    c.beginPath()
    c.moveTo(0,H)
    for(let x=0;x<=W;x+=8)c.lineTo(x,H*(y+a*sin(x/W*9+y*20)+a*.5*sin(x/W*23)))
    c.lineTo(W,H)
    c.fill()
  }
}
function windowFrame(k:Kit,w:number,h:number,y:number){
  const z=-k.D+.05
  for(const s of [-1,0,1])box(k.g,white(),s*w/2,y,z,.07,h+.07,.08)
  for(const s of [-1,0,1])box(k.g,white(),0,y+s*h/2,z,w+.07,.07,.08)
}
const nook=(id:string,zh:string,en:string,light:Scene['light'],build:Scene['build'],arch=false):Scene=>({id,zh,en,w:1,d:1,light,build,arch})

export const nooks:Scene[]=[
  nook('lounge','有人住過的客廳','A Lived-in Living Room','none',k=>{
    rug(k,0x7a3b2c,2.4,1.7,0,-.3)
    sofa(at(k.g,0,-1.35),2,0x5d6b4a)
    k.block(0,-1.35,2,.95,.9)
    lampAt(k,-1.5,-1.5,8)
    tv(at(k.g,1.45,.1,-PI/2,.4),.62,picture(new T.Group(),.5,.4,0,0,0,snow,{glow:1.8}).material as T.Material)
    table(at(k.g,1.5,.1,PI/2),1,.5,.4)
    k.block(1.5,.1,.55,1,.9)
    shelf(at(k.g,-1.7,.2,PI/2),1.2,1.9,k.rand)
    k.block(-1.7,.2,.4,1.2,1.9)
    k.sound('static',1.4,0)
  },true),
  nook('bedroom','鋪好的床','A Made Bed','none',k=>{
    k.line(paint(0xa9b4a4,.9,0))
    rug(k,0xb7a884,1.8,1.4,0,.5)
    bed(at(k.g,-.5,-.85),1.5,0x3e5566)
    k.block(-.5,-.85,1.6,2.1,.7)
    box(k.g,oak(),.65,.25,-1.55,.45,.5,.42)
    rod(k.g,glow(0xffc98a,15),.65,.66,-1.55,.65,.92,-1.55,.14,14)
    rod(k.g,oak(),.65,.5,-1.55,.65,.68,-1.55,.03)
    k.block(.65,-1.55,.5,.45,.9)
    slab(k.g,oak(),1.6,1,-.4,.5,2,1.1,.02)
    k.block(1.6,-.4,.5,1.1,2)
    bear(at(k.g,-.9,-1.3,.3,.5))
  }),
  nook('kitchen','還溫著的廚房','A Kitchen, Still Warm','none',k=>{
    k.line(paint(0xc9c2a2,.4,0),1.4)
    k.floor(paint(0xb9b4a2,.35,0))
    box(k.g,paint(0x8a9a86,.5,0),0,.44,-1.55,3.6,.88,.6)
    box(k.g,oak(),0,.9,-1.54,3.7,.04,.64)
    k.block(0,-1.55,3.7,.65,.95)
    rod(k.g,steel(),-.9,.93,-1.55,-.9,1.12,-1.55,.14,18)
    for(const x of [-.9,-.45])rod(k.g,black(),x,.92,-1.55,x,.932,-1.55,.13,18)
    slab(k.g,white(),1.5,.95,-.4,.65,1.9,.7,.05)
    box(k.g,steel(),1.16,1.2,-.62,.03,.4,.03)
    k.block(1.5,-.4,.7,.75,1.9)
    table(at(k.g,-1.35,.1),.8,.8)
    k.block(-1.35,.1,.85,.85,.8)
    rod(k.g,white(),-1.35,.74,.1,-1.35,.83,.1,.05,14)
    // A lamp low over the table.
    rod(k.g,black(),-1.35,1.75,.1,-1.35,2.75,.1,.008,4)
    rod(k.g,glow(0xffc98a,9),-1.35,1.6,.1,-1.35,1.78,.1,.2,18)
    k.sound('fire',-.9,-1.5)
  }),
  nook('reading','讀書角落','Reading Corner','none',k=>{
    rug(k,0x2f4a5c,1.9,1.5,0,-.4)
    for(const x of [-1.05,1.05]){
      shelf(at(k.g,x,-1.68),1.6,2.4,k.rand)
      k.block(x,-1.68,1.7,.4,2.4)
    }
    shelf(at(k.g,-1.7,-.2,PI/2),1.7,2.4,k.rand)
    k.block(-1.7,-.2,.4,1.7,2.4)
    sofa(at(k.g,1.2,-.5,-.9),.9,0x7a3b2c)
    k.block(1.2,-.5,1,1,.9)
    lampAt(k,1.65,.45,9)
    for(let i=0;i<9;i++)box(k.g,paint([0x7a2f26,0x4f5a34,0x8a6a35][i%3],.8,0),.2,.04+i*.05,-1.1,.22,.045,.3,0,k.rand())
  },true),
  nook('hearth','燒著壁紙的壁爐','Fireplace Burning Wallpaper','none',k=>{
    const brick=paint(0x7a4a38,.95,0,0,'stone')
    for(const s of [-1,1])box(k.g,brick,s*.75,.6,-1.6,.4,1.2,.6)
    box(k.g,brick,0,1.3,-1.6,1.9,.3,.6)
    box(k.g,brick,0,2.1,-1.7,1.3,1.4,.4)
    box(k.g,oak(),0,1.48,-1.56,2.1,.07,.7)
    box(k.g,black(),0,.6,-1.86,1.2,1.2,.04)
    fire(k,0,.12,-1.6,1.25)
    for(let i=0;i<4;i++)rod(k.g,paint(0xb5a679,.9,0),-.4,.07+.04*(i%2),-1.7+i*.09,.4,.07+.04*(i%2),-1.7+i*.09,.05)
    k.block(0,-1.6,2.1,.75,2.5)
    rug(k,0x7a3b2c,1.8,1.1,0,-.45)
    for(const s of [-1,1]){
      sofa(at(k.g,s*1.4,-.3,-s*1.1),.85,0x6a5a3a)
      k.block(s*1.4,-.3,.95,1,.9)
    }
    k.sound('fire',0,-1.6)
  },true),
  nook('piano','自動演奏的鋼琴','The Piano That Plays Itself','warm',k=>{
    const lacquer=paint(0x14110e,.15,.1)
    box(k.g,lacquer,0,.65,-1.6,1.5,1.3,.45)
    box(k.g,lacquer,0,.7,-1.25,1.5,.1,.35)
    box(k.g,white(),0,.757,-1.2,1.36,.015,.2)
    for(let i=0;i<30;i++)if(![2,6].includes(i%7))box(k.g,black(),-.65+i*.0448,.77,-1.25,.022,.02,.11)
    for(const s of [-.68,.68])box(k.g,lacquer,s,.33,-1.15,.08,.66,.08)
    k.block(0,-1.5,1.6,.75,1.3)
    box(k.g,lacquer,0,.46,-.65,.8,.07,.34)
    for(const x of [-.35,.35])for(const z of [-.77,-.53])rod(k.g,lacquer,x,0,z,x,.44,z,.02)
    k.block(0,-.65,.85,.4,.5)
    for(let i=0;i<3;i++){
      rod(k.g,white(),-.55+i*.06,1.3,-1.6,-.55+i*.06,1.42+i*.03,-1.6,.018,8)
      ball(k.g,glow(0xffb040,20),-.55+i*.06,1.45+i*.03,-1.6,.012,.025,.012)
    }
    k.sound('piano',0,-1.5)
  }),
  nook('christmas','還沒拆的聖誕節','Christmas, Unopened','none',k=>{
    const green=paint(0x2f4f34,.95,0)
    for(let i=0;i<5;i++)k.g.add(new T.Mesh(new T.ConeGeometry(.95-i*.16,.62,18).translate(0,.62+i*.38,-1),green))
    rod(k.g,oak(),0,0,-1,0,.4,-1,.08)
    for(let i=0;i<46;i++){
      const y=.38+i*.042, r=.93-(y-.38)*.42, a=i*.8
      ball(k.g,glow([0xff5030,0xffc04a,0x6ad08a,0x6aa8ff][i%4],12),r*cos(a),y,-1+r*sin(a),.026,.026,.026)
    }
    ball(k.g,glow(0xffd060,14),0,2.6,-1,.08,.08,.08)
    k.block(0,-1,1.5,1.5,2.5)
    for(const [x,z,s,c] of [[-1.2,-.5,.35,0xb5342a],[-1.35,-1.4,.5,0x2f5a86],[1.2,-.6,.42,0xd9a72e],[1.45,-1.4,.3,0x9b4a6b],[-1.5,.3,.28,0x5d7538]]){
      box(k.g,paint(c,.5,0),x,s/2,z,s,s,s,0,x)
      box(k.g,white(),x,s/2,z,s*1.01,s*1.01,.05,0,x)
      box(k.g,white(),x,s/2,z,.05,s*1.01,s*1.01,0,x)
      k.block(x,z,s*1.2,s*1.2,s)
    }
    sign(k.g,['給你（真的是給你）','For you (yes, you)'],.7,.16,-1.2,1.35,-k.D+.02,{written:true})
    k.sound('musicbox',0,-1)
  },true),
  nook('fort','棉被堡壘','Blanket Fort','none',k=>{
    const cloth=[0x7a3b2c,0x3e5566,0xb08a5a,0x5d6b4a]
    for(const s of [-1,1]){
      // A blanket from the middle down over a chair, sagging on the way.
      sheet(k.g,paint(cloth[s+1],.98,0),(u,v)=>{
        const a=s>0?u:1-u, sag=.1*sin(PI*v)*(.6+.4*sin(PI*a))
        return [s*(.3+.76*v-sag*.6),1.42*(1-v)+.02-sag*.6+.02*sin(a*19)*v,-.05-1.8*a+.03*sin(v*9)]
      },26,14)
      woodChair(at(k.g,s*1.25,-1.5),oak())
      k.block(s*1.05,-.95,.35,1.8,1.2)
    }
    box(k.g,paint(cloth[1],.98,0),0,.7,-1.82,1.8,1.4,.03)
    box(k.g,paint(0xe9e2cf,.98,0),0,.06,-1,1.4,.1,1.6)
    ball(k.g,glow(0xffc070,18),.3,.22,-1.4,.09,.12,.09)
    for(let i=0;i<9;i++)ball(k.g,glow(0xffc98a,14),-.4+i*.1,1.36-.02*Math.abs(i-4),.01,.03,.035,.03)
    bear(at(k.g,-.25,-1.5,.3,.1))
    k.block(0,-1.7,1.5,.3,1)
    sign(k.g,['密碼是「嗡嗡」','The password is "hum"'],.6,.2,1.35,1.2,-k.D+.02,{written:true})
  }),
  nook('kotatsu','榻榻米暖桌','Kotatsu on Tatami','none',k=>{
    for(const x of [-.93,.93])for(const z of [-1.4,-.46,.48])box(k.g,paint(0xb0a86a,.95,0),x,.012,z,1.8,.024,.9)
    box(k.g,paint(0x8a3b2a,.98,0),0,.17,-.7,1.5,.3,1.5)
    box(k.g,oak(),0,.38,-.7,.95,.05,.95)
    k.block(0,-.7,1.5,1.5,.4)
    for(let i=0;i<5;i++)ball(k.g,paint(0xe08a2a,.6,0),-.1+.07*(i%3),.44+(i>2?.06:0),-.75+.07*(i>2?.5:i%2),.04,.035,.04)
    rod(k.g,white(),.25,.4,-.5,.25,.48,-.5,.035,12)
    // Paper lantern.
    rod(k.g,black(),0,2,-.7,0,2.75,-.7,.006,4)
    ball(k.g,glow(0xffd8a0,5),0,1.95,-.7,.28,.22,.28)
    for(const [x,z] of [[-1.15,-.7],[1.15,-.7],[0,-1.7]])box(k.g,paint(0x3e5566,.95,0),x,.06,z,.5,.08,.5)
  },true),
  nook('bath','滿水的浴缸','A Full Bathtub','few',k=>{
    k.line(paint(0xbfd0cc,.2,0))
    k.floor(paint(0xd8d4c6,.25,0))
    const g=at(k.g,-.6,-1.35,PI/2)
    for(const s of [-1,1]){
      box(g,white(),s*.36,.32,0,.08,.6,1.7)
      box(g,white(),0,.32,s*.85,.8,.6,.08)
    }
    box(g,white(),0,.06,0,.7,.1,1.7)
    box(g,paint(0x2a4a4a,.04,0),0,.5,0,.66,.02,1.64)
    k.block(-.6,-1.35,1.85,.85,.65)
    ball(k.g,paint(0xe0b020,.4,0),-.4,.55,-1.4,.07,.05,.05)
    ball(k.g,paint(0xe0b020,.4,0),-.36,.62,-1.4,.035,.035,.035)
    rod(k.g,white(),1.4,0,-1.5,1.4,.42,-1.5,.19,18)
    box(k.g,white(),1.4,.62,-1.78,.42,.4,.16)
    k.block(1.4,-1.55,.45,.6,.8)
    k.sound('drip',-.6,-1.3)
  }),
  nook('phone','響個不停的電話','The Phone That Keeps Ringing','few',k=>{
    const red=paint(0xa8221c,.35,.1), g=at(k.g,0,-1.25)
    for(const x of [-.44,.44])for(const z of [-.44,.44])box(g,red,x,1.15,z,.08,2.3,.08)
    box(g,red,0,2.38,0,1,.18,1)
    box(g,red,0,.05,0,1,.1,1)
    for(const y of [.6,1.1,1.6])for(const x of [-.46,.46])box(g,red,x,y,0,.03,.03,.85)
    sign(g,['電話','TELEPHONE'],.8,.14,0,2.38,.505,{fg:'#2b2618',bg:'#fff4d0',glow:1.4})
    box(g,black(),0,1.25,-.36,.3,.5,.16)
    rod(g,black(),-.2,1.2,-.26,-.2,1.42,-.26,.03)
    k.block(0,-1.25,1.05,1.05,2.4)
    sign(k.g,['別接','DON’T ANSWER'],.7,.3,1.2,1.5,-k.D+.02,{fg:'#b5140e',written:true})
    k.sound('phone',0,-1.2)
  }),
  nook('vending','還有電的販賣機','Vending Machines, Powered','none',k=>{
    for(const [i,x] of [-1.2,0,1.2].entries()){
      const g=at(k.g,x,-1.5), color=[0x9b2f22,0x2f5a86,0x3a6a4a][i]
      slab(g,paint(color,.4,.1),0,.95,0,1,1.9,.7,.04)
      picture(g,.72,1.15,-.08,1.2,.355,(c,W,H)=>{
        c.fillStyle='#f4f0de'
        c.fillRect(0,0,W,H)
        for(let r=0;r<4;r++)for(let j=0;j<6;j++){
          c.fillStyle=`hsl(${(r*70+j*37+i*50)%360} 45% 48%)`
          c.fillRect(W*(.07+j*.15),H*(.06+r*.24),W*.09,H*.16)
        }
      },{glow:1.8})
      box(g,black(),-.08,.35,.35,.6,.18,.02)
      k.block(x,-1.5,1.05,.75,1.9)
    }
    rod(k.g,paint(0xb0b4b0,.3,.7),.5,.035,-.6,.62,.035,-.55,.035,12)
  },true),
  nook('clocks','停在 0 點的鐘','Every Clock at Zero','few',k=>{
    for(const [side,n] of [[0,9],[1,7],[3,7]])for(let i=0;i<n;i++){
      const g=at(k.g,0,0,side*PI/2), x=(k.rand()-.5)*3.2, y=.8+k.rand()*1.7, r=.12+k.rand()*.16, z=-k.D+.03+i*.004
      rod(g,[black(),oak(),paint(0xb08a45,.35,.7)][i%3],x,y,z-.02,x,y,z+.02,r,22)
      rod(g,white(),x,y,z,x,y,z+.024,r*.88,22)
      box(g,black(),x,y+r*.3,z+.026,.012,r*.6,.004)
      box(g,black(),x+.004,y+r*.38,z+.028,.007,r*.76,.004)
    }
    box(k.g,oak(),0,1,-1.6,.55,2,.4)
    rod(k.g,white(),0,1.7,-1.42,0,1.7,-1.38,.2,24)
    k.block(0,-1.6,.6,.5,2)
    k.sound('tick',0,-1.5)
  }),
  nook('window','有陽光的假窗','The Window with Sunlight','none',k=>{
    picture(k.g,2.4,1.5,0,1.5,-k.D+.03,view('#79b4e0','#cfe6ee','#fff0c8','#5f8a4a'),{glow:2.6})
    windowFrame(k,2.4,1.5,1.5)
    for(const s of [-1,1])box(k.g,paint(0xd9c9a0,.95,0),s*1.42,1.5,-k.D+.1,.42,2,.08)
    woodChair(at(k.g,-.5,-.8,PI-.3),oak())
    k.block(-.5,-.8,.5,.5,.9)
    table(at(k.g,.5,-1.2),.7,.6)
    k.block(.5,-1.2,.75,.65,.8)
    plant(at(k.g,1.55,-1.4),1.1,k.rand)
    k.block(1.55,-1.4,.4,.4,1)
    rod(k.g,white(),.5,.74,-1.2,.5,.83,-1.2,.045,14)
  },true),
  nook('night','看得見星星的窗','The Window with Stars','none',k=>{
    picture(k.g,2.8,1.8,0,1.5,-k.D+.03,(c,W,H)=>{
      view('#0a1230','#1c2a58','#38406a','#0a0e1c')(c,W,H)
      for(let i=0;i<260;i++){
        c.fillStyle=`rgba(255,250,225,${.3+.7*k.rand()})`
        const s=1+k.rand()*2.4
        c.fillRect(k.rand()*W,k.rand()*H*.6,s,s)
      }
      c.fillStyle='#fff6d8'
      c.beginPath();c.arc(W*.76,H*.22,H*.07,0,7);c.fill()
    },{glow:3.5})
    windowFrame(k,2.8,1.8,1.5)
    // A telescope, pointed at the paint.
    for(let i=0;i<3;i++)rod(k.g,oak(),0,1.1,-.9,.4*cos(i*2.1),0,-.9+.4*sin(i*2.1),.018)
    rod(k.g,paint(0xb08a45,.3,.7),0,1.05,-.6,0,1.3,-1.3,.05,14)
    k.block(0,-.9,.6,.8,1.3)
    lampAt(k,-1.5,-.2,2)
  },true),
  nook('tally','刻滿正字的房間','The Counted Days','few',k=>{
    for(let side=0;side<4;side++){
      if(!side)continue
      picture(at(k.g,0,0,side*PI/2-PI),3.5,2.1,0,1.4,-k.D+.02,(c,W,H)=>{
        c.fillStyle='#cfc28a'
        c.fillRect(0,0,W,H)
        c.strokeStyle='#3a2d12'
        c.lineWidth=2.4
        for(let y=16;y<H-20;y+=30)for(let x=14;x<W-30;x+=34){
          if(k.rand()<.04)continue
          for(let i=0;i<4;i++){
            c.beginPath()
            c.moveTo(x+i*6+k.rand()*2,y+k.rand()*3)
            c.lineTo(x+i*6+k.rand()*2,y+20+k.rand()*3)
            c.stroke()
          }
          c.beginPath();c.moveTo(x-4,y+17);c.lineTo(x+23,y+4);c.stroke()
        }
      })
    }
    box(k.g,paint(0x6a6a58,.98,0),-1.2,.08,-1.2,.8,.14,1.2)
    for(let i=0;i<14;i++)rod(k.g,white(),1.1+.3*cos(i*2.4)*(i/14),.035,-1.2+.5*sin(i*2.4)*(i/14),1.1+.3*cos(i*2.4)*(i/14)+.17,.035,-1.2+.5*sin(i*2.4)*(i/14),.034,7)
    sign(k.g,['第 14 天。\n水喝完了，牆還在哼歌。','Day 14.\nThe water is gone.\nThe walls still hum.'],.8,.4,0,.35,-k.D+.05,{written:true})
  }),
  nook('shrinking','越來越小的門','Doors within Doors','few',k=>{
    for(let i=0;i<7;i++){
      const s=.86**i*(1-i*.04), z=-.1-i*.27, out=k.W-.02, w=.55*s, h=2.2*s, mat=paint(i%2?0xc4b77c:0xd0c48b,.92,0)
      for(const q of [-1,1])box(k.g,mat,q*(w+(out-w)/2),k.h/2,z,out-w,k.h,.24)
      box(k.g,mat,0,h+(k.h-h)/2,z,2*w,k.h-h,.24)
    }
    door(at(k.g,0,-1.82),0x7a3b2c,.62)
    k.block(0,-1,2*k.W,1.9,2.7)
  }),
  nook('shrine','檯燈神龕','Shrine of Lamps','none',k=>{
    for(let row=0;row<4;row++){
      box(k.g,oak(),0,.16+row*.3,-.95-row*.28,3,.32+row*.6>2?2:.32,.3)
      box(k.g,oak(),0,(.32+row*.3)/2,-.95-row*.28,3,.32+row*.3,.29)
      for(let i=0;i<7-row;i++){
        const x=(i-(6-row)/2)*.44, y=.32+row*.3
        rod(k.g,black(),x,y,-.95-row*.28,x,y+.2,-.95-row*.28,.012,5)
        rod(k.g,glow([0xffc98a,0xffb070,0xffe0b0][(i+row)%3],4.5),x,y+.18,-.95-row*.28,x,y+.32,-.95-row*.28,.085,12)
      }
    }
    k.block(0,-1.4,3.1,1.1,1.5)
    sign(k.g,['願嗡鳴與你同在','May the hum be with you'],1.6,.26,0,2.2,-k.D+.02,{written:true})
  },true),
  nook('chess','下到一半的棋','A Game Half Played','warm',k=>{
    table(at(k.g,0,-.7),.8,.8)
    for(let i=0;i<64;i++)box(k.g,(i+(i>>3))%2?paint(0x3a2416,.5,0):paint(0xd9c7a0,.5,0),(i%8-3.5)*.08,.745,-.7+((i>>3)-3.5)*.08,.08,.012,.08)
    for(let i=0;i<19;i++){
      const q=(i*23+7)%64, m=i%2?paint(0x14110e,.3,0):white(), x=(q%8-3.5)*.08, z=-.7+((q>>3)-3.5)*.08
      rod(k.g,m,x,.75,z,x,.79+.012*(i%4),z,.022,8)
      ball(k.g,m,x,.8+.012*(i%4),z,.018,.02,.018)
    }
    k.block(0,-.7,.85,.85,.85)
    woodChair(at(k.g,0,-1.45),oak())
    woodChair(at(k.g,-.85,-.3,2.2),oak())
    k.block(0,-1.45,.45,.45,.9)
    k.block(-.85,-.3,.45,.45,.9)
    sign(k.g,['輪到你了','YOUR MOVE'],.7,.22,0,1.6,-k.D+.02,{written:true})
  }),
  nook('coolers','飲水機議會','Council of Water Coolers','few',k=>{
    for(let i=0;i<7;i++){
      const a=PI*(1+i/6), x=1.45*cos(a), z=-.1+1.45*sin(a), g=at(k.g,x,z,PI/2-a+PI)
      slab(g,white(),0,.5,0,.32,1,.32,.03)
      rod(g,paint(0x7fb0c4,.1,0),0,1.02,0,0,1.36,0,.14,16)
      box(g,black(),0,.72,.165,.2,.14,.01)
      k.block(x,z,.42,.42,1.4)
    }
    rod(k.g,white(),0,0,-.3,0,.09,-.3,.035,10)
  }),
  nook('trolleys','擱淺的購物車','Stranded Trolleys','few',k=>{
    // Three pushed into each other, and the rest as the tide left them: middle, turn, then roll and pitch.
    for(const [x,y,z,turn,roll,pitch] of [[-1.2,.5,-1.5,PI/2,0,0],[-.97,.5,-1.5,PI/2,0,0],[-.74,.5,-1.5,PI/2,0,0],
      [.55,.27,-1.42,1.9,PI/2,0],[1.35,.52,-1.3,2.7,0,-1.2],[.5,.76,-1.2,.8,-PI/2+.12,.1],[-.85,.5,-.78,1.35,PI,0]]){
      const g=at(k.g,x,z,turn,y)
      g.rotation.set(pitch,turn,roll,'YXZ')
      trolley(at(g,0,0,0,-.5))
    }
    k.block(0,-1.1,3.3,1.4,1.4)
  }),
  nook('arrows','指路的房間','The Room of Directions','few',k=>{
    const words:[string,string][]=[['出口 →','EXIT →'],['← 出口','← EXIT'],['出口 ↑','EXIT ↑'],['不是這邊','NOT THIS WAY'],['↓ 你在這裡','↓ YOU ARE HERE'],['回頭','TURN BACK'],['家 →','HOME →'],['← 剛剛那裡','← WHERE YOU WERE']]
    for(let side=1;side<4;side++)for(let i=0;i<8;i++){
      const g=at(k.g,0,0,side*PI/2-PI)
      sign(g,words[(i+side*3)%8],.75,.2,(i%3-1)*1.12+(k.rand()-.5)*.25,.65+Math.floor(i/3)*.7+(k.rand()-.5)*.2,-k.D+.02+i*.002,{fg:'#fff',bg:['#1d6b41','#9b2f22','#2f5a86'][i%3]})
    }
    const post=at(k.g,0,-.9)
    rod(post,oak(),0,0,0,0,2.2,0,.04)
    for(let i=0;i<5;i++)box(post,oak(),.25*cos(i*1.7),1+i*.24,.25*sin(i*1.7),.7,.14,.025,0,-i*1.7)
    k.block(0,-.9,.3,.3,2.2)
  }),
  nook('hatch','天花板的維修口','The Ceiling Hatch','few',k=>{
    box(k.g,paint(0x030303,1,0),0,2.745,-1,.95,.02,.95)
    for(const s of [-1,1]){
      box(k.g,steel(),s*.5,2.72,-1,.06,.05,1.06)
      box(k.g,steel(),0,2.72,-1+s*.5,1.06,.05,.06)
      rod(k.g,steel(),s*.22,0,-.75,s*.22,2.75,-1.1,.022)
    }
    for(let y=.3;y<2.7;y+=.3)rod(k.g,steel(),-.22,y,-.75-.127*y,.22,y,-.75-.127*y,.015)
    k.block(0,-.95,.6,.6,2.7)
    box(k.g,paint(0xe2dcc6,.9,0),1.1,.03,-1.2,.98,.04,.98,.02,.4)
    sign(k.g,['上面更亮，也更吵。\n我上去了。 — J','It is brighter up there. And louder.\nI went. — J'],.9,.4,-1.1,1.5,-k.D+.02,{written:true})
  }),
  nook('servers','嗡鳴的來源？','Source of the Hum?','none',k=>{
    k.floor(paint(0x6a6c68,.4,.2))
    for(let i=0;i<4;i++){
      const x=-1.35+i*.9, g=at(k.g,x,-1.4)
      box(g,black(),0,1.05,0,.75,2.1,.85)
      for(let y=.2;y<2;y+=.14){
        box(g,paint(0x35383a,.4,.4),0,y,.43,.66,.11,.01)
        for(let j=0;j<4;j++)if(k.rand()<.7)box(g,glow(k.rand()<.8?0x4ae08a:0xffa030,9),-.27+j*.045,y,.438,.018,.018,.006)
      }
      k.block(x,-1.4,.8,.9,2.1)
    }
    for(let i=0;i<6;i++)rod(k.g,black(),-1.5+i*.6,2.1,-1.4,-1.2+i*.5,2.75,-1.3,.03,6)
    picture(k.g,.5,.32,-1.72,1.2,.1,(c,W,H)=>{
      c.fillStyle='#04140a'
      c.fillRect(0,0,W,H)
      c.fillStyle='#5af09a'
      c.font=`${H*.12}px monospace`
      ;['> hum.exe','  uptime: ∞','  listeners: 1'].forEach((l,i)=>c.fillText(l,W*.06,H*(.25+i*.2)))
    },{glow:2,turn:PI/2})
    k.sound('static',0,-1.4)
  }),
  nook('studio','只畫黃色的畫室','Studio in Yellow','warm',k=>{
    const easel=(x:number,z:number,turn:number,seed:number)=>{
      const g=at(k.g,x,z,turn)
      for(const s of [-1,1])rod(g,oak(),s*.35,0,.12,0,1.9,-.1,.018)
      rod(g,oak(),0,0,-.5,0,1.6,-.08,.018)
      picture(g,.75,.95,0,1.2,.03,(c,W,H)=>{
        c.fillStyle='#d9cc90'
        c.fillRect(0,0,W,H)
        c.strokeStyle='#8a7a40'
        c.lineWidth=3
        for(let i=1;i<6;i++){
          const q=.5*.72**i
          c.strokeRect(W*(.5-q)+seed*4*i,H*(.5-q),W*2*q,H*2*q)
        }
        for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){
          c.beginPath();c.moveTo(a*W,b*H);c.lineTo(W/2+seed*20,H/2);c.stroke()
        }
      },{tilt:-.1})
      k.block(x,z,.8,.7,1.9)
    }
    easel(-1.2,-1.2,.5,0)
    easel(0,-1.4,0,1)
    easel(1.2,-1.2,-.5,-1)
    for(let i=0;i<14;i++)rod(k.g,paint(i%3?0xd9b52e:0xb08a2a,.4,0),-1.5+k.rand()*3,.012,-.6+k.rand()*1.2,-1.5+k.rand()*3,.013,-.6+k.rand()*1.2,.008,4)
  }),
  nook('cats','紙箱貓窩','Cardboard Cat House','warm',k=>{
    for(const [x,z,w,h,y] of [[-1,-1.4,.9,.6,0],[-.1,-1.45,.8,.5,0],[-.6,-1.45,.8,.5,.6],[.9,-1.4,.7,.7,0],[-1.5,-.5,.5,.4,0]]){
      const g=at(k.g,x,z,(k.rand()-.5)*.15,y)
      carton(g,w,h,.6)
      rod(g,paint(0x2a1f12,1,0),0,h*.42,.295,0,h*.42,.303,h*.3,18)
      if(!y)k.block(x,z,w+.05,.7,1)
    }
    cat(at(k.g,-.6,-1.38,.4,1.1),'loaf',0x24211e,0xd9a02e)
    cat(at(k.g,.9,-1.36,-.35,.7),'sit',0xb0703a,0x9aa84a,0xe9dcc4)
    cushion(k.g,paint(0x7a4a52,.96,0),.5,.05,-.3,.56,.12,.5,0,.3)
    cat(at(k.g,.5,-.3,.5,.085),'curl',0x8d877c,0,0xd2ccbe)
    rod(k.g,paint(0xb5342a,.4,0),1.4,0,-.4,1.4,.05,-.4,.1,16)
    sign(k.g,['牠們不是幻覺（應該）','They are real (probably)'],.9,.2,.7,1.6,-k.D+.02,{written:true})
  },true),
  nook('radio','還在收訊的電台','Radio Still Receiving','none',k=>{
    table(at(k.g,0,-1.4),2.4,.7)
    k.block(0,-1.4,2.45,.75,.8)
    box(k.g,paint(0x4a4f48,.5,.3),-.4,1,-1.55,.9,.5,.35)
    for(let i=0;i<3;i++)rod(k.g,glow(0xffb050,4),-.7+i*.3,1.08,-1.37,-.7+i*.3,1.08,-1.365,.08,18)
    for(let i=0;i<5;i++)rod(k.g,black(),-.75+i*.17,.86,-1.38,-.75+i*.17,.86,-1.34,.03,10)
    rod(k.g,steel(),.4,.74,-1.3,.4,1.02,-1.2,.012)
    ball(k.g,black(),.4,1.05,-1.18,.045,.06,.045)
    officeChair(k.g,.1,-.75,0)
    k.block(.1,-.75,.55,.55,.9)
    rod(k.g,glow(0xffc98a,9),.95,1.05,-1.5,.95,1.25,-1.5,.13,14)
    rod(k.g,black(),.95,.74,-1.5,.95,1.05,-1.5,.012)
    sign(k.g,['4.1 kHz：有人在唸你的名字','4.1 kHz: someone reads out your name'],1.6,.24,0,1.9,-k.D+.02,{written:true})
    k.sound('static',-.4,-1.4)
  }),
  nook('hands','從牆裡伸出的手','Hands in the Wallpaper','few',k=>{
    const skin=paint(0xd3c98c,.9,0)
    for(let side=1;side<4;side++)for(let i=0;i<8;i++){
      const g=at(at(k.g,0,0,side*PI/2-PI),(k.rand()-.5)*3.1,-k.D,0,.5+k.rand()*1.8), out=.18+k.rand()*.32, tilt=(k.rand()-.5)*.5
      // The paper stretches over the arm where it comes out.
      limb(g,skin,[[0,-.012,-.008],[0,-.008,.012],[tilt*.04,0,.06],[tilt*out*.5,.03,out*.55],[tilt*out,.05,out]],[.17,.112,.08,.062,.053,.048,.045,.043,.041,.038,.034,.031,.028],16,24)
      const wrist=at(g,tilt*out,out,tilt,.05)
      wrist.rotation.set(.35*sin(i*2.3+side),tilt,(i%2?1:-1)*(.3+i*.35),'YXZ')
      hand(wrist,skin,(i+side)%4)
    }
    sign(k.g,['只是壁紙的紋路','Only the pattern in the wallpaper'],1.3,.24,0,.32,-k.D+.02,{written:true})
  }),
  nook('wardrobe','通往別處的衣櫃','The Wardrobe','warm',k=>{
    const w=oak()
    box(k.g,w,0,1.15,-1.85,1.5,2.3,.05)
    for(const s of [-1,1]){
      box(k.g,w,s*.75,1.15,-1.5,.06,2.3,.7)
      box(at(k.g,s*.75,-1.15,s*1.9),w,-s*.36,1.15,0,.72,2.2,.04)
    }
    box(k.g,w,0,2.3,-1.5,1.6,.08,.75)
    box(k.g,w,0,.05,-1.5,1.5,.1,.7)
    // Coats, and cold light behind them.
    picture(k.g,1.4,2.1,0,1.18,-1.8,view('#dfeaf2','#bcd0de','#f2f8fc','#8ea6b4'),{glow:1.8})
    for(let i=0;i<6;i++)if(i!==3)box(k.g,paint([0x4a2f26,0x2f3a44,0x5a5a48][i%3],.98,0),-.6+i*.24,1.35,-1.5,.09,1.2,.45,0,(k.rand()-.5)*.3)
    for(let i=0;i<40;i++)ball(k.g,white(),(k.rand()-.5)*1.7,.012,-1.1+k.rand()*.9,.05,.012,.05)
    k.block(0,-1.5,1.65,.8,2.3)
    for(const s of [-1,1])k.block(s*1,-.95,.4,.6,2.2)
  }),
  nook('statue','沒有臉的雕像','The Faceless Statue','few',k=>{
    const stone=paint(0xa8a292,.85,0), z=-1.1
    box(k.g,stone,0,.3,z,1.1,.6,1.1)
    k.g.add(new T.Mesh(new T.LatheGeometry([[0,.6],[.42,.6],[.36,1],[.26,1.45],[.3,1.75],[.24,1.95],[.08,2.02],[0,2.02]].map(([x,y])=>new T.Vector2(x,y)),18).translate(0,0,z),stone))
    ball(k.g,stone,0,2.18,z,.12,.17,.14)
    for(const s of [-1,1]){
      rod(k.g,stone,s*.27,1.86,z,s*.3,1.5,z+.2,.07)
      rod(k.g,stone,s*.3,1.5,z+.2,s*.05,1.62,z+.38,.055)
    }
    k.block(0,z,1.15,1.15,2.5)
    for(let i=0;i<9;i++)rod(k.g,white(),-.45+i*.11,.6,z+.5,-.45+i*.11,.66+.03*(i%3),z+.5,.02,8)
    for(let i=0;i<9;i+=2)ball(k.g,glow(0xffb040,16),-.45+i*.11,.69+.03*(i%3),z+.5,.012,.022,.012)
    sign(k.g,['第一個迷路的人','To the First One Lost'],.8,.16,0,.3,z+.56)
  }),
  nook('playpen','泰迪熊的會議','The Bears Are in a Meeting','warm',k=>{
    rug(k,0x4d6b7a,2.8,2.2,0,-.8)
    for(let i=0;i<6;i++){
      const a=PI+i*PI/5, x=1.1*cos(a), z=-.75+.95*sin(a)
      bear(at(k.g,x,z,-a-PI/2),[0x8a6236,0x5a4028,0xc9a877,0x6a6a68][i%4])
      k.block(x,z,.4,.4,.7)
    }
    table(at(k.g,0,-.75),.6,.4,.28)
    k.block(0,-.75,.6,.4,.3)
    sign(k.g,['議題：你什麼時候回家','AGENDA: when you will go home'],1.5,.3,0,1.7,-k.D+.02,{written:true})
  },true),
  nook('desk','你的辦公桌','Your Desk','few',k=>{
    table(at(k.g,0,-1.3),1.6,.75)
    k.block(0,-1.3,1.65,.8,.8)
    tv(at(k.g,0,-1.45,0,.74),.5,picture(new T.Group(),.4,.3,0,0,0,(c,W,H)=>{
      c.fillStyle='#0a2a6a'
      c.fillRect(0,0,W,H)
      c.fillStyle='#fff'
      c.font=`${H*.1}px monospace`
      c.fillText('Good morning.',W*.08,H*.3)
      c.fillText('You never left.',W*.08,H*.5)
    },{glow:1.8}).material as T.Material)
    officeChair(k.g,0,-.6,.4)
    k.block(0,-.6,.55,.55,.9)
    cabinet(at(k.g,1.5,-1.5),3)
    k.block(1.5,-1.5,.5,.6,1)
    box(k.g,paint(0xe9e0c4,.9,0),-.5,.79,-1.2,.22,.1,.3,0,.2)
    rod(k.g,white(),.55,.74,-1.1,.55,.84,-1.1,.04,12)
    sign(k.g,['本月最佳員工：你','EMPLOYEE OF THE MONTH: YOU'],1.2,.24,0,1.95,-k.D+.02)
  }),
  nook('grave','送給 Level 0 的花','Flowers for Level 0','none',k=>{
    const stone=paint(0x8f8d84,.9,0,0,'stone')
    for(const x of [-1.1,0,1.1]){
      slab(k.g,stone,x,.45,-1.45,.6,.9,.16,.06)
      box(k.g,paint(0x5a4a30,.98,0,0,'stone'),x,.04,-.85,.6,.08,1)
      k.block(x,-1.1,.65,1.1,.9)
      for(let i=0;i<5;i++){
        rod(k.g,paint(0x47602f,.8,0),x-.12+i*.06,.05,-1.2,x-.16+i*.08,.34,-1.15,.006,4)
        ball(k.g,paint([0xe9e2cf,0xd9a72e,0xb5434a][i%3],.7,0),x-.16+i*.08,.35,-1.15,.035,.03,.035)
      }
      ball(k.g,glow(0xffb040,12),x,.14,-.5,.035,.05,.035)
    }
    sign(k.g,['他們走到這裡','THEY CAME THIS FAR'],1.7,.26,0,1.75,-k.D+.02,{written:true})
    k.lamp(0,.2,{warm:true})
  })
]
nooks.push(nook('timeout','罰坐的角落','The Naughty Corner','few',k=>{
  plainChair(at(k.g,-1.35,-1.35,-PI*.75),0xb5342a)
  k.block(-1.35,-1.35,.6,.6,.9)
  sign(k.g,['我不會再亂切出現實','I will not noclip out of reality\nI will not noclip out of reality'],2.2,.5,.6,1.6,-k.D+.02,{fg:'#f3f0e0',bg:'#2f4a3a',written:true})
}))

// A cat facing +z. One without a colour for its eyes has them shut.
type Pose='sit'|'loaf'|'curl'
const poses:Record<Pose,{head:[number,number,number],body:Bar[],tail:[number,number,number][]}>={
  sit:{head:[0,.335,.07],tail:[[0,.045,-.13],[.11,.025,-.15],[.175,.022,-.04],[.15,.022,.08],[.07,.024,.16]],body:[
    [0,.1,-.06,0,.1,-.06,.098,.098],[0,.12,-.045,0,.235,.02,.094,.066],[0,.235,.02,0,.31,.05,.06,.046],
    ...both([.036,.2,.05,.036,.035,.095,.034,.019],[.036,.018,.095,.036,.016,.128,.021,.018],[.07,.09,-.03,.085,.065,.035,.07,.046],[.085,.02,.04,.082,.017,.105,.024,.019])]},
  loaf:{head:[0,.195,.165],tail:[[0,.05,-.2],[.09,.03,-.22],[.145,.024,-.12],[.14,.022,0],[.125,.02,.07]],body:[
    [0,.092,-.12,0,.092,.05,.09,.084],[0,.1,.05,0,.165,.13,.075,.05],
    ...both([.055,.06,-.13,.068,.05,-.06,.066,.048],[.05,.05,.07,.036,.03,.15,.045,.024])]},
  curl:{head:[-.015,.075,.105],tail:[[-.13,.05,-.03],[-.155,.03,.06],[-.105,.026,.155],[-.01,.022,.185],[.07,.02,.17]],body:[
    [0,.05,0,0,.05,0,.075,.075],[.05,.07,.09,.125,.075,.01,.05,.07],[.125,.075,.01,.065,.08,-.095,.07,.08],[.065,.08,-.095,-.055,.075,-.1,.08,.078],
    [-.055,.075,-.1,-.12,.06,-.02,.074,.05],[.06,.03,.12,.0,.02,.16,.024,.018]]}
}
function cat(g:T.Object3D,pose:Pose,color:number,eyes:number,pale=color){
  const {head:[x,y,z],body,tail}=poses[pose], fur=paint(color,.98,0,0,'cloth'), light=paint(pale,.98,0,0,'cloth'), pink=paint(0xb07a70,.6,0,0,'cloth'), dark=paint(0x0e0c0a,.12,0)
  blob(g,fur,'cat-'+pose,()=>[...body,[x,y,z-.006,x,y+.004,z,.058,.058],[x,y-.02,z+.045,x,y-.021,z+.052,.023,.021],
    ...both([.02,-.018,.036,.02,-.018,.036,.026,.026],[.032,.036,-.004,.045,.083,-.008,.026,.006]).map(([a,b,c,d,e,f,r,q]):Bar=>[x+a,y+b,z+c,x+d,y+e,z+f,r,q])],.022,.0105)
  limb(g,fur,tail,[.021,.021,.019,.017,.012,.003],9,18)
  if(pale!==color){
    ball(g,light,x,y-.023,z+.052,.027,.016,.0255)
    if(pose==='sit'){
      ball(g,light,0,.225,.062,.04,.065,.034)
      for(const s of [-1,1])ball(g,light,s*.036,.02,.122,.0225,.02,.03)
    }
  }
  ball(g,pink,x,y-.009,z+.074,.0068,.0048,.005)
  for(const s of [-1,1]){
    const ear=ball(g,pink,x+s*.0385,y+.057,z+.012,.0105,.02,.004)
    ear.rotation.set(-.25,0,-s*.25)
    if(eyes){
      ball(g,paint(eyes,.08,0),x+s*.0245,y+.011,z+.0475,.0125,.0118,.0095)
      ball(g,dark,x+s*.0255,y+.011,z+.0535,.0032,.0096,.005)
    }else limb(g,dark,[[x+s*.013,y+.008,z+.055],[x+s*.024,y+.002,z+.054],[x+s*.036,y+.008,z+.046]],[.0018,.0024,.0012],4,6)
    for(let i=0;i<3;i++)rod(g,paint(0xe9e4d6,.5,0),x+s*.02,y-.02-i*.004,z+.062,x+s*.085,y-.004-i*.016,z+.05,.0007,3)
  }
}
// A right hand reaching for +z with its palm down: spread, clutching, pointing or limp.
function hand(g:T.Object3D,mat:T.Material,pose:number){
  blob(g,mat,'hand'+pose,()=>{
    const bars:Bar[]=[[0,0,-.03,0,0,.012,.028,.026]]
    for(let i=0;i<4;i++){
      const x=(i-1.5)*-.0215, long=[.93,1.04,.97,.76][i]
      // How far the finger bends down at each joint, and how far it leans to the side.
      const bend=[[-.12,.22,.18],[.5,.95,.7],i?[1.1,1.5,.9]:[-.05,.08,.06],[.45,.4,.3]][pose], lean=(1.5-i)*[.17,.08,.04,.07][pose]
      bars.push([x*.55,0,.01,x,.002,.086,.0185,.0132])
      let p=[x,.002,.086], down=0
      for(let j=0;j<3;j++){
        down+=bend[j]
        const l=[.045,.028,.022][j]*long, q=[p[0]+l*lean*cos(down),p[1]-l*sin(down),p[2]+l*cos(down)]
        bars.push([p[0],p[1],p[2],q[0],q[1],q[2],[.0102,.0094,.0084][j]*(i===3?.88:1),[.0094,.0084,.0066][j]*(i===3?.88:1)])
        p=q
      }
    }
    const across=[1,.45,.35,.7][pose]
    bars.push([.016,-.004,.012,.02+.026*across,-.012,.046,.019,.0145],[.02+.026*across,-.012,.046,.02+.046*across,-.018,.076,.0125,.0105],[.02+.046*across,-.018,.076,.02+.054*across,-.022,.103,.0103,.0072])
    return bars
  },.011,.0052)
}
export function trolley(g:T.Object3D){
  const wire=steel(), chrome=paint(0x9c9c96,.28,.8), red=paint(0xa8322a,.45,0), tyre=paint(0x24221f,.8,0), mix=(a:number,b:number,q:number)=>a+(b-a)*q
  // A point on the basket: across from -1 to 1, up and forward from 0 to 1. It narrows down and forward, so that the next one fits in.
  const at3=(a:number,b:number,c:number):[number,number,number]=>[a*mix(.265,.2,c)*mix(.86,1,b),mix(.44+.05*c,.9-.03*c,b),mix(mix(-.36,-.42,b),mix(.34,.47,b),c)]
  const bar=(p:[number,number,number],q:[number,number,number],r=.0028)=>rod(g,wire,...p,...q,r,4)
  for(const s of [-1,1]){
    for(let i=0;i<=12;i++)bar(at3(s,0,i/12),at3(s,1,i/12))
    for(const b of [.25,.5,.75])bar(at3(s,b,0),at3(s,b,1),.0035)
  }
  for(let i=1;i<8;i++){
    const a=i/4-1
    for(const c of [0,1])bar(at3(a,0,c),at3(a,1,c))
    bar(at3(a,0,0),at3(a,0,1))
  }
  for(const c of [0,1])for(const b of [.33,.66])bar(at3(-1,b,c),at3(1,b,c),.0035)
  for(let i=1;i<7;i++)bar(at3(-1,0,i/7),at3(1,0,i/7),.0035)
  for(const b of [0,1]){
    for(const c of [0,1])bar(at3(-1,b,c),at3(1,b,c),.006)
    for(const s of [-1,1])bar(at3(s,b,0),at3(s,b,1),.006)
  }
  // The seat, folded against the back.
  box(g,red,0,.72,-.375,.4,.24,.012,-.12)
  for(const s of [-1,1]){
    limb(g,chrome,[[s*.165,.13,.4],[s*.2,.15,.1],[s*.235,.17,-.28],[s*.25,.32,-.38],[s*.262,.7,-.43],[s*.268,.96,-.5]],[.0125,.0125],8,20)
    rod(g,chrome,s*.185,.145,.22,s*.19,.47,.2,.01,8)
    for(const [x,z,turn] of [[.165,.4,.5],[.235,-.29,-.2]]){
      const c=at(g,s*x,z,turn*s)
      rod(c,chrome,0,.1,0,0,.15,0,.011,8)
      for(const q of [-1,1])box(c,chrome,q*.018,.082,-.012,.004,.06,.034,.3)
      rod(c,tyre,-.0125,.055,-.02,.0125,.055,-.02,.055,18)
      rod(c,chrome,-.021,.055,-.02,.021,.055,-.02,.012,8)
    }
  }
  rod(g,chrome,-.2,.15,.1,.2,.15,.1,.009,8)
  rod(g,chrome,-.235,.17,-.28,.235,.17,-.28,.009,8)
  rod(g,chrome,-.268,.96,-.5,.268,.96,-.5,.0125,10)
  rod(g,red,-.215,.96,-.5,.215,.96,-.5,.0185,12)
}
