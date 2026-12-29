import type * as T from 'three'
import { material } from './build'
import { surface } from './surface'

// The surfaces of Level 1, for its halls and for its top.
export const tinted=(mat:T.MeshStandardMaterial,color:number)=>{
  const m=mat.clone()
  m.color.set(color)
  return m
}
const blotches=(c:CanvasRenderingContext2D,n:number,rand:()=>number,count:number,dark:number)=>{
  for(let i=0;i<count;i++){
    c.fillStyle=rand()<dark?'#1e211f1c':'#ffffff16'
    const r=(1+rand()*4)*n/2048
    c.fillRect(rand()*n,rand()*n,r,r)
  }
}
// Cast concrete, 4 m across and 4 m up: the seams and tie holes of its formwork,
// and what has run down it since.
export const cast=()=>material(2048,'concrete',(c,n,rand)=>{
  const m=n/4
  c.fillStyle='#c4c4be'
  c.fillRect(0,0,n,n)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const v=Math.floor(rand()*22)
    c.fillStyle=rand()<.5?`rgba(60,64,62,${v/255})`:`rgba(255,255,250,${v/255})`
    c.fillRect(i*m,j*n/3,m,n/3)
  }
  blotches(c,n,rand,60000,.6)
  for(let i=0;i<70;i++){
    const x=rand()*n, y=rand()<.6?Math.floor(rand()*3)*n/3:rand()*n, l=n*(.05+rand()*.25), w=4+rand()*22
    const g=c.createLinearGradient(0,y,0,y+l)
    g.addColorStop(0,rand()<.25?'#6b4a2a3c':'#2f343030')
    g.addColorStop(1,'#2f343000')
    c.fillStyle=g
    c.fillRect(x,y,w,l)
  }
  c.fillStyle='#4a4d49a0'
  for(let i=0;i<4;i++)c.fillRect(i*m-2,0,4,n)
  for(let j=0;j<3;j++)c.fillRect(0,j*n/3-2,n,4)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const [u,v] of [[.22,.25],[.78,.25],[.22,.75],[.78,.75]]){
    c.fillStyle='#3a3d3ac0'
    c.beginPath()
    c.arc((i+u)*m,(j+v)*n/3,8,0,7)
    c.fill()
  }
})
// A power-floated slab, 4 m square, with sawn joints, cracks and tyre marks.
export const slabFloor=()=>{
  const mat=material(2048,'concrete',(c,n,rand)=>{
    c.fillStyle='#a9aaa4'
    c.fillRect(0,0,n,n)
    blotches(c,n,rand,90000,.6)
    for(let i=0;i<26;i++){
      let x=rand()*n, y=rand()*n, a=rand()*7
      c.strokeStyle='#2b2e2b70'
      c.lineWidth=1+rand()*1.6
      c.beginPath()
      c.moveTo(x,y)
      for(let k=0;k<14;k++){
        a+=(rand()-.5)*1.1
        x+=Math.cos(a)*n*.018
        y+=Math.sin(a)*n*.018
        c.lineTo(x,y)
      }
      c.stroke()
    }
    for(let i=0;i<9;i++){
      c.strokeStyle='#20232011'
      c.lineWidth=30+rand()*26
      c.beginPath()
      c.arc(rand()*n,rand()*n,n*(.3+rand()*.6),rand()*7,rand()*7)
      c.stroke()
    }
    c.fillStyle='#3a3d39c0'
    c.fillRect(0,0,n,5)
    c.fillRect(0,0,5,n)
  })
  mat.normalMap=surface('asphalt_02-normal')
  mat.normalScale.set(.22,.22)
  mat.roughness=.66
  return mat
}
// Building blocks 40 by 20 cm, or bricks 20 by 10 cm on a sheet half as large.
export const courses=()=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#8a8b86'
  c.fillRect(0,0,n,n)
  const w=n/5, h=n/10
  for(let j=0;j<10;j++)for(let i=-1;i<5;i++){
    const v=168+Math.floor(rand()*34)
    c.fillStyle=`rgb(${v},${v},${v-6})`
    c.fillRect((i+j%2/2)*w+4,j*h+4,w-8,h-8)
  }
  blotches(c,n,rand,30000,.6)
})

