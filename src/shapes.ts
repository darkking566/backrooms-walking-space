import * as T from 'three'
import { rod } from './parts'

// Soft and grown forms that boxes and rods can't give. Except for the cushion,
// they carry their layout in metres in the uv, which batch.ts takes as it is.
const laid=(positions:number[],normals:number[],uv:number[],index:number[])=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.userData.lay='laid'
  return g
}
const add=(parent:T.Object3D,mat:T.Material,g:T.BufferGeometry)=>{
  const m=new T.Mesh(g,mat)
  parent.add(m)
  return m
}
type P=[x:number,y:number,z:number]

// Bars with a radius at each end, melted into one body. Built once for each name.
export type Bar=[...P,...P,r0:number,r1:number]
export const both=(...bars:Bar[]):Bar[]=>[...bars,...bars.map(([a,b,c,d,e,f,r,q]):Bar=>[-a,b,c,-d,e,f,r,q])]
const blobs=new Map<string,T.BufferGeometry>()
export function blob(parent:T.Object3D,mat:T.Material,name:string,bars:()=>Bar[],melt:number,step:number){
  if(!blobs.has(name))blobs.set(name,melted(bars(),melt,step))
  return add(parent,mat,blobs.get(name)!)
}
function melted(bars:Bar[],melt:number,step:number){
  const f=(x:number,y:number,z:number)=>{
    let d=9
    for(let i=0;i<bars.length;i++){
      const o=bars[i], a=o[0], b=o[1], c=o[2], r0=o[6]
      const ux=o[3]-a, uy=o[4]-b, uz=o[5]-c, vx=x-a, vy=y-b, vz=z-c, l=ux*ux+uy*uy+uz*uz
      const t=l?Math.min(1,Math.max(0,(vx*ux+vy*uy+vz*uz)/l)):0
      // Not Math.hypot, which is many times slower.
      const wx=vx-ux*t, wy=vy-uy*t, wz=vz-uz*t
      const e=Math.sqrt(wx*wx+wy*wy+wz*wz)-r0-(o[7]-r0)*t, h=Math.max(0,melt-Math.abs(d-e))/melt
      d=Math.min(d,e)-h*h*melt/4
    }
    return d
  }
  const lo=[9,9,9], hi=[-9,-9,-9]
  for(const b of bars)for(const [o,r] of [[0,b[6]],[3,b[7]]])for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],b[o+i]-r-melt/2-step)
    hi[i]=Math.max(hi[i],b[o+i]+r+melt/2+step)
  }
  const [nx,ny,nz]=lo.map((v,i)=>Math.ceil((hi[i]-v)/step)+1), at=(i:number,j:number,k:number)=>i+nx*(j+ny*k)
  const field=new Float32Array(nx*ny*nz)
  // f changes by no more than `steep` a metre, so one look at the middle of a block
  // tells whether the surface can come near it. If not, only the sign counts there.
  const steep=Math.max(...bars.map(([a,b,c,p,q,r,r0,r1])=>r0===r1?1:Math.hypot(1,(r1-r0)/Math.hypot(p-a,q-b,r-c)))), wide=4, far=steep*step*((wide-1)/2*Math.sqrt(3)+1.01)
  for(let K=0;K<nz;K+=wide)for(let J=0;J<ny;J+=wide)for(let I=0;I<nx;I+=wide){
    const mid=(wide-1)/2, d=f(lo[0]+(I+mid)*step,lo[1]+(J+mid)*step,lo[2]+(K+mid)*step), clear=Math.abs(d)>far
    for(let k=K;k<Math.min(nz,K+wide);k++)for(let j=J;j<Math.min(ny,J+wide);j++)for(let i=I;i<Math.min(nx,I+wide);i++)
      field[at(i,j,k)]=clear?d:f(lo[0]+i*step,lo[1]+j*step,lo[2]+k*step)
  }
  // One point in every cell the surface crosses, at the middle of its crossings.
  const own=new Int32Array(field.length).fill(-1), points:P[]=[], slopes:P[]=[]
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let inside=0
    for(let c=0;c<8;c++)if(field[at(i+(c&1),j+(c>>1&1),k+(c>>2&1))]<0)inside++
    if(inside%8===0)continue
    const sum=[0,0,0]
    let n=0
    for(let c=0;c<8;c++)for(let axis=0;axis<3;axis++){
      if(c>>axis&1)continue
      const a=[c&1,c>>1&1,c>>2&1], b=[...a]
      b[axis]=1
      const u=field[at(i+a[0],j+a[1],k+a[2])], v=field[at(i+b[0],j+b[1],k+b[2])]
      if(u<0===v<0)continue
      a[axis]=u/(u-v)
      a.forEach((q,m)=>{sum[m]+=q})
      n++
    }
    own[at(i,j,k)]=points.length
    const p:P=[lo[0]+(i+sum[0]/n)*step,lo[1]+(j+sum[1]/n)*step,lo[2]+(k+sum[2]/n)*step], [x,y,z]=p, e=step*.4
    const s:P=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)], l=Math.hypot(...s)||1
    points.push(p)
    slopes.push([s[0]/l,s[1]/l,s[2]/l])
  }
  // Every side is laid out flat from its own direction; points on the seams are doubled.
  const positions:number[]=[], normals:number[]=[], uv:number[]=[], index:number[]=[], seen=new Map<number,number>()
  const face=(...ids:number[])=>{
    const n=[0,1,2].map(i=>Math.abs(ids.reduce((s,q)=>s+slopes[q][i],0))), axis=n.indexOf(Math.max(...n))
    for(const id of ids){
      const key=id*3+axis
      if(!seen.has(key)){
        const p=points[id]
        seen.set(key,positions.length/3)
        positions.push(...p)
        normals.push(...slopes[id])
        uv.push(axis===1?p[2]:p[1],axis===0?p[2]:p[0])
      }
      index.push(seen.get(key)!)
    }
  }
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const id=at(i,j,k), here=field[id]
    for(let axis=0;axis<3;axis++){
      if(here<0===field[id+(axis?axis>1?nx*ny:nx:1)]<0)continue
      const c=[i,j,k]
      const p=(axis+1)%3, q=(axis+2)%3, near=(a:number,b:number)=>{const o=[...c];o[p]-=a;o[q]-=b;return own[at(o[0],o[1],o[2])]}
      const [a,b,d,e]=[near(1,1),near(0,1),near(0,0),near(1,0)]
      if(here<0){face(a,b,d);face(a,d,e)}else{face(a,d,b);face(a,e,d)}
    }
  }
  return laid(positions,normals,uv,index)
}

