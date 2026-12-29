import * as T from 'three'
import { ball, box, label, paint, random, rod, slab } from './parts'
import { limb } from './shapes'
import type { finds } from './here'

// Things that others left behind. Each is modelled life-size, resting on y=0:
// flat ones with their front up, standing ones with their front towards +z.
export type ItemId=typeof finds[number]['id']
type Text={zh:string,en:string}
type Item={flat:boolean,name:Text,text:Text,build:()=>T.Group}

export const isZh=()=>document.documentElement.lang.startsWith('zh')
export const say=(t:Text)=>isZh()?t.zh:t.en
const hand=isZh()?'"DFKai-SB","BiauKaiTC","Kaiti TC",KaiTi,cursive':'"Segoe Print","Bradley Hand",cursive'
const plain='"Microsoft JhengHei","PingFang TC",Arial,sans-serif'

function mesh(parent:T.Object3D,g:T.BufferGeometry,mat:T.Material){
  const m=new T.Mesh(g,mat)
  parent.add(m)
  return m
}
// A printed sheet facing up, or down with its text upright once turned over.
function print(parent:T.Object3D,mat:T.Material,y:number,w:number,d:number,down=false,x=0,z=0){
  const m=mesh(parent,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),mat)
  if(down)m.rotation.z=Math.PI
  m.position.set(x,y,z)
  return m
}
function disc(parent:T.Object3D,mat:T.Material,y:number,r:number,down=false){
  const m=mesh(parent,new T.CircleGeometry(r,48).rotateX(-Math.PI/2),mat)
  if(down)m.rotation.z=Math.PI
  m.position.y=y
  return m
}
const ring=(parent:T.Object3D,mat:T.Material,y:number,r:number,thick:number)=>{
  const m=mesh(parent,new T.TorusGeometry(r,thick,10,48).rotateX(Math.PI/2),mat)
  m.position.y=y
  return m
}
// Paper wrapped round a standing cylinder, centred on its front.
const wrap=(parent:T.Object3D,mat:T.Material,y0:number,y1:number,r:number,angle:number)=>
  mesh(parent,new T.CylinderGeometry(r,r,y1-y0,48,1,true,-angle/2,angle).translate(0,(y0+y1)/2,0),mat)
const turned=(parent:T.Object3D,mat:T.Material,points:[number,number][])=>
  mesh(parent,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48),mat)
// A strip of leather or cloth following a line drawn from the side, as [z,y].
function strip(parent:T.Object3D,mat:T.Material,line:[number,number][],width:number,thick:number){
  const curve=new T.SplineCurve(line.map(([z,y])=>new T.Vector2(z,y))).getPoints(24)
  const over=curve.map(p=>new T.Vector2(p.x,p.y+thick)).reverse()
  return mesh(parent,new T.ExtrudeGeometry(new T.Shape([...curve,...over]),{depth:width,bevelEnabled:false})
    .rotateY(-Math.PI/2).translate(width/2,0,0),mat)
}
function sheet(w:number,h:number,base:string,draw:(c:CanvasRenderingContext2D)=>void,rough=.8){
  const m=label(w,h,c=>{
    c.fillStyle=base
    c.fillRect(0,0,w,h)
    c.textAlign='center'
    c.textBaseline='middle'
    draw(c)
    // Fingerprints and age.
    const rand=random(w+h)
    for(let i=0;i<w*h/900;i++){
      c.fillStyle=rand()<.6?'#4a341014':'#fff8e012'
      c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3)
    }
  })
  m.roughness=rough
  return m
}
const write=(c:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,color:string,font=hand,turn=0)=>{
  c.save()
  c.translate(x,y)
  c.rotate(turn)
  c.fillStyle=color
  c.font=`${size}px ${font}`
  text.split('\n').forEach((line,i)=>c.fillText(line,0,i*size*1.35))
  c.restore()
}
const pick=(zh:string,en:string)=>isZh()?zh:en
const glass=()=>{
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.05,metalness:0,transparent:true,opacity:.13,depthWrite:false})
  return m
}
const brass=()=>paint(0xb58c46,.32,.85), steel=()=>paint(0xb9b8b0,.28,.9)

