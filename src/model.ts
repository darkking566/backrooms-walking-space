import * as T from 'three'
import { ball, box, paint, random, rod } from './parts'
import { surface } from './surface'
import { officeChair, sign, woodChair } from './furniture'
import { arches, exit, glimmer, half, height, furnishings, lamps, loopChair, manila, manilaChairs, manilaDoors, manilaTable, manilaWalls, notes, outlets, pitDepth, pits, places, tears, walls, type Slab } from './layout'

function material(size:number,finish:string,draw:(c:CanvasRenderingContext2D,n:number,rand:()=>number)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  draw(canvas.getContext('2d')!,size,random(size+finish.length))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  const m=new T.MeshStandardMaterial({map,roughness:.92,metalness:0})
  m.userData.finish=finish
  return m
}

// 2 m of wallpaper across, the full wall height up.
const wallpaper=()=>material(2048,'paper',(c,n,rand)=>{
  c.fillStyle='#d0c48b'
  c.fillRect(0,0,n,n)
  // Drawn in millimetres: small faded arrowheads in 10 cm columns.
  c.save()
  c.scale(n/2000,n/2750)
  for(let i=0;i<20;i++){
    c.save()
    c.translate(i*100,0)
    if(i%2){
      c.fillStyle='#ddd29d55'
      c.fillRect(0,0,100,2750)
    }
    c.fillStyle='#a3925250'
    c.fillRect(-4,0,2,2750)
    c.fillRect(3,0,2,2750)
    c.strokeStyle='#9a884a80'
    c.fillStyle='#9a884a70'
    c.lineWidth=4
    for(let y=i%2*55-110;y<2860;y+=110){
      c.beginPath()
      for(const drop of [0,15]){
        c.moveTo(28,y+drop+20)
        c.lineTo(50,y+drop)
        c.lineTo(72,y+drop+20)
      }
      c.stroke()
      c.fillRect(47,y+52,6,22)
    }
    c.restore()
  }
  c.restore()
  for(let i=0;i<26000;i++){
    c.fillStyle=rand()<.5?'#6b571d14':'#fff3c012'
    c.fillRect(rand()*n,rand()*n,1+rand()*2,2+rand()*9)
  }
})

const carpet=()=>{
  const m=material(1024,'floor',(c,n,rand)=>{
    c.fillStyle='#ab9d6e'
    c.fillRect(0,0,n,n)
    for(let i=0;i<150000;i++){
      c.fillStyle=['#5d4d2255','#cdb87a44','#7d6a3455'][Math.floor(rand()*3)]
      c.fillRect(rand()*n,rand()*n,1+rand()*3,1+rand()*3)
    }
  })
  m.normalMap=surface('asphalt_02-normal')
  m.normalScale.set(.75,.75)
  return m
}

// One metre: two 1 x .5 m mineral-fibre tiles in a painted grid.
const tiles=()=>material(1024,'ceiling',(c,n,rand)=>{
  c.fillStyle='#e2dcc6'
  c.fillRect(0,0,n,n)
  for(let i=0;i<9000;i++){
    c.fillStyle=rand()<.7?'#7d735366':'#f5efd866'
    c.fillRect(rand()*n,rand()*n,1+rand()*5,1+rand()*3)
  }
  for(const [x,y,w,h] of [[0,-10,n,20],[0,n/2-10,n,20],[0,n-10,n,20],[-10,0,20,n],[n-10,0,20,n]]){
    c.fillStyle='#8b8268'
    c.fillRect(x-2,y-2,w+4,h+4)
    c.fillStyle='#ddd6bd'
    c.fillRect(x,y,w,h)
  }
})

// Manila card printed with a lattice of small diamonds.
const manilaPaper=()=>material(1024,'wall',(c,n)=>{
  c.fillStyle='#e2cda0'
  c.fillRect(0,0,n,n)
  // 2 m across and the full wall height up, so a cell is 17 cm by 23 cm.
  const w=n/12, h=n/12
  for(let i=0;i<24;i++)for(let j=0;j<24;j++){
    if((i+j)%2)continue
    const x=i*w/2, y=j*h/2
    for(const [s,style,width] of [[1,'#bf9f6b90',3],[.62,'#c9ab7890',2]] as [number,string,number][]){
      c.strokeStyle=style
      c.lineWidth=width
      for(const [ox,oy] of [[0,0],[n,0],[0,n],[n,n]]){
        c.beginPath()
        c.moveTo(x+ox,y+oy-h/2*s)
        c.quadraticCurveTo(x+ox+w*.12*s,y+oy-h*.12*s,x+ox+w/2*s,y+oy)
        c.quadraticCurveTo(x+ox+w*.12*s,y+oy+h*.12*s,x+ox,y+oy+h/2*s)
        c.quadraticCurveTo(x+ox-w*.12*s,y+oy+h*.12*s,x+ox-w/2*s,y+oy)
        c.quadraticCurveTo(x+ox-w*.12*s,y+oy-h*.12*s,x+ox,y+oy-h/2*s)
        c.stroke()
      }
    }
    c.fillStyle='#b8965f90'
    c.fillRect(x-3,y-5,6,10)
  }
})

