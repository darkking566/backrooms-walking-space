import * as T from 'three'
import { grainKinds, random, type Grain } from './parts'

const sources = new Map<string,T.Texture>()
export async function loadSurfaces(load:(name:string)=>Promise<T.Texture>) {
  const names=['asphalt_02','asphalt_02-normal']
  await Promise.all(names.map(async name=>sources.set(name,await load(name))))
}

export function surface(name:string) {
  const texture=sources.get(name)
  if(!texture)throw Error('Texture not loaded: '+name)
  return texture
}

// How often each grain repeats in a metre, along the part and across it.
export const grainRepeat:Record<Grain,[number,number]>={
  plastic:[1.6,1.6],wood:[.8,2.4],cloth:[7,7],metal:[1.2,3],stone:[1.3,1.3],card:[2.2,2.2],fur:[4,4],bark:[.9,1.4]
}
// One layer for each grain: brightness, roughness and slope, all around a half.
let grainTexture:T.DataArrayTexture
export function grains(){
  if(grainTexture)return grainTexture
  const n=512, data=new Uint8ClampedArray(n*n*4*grainKinds.length)
  const canvas=document.createElement('canvas'), small=document.createElement('canvas')
  canvas.width=canvas.height=n
  const c=canvas.getContext('2d',{willReadFrequently:true})!, s=small.getContext('2d')!, rand=random(5150)
  const grey=(v:number,a:number)=>`rgba(${v},${v},${v},${a})`
  // Soft patches, wrapped by drawing them again a full tile further on.
  const clouds=(w:number,h:number,a:number)=>{
    small.width=w
    small.height=h
    for(let x=0;x<w;x++)for(let y=0;y<h;y++){
      s.fillStyle=grey(rand()*255,1)
      s.fillRect(x,y,1,1)
    }
    c.globalAlpha=a
    const tile=s.createPattern(small,'repeat')!
    c.fillStyle=tile
    c.save()
    c.scale(n/w,n/h)
    c.fillRect(0,0,w,h)
    c.restore()
    c.globalAlpha=1
  }
  const wrapped=(draw:()=>void)=>{
    for(const x of [0,-n])for(const y of [0,-n]){
      c.save()
      c.translate(x,y)
      draw()
      c.restore()
    }
  }
  const streaks=(count:number,long:number,thick:number,sway:number,dark:number,a:number)=>{
    for(let i=0;i<count;i++){
      const x=rand()*n, y=rand()*n, w=long*(.3+rand()), k=(rand()-.5)*sway, q=(rand()-.5)*sway
      c.strokeStyle=grey(rand()<dark?0:255,a*(.4+rand()))
      c.lineWidth=thick*(.4+rand())
      wrapped(()=>{
        c.beginPath()
        c.moveTo(x,y)
        c.bezierCurveTo(x+w*.33,y+k,x+w*.66,y+q,x+w,y)
        c.stroke()
      })
    }
  }
  const specks=(count:number,size:number,dark:number,a:number)=>{
    for(let i=0;i<count;i++){
      c.fillStyle=grey(rand()<dark?0:255,a*rand())
      const r=size*(.3+rand())
      c.fillRect(rand()*(n-r),rand()*(n-r),r,r)
    }
  }
  const draw:Record<Grain,()=>void>={
    plastic(){clouds(8,8,.04);specks(5000,1.3,.5,.08);streaks(90,60,.8,26,.35,.16)},
    wood(){
      clouds(4,64,.2)
      streaks(900,420,2.6,10,.62,.13)
      streaks(1500,90,1,3,.8,.3)
      for(let i=0;i<3;i++){
        const x=60+rand()*(n-120), y=60+rand()*(n-120)
        for(let r=20;r>1;r-=3){
          c.strokeStyle=grey(20,.34)
          c.lineWidth=1.3
          c.beginPath()
          c.ellipse(x,y,r*2.1,r*.7,0,0,7)
          c.stroke()
        }
      }
    },
    cloth(){
      // Over one, under one, with thicker threads here and there.
      const t=n/64
      for(let i=0;i<64;i++)for(let j=0;j<64;j++){
        const over=(i+j)%2, v=128+(over?26:-26)+(rand()-.5)*30
        const g=over?c.createLinearGradient(0,j*t,0,(j+1)*t):c.createLinearGradient(i*t,0,(i+1)*t,0)
        g.addColorStop(0,grey(v-46,1))
        g.addColorStop(.5,grey(v+20,1))
        g.addColorStop(1,grey(v-46,1))
        c.fillStyle=g
        c.fillRect(i*t,j*t,t,t)
      }
      specks(3000,2,.4,.25)
    },
    metal(){clouds(16,16,.1);streaks(2600,260,1,1,.5,.13);streaks(60,120,1.1,60,.3,.4);specks(500,3,.9,.3)},
    stone(){clouds(8,8,.2);clouds(32,32,.18);clouds(128,128,.22);specks(5000,3,.75,.5);streaks(9,300,1.6,170,1,.5)},
    card(){clouds(16,16,.1);specks(16000,1.8,.55,.2);streaks(1400,16,.8,8,.6,.24)},
    fur(){clouds(32,32,.2);streaks(9000,26,1.6,9,.55,.34)},
    bark(){clouds(8,24,.25);streaks(260,300,9,46,.72,.32);streaks(700,120,3,20,.8,.4);specks(4000,3,.6,.35)}
  }
  const bump:Record<Grain,number>={plastic:.5,wood:.9,cloth:1.1,metal:.4,stone:1.4,card:.6,fur:1.6,bark:3}
  grainKinds.forEach((kind,layer)=>{
    c.fillStyle='#808080'
    c.fillRect(0,0,n,n)
    draw[kind]()
    const px=c.getImageData(0,0,n,n).data, at=layer*n*n*4
    let sum=0
    for(let i=0;i<px.length;i+=4)sum+=px[i]
    const mean=sum/n/n
    const steep=bump[kind]
    for(let y=0;y<n;y++){
      const row=y*n, below=(y+1)%n*n, above=(y+n-1)%n*n
      for(let x=0;x<n;x++){
        const o=at+(row+x)*4, v=px[(row+x)*4]
        data[o]=v/mean*128
        data[o+1]=128-(v-mean)*.6
        data[o+2]=128-(px[(row+(x+1)%n)*4]-px[(row+(x+n-1)%n)*4])*steep
        data[o+3]=128-(px[(below+x)*4]-px[(above+x)*4])*steep
      }
    }
  })
  const t=grainTexture=new T.DataArrayTexture(new Uint8Array(data.buffer),n,n,grainKinds.length)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true
  t.anisotropy=8
  t.needsUpdate=true
  return t
}