function photo(){
  const g=new T.Group()
  slab(g,paint(0xe9e4d4,.7,0),0,.0008,0,.088,.0016,.107,.0006)
  print(g,sheet(560,560,'#b8a65c',c=>{
    // An empty room, one lamp out, and a doorway with nothing behind it.
    const quad=(style:string,...p:number[])=>{
      c.fillStyle=style
      c.beginPath()
      for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
      c.fill()
    }
    quad('#cfc58e',0,0,560,0,370,190,190,190)
    quad('#8d7a3c',0,560,560,560,370,350,190,350)
    quad('#c4b25e',0,0,190,190,190,350,0,560)
    quad('#a8964a',560,0,370,190,370,350,560,560)
    quad('#d0bf6c',190,190,370,190,370,350,190,350)
    quad('#fffbe0',215,20,345,20,325,80,235,80)
    quad('#fffbe0',243,112,317,112,309,142,251,142)
    quad('#6f6840',255,158,305,158,301,174,259,174)
    quad('#1c190d',262,248,318,248,318,350,262,350)
    c.strokeStyle='#8a783c60'
    for(let i=0;i<9;i++){
      c.beginPath()
      c.moveTo(i*24,i*24)
      c.lineTo(i*24,560-i*26)
      c.stroke()
    }
    const fade=c.createRadialGradient(280,270,120,280,280,420)
    fade.addColorStop(0,'#fff6c022')
    fade.addColorStop(1,'#241c06b0')
    c.fillStyle=fade
    c.fillRect(0,0,560,560)
  },.22),.00175,.077,.077,false,0,-.008)
  print(g,sheet(528,642,'#d9d2bd',c=>{
    write(c,pick('這張是我拍的。','I took this one.'),264,220,50,'#27304f',hand,-.05)
    write(c,pick('可是我沒有相機。','I never had a camera.'),264,320,50,'#27304f',hand,-.04)
    c.fillStyle='#8c856f'
    c.font=`22px ${plain}`
    c.fillText('0 0 0 0 0 0',264,600)
  }),-.0001,.084,.103,true)
  return g
}

function watch(){
  const g=new T.Group(), metal=steel(), leather=paint(0x4b2d1b,.7,0), dark=paint(0x17181a,.5,.3)
  rod(g,metal,0,.002,0,0,.0105,0,.0185,48)
  ring(g,metal,.0105,.0175,.0015)
  disc(g,sheet(512,512,'#e6dfc8',c=>{
    c.translate(256,256)
    for(let i=0;i<60;i++){
      c.save()
      c.rotate(i*Math.PI/30)
      c.fillStyle='#2b2a26'
      c.fillRect(i%5?-1.5:-4,-232,i%5?3:8,i%5?12:26)
      c.restore()
    }
    for(let i=1;i<=12;i++)write(c,String(i),Math.sin(i*Math.PI/6)*172,-Math.cos(i*Math.PI/6)*172,42,'#2b2a26','Georgia,serif')
    write(c,'AUTOMATIC',0,-78,20,'#5b584d',plain)
    c.setTransform(1,0,0,1,0,0)
  },.5),.01065,.0165)
  // Stopped at twelve minutes to four.
  for(const [turn,length,width,y] of [[-(3+48/60)*Math.PI/6,.0085,.0011,.0111],[-48*Math.PI/30,.0132,.0008,.0114],[-19*Math.PI/30,.014,.0003,.0117]]){
    const at=new T.Group()
    at.position.y=y
    at.rotation.y=turn
    g.add(at)
    box(at,dark,0,0,-length/2+.0015,width,.0002,length)
  }
  ball(g,dark,0,.0117,0,.0011,.0004,.0011)
  const crystal=disc(g,glass(),.0128,.0168)
  crystal.scale.y=1
  rod(g,metal,.018,.0062,0,.0218,.0062,0,.0024,14)
  for(const s of [-1,1]){
    for(const x of [-1,1])box(g,metal,x*.0098,.005,s*.0188,.0022,.005,.0055)
    strip(g,leather,[[s*.0195,.0045],[s*.034,.0055],[s*.052,.0025],[s*(s<0?.076:.092),.0004]].sort((a,b)=>a[0]-b[0]) as [number,number][],.0165,.0018)
  }
  for(let i=0;i<5;i++)box(g,dark,0,.0032-i*.0004,.058+i*.0065,.0018,.001,.0022)
  const buckle=mesh(g,new T.TorusGeometry(.0095,.0011,8,4).rotateZ(Math.PI/4).rotateX(Math.PI/2),metal)
  buckle.position.set(0,.0016,-.078)
  rod(g,metal,0,.003,-.085,0,.003,-.072,.0007)
  disc(g,sheet(360,360,'#aaa99f',c=>{
    c.strokeStyle='#77766d'
    c.lineWidth=5
    c.beginPath()
    c.arc(180,180,160,0,7)
    c.stroke()
    write(c,pick('準時回家','Home on time'),180,165,pick('a','b')==='a'?52:42,'#4c4b45')
    write(c,'— M.',180,232,34,'#4c4b45')
  },.35),.0019,.0175,true)
  return g
}