// A stuffed block one unit wide, fuller in the middle than at its edges.
let stuffed:T.BufferGeometry
export function cushion(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0){
  if(!stuffed){
    stuffed=new T.BoxGeometry(1,1,1,10,5,10)
    const {position:p,normal:n,uv}=stuffed.attributes, turned=new Map<string,T.Vector3>()
    const v=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3()
    const key=(i:number)=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*999)).join()
    for(let i=0;i<p.count;i++){
      uv.setXY(i,Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2,0)
      const c=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.sin(q*Math.PI/2*1.02)*1.4142), e=6
      const l=Math.pow(c.reduce((s,q)=>s+Math.abs(q)**e,0),1/e)
      const [X,Y,Z]=c.map(q=>q/l)
      p.setXYZ(i,X/2,Y/2*(.8+.2*(1-X*X)*(1-Z*Z)),Z/2)
    }
    const ix=stuffed.index!
    for(let i=0;i<ix.count;i+=3){
      const t=[0,1,2].map(k=>ix.getX(i+k))
      v.fromBufferAttribute(p,t[0])
      a.fromBufferAttribute(p,t[1]).sub(v)
      b.fromBufferAttribute(p,t[2]).sub(v)
      a.cross(b)
      for(const k of t)turned.set(key(k),(turned.get(key(k))??new T.Vector3()).add(a))
    }
    for(let i=0;i<p.count;i++){
      const {x,y,z}=turned.get(key(i))!.clone().normalize()
      n.setXYZ(i,x,y,z)
    }
    stuffed.userData.lay='cushion'
  }
  const m=add(parent,mat,stuffed)
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  m.rotation.set(rx,ry,rz)
  return m
}