// Two metres of floorboards, 1 m long and 1/7 m wide, with staggered joints.
const planks=()=>{
  const m=material(1024,'wall',(c,n,rand)=>{
    for(let row=0;row<14;row++)for(let k=0;k<3;k++){
      const x=(k-(row*3%7)/7)*n/2, y=row*n/14
      c.fillStyle=`hsl(${22+rand()*6} ${34+rand()*10}% ${27+rand()*9}%)`
      c.fillRect(x,y,n/2,n/14)
      for(let i=0;i<26;i++){
        c.fillStyle=rand()<.6?'#2a150a30':'#c08a5a20'
        c.fillRect(x+rand()*n*.3,y+rand()*n/14,n*(.05+rand()*.2),1+rand()*2)
      }
      c.fillStyle='#1c0e07b0'
      c.fillRect(x,y,2,n/14)
      c.fillRect(x,y,n/2,2)
    }
  })
  m.roughness=.62
  return m
}

const shaft=()=>material(512,'wall',(c,n,rand)=>{
  c.fillStyle='#6b6044'
  c.fillRect(0,0,n,n)
  for(let i=0;i<5000;i++){
    c.fillStyle='#00000030'
    c.fillRect(rand()*n,rand()*n,1+rand()*2,1+rand()*5)
  }
})

const square=(path:T.Path,x:number,y:number,r:number,d=r)=>{
  path.moveTo(x-r,y-d)
  path.lineTo(x+r,y-d)
  path.lineTo(x+r,y+d)
  path.lineTo(x-r,y+d)
  path.closePath()
  return path
}
// The ordinary ceiling is open under the high halls, which have their own.
function ceiling(root:T.Group){
  const tile=tiles(), high=places.filter(p=>p.h>height)
  const shape=square(new T.Shape(),0,0,half) as T.Shape
  shape.holes=high.map(p=>square(new T.Path(),p.x,-p.z,p.w*2,p.d*2))
  clad(root,tile,new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,height,0),1,1,.5)
  for(const {x,z,w,d,h} of high)solid(root,tile,[x-w*2,x+w*2,h,h+.1,z-d*2,z+d*2],1,1,.5)
}

// The carpet with its holes, and a lined shaft under each of them.
function floor(root:T.Group){
  const shape=square(new T.Shape(),0,0,half) as T.Shape
  // Lying the shape down turns its y into -z.
  shape.holes=pits.map(({x,z,r})=>square(new T.Path(),x,-z,r))
  clad(root,carpet(),new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-.1,0),2,2)
  const lining=shaft(), black=paint(0x000000,1,0), t=.1, low=-pitDepth, top=-t
  for(const {x,z,r} of pits){
    const R=r+t
    solid(root,lining,[x-R,x-r,low,top,z-R,z+R],2,pitDepth)
    solid(root,lining,[x+r,x+R,low,top,z-R,z+R],2,pitDepth)
    solid(root,lining,[x-r,x+r,low,top,z-R,z-r],2,pitDepth)
    solid(root,lining,[x-r,x+r,low,top,z+r,z+R],2,pitDepth)
    box(root,black,x,low-t/2,z,2*R,t,2*R)
  }
}

export function solid(parent:T.Group,mat:T.Material,[x0,x1,y0,y1,z0,z1]:Slab,su:number,sv:number,shift=0){
  clad(parent,mat,new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),su,sv,shift)
}

// UVs follow world position, so neighbouring pieces share one surface.
function clad(parent:T.Group,mat:T.Material,g:T.BufferGeometry,su:number,sv:number,shift=0){
  const {position:p,normal:q,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const flat=Math.abs(q.getY(i))>.5
    uv.setXY(i,((!flat&&Math.abs(q.getX(i))>.5?p.getZ(i):p.getX(i))+shift)/su,(flat?-p.getZ(i):p.getY(i))/sv)
  }
  parent.add(new T.Mesh(g,mat))
}