function key(){
  const g=new T.Group(), metal=brass(), y=.0035
  const bow=mesh(g,new T.TorusGeometry(.0125,.0027,12,36).rotateX(Math.PI/2),metal)
  bow.position.set(-.03,y,0)
  ball(g,metal,-.0465,y,0,.0034,.003,.0034)
  rod(g,metal,-.018,y,0,.034,y,0,.0027,16)
  for(const x of [-.0165,-.0125,.0335])ring(g,metal,0,.0033,.0012).applyMatrix4(new T.Matrix4().makeRotationZ(Math.PI/2).setPosition(x,y,0))
  for(const [x,d] of [[.021,.012],[.0245,.007],[.028,.0115],[.0305,.009]])box(g,metal,x,y,d/2+.001,.0026,.0034,d)
  // Tied to it, a card tag.
  const cord=paint(0xb9a27a,.95,0), tag=new T.Group()
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3([[-.03,.0062,-.0125],[-.034,.0064,-.022],[-.026,.003,-.033],[-.02,.0032,-.03],[-.025,.0045,-.02],[-.03,.0005,-.0125]].map(p=>new T.Vector3(...p as [number,number,number])),true),48,.0006,6),cord)
  tag.position.set(-.008,.0008,-.045)
  tag.rotation.y=-.5
  g.add(tag)
  const paper=(draw:(c:CanvasRenderingContext2D)=>void)=>sheet(640,360,'#c9ad78',c=>{
    draw(c)
    c.fillStyle='#4c3516'
    c.beginPath()
    c.arc(48,180,16,0,7)
    c.fill()
  })
  slab(tag,paint(0xbfa26c,.9,0),0,0,0,.048,.0012,.027,.0005)
  print(tag,paper(c=>write(c,'0',345,190,250,'#3a2a14','Georgia,serif')),.0007,.0475,.0265)
  print(tag,paper(c=>write(c,pick('每一扇都試過了','Tried every door'),345,185,pick('a','b')==='a'?68:60,'#3a2a14',hand,-.03)),-.0007,.0475,.0265,true)
  return g
}

function cassette(){
  const g=new T.Group(), shell=paint(0x2c2d2b,.38,0), trim=paint(0x3b3c39,.5,0), white=paint(0xe4e0d2,.5,0), tape=paint(0x3a2416,.35,0), y=.006
  // Two halves and a raised edge where the tape runs.
  slab(g,shell,0,y,0,.1,.0088,.0635,.0022)
  box(g,trim,0,y,.0245,.066,.0112,.013)
  const face=(side:string,title:string,note:string)=>sheet(1000,470,'#e8dfc4',c=>{
    c.fillStyle='#b4472e'
    c.fillRect(0,0,1000,58)
    c.fillStyle='#d08b3c'
    c.fillRect(0,58,1000,20)
    write(c,side,70,140,92,'#2a2620','Georgia,serif')
    c.strokeStyle='#9b8f72'
    c.lineWidth=3
    for(const at of [175,430]){
      c.beginPath()
      c.moveTo(130,at)
      c.lineTo(960,at)
      c.stroke()
    }
    write(c,title,540,134,66,'#26345e')
    write(c,note,540,392,44,'#26345e')
  })
  for(const down of [false,true]){
    const s=down?-1:1, front=y+s*.0045
    print(g,down?face('B',pick('安靜','Silence'),pick('（什麼都沒有錄到）','(nothing on it)')):face('A',pick('嗡鳴，第 1 天到第 ？ 天','The hum, day 1 to day ?'),pick('60 分鐘','60 minutes')),front+s*.0001,.088,.041,down,0,-.007)
    box(g,paint(0x141513,.2,0),0,front+s*.0003,-.0068,.05,.0004,.0125)
    for(const x of [-.021,.021]){
      rod(g,tape,x,front,-.0068,x,front+s*.0006,-.0068,x*s<0?.0061:.0052,32)
      const hub=mesh(g,new T.TorusGeometry(.0046,.001,8,24).rotateX(Math.PI/2),white)
      hub.position.set(x,front+s*.0006,-.0068)
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3
        box(g,white,x+.0034*Math.cos(a),front+s*.0007,-.0068+.0034*Math.sin(a),.0016,.0006,.0008,0,-a)
      }
    }
    for(const [x,z] of [[-.046,-.028],[.046,-.028],[-.046,.028],[.046,.028],[0,.0245]]){
      const top=z===.0245?y+s*.0056:front
      rod(g,steel(),x,top-s*.0005,z,x,top+s*.0003,z,.0014,14)
      box(g,shell,x,top+s*.0003,z,.0021,.0002,.0004)
    }
    for(const x of [-.024,.024])rod(g,paint(0x0b0b0a,.8,0),x,y+s*.0052,.0255,x,y+s*.0057,.0255,.0024,16)
  }
  return g
}