// Long skid arcs, dragged luggage, old tape marks, oily footprints and dark aggregate.
let scuffs:T.Texture
export function setScuffMap(texture:T.Texture) {
  scuffs=texture
}
export function scuffMap() {
  if(scuffs)return scuffs
  const c=document.createElement('canvas')
  const n=c.width=c.height=2048
  const draw=c.getContext('2d')!
  const rand=random(912)
  draw.fillStyle='white'
  draw.fillRect(0,0,n,n)
  for(let i=0;i<760;i++) {
    const x=rand()*n,y=rand()*n
    const angle=rand()*6.28, radius=rand()*350+18
    draw.beginPath()
    draw.arc(x,y,radius,angle,angle+rand()*.47)
    draw.strokeStyle='rgba(20,15,5,'+(.04+rand()*.17)+')'
    draw.lineWidth=.4+rand()*3
    draw.stroke()
  }
  for(let i=0;i<100;i++) {
    draw.save()
    draw.translate(rand()*n,rand()*n)
    draw.rotate(rand()*.8-.4)
    draw.fillStyle='rgba(40,25,10,'+(.015+rand()*.05)+')'
    for(let j=0;j<11;j++) draw.fillRect(-7,j*4,(j>6?13:17)*(.8+rand()*.2),rand()*3)
    draw.restore()
  }
  for(let i=0;i<3700;i++) {
    draw.fillStyle='rgba(20,15,0,'+rand()*.6+')'
    draw.fillRect(n*rand(),n*rand(),.5+rand()**4*4,.8+rand()**3*4)
  }
  const tex=new T.CanvasTexture(c)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=8
  scuffs=tex
  return scuffs
}