// A group on a wall face, with +z pointing into the room.
function onWall(root:T.Group,{x,z,nx,nz}:{x:number,z:number,nx:number,nz:number}){
  const g=new T.Group()
  g.position.set(x,0,z)
  g.rotation.y=Math.atan2(nx,nz)
  root.add(g)
  return g
}

// The wall left over between a round head and its square opening.
function archHead(root:T.Group,mat:T.Material,{x,y,z,r,alongX}:typeof arches[number]){
  const shape=new T.Shape()
  shape.moveTo(-r,0)
  shape.lineTo(-r,r)
  shape.lineTo(r,r)
  shape.lineTo(r,0)
  shape.absarc(0,0,r,0,Math.PI,false)
  const g=new T.ExtrudeGeometry(shape,{depth:.2,bevelEnabled:false,curveSegments:20}).translate(0,0,-.1)
  if(!alongX)g.rotateY(Math.PI/2)
  clad(root,mat,g.translate(x,y,z),2,height)
}

// Eight-sided table on a cabinet. One panel is open on what was left inside.
function supplyTable(root:T.Group){
  const g=new T.Group(), wood=paint(0x6d3a24,.45,0), dark=paint(0x4a2415,.5,0), brass=paint(0xb08a45,.35,.7)
  g.position.set(manilaTable.x,0,manilaTable.z)
  root.add(g)
  const r=.54, side=2*r*Math.tan(Math.PI/8)
  const octagon=(mat:T.Material,y0:number,y1:number,R:number)=>{
    const m=rod(g,mat,0,y0,0,0,y1,0,R/Math.cos(Math.PI/8),8)
    m.rotation.y=Math.PI/8
  }
  octagon(dark,0,.07,r+.02)
  octagon(dark,.4,.415,r-.03)
  octagon(wood,.75,.79,r+.06)
  const door=(at:T.Object3D,x:number)=>{
    box(at,wood,x,.41,0,side,.68,.03)
    box(at,dark,x,.36,.017,side*.68,.46,.006)
    box(at,wood,x,.36,.021,side*.56,.38,.008)
    const head=rod(at,dark,x,.59,.014,x,.59,.02,side*.34,16)
    head.scale.x=side*.34
  }
  for(let i=0;i<8;i++){
    const panel=new T.Group(), a=i*Math.PI/4+Math.PI/4
    panel.rotation.y=a
    g.add(panel)
    const inner=new T.Group()
    inner.position.z=r-.015
    panel.add(inner)
    if(i!==1){door(inner,0);continue}
    const leaf=new T.Group()
    leaf.position.set(-side/2,0,r-.015)
    leaf.rotation.y=-1.9
    panel.add(leaf)
    door(leaf,side/2)
    ball(leaf,brass,side*.92,.42,.03,.012,.012,.012)
    // Almond water, tins and folders, on the bottom and the shelf.
    const milk=paint(0xe8e2cf,.25,0), blue=paint(0x4b6f86,.4,0), tin=paint(0x9a9a90,.35,.6), red=paint(0x9a4030,.5,0), card=paint(0xcaa866,.75,0)
    const bottle=(x:number,y:number,z:number)=>{
      rod(panel,milk,x,y,z,x,y+.19,z,.035,14)
      rod(panel,milk,x,y+.19,z,x,y+.235,z,.014,10)
      rod(panel,blue,x,y+.235,z,x,y+.255,z,.017,10)
      rod(panel,blue,x,y+.06,z,x,y+.13,z,.0355,14)
    }
    bottle(-.12,.415,.38)
    bottle(-.03,.415,.41)
    bottle(-.08,.415,.29)
    for(const [x,z] of [[.09,.4],[.16,.33]]){
      rod(panel,tin,x,.07,z,x,.18,z,.042,16)
      rod(panel,red,x,.085,z,x,.165,z,.0425,16)
    }
    for(let k=0;k<4;k++)box(panel,k%2?card:milk,-.09,.08+k*.016,.33,.24,.014,.19,0,k*.13-.2)
    for(let k=0;k<3;k++)box(panel,k?card:red,.1+k*.022,.53,.36,.016,.23,.17)
  }
  const sheet=paint(0xe9e0c4,.8,0), ink=paint(0x5b5446,.9,0), folder=paint(0xc9a561,.7,0), top=.791
  for(const [x,z,turn] of [[-.18,.08,.3],[-.1,.2,-.2],[.12,-.22,1.1],[.24,.12,-.5]]){
    const page=new T.Group()
    page.position.set(x,top+(turn+1)*.001,z)
    page.rotation.y=turn
    g.add(page)
    box(page,sheet,0,.001,0,.21,.002,.297)
    // Rows of writing, some of them ending early.
    for(let k=0;k<9;k++)box(page,ink,k%4===3?-.03:0,.0022,-.115+k*.027,k%4===3?.1:.16,.0006,.005)
  }
  box(g,folder,-.28,top+.008,-.18,.24,.014,.32,0,.5)
}