function compass(){
  const g=new T.Group(), metal=brass(), r=.029
  turned(g,metal,[[0,0],[r-.003,0],[r,.002],[r,.012],[r-.0022,.0135],[r-.003,.012],[r-.003,.0075],[0,.0075]])
  disc(g,sheet(640,640,'#ece3c8',c=>{
    c.translate(320,320)
    for(let i=0;i<72;i++){
      c.save()
      c.rotate(i*Math.PI/36)
      c.fillStyle='#38332a'
      c.fillRect(-1.5,-300,3,i%6?14:28)
      c.restore()
    }
    for(let i=0;i<8;i++){
      c.save()
      c.rotate(i*Math.PI/4)
      const l=i%2?120:200
      for(const s of [-1,1]){
        c.fillStyle=s<0?'#8d6a34':'#d3b780'
        c.beginPath()
        c.moveTo(0,-l)
        c.lineTo(s*26,-34)
        c.lineTo(0,0)
        c.fill()
      }
      c.restore()
    }
    // Four letters, all the same.
    for(let i=0;i<4;i++)write(c,'N',Math.sin(i*Math.PI/2)*236,-Math.cos(i*Math.PI/2)*236+4,52,i?'#38332a':'#8c2a1c','Georgia,serif')
    c.setTransform(1,0,0,1,0,0)
  },.6),.0077,r-.003)
  const needle=new T.Group()
  needle.position.y=.0098
  needle.userData.spin=.55
  g.add(needle)
  for(const s of [-1,1]){
    const tip=mesh(needle,new T.ConeGeometry(.0026,.0205,4).rotateX(s*Math.PI/2).scale(1,.18,1),s<0?paint(0xa8321f,.4,.2):steel())
    tip.position.z=s*.0102
  }
  ball(needle,metal,0,.0004,0,.0022,.0012,.0022)
  disc(g,glass(),.0128,r-.0025)
  // Its lid stands open, engraved on the inside.
  const lid=new T.Group()
  lid.position.set(0,.0125,-r-.0012)
  lid.rotation.x=-1.25
  g.add(lid)
  const cover=new T.Group()
  cover.position.z=r
  // Hinged edge at the origin, so turn it to hang from there.
  lid.add(cover)
  lid.scale.z=-1
  turned(cover,metal,[[0,.0022],[r-.002,.0022],[r,.0006],[r,-.0012],[r-.002,-.001],[r-.0035,.0008],[0,.0008]]).material=(()=>{
    const m=metal.clone()
    m.side=T.DoubleSide
    return m
  })()
  rod(g,metal,-.007,.0125,-r-.0012,.007,.0125,-r-.0012,.0018,12)
  rod(g,metal,0,.0065,r-.001,0,.0065,r+.005,.0032,16)
  const loop=mesh(g,new T.TorusGeometry(.0068,.0011,8,28).rotateX(Math.PI/2),metal)
  loop.position.set(0,.0065,r+.0105)
  disc(g,sheet(480,480,'#a5803f',c=>{
    c.strokeStyle='#6d5023'
    c.lineWidth=4
    for(const q of [205,192]){
      c.beginPath()
      c.arc(240,240,q,0,7)
      c.stroke()
    }
    write(c,pick('往前走','KEEP'),240,190,pick('a','b')==='a'?76:62,'#5a4018')
    write(c,pick('就對了','GOING'),240,290,pick('a','b')==='a'?76:62,'#5a4018')
  },.4),-.0001,r-.0035,true)
  return g
}

function wallpaper(){
  const g=new T.Group(), w=.27, d=.2, nx=30, nz=22, rand=random(53)
  const front=label(810,600,c=>{
    c.fillStyle='#d0c48b'
    c.fillRect(0,0,810,600)
    for(let i=-1;i<9;i++){
      const x=i*100+30
      c.fillStyle='#a3925260'
      c.fillRect(x-4,0,2,600)
      c.fillRect(x+3,0,2,600)
      c.strokeStyle='#9a884aa0'
      c.lineWidth=4
      for(let y=(i&1)*55-60;y<620;y+=110)for(const drop of [0,15]){
        c.beginPath()
        c.moveTo(x+28,y+drop+20)
        c.lineTo(x+50,y+drop)
        c.lineTo(x+72,y+drop+20)
        c.stroke()
      }
    }
    for(let i=0;i<5000;i++){
      c.fillStyle=rand()<.5?'#6b571d1c':'#fff3c018'
      c.fillRect(rand()*810,rand()*600,1+rand()*2,2+rand()*9)
    }
  })
  const back=label(810,600,c=>{
    c.fillStyle='#b9a980'
    c.fillRect(0,0,810,600)
    const soak=c.createRadialGradient(420,300,40,420,300,430)
    soak.addColorStop(0,'#a01812')
    soak.addColorStop(.6,'#8d1a12e8')
    soak.addColorStop(1,'#7a231500')
    c.fillStyle=soak
    c.fillRect(0,0,810,600)
    for(let i=0;i<3000;i++){
      c.fillStyle=rand()<.6?'#4a060630':'#e0402820'
      c.fillRect(rand()*810,rand()*600,1+rand()*3,4+rand()*34)
    }
  })
  const flat=new T.PlaneGeometry(w,d,nx,nz).rotateX(-Math.PI/2), p=flat.attributes.position
  // Ragged edges, and one end rolling up off the floor.
  for(let i=0;i<p.count;i++){
    const col=i%(nx+1), row=Math.floor(i/(nx+1))
    let x=p.getX(i), z=p.getZ(i)
    if(col===0||col===nx)x*=.86+.14*rand()
    if(row===0||row===nz)z*=.84+.16*rand()
    const t=Math.max(0,x-.015)/.055, r=.055
    p.setXYZ(i,t?.015+r*Math.sin(Math.min(t,3.6)):x,.002+(t?r*(1-Math.cos(Math.min(t,3.6))):0)+.0035*(1+Math.sin(x*42+z*30)),z+.1*z*(x/w))
  }
  flat.computeVertexNormals()
  mesh(g,flat,front)
  const under=flat.clone(), index=under.index!
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i)
    index.setX(i,index.getX(i+1))
    index.setX(i+1,a)
  }
  const q=under.attributes.position, n=under.attributes.normal
  for(let i=0;i<q.count;i++){
    q.setXYZ(i,q.getX(i)-n.getX(i)*.0006,q.getY(i)-n.getY(i)*.0006,q.getZ(i)-n.getZ(i)*.0006)
    n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  }
  mesh(g,under,back)
  return g
}