// Cloth over any curved surface, with a back and a hem. u and v run from 0 to 1.
export function sheet(parent:T.Object3D,mat:T.Material,f:(u:number,v:number)=>P,nu:number,nv:number,thick=.014){
  const positions:number[]=[], normals:number[]=[], uv:number[]=[], index:number[]=[]
  const a=new T.Vector3(), b=new T.Vector3(), e=.004, row=nu+1, count=row*(nv+1)
  const mid=new T.Vector3(...f(.5,.5)), long=mid.distanceTo(b.set(...f(0,.5)))*2, wide=mid.distanceTo(b.set(...f(.5,0)))*2
  for(const side of [1,-1])for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu, v=j/nv, p=f(u,v)
    a.set(...f(Math.min(1,u+e),v)).sub(b.set(...f(Math.max(0,u-e),v)))
    const n=new T.Vector3(...f(u,Math.min(1,v+e))).sub(b.set(...f(u,Math.max(0,v-e))))
    n.crossVectors(a,n)
    // Where the cloth runs to a point, look a little further in.
    if(n.lengthSq()<1e-14)n.crossVectors(new T.Vector3(...f(1,.5)).sub(b.set(...f(0,.5))),new T.Vector3(...f(.5,1)).sub(b.set(...f(.5,0))))
    n.normalize().multiplyScalar(side)
    positions.push(p[0]+n.x*thick/2,p[1]+n.y*thick/2,p[2]+n.z*thick/2)
    normals.push(n.x,n.y,n.z)
    uv.push(u*long,v*wide)
  }
  const quad=(a:number,b:number,c:number,d:number)=>index.push(a,b,c,a,c,d)
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const k=j*row+i
    quad(k,k+1,k+row+1,k+row)
    quad(count+k,count+k+row,count+k+row+1,count+k+1)
  }
  const hem=(p:number,q:number)=>quad(p,count+p,count+q,q)
  for(let i=0;i<nu;i++){
    hem(i,i+1)
    hem(nv*row+i+1,nv*row+i)
  }
  for(let j=0;j<nv;j++){
    hem((j+1)*row,j*row)
    hem(j*row+nu,(j+1)*row+nu)
  }
  return add(parent,mat,laid(positions,normals,uv,index))
}

// A bent, tapering tube through the points, such as a branch, a tail or a flame.
export function limb(parent:T.Object3D,mat:T.Material,points:P[],radii:number[],sides=8,rings=points.length*2){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))), length=curve.getLength()
  const positions:number[]=[], normals:number[]=[], uv:number[]=[], index:number[]=[]
  const t=new T.Vector3(), n=new T.Vector3(), b=new T.Vector3(), p=new T.Vector3()
  curve.getTangent(0,t)
  n.set(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0)
  const round=Math.max(1,Math.round(2*Math.PI*Math.max(...radii)*1.4))/1.4
  const thick=(at:number)=>{
    const k=Math.min(radii.length-1.001,Math.max(0,at)*(radii.length-1)), j=Math.floor(k)
    return radii[j]+(radii[j+1]-radii[j])*(k-j)
  }
  const near=(at:number)=>curve.getPoint(Math.min(1,Math.max(0,at)),new T.Vector3())
  for(let i=0;i<=rings;i++){
    // Where it widens, the surface leans back.
    const at=i/rings, r=thick(at), e=.5/rings, lean=(thick(at+e)-thick(at-e))/Math.max(1e-5,near(at+e).distanceTo(near(at-e))), even=1/Math.hypot(1,lean)
    curve.getPoint(at,p)
    curve.getTangent(at,t)
    n.addScaledVector(t,-n.dot(t)).normalize()
    b.crossVectors(t,n)
    for(let s=0;s<=sides;s++){
      const a=s/sides*2*Math.PI, x=n.x*Math.cos(a)+b.x*Math.sin(a), y=n.y*Math.cos(a)+b.y*Math.sin(a), z=n.z*Math.cos(a)+b.z*Math.sin(a)
      positions.push(p.x+x*r,p.y+y*r,p.z+z*r)
      normals.push((x-t.x*lean)*even,(y-t.y*lean)*even,(z-t.z*lean)*even)
      uv.push(at*length,s/sides*round)
      if(i<rings&&s<sides){
        const q=i*(sides+1)+s
        index.push(q,q+1,q+sides+2,q,q+sides+2,q+sides+1)
      }
    }
  }
  return add(parent,mat,laid(positions,normals,uv,index))
}
export const rope=(g:T.Object3D,mat:T.Material,a:P,b:P)=>rod(g,mat,...a,...b,.006,5)