function manilaRoom(root:T.Group){
  const paper=manilaPaper(), {x,z}=manila, r=3.9, R=4.5
  // Line the inner faces of the four walls.
  for(const [x0,x1,y0,y1,z0,z1] of walls){
    const a=Math.max(x0,x-r),b=Math.min(x1,x+r),c=Math.max(z0,z-r),d=Math.min(z1,z+r), skin=.004
    const near=(p:number,q:number)=>Math.abs(p-q)<.001
    if(d-c>.01&&near(x1,x-r))solid(root,paper,[x1,x1+skin,y0,y1,c,d],2,height)
    if(d-c>.01&&near(x0,x+r))solid(root,paper,[x0-skin,x0,y0,y1,c,d],2,height)
    if(b-a>.01&&near(z1,z-r))solid(root,paper,[a,b,y0,y1,z1,z1+skin],2,height)
    if(b-a>.01&&near(z0,z+r))solid(root,paper,[a,b,y0,y1,z0-skin,z0],2,height)
  }
  solid(root,planks(),[x-R,x+R,0,.01,z-R,z+R],2,2)
  box(root,paint(0x9c8264,.9,0),x,height-.006,z,2*r,.012,2*r)
  const wood=paint(0x4e2f1b,.45,0), panel=paint(0x432716,.5,0), brass=paint(0xb08a45,.35,.7)
  for(const at of manilaDoors){
    // On the grid line; the wall runs from -.1 inside to .5 outside.
    const g=onWall(root,at)
    for(const s of [-1,1])box(g,wood,s*.575,1.075,.2,.05,2.15,.64)
    box(g,wood,0,2.125,.2,1.2,.05,.64)
    for(const face of [-.11,.51]){
      for(const s of [-1,1])box(g,wood,s*.63,1.1,face,.12,2.2,.03)
      box(g,wood,0,2.2,face,1.38,.12,.03)
    }
    box(g,wood,.57,1.06,1.05,.045,2.08,1.08)
    for(const s of [-1,1]){
      for(const [y,h] of [[.42,.6],[1.18,.72],[1.82,.36]])for(const d of [.82,1.28]){
        box(g,panel,.57+s*.024,y,d,.006,h,.36)
        box(g,wood,.57+s*.028,y,d,.01,h-.1,.26)
      }
      ball(g,brass,.57+s*.06,1,1.53,.026,.026,.026)
    }
  }
  supplyTable(root)
  const seat=paint(0x3b2214,.45,0), [up,down]=manilaChairs
  const chair=woodChair(root,seat)
  chair.position.set(up.x,.01,up.z)
  chair.rotation.y=.4
  // Tipped over onto its back.
  const fallen=woodChair(root,seat)
  fallen.position.set(down.x-.45,.23,down.z)
  fallen.rotation.set(0,Math.PI/2+.15,0)
  fallen.rotateX(-Math.PI/2)
}

function outlet(root:T.Group,at:typeof exit){
  const g=onWall(root,at), plate=paint(0xd8cda4,.45,0), slot=paint(0x2e2a20,.7,0)
  box(g,plate,0,.3,.003,.072,.116,.006)
  for(const y of [.275,.325]){
    box(g,plate,0,y,.007,.036,.032,.004)
    for(const x of [-.007,.007])box(g,slot,x,y+.003,.0094,.003,.011,.001)
    box(g,slot,0,y-.009,.0094,.006,.006,.001)
  }
}