function badge(){
  const g=new T.Group(), w=.054, d=.086, y=.0016
  slab(g,paint(0xdfddd2,.35,0),0,y,0,w,.0022,d,.001)
  print(g,sheet(540,860,'#e9e6d8',c=>{
    c.fillStyle='#54613f'
    c.fillRect(0,0,540,170)
    c.fillStyle='#d9d5c4'
    c.beginPath()
    c.roundRect(200,34,140,26,13)
    c.fill()
    write(c,pick('設施維護部','FACILITIES'),270,118,56,'#f0ecdc',plain)
    // The picture has gone the colour of the walls.
    const pale=c.createLinearGradient(140,210,400,520)
    pale.addColorStop(0,'#dccd8a')
    pale.addColorStop(1,'#c5b262')
    c.fillStyle=pale
    c.fillRect(145,215,250,310)
    c.strokeStyle='#a49a74'
    c.lineWidth=4
    c.strokeRect(145,215,250,310)
    write(c,pick('姓名','NAME'),110,590,28,'#6b6858',plain)
    c.fillStyle='#8a8672'
    for(let i=0;i<16;i++)c.fillRect(190+random(i+3)()*20,572+i*2.4,250-random(i+9)()*50,1.6)
    write(c,pick('樓層','LEVEL'),110,680,28,'#6b6858',plain)
    write(c,'0',300,680,74,'#2f3426','Georgia,serif')
    write(c,'No. 000000',270,792,34,'#6b6858',plain)
  },.3),y+.0012,.0515,.0835)
  print(g,sheet(540,860,'#dedbcd',c=>{
    c.fillStyle='#1d1c19'
    c.fillRect(0,70,540,110)
    let x=80
    const rand=random(6)
    while(x<455){
      const t=3+rand()*9
      c.fillRect(x,560,t,120)
      x+=t+3+rand()*8
    }
    write(c,pick('拾獲請送回：','If found, return to:'),270,290,42,'#3c3a32',plain)
    c.fillStyle='#a19c88'
    for(const at of [360,420,480])c.fillRect(80,at,380,3)
    write(c,'000000',270,730,36,'#3c3a32',plain)
  },.4),y-.0012,.0515,.0835,true)
  // The clip, and what is left of the ribbon.
  const metal=steel(), cloth=paint(0x47542f,.9,0)
  slab(g,metal,0,.0034,-.0445,.011,.0014,.018,.0006)
  rod(g,metal,-.0055,.004,-.054,.0055,.004,-.054,.0016,12)
  strip(g,cloth,[[-.088,.0006],[-.077,.0052],[-.065,.0018],[-.054,.0046]],.013,.0009)
  for(let i=0;i<6;i++)rod(g,cloth,-.0055+i*.0022,.0011,-.087,-.006+i*.0025,.0006,-.092-.004*random(i+2)(),.0003,5)
  return g
}