// Glazed tiles 20 cm wide, no two quite alike, with dirt in the joints. 2 m to the sheet.
export const glazed=()=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#6f716a'
  c.fillRect(0,0,n,n)
  const w=n/10
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){
    const v=206+Math.floor(rand()*30), x=i*w, y=j*w
    const shade=c.createLinearGradient(x,y,x+w,y+w)
    shade.addColorStop(0,`rgb(${v+14},${v+14},${v+10})`)
    shade.addColorStop(1,`rgb(${v-10},${v-9},${v-14})`)
    c.fillStyle=shade
    c.fillRect(x+1.5,y+1.5,w-3,w-3)
    if(rand()<.07)crack(c,rand,x+rand()*w,y+rand()*w,rand()*7,6,w/9,'#4a4c4a90')
  }
  for(let i=0;i<60;i++){
    const x=Math.floor(rand()*10)*w, y=rand()*n
    c.fillStyle='#5a4a2a1c'
    c.fillRect(x-2,y,5,40+rand()*160)
  }
})

// An uneven patch with a ragged edge.
const patch=(c:CanvasRenderingContext2D,rand:()=>number,x:number,y:number,r:number,tall=1)=>{
  const n=22, [p,q0,s]=[rand()*7,rand()*7,rand()*7]
  c.beginPath()
  for(let i=0;i<=n;i++){
    const a=i/n*2*Math.PI, q=r*(.72+.16*Math.sin(2*a+p)+.12*Math.sin(3*a+q0)+.1*Math.sin(5*a+s)+.24*rand())
    c.lineTo(x+q*Math.cos(a),y+q*tall*Math.sin(a))
  }
  c.closePath()
  c.fill()
}
const crack=(c:CanvasRenderingContext2D,rand:()=>number,x:number,y:number,a:number,steps:number,l:number,color='#23262480')=>{
  c.strokeStyle=color
  c.lineWidth=1+rand()*2
  c.beginPath()
  c.moveTo(x,y)
  for(let k=0;k<steps;k++){
    a+=(rand()-.5)*.9
    x+=Math.cos(a)*l
    y+=Math.sin(a)*l
    c.lineTo(x,y)
  }
  c.stroke()
}
// White paint coming off, most of all near the floor. The foot of the sheet is
// the floor, as everywhere here: 4 m up it starts again.
export const peeling=(amount=1)=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#dfe1dd'
  c.fillRect(0,0,n,n)
  blotches(c,n,rand,26000,.7)
  const foot=c.createLinearGradient(0,n*.62,0,n)
  foot.addColorStop(0,'#5d5a5000')
  foot.addColorStop(1,'#4a463cb0')
  c.fillStyle=foot
  c.fillRect(0,0,n,n)
  for(let i=0;i<150*amount;i++){
    const low=rand()<.7, x=rand()*n, y=low?n*(1-.3*rand()**2):n*rand(), r=low?6+rand()*46:3+rand()*18
    c.fillStyle='#f4f5f2'
    patch(c,rand,x,y,r+2,.8)
    c.fillStyle=['#8d8b83','#7a786f','#a09d94','#6b675c'][Math.floor(rand()*4)]
    patch(c,rand,x+1,y+1.5,r,.8)
  }
  for(let i=0;i<34;i++){
    const x=rand()*n, y=rand()*n*.8, l=n*(.08+rand()*.3), g=c.createLinearGradient(0,y,0,y+l)
    g.addColorStop(0,rand()<.4?'#7a5a3650':'#3d423c40')
    g.addColorStop(1,'#3d423c00')
    c.fillStyle=g
    c.fillRect(x,y,2+rand()*9,l)
  }
  for(let i=0;i<9;i++)crack(c,rand,rand()*n,rand()*n,1.2+rand(),16,n*.02)
})
// Concrete cast against boards and painted white: the corridors.
export const boarded=()=>material(2048,'concrete',(c,n,rand)=>{
  c.fillStyle='#e6e9ea'
  c.fillRect(0,0,n,n)
  const rows=32, h=n/rows
  for(let j=0;j<rows;j++)for(let x=-rand()*n*.3;x<n;){
    const w=n*(.3+rand()*.4), v=Math.floor(rand()*16)
    c.fillStyle=rand()<.5?`rgba(120,130,135,${v/255})`:`rgba(255,255,255,${v/120})`
    c.fillRect(x,j*h,w,h)
    c.fillStyle=`rgba(96,104,106,${.12+rand()*.3})`
    c.fillRect(x,j*h,w*rand(),1+rand()*1.6)
    c.fillRect(x,j*h,1.5,h)
    x+=w
  }
  blotches(c,n,rand,24000,.75)
  for(let i=0;i<240;i++){
    c.fillStyle=rand()<.6?'#7e848458':'#b4b8b680'
    patch(c,rand,rand()*n,rand()*n,2+rand()**3*16,.5)
  }
  for(let i=0;i<4;i++)crack(c,rand,rand()*n,rand()*n,rand()<.7?0:1.5,30,n*.016,'#3a3f4048')
  c.fillStyle='#5c626450'
  c.fillRect(0,0,4,n)
  const foot=c.createLinearGradient(0,n*.9,0,n)
  foot.addColorStop(0,'#6a6c6800')
  foot.addColorStop(1,'#5a5c5870')
  c.fillStyle=foot
  c.fillRect(0,0,n,n)
})
// Smooth plaster, touched and scraped here and there.
export const plaster=()=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#e2e1da'
  c.fillRect(0,0,n,n)
  for(let i=0;i<60;i++){
    c.fillStyle=rand()<.5?'#ffffff12':'#8a887c10'
    patch(c,rand,rand()*n,rand()*n,40+rand()*150,.7)
  }
  blotches(c,n,rand,9000,.7)
  for(let i=0;i<9;i++)crack(c,rand,rand()*n,n*(.45+.5*rand()),rand()*.5-.25,3+Math.floor(rand()*5),n*.02,'#5a584e26')
  for(let i=0;i<14;i++){
    c.fillStyle='#a8a59880'
    patch(c,rand,rand()*n,n*(.5+.5*rand()),2+rand()*7)
  }
  const foot=c.createLinearGradient(0,n*.93,0,n)
  foot.addColorStop(0,'#6a665a00')
  foot.addColorStop(1,'#57534890')
  c.fillStyle=foot
  c.fillRect(0,0,n,n)
})
// Ribbed sheet metal, its ribs running up.
export const ribbed=(ribs=40)=>material(1024,'concrete',(c,n,rand)=>{
  const w=n/ribs
  for(let i=0;i<ribs;i++){
    const g=c.createLinearGradient(i*w,0,(i+1)*w,0)
    for(const [at,v] of [[0,150],[.12,218],[.5,226],[.62,196],[.74,152],[1,146]])g.addColorStop(at,`rgb(${v},${v+1},${v-2})`)
    c.fillStyle=g
    c.fillRect(i*w,0,w+1,n)
  }
  blotches(c,n,rand,12000,.7)
  for(let i=0;i<40;i++){
    const x=rand()*n, y=n*rand(), l=n*(.1+rand()*.4), g=c.createLinearGradient(0,y,0,y+l)
    g.addColorStop(0,rand()<.5?'#6a4a2c55':'#30343044')
    g.addColorStop(1,'#30343000')
    c.fillStyle=g
    c.fillRect(x,y,3+rand()*14,l)
  }
  for(let i=0;i<26;i++){
    c.fillStyle='#5f5a4c66'
    patch(c,rand,rand()*n,n*(1-.16*rand()),4+rand()*22,.6)
  }
})
// Boards side by side, along u: a worn floor, a pine ceiling, a rough red wall.
export const planks=(count:number,worn:number)=>material(1024,'concrete',(c,n,rand)=>{
  const h=n/count
  for(let j=0;j<count;j++)for(let x=-rand()*n*.4;x<n;){
    const w=n*(.35+rand()*.5), v=150+rand()*70
    c.fillStyle=`rgb(${v},${v*.98},${v*.94})`
    c.fillRect(x,j*h,w,h)
    for(let k=0;k<h/2.4;k++){
      c.fillStyle=rand()<.6?`rgba(40,26,14,${.05+rand()*.16})`:`rgba(255,250,235,${rand()*.13})`
      c.fillRect(x+rand()*w*.5,j*h+rand()*h,w*(.2+rand()*.7),.8+rand()*1.6)
    }
    if(rand()<.4){
      c.fillStyle='#2a1a0e90'
      patch(c,rand,x+rand()*w,j*h+h*(.3+.4*rand()),h*.1,.7)
    }
    c.fillStyle='#120c08d0'
    c.fillRect(x,j*h,2,h)
    x+=w
  }
  for(let i=0;i<worn*90;i++){
    c.fillStyle=rand()<.5?'#d8d2bc30':'#1a141040'
    patch(c,rand,rand()*n,rand()*n,8+rand()*50,.35)
  }
  c.fillStyle='#120c08d0'
  for(let j=0;j<count;j++)c.fillRect(0,j*h,n,1+h*.03)
})
// Ivy so thick that nothing shows of the ground.
export const foliage=()=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#0d1a08'
  c.fillRect(0,0,n,n)
  for(let i=0;i<9000;i++){
    const q=i/9000, x=rand()*n, y=rand()*n, s=9+rand()*11, a=rand()*7, v=.35+.65*q*(.6+.4*rand())
    c.fillStyle=`rgb(${Math.round(86*v+rand()*22)},${Math.round(150*v+rand()*20)},${Math.round(38*v)})`
    for(const [dx,dy] of [[0,0],[-n,0],[0,-n]]){
      c.save()
      c.translate(x+dx,y+dy)
      c.rotate(a)
      c.beginPath()
      c.moveTo(0,-s)
      c.quadraticCurveTo(s*.8,-s*.5,s*.5,s*.3)
      c.lineTo(0,s*.7)
      c.lineTo(-s*.5,s*.3)
      c.quadraticCurveTo(-s*.8,-s*.5,0,-s)
      c.fill()
      c.restore()
    }
  }
})
// Burnt black, with the plaster fallen off in round spots, and old board.
export const scorched=()=>material(1024,'concrete',(c,n,rand)=>{
  c.fillStyle='#8f8d86'
  c.fillRect(0,0,n,n)
  blotches(c,n,rand,24000,.7)
  const soot=c.createLinearGradient(0,0,0,n)
  soot.addColorStop(0,'#0b0b0c')
  soot.addColorStop(.38,'#0f0f10fa')
  soot.addColorStop(.52,'#17171890')
  soot.addColorStop(.8,'#1a1a1a18')
  c.fillStyle=soot
  c.fillRect(0,0,n,n)
  for(let i=0;i<9;i++){
    c.fillStyle='#0f0f10c0'
    patch(c,rand,rand()*n,n*(.3+.25*rand()),40+rand()*90,1.2)
  }
  for(let i=0;i<150;i++){
    c.fillStyle=['#d9d7cfe0','#b9b6aca0','#e8e6dfd0'][Math.floor(rand()*3)]
    patch(c,rand,rand()*n,rand()*n,3+rand()**2*20)
  }
  for(let i=0;i<3;i++){
    const x=rand()*n*.8, y=n*(.42+.2*rand())
    c.fillStyle='#b98f3c'
    c.fillRect(x,y,n*.13,n*.2)
    for(let k=0;k<16;k++){
      c.fillStyle=k%3?'#8a5f2ea0':'#e2ded0c0'
      patch(c,rand,x+rand()*n*.13,y+rand()*n*.2,3+rand()*12)
    }
  }
})