// What is under the wallpaper by the Red Room.
const blood=()=>material(512,'wall',(c,n,rand)=>{
  c.fillStyle='#b5140e'
  c.fillRect(0,0,n,n)
  for(let i=0;i<2600;i++){
    c.fillStyle=rand()<.6?'#5a060628':'#d8301f20'
    c.fillRect(rand()*n,rand()*n,1+rand()*4,8+rand()*50)
  }
})

// A hole torn in the wallpaper: the pale edge of the paper, the red below it,
// and the loose sheet curling down from its lower end.
function tear(root:T.Group,red:T.Material,at:typeof tears[number],rand:()=>number){
  const g=onWall(root,at), {y,w,h}=at, paper=paint(0xb5a679,.9,0), n=44
  const strip=y+h/2>height-.01
  const edge=Array.from({length:n},(_,i)=>{
    const a=i/n*Math.PI*2, boxy=(v:number)=>Math.sign(v)*Math.abs(v)**.6
    // A strip that starts at the ceiling is cut off straight there.
    const top=strip&&Math.sin(a)>.55
    return [boxy(Math.cos(a))*w/2*(.8+.2*rand()),top?h/2:boxy(Math.sin(a))*h/2*(.84+.16*rand())]
  })
  const sheet=(mat:T.Material,out:number,grow:number)=>clad(g,mat,
    new T.ShapeGeometry(new T.Shape(edge.map(([a,b])=>new T.Vector2(a+Math.sign(a)*grow*rand(),Math.min(h/2,b+Math.sign(b)*grow*rand()))))).translate(0,y,out),1,1)
  sheet(paper,.003,.03)
  sheet(red,.006,0)
  if(w<.3)return
  const drop=Math.min(y-h/2-.12,.15+rand()*.45), bend=.05+rand()*.08
  const curl=Array.from({length:12},(_,i)=>{
    const a=Math.min(i/7,1)*Math.PI
    return new T.Vector2(bend*(1-Math.cos(a))/2+.006+(i>7?(i-7)*.006:0),bend*.45*Math.sin(a)-(i>7?(i-7)/4*drop:0))
  })
  const back=curl.map(p=>new T.Vector2(p.x+.002,p.y+.002)).reverse()
  const wide=w*(.6+.25*rand()), skew=(rand()-.5)*w*.8, taper=.45+.5*rand()
  // Drawn in profile (out from the wall, up), turned to run along it, then
  // torn to a slanted point.
  const flap=new T.ExtrudeGeometry(new T.Shape([...curl,...back]),{depth:wide,bevelEnabled:false})
    .rotateY(-Math.PI/2).translate(wide/2,0,0)
  const p=flap.attributes.position
  for(let i=0;i<p.count;i++){
    const k=Math.max(0,-p.getY(i)/drop)
    p.setX(i,p.getX(i)*(1-taper*k)+skew*k)
  }
  g.add(new T.Mesh(flap.translate(0,y-h*.43,0),paper))
}

function exitDoor(root:T.Group){
  const g=onWall(root,exit)
  const trim=paint(0x4a4a40,.5,.2), leaf=paint(0x5f6a5c,.55,.2), bar=paint(0xb8b8ae,.35,.7)
  box(g,trim,0,1.07,.01,1.16,2.14,.06)
  box(g,leaf,0,1.02,.025,1,2.04,.06)
  box(g,bar,0,1,.09,.8,.06,.04)
  for(const x of [-.36,.36])box(g,bar,x,1,.065,.05,.09,.04)
  // EXIT, as [x, y, width, height, turn] strokes in units of a letter.
  box(g,paint(0x0c8a44,.4,0,1.6),0,2.4,.03,.78,.28,.06)
  const glow=paint(0xe8fff0,.4,0,5)
  const strokes=[
    [-1.5,0,.18,1],[-1.2,.41,.6,.18],[-1.25,0,.5,.18],[-1.2,-.41,.6,.18],
    [-.42,0,.18,1.14,.6],[-.42,0,.18,1.14,-.6],[.32,0,.18,1],[1.15,.41,.8,.18],[1.15,0,.18,1]
  ]
  for(const [x,y,w,h,turn=0] of strokes)box(g,glow,x*.17,2.4+y*.17,.062,w*.17,h*.17,.01,0,0,turn)
}