function mug(){
  const g=new T.Group(), glaze=paint(0xd9d3c0,.24,0), r=.041, h=.096
  turned(g,glaze,[[0,.003],[r-.007,.003],[r-.006,0],[r-.004,0],[r-.001,.004],[r,.012],[r,h-.002],[r-.0012,h],[r-.003,h-.001],[r-.0036,h-.006],[r-.0036,.012],[r-.009,.0065],[0,.0065]])
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3([[r-.002,.078,0],[r+.016,.081,0],[r+.027,.064,0],[r+.024,.038,0],[r+.01,.022,0],[r-.002,.022,0]].map(p=>new T.Vector3(...p as [number,number,number]))),36,.0052,12),glaze)
  wrap(g,sheet(900,520,'#d9d3c0',c=>{
    c.strokeStyle='#8c2f22'
    c.lineWidth=10
    c.strokeRect(36,36,828,448)
    write(c,pick('年度最佳員工','EMPLOYEE'),450,pick('a','b')==='a'?190:170,pick('a','b')==='a'?116:120,'#8c2f22',plain)
    write(c,pick('第 0 層','OF THE YEAR'),450,340,80,'#54503f',plain)
  },.26),.024,.076,r+.00025,2.1)
  // Coffee dried to a crust, and the ring it left on the way down.
  disc(g,sheet(256,256,'#2b170b',c=>{
    for(let i=0;i<9;i++){
      c.strokeStyle=i%2?'#54311a80':'#12080390'
      c.lineWidth=6
      c.beginPath()
      c.arc(128+i*2,128-i,118-i*12,0,7)
      c.stroke()
    }
  },.7),.0095,r-.0052)
  ring(g,paint(0x4a2a14,.6,0),.034,r-.0036,.0005)
  disc(g,sheet(300,300,'#c9c2ad',c=>write(c,pick('下班記得\n關燈','Lights off\nwhen you\nleave'),150,pick('a','b')==='a'?125:90,pick('a','b')==='a'?48:44,'#5d5747')),.0029,r-.0075,true)
  return g
}

function water(){
  const g=new T.Group(), milk=paint(0xefe9d8,.28,0), cap=paint(0x4b6f86,.45,0), r=.033
  turned(g,milk,[[0,.004],[.02,.003],[.026,0],[.031,.002],[r,.009],[r,.05],[r-.0012,.053],[r-.0012,.127],[r,.13],[r,.146],[.031,.158],[.024,.171],[.0145,.181],[.0125,.186],[.0125,.196],[0,.196]])
  rod(g,milk,0,.1865,0,0,.189,0,.0165,32)
  rod(g,cap,0,.191,0,0,.21,0,.0152,32)
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    box(g,cap,.0153*Math.cos(a),.2,.0153*Math.sin(a),.001,.0165,.0012,0,-a)
  }
  ball(g,cap,0,.2098,0,.0145,.0016,.0145)
  wrap(g,sheet(1600,580,'#e7dcb8',c=>{
    c.fillStyle='#4b6f86'
    c.fillRect(0,0,1600,54)
    c.fillRect(0,526,1600,54)
    // An almond, the name, and on the back what it says it is made of.
    c.fillStyle='#b98a50'
    c.beginPath()
    c.moveTo(800,86)
    c.bezierCurveTo(890,150,872,236,800,246)
    c.bezierCurveTo(728,236,710,150,800,86)
    c.fill()
    c.strokeStyle='#8a6233'
    c.lineWidth=4
    for(const k of [-26,0,26]){
      c.beginPath()
      c.moveTo(800,104)
      c.quadraticCurveTo(800+k*1.6,170,800+k*.5,236)
      c.stroke()
    }
    write(c,pick('杏仁水','ALMOND WATER'),800,342,pick('a','b')==='a'?130:78,'#2f4a5b',pick('a','b')==='a'?hand:'Georgia,serif')
    write(c,'500 ml',800,462,48,'#4b6f86',plain)
    for(const x of [150,1450])write(c,pick('成分：水、杏仁\n製造日期：——\n有效期限：——\n製造地：——','Water, almond\nMade on: —\nBest before: —\nMade in: —'),x,190,40,'#2f4a5b',plain)
  },.55),.056,.124,r-.0004,Math.PI*2)
  disc(g,sheet(256,256,'#e0d9c6',c=>write(c,'0',128,132,120,'#b9b19a','Georgia,serif')),-.00005,.022,true)
  return g
}

function tin(){
  const g=new T.Group(), metal=steel(), r=.037, h=.106
  const side:[number,number][]=[[0,.003],[r-.004,.003],[r-.002,0],[r,.002],[r-.001,.006]]
  for(let i=0;i<=28;i++)side.push([r-.0012-.0006*(i%2),.008+i*(h-.016)/28])
  side.push([r-.001,h-.006],[r,h-.002],[r-.002,h],[r-.004,h-.0035],[0,h-.0035])
  turned(g,metal,side)
  wrap(g,sheet(1700,700,'#b8492f',c=>{
    c.fillStyle='#ecdfb6'
    c.fillRect(0,56,1700,18)
    c.fillRect(0,626,1700,18)
    c.beginPath()
    c.ellipse(850,350,330,215,0,0,7)
    c.fill()
    c.strokeStyle='#7d2a19'
    c.lineWidth=7
    c.beginPath()
    c.ellipse(850,350,306,192,0,0,7)
    c.stroke()
    write(c,pick('燉 豆','BEANS'),850,pick('a','b')==='a'?320:315,140,'#7d2a19',pick('a','b')==='a'?hand:'Georgia,serif')
    write(c,pick('一人份','SERVES ONE'),850,452,52,'#7d2a19',plain)
    for(const x of [170,1530])write(c,pick('加熱後食用\n沒有火的話\n直接吃也行','Heat before eating.\nNo fire?\nCold is fine.'),x,280,50,'#ecdfb6',plain)
  },.6),.013,h-.013,r-.0009,Math.PI*2)
  for(const q of [r-.009,r-.014])ring(g,metal,h-.0034,q,.0005)
  // Pull tab.
  const tab=mesh(g,new T.TorusGeometry(.0075,.0014,8,24).rotateX(Math.PI/2),metal)
  tab.position.set(0,h-.0018,.012)
  slab(g,metal,0,h-.0022,.0225,.009,.0012,.012,.0005)
  rod(g,metal,0,h-.003,.026,0,h-.0008,.026,.0021,16)
  disc(g,sheet(300,300,'#a3a299',c=>{
    c.strokeStyle='#85847b'
    c.lineWidth=5
    for(const q of [130,104]){
      c.beginPath()
      c.arc(150,150,q,0,7)
      c.stroke()
    }
    write(c,'LOT 0000\n--/--/--',150,132,34,'#4a4942','"Courier New",monospace')
  },.35),.0029,r-.0045,true)
  return g
}

