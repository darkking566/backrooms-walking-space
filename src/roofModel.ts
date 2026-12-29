import * as T from 'three'
import { box, paint, random, rod } from './parts'
import { solid } from './build'
import { cast, plaster, slabFloor, tinted } from './concrete'
import { deck, furnishings, hut, parapet, posts } from './roof'

// Deep blue overhead, pale at the edge of the deck, and black below.
// The colours are linear, by height from straight up (1) to straight down (-1).
const tones:[number,number,number,number][]=[[1,.03,.13,.5],[.4,.055,.22,.68],[.14,.2,.42,.8],[.02,.62,.76,.9],[-.05,.5,.6,.72],[-.25,.06,.07,.085],[-.5,.004,.005,.006],[-1,0,0,0]]
function sky(radius:number){
  const g=new T.SphereGeometry(radius,64,96), p=g.attributes.position, colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)/radius, k=Math.max(1,tones.findIndex(t=>t[0]<=y+1e-6)), [a,b]=[tones[k-1],tones[k]], q=(a[0]-y)/(a[0]-b[0])
    for(let c=0;c<3;c++)colors[i*3+c]=(a[c+1]+(b[c+1]-a[c+1])*q)*(.86+.2*p.getX(i)/radius)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  const mat=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffffff,emissiveIntensity:1.2})
  mat.userData.finish='sky'
  // Seen from within, so its faces are turned in.
  g.scale(-1,1,1)
  return new T.Mesh(g,mat)
}

export function buildModel(){
  const root=new T.Group(), rand=random(412)
  const concrete=cast(), pale=tinted(concrete,0xd2d1ca), ground=tinted(slabFloor(),0xefe4cf), cream=tinted(plaster(),0xf2e6cd), body=tinted(concrete,0x9a9d9a)
  solid(root,ground,[-deck,deck,-.4,0,-deck,deck],4,4)
  for(const p of parapet)solid(root,pale,p,4,4)
  solid(root,concrete,hut,4,4)
  solid(root,pale,[hut[0]-.2,hut[1]+.5,hut[3],hut[3]+.2,hut[4]-.2,hut[5]+.2],4,4)
  for(const {x,z} of posts){
    solid(root,cream,[x-.4,x+.4,0,2.6,z-.4,z+.4],4,4)
    solid(root,cream,[x-.62,x+.62,2.42,2.6,z-.5,z+.5],4,4)
  }
  // An I-beam: a web between two flanges, along x or along z.
  const beam=(x0:number,x1:number,z0:number,z1:number,y0:number,y1:number)=>{
    const along=x1-x0>z1-z0, x=(x0+x1)/2, z=(z0+z1)/2
    solid(root,cream,along?[x0,x1,y0,y1,z-.03,z+.03]:[x-.03,x+.03,y0,y1,z0,z1],4,4)
    for(const y of [y0,y1-.05])solid(root,cream,[x0,x1,y,y+.05,z0,z1],4,4)
  }
  const strut=paint(0xb9ae98,.6,.2,0,'metal')
  for(let x=-36;x<=36;x+=8)beam(x-.16,x+.16,-38,38,2.6,3.05)
  for(let z=-38;z<=38;z+=4){
    // Each long beam stops somewhere, and goes on a little further.
    let x=-40+6*rand()
    while(x<38){
      const l=10+16*rand(), end=Math.min(41,x+l)
      if(end-x>3)beam(x,end,z-.2,z+.2,3.05,3.85)
      for(let k=Math.ceil((x+2)/4)*4;k<end-1;k+=4)if(z<38)rod(root,strut,k,3.1,z+.18,k+.9,3.78,z+1.9,.035,6)
      x=end+(rand()<.4?3+4*rand():.12)
    }
  }
  // Lines for cars that were never brought up here.
  const white=paint(0xf4f0e6,.8,0,0,'stone'), line=(x:number,z:number,w:number,d:number)=>box(root,white,x,.002,z,w,.004,d)
  for(let z=-32;z<=32;z+=16){
    line(0,z,78,.12)
    for(let x=-38;x<=38;x+=2.7)if(!(z===0&&Math.abs(x+13)<4))line(x,z,.11,10)
  }

  // Storey under storey, here and in the others that stand about in the void.
  const lamp=paint(0xf2f7ff,.4,0,9)
  const tower=(x:number,z:number,w:number,d:number,top:number,inset:number)=>{
    for(let y=top;y>-64;y-=4.4){
      solid(root,body,[x-w/2,x+w/2,y-.4,y,z-d/2,z+d/2],4,4)
      solid(root,body,[x-w/2+inset,x+w/2-inset,y-4.4,y-.4,z-d/2+inset,z+d/2-inset],4,4)
      // Lamps still burn on a few of them.
      if(inset>1&&rand()<.5){
        const a=rand()*6.28, along=Math.abs(Math.cos(a))>.7
        box(root,lamp,along?x+Math.sign(Math.cos(a))*(w/2-inset/2):x,y-.45,along?z:z+Math.sign(Math.sin(a))*(d/2-inset/2),along?.2:3,.05,along?3:.2)
      }
    }
  }
  tower(0,0,deck*2,deck*2,-4.4,.6)
  for(let i=0;i<13;i++){
    const a=i*2*Math.PI/13+rand()*.25, r=84+44*rand()
    tower(r*Math.cos(a),r*Math.sin(a),13+9*rand(),13+9*rand(),-3-20*rand(),2)
  }
  root.add(sky(190),furnishings)
  return root
}