// What people wrote before they walked on.
const scrawls:[string,string][]=[
  ['別回頭看，\n路會變。','Do not look back.\nThe way changes.'],
  ['地毯是濕的。\n千萬不要擰來喝。','The carpet is wet.\nDo not drink it.'],
  ['嗡嗡聲變大時\n摀住耳朵快走','When the hum grows,\ncover your ears and go'],
  ['變紅就掉頭','If it turns red, turn round'],
  ['我聽見媽媽在叫我。\n媽媽不在這裡。','I heard my mother call.\nShe is not here.'],
  ['第 3 次經過這張紙','Third time past this note'],
  ['有人看到阿凱嗎？\n他只離開五分鐘','Has anyone seen Kai?\nHe left for five minutes'],
  ['拱門附近的路\n比較不會變','Near the arches\nthe way holds still'],
  ['營地有火，\n也有位子給你','There is a fire at the camp\nand a seat for you'],
  ['站在遠處的那個人\n不是人','The one standing far off\nis not a person'],
  ['走到柱廳就\n選一個方向走到底','In the pillars, choose\none way and keep to it'],
  ['人體模型少了一個','One mannequin is missing'],
  ['我數過燈管：\n每次都多一支','I counted the tubes.\nThere is always one more.'],
  ['深坑丟石頭\n沒有聲音','A stone dropped in the pit\nmakes no sound'],
  ['閃爍的牆\n可以走進去','You can walk into\nthe glimmering wall'],
  ['電話不要接。\n我接了。','Do not answer the phone.\nI did.']
]

export function buildModel(){
  const root=new T.Group()
  const paper=wallpaper()
  paper.userData.paper=true
  const skirting=paint(0xb9aa7c,.6,0), frame=paint(0xcfc8b0,.5,0)
  const lit=paint(0xfff2d2,.4,0,8.5), dead=paint(0x77735f,.35,0)
  const warm=paint(0xffdcae,.4,0,32)
  // Outside, the Manila Room's wall stands out brown.
  const brown=manilaPaper(), dado=paint(0x4e2f1b,.5,0)
  brown.color.set(0xb58d62)
  // Towards the Red Room: normal, tinged, red.
  const reds=[lit,paint(0xff9560,.4,0,7),paint(0xff5030,.4,0,6)]
  const failing=lit.clone()
  failing.userData.finish='flicker'
  floor(root)
  ceiling(root)
  root.add(furnishings)
  for(const w of walls){
    const own=manilaWalls.has(w)
    solid(root,own?brown:paper,w,2,height)
    const [x0,x1,y0,y1,z0,z1]=w, rim=own?.034:.024
    if(y1<height)box(root,skirting,(x0+x1)/2,y1+.015,(z0+z1)/2,x1-x0+.03,.03,z1-z0+.03)
    if(!y0)box(root,own?dado:skirting,(x0+x1)/2,.05,(z0+z1)/2,x1-x0+rim,.1,z1-z0+rim)
  }
  for(const at of arches)archHead(root,paper,at)
  manilaRoom(root)
  officeChair(root,loopChair.x,loopChair.z,2.5)
  for(const {x,z,on,group,warm:dim,red=0,y=height} of lamps){
    // The Manila Room has round ones, set into its plain ceiling.
    if(dim){
      rod(root,frame,x,y-.03,z,x,y,z,.26,24)
      rod(root,warm,x,y-.034,z,x,y-.01,z,.22,24)
      continue
    }
    box(root,frame,x,y,z,1,.02,.5)
    box(root,group>=0?failing:on?reds[red]:dead,x,y-.004,z,.94,.02,.44)
  }
  // The same wallpaper, lit from within.
  const shining=paper.clone()
  shining.userData={finish:'glimmer'}
  shining.emissive.set(0xfff0c4)
  shining.emissiveIntensity=1.5
  solid(root,shining,[glimmer.x-.004,glimmer.x,.1,height,glimmer.z-glimmer.w/2,glimmer.z+glimmer.w/2],2,height)
  exitDoor(root)
  for(const at of outlets)outlet(root,at)
  for(const at of notes){
    const text=scrawls[at.text%scrawls.length], g=onWall(root,at), tilt=(at.text*7%11-5)*.012
    const paper=sign(g,text,.44,.3,0,1.52,.006,{written:true,bg:['#e9e0c4','#f0e6b0','#ddd6c4'][at.text%3]})
    paper.rotation.z=tilt
    box(g,paint(0xc9b586,.7,0),0,1.67,.011,.1,.03,.002,0,0,tilt+.05)
  }
  const red=blood(), rip=random(8)
  for(const at of tears)tear(root,red,at,rip)
  return root
}