// Red once, worn down to steel where it was held and where it bit.
function crowbar(){
  const g=new T.Group(), red=paint(0x8f2c20,.5,.3), bare=paint(0x8d8c86,.35,.9), y=.012
  limb(g,red,[[-.22,y,0],[-.05,y,0],[.12,y,0],[.2,y,0]],[.0105,.0105],10,8)
  limb(g,bare,[[-.08,y,0],[.02,y,0]],[.0108,.0108],10,2)
  limb(g,bare,[[.2,y,0],[.255,y,-.006],[.285,y,-.035],[.28,y,-.068],[.262,y,-.086]],[.0105,.0105,.011,.0095,.005],10,16)
  limb(g,bare,[[-.22,y,0],[-.27,y,.006],[-.305,y,.022]],[.0105,.0115,.004],10,8)
  for(const s of [-1,1])box(g,bare,.262+s*.006,y,-.088,.006,.012,.024,0,.5+s*.12)
  return g
}
// A tin robot 11 cm tall.
function robot(){
  const g=new T.Group(), body=paint(0x5f8a8c,.35,.6), trim=paint(0xb8492f,.4,.4), metal=steel()
  for(const s of [-1,1]){
    slab(g,trim,s*.014,.006,.003,.022,.012,.034,.003)
    rod(g,metal,s*.014,.01,0,s*.014,.034,0,.006,14)
    rod(g,metal,s*.029,.066,0,s*.036,.066,0,.006,14)
    slab(g,body,s*.0395,.052,.004,.01,.034,.013,.003)
    ball(g,trim,s*.0395,.032,.006,.0065,.0065,.0065)
    ball(g,paint(0xffd070,.3,0,2),s*.009,.094,.0175,.0045,.0045,.003)
    rod(g,metal,s*.021,.092,0,s*.025,.092,0,.005,14)
  }
  slab(g,body,0,.054,0,.056,.042,.036,.004)
  slab(g,body,0,.091,0,.042,.028,.034,.004)
  box(g,metal,0,.083,.0174,.02,.004,.001)
  rod(g,metal,0,.105,0,0,.116,0,.0015,8)
  ball(g,trim,0,.118,0,.004,.004,.004)
  mesh(g,new T.PlaneGeometry(.036,.022).translate(0,.055,.0184),sheet(360,220,'#d9d1b4',c=>{
    c.fillStyle='#b8492f'
    c.fillRect(0,0,360,44)
    write(c,'L-1',180,132,96,'#2f3a3a',plain)
  },.4))
  const key=new T.Group()
  key.position.set(0,.056,-.02)
  rod(key,metal,0,0,.004,0,0,-.012,.002,10)
  for(const s of [-1,1])mesh(key,new T.TorusGeometry(.0065,.0018,8,20).translate(s*.0065,0,-.014),metal)
  g.add(key)
  return g
}

