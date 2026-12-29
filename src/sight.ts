import * as T from 'three'
import { half, height, pitDepth, sceneAt, walls } from './here'

// Which rooms can be seen from the lens. Sight spreads from its room through
// the gaps in the walls between rooms. Only walls from floor to ceiling block it,
// and doors that may shut count as open, so nothing in view is ever left out.
const cell=4, N=half*2/cell
const middle=(k:number)=>k*cell+cell/2-half
const ceiling=(i:number,j:number)=>sceneAt(middle(i),middle(j))?.h??height

// The gap in each side of a room, along the grid line, as [from, to].
// Several gaps count as one. A closed side has from > to.
function gapsAlong(alongX:boolean){
  const gaps=new Float32Array((N+1)*N*2)
  for(let line=0;line<=N;line++){
    const at=line*cell-half, near=walls.filter(([x0,x1,,,z0,z1])=>alongX?z0<=at&&z1>=at:x0<=at&&x1>=at)
    for(let k=0;k<N;k++){
      const start=k*cell-half, end=start+cell
      let from=start, to=end
      if(line%N){
        const top=alongX?Math.min(ceiling(k,line-1),ceiling(k,line)):Math.min(ceiling(line-1,k),ceiling(line,k))
        const solid=near.filter(([x0,x1,y0,y1,z0,z1])=>y0<=0&&y1>=top-.001&&(alongX?x1>start&&x0<end:z1>start&&z0<end))
          .map(([x0,x1,,,z0,z1])=>alongX?[x0,x1]:[z0,z1])
        for(const [a,b] of solid.sort((p,q)=>p[0]-q[0]))if(a<=from+.001)from=Math.max(from,b)
        for(const [a,b] of solid.sort((p,q)=>q[1]-p[1]))if(b>=to-.001)to=Math.min(to,a)
      }else to=start-1
      gaps.set([from,to],(line*N+k)*2)
    }
  }
  return gaps
}

export function sight(){
  const across=gapsAlong(false), down=gapsAlong(true)
  const seen=new Uint8Array(N*N), lo=new Float32Array(N*N), hi=new Float32Array(N*N)
  const {atan2,min,max,PI}=Math
  // One quarter of the view at a time, mirrored so that both axes lead away from
  // the lens. Each room is reached only from the two before it.
  function spread(x:number,z:number,sx:number,sz:number){
    const ci=T.MathUtils.clamp(Math.floor((x+half)/cell),0,N-1), cj=T.MathUtils.clamp(Math.floor((z+half)/cell),0,N-1)
    lo.fill(9)
    hi.fill(-9)
    lo[ci*N+cj]=0
    hi[ci*N+cj]=PI/2
    const pass=(to:number,from:number,a:number,b:number)=>{
      const l=max(lo[from],a-.0005), h=min(hi[from],b+.0005)
      if(l>h)return
      lo[to]=min(lo[to],l)
      hi[to]=max(hi[to],h)
    }
    for(let i=ci;i>=0&&i<N;i+=sx)for(let j=cj;j>=0&&j<N;j+=sz){
      const id=i*N+j
      if(lo[id]>hi[id])continue
      seen[id]=1
      const nextX=i+(sx>0?1:0), nextZ=j+(sz>0?1:0)
      const g=(nextX*N+j)*2, g0=across[g], g1=across[g+1]
      if(g0<g1&&i+sx>=0&&i+sx<N){
        const u=max(0,(nextX*cell-half-x)*sx), a=(g0-z)*sz, b=(g1-z)*sz
        if(max(a,b)>=0)pass((i+sx)*N+j,id,atan2(max(0,min(a,b)),u),atan2(max(a,b),u))
      }
      const q=(nextZ*N+i)*2, q0=down[q], q1=down[q+1]
      if(q0<q1&&j+sz>=0&&j+sz<N){
        const v=max(1e-9,(nextZ*cell-half-z)*sz), a=(q0-x)*sx, b=(q1-x)*sx
        if(max(a,b)>=0)pass(i*N+j+sz,id,atan2(v,max(a,b)),atan2(v,max(0,min(a,b))))
      }
    }
  }
  return {
    seen,
    from(x:number,z:number){
      seen.fill(0)
      for(const sx of [-1,1])for(const sz of [-1,1])spread(x,z,sx,sz)
    }
  }
}

// The rooms that a box touches.
export function roomsOf(box:T.Box3,into=new Set<number>()){
  const at=(v:number)=>T.MathUtils.clamp(Math.floor((v+half)/cell),0,N-1)
  for(let i=at(box.min.x);i<=at(box.max.x);i++)for(let j=at(box.min.z);j<=at(box.max.z);j++)into.add(i*N+j)
  return into
}

// Leaves out of the drawing whatever stands only in rooms out of view. This goes
// by layers, since `visible` belongs to the doors, the finds and the moving parts.
export function culler(camera:T.PerspectiveCamera,roots:T.Object3D[]){
  const view=sight(), box=new T.Box3(), frustum=new T.Frustum(), clip=new T.Matrix4()
  const things:{o:T.Object3D,rooms:number[]}[]=[]
  for(const root of roots){
    root.updateMatrixWorld(true)
    root.traverse(o=>{
      if(o instanceof T.Mesh)things.push({o,rooms:[...(o.userData.rooms as Set<number>|undefined)??roomsOf(box.setFromObject(o))]})
    })
  }
  return ()=>{
    const {x,z}=camera.position
    view.from(x,z)
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
    for(let id=0;id<N*N;id++)if(view.seen[id]){
      const i=Math.floor(id/N), j=id%N
      box.min.set(i*cell-half,-pitDepth-1,j*cell-half)
      box.max.set((i+1)*cell-half,ceiling(i,j)+.2,(j+1)*cell-half)
      if(!frustum.intersectsBox(box))view.seen[id]=0
    }
    for(const {o,rooms} of things)o.layers.mask=rooms.some(id=>view.seen[id])?1:0
  }
}