export const items:Record<ItemId,Item>={
  photo:{flat:true,build:photo,name:{zh:'拍立得照片',en:'Instant photo'},text:{
    zh:'黃色的房間，熄了一盞燈，盡頭的門裡什麼都沒有。看起來就在附近，但我走過的每一間都長這樣。邊角磨得很軟，有人帶著它走了很久。',
    en:'A yellow room, one lamp out, and nothing in the doorway at the far end. It looks close by, but so does every room I have walked through. The corners are worn soft. Someone carried this for a long time.'}},
  watch:{flat:true,build:watch,name:{zh:'停住的手錶',en:'Stopped watch'},text:{
    zh:'停在三點四十八分，分不出是早上還是半夜。錶帶最常用的那一格已經撐大，錶背有刻字。輕輕搖一下，秒針抖了抖，又回到原位。',
    en:'Stopped at twelve to four, morning or night. The strap has stretched at the hole its owner used. There is an engraving on the back. When I shake it the second hand trembles, then settles where it was.'}},
  key:{flat:true,build:key,name:{zh:'繫著紙牌的鑰匙',en:'Key with a tag'},text:{
    zh:'黃銅鑰匙，齒磨得發亮，紙牌正面只寫了一個「0」。這一層的門幾乎都沒有鎖孔。',
    en:'A brass key, its teeth polished by use. The front of the tag says only “0”. Hardly any door on this level has a keyhole.'}},
  cassette:{flat:true,build:cassette,name:{zh:'錄音帶',en:'Cassette tape'},text:{
    zh:'手寫的標籤，字跡一行比一行潦草。A 面錄的是頭頂那個聲音，錄的人大概想證明它真的存在。翻過來還有 B 面。',
    en:'The label is handwritten, and the writing gets worse line by line. Side A is the sound overhead. Whoever taped it must have wanted proof that it was real. There is a side B.'}},
  compass:{flat:true,build:compass,name:{zh:'指南針',en:'Compass'},text:{
    zh:'指針一直慢慢地轉，沒有停下來的意思。錶盤上四個方位都是 N。沉甸甸的，做工很好，不像是壞掉的東西。',
    en:'The needle keeps turning, slowly, and shows no sign of stopping. All four points of the dial say N. It is heavy and well made. It does not feel broken.'}},
  wallpaper:{flat:true,build:wallpaper,name:{zh:'撕下來的壁紙',en:'Torn wallpaper'},text:{
    zh:'正面是看到不想再看的箭頭花紋。背面濕濕的，紅色從紙的裡面透出來，不像是塗上去的。沒有味道。',
    en:'On the front, the same arrowheads I am tired of seeing. The back is damp. The red has come through from inside the paper and does not look painted on. It has no smell.'}},
  badge:{flat:true,build:badge,name:{zh:'員工識別證',en:'Staff badge'},text:{
    zh:'照片褪成和牆壁一樣的黃色，名字被人仔細刮掉了。樓層那一欄印的是 0。背面要人送回的地址，三行都是空白。',
    en:'The picture has faded to the yellow of the walls, and the name has been scratched out with care. The level is printed as 0. On the back, the three lines for a return address are blank.'}},
  mug:{flat:false,build:mug,name:{zh:'馬克杯',en:'Mug'},text:{
    zh:'咖啡乾成一層硬殼，杯壁上留著一圈一圈的痕跡，好像有人每天只喝一口。杯底貼了張字條，留給最後離開的人。',
    en:'The coffee has dried to a crust and left rings down the inside, as if someone took one sip a day. A note under the base is meant for the last person out.'}},
  water:{flat:false,build:water,name:{zh:'杏仁水',en:'Almond water'},text:{
    zh:'封口完整，搖起來是滿的。聞得到一點淡淡的甜味。標籤背面的日期和產地都是一條橫線。桌上的紙條說可以拿走，那就帶著吧。',
    en:'The seal is whole and it sounds full. There is a faint sweetness to it. On the back of the label, the dates and the place it was made are all just a dash. The note on the table says to take it, so I will.'}},
  crowbar:{flat:true,build:crowbar,name:{zh:'撬棍',en:'Crowbar'},text:{
    zh:'紅漆只剩兩頭，中間被手磨出了鋼的顏色。彎頭上卡著一點木屑，是新的。用它的人剛才還在這裡開箱子。',
    en:'Most of the red paint is gone, and the middle is polished to bare steel by hands. There are splinters caught in the claw, and they are fresh. Whoever used it was opening crates here not long ago.'}},
  robot:{flat:false,build:robot,name:{zh:'鐵皮機器人',en:'Tin robot'},text:{
    zh:'箱子裡只有它一個，沒有包裝，也沒有說明書。胸口印著「L-1」。背後有一支發條鑰匙，轉起來沒有聲音，也轉不到底。',
    en:'It was the only thing in its crate, with no wrapping and no leaflet. “L-1” is printed on its chest. The key in its back turns without a sound, and never reaches the end.'}},
  tin:{flat:false,build:tin,name:{zh:'燉豆罐頭',en:'Tin of beans'},text:{
    zh:'沒有生鏽，也沒有凹痕，像是剛從架上拿下來的。罐底的批號全是零。有人特地留下這一罐給下一個走進來的人。',
    en:'No rust and no dents, as if it had just come off a shelf. The lot number underneath is all zeros. Someone left this one on purpose for whoever came in next.'}}
}

// A sagging cardboard box for things to lie on.
export function carton(root:T.Group){
  const card=paint(0xa98556,.92,0), edge=paint(0x8d6c42,.95,0), tape=paint(0xc9b283,.4,0)
  box(root,card,0,.145,0,.42,.29,.34)
  for(const s of [-1,1])box(root,card,0,.2935,s*.0862,.424,.006,.168,s*.018)
  box(root,edge,0,.2915,0,.42,.004,.006)
  box(root,tape,0,.2975,0,.422,.0015,.05)
  for(const s of [-1,1])box(root,tape,s*.2108,.25,0,.0012,.09,.05)
}
