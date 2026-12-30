import { obstacles } from './parts'
import { groundAt, half, hazardAt, inManila, moving, pitAt } from './here'

// The way through the rooms for something that comes after the walker.
const cell=.3, n=Math.floor(half*2/cell), body=.25, reach=100
const mid=(i:number)=>(i+.5)*cell-half, bin=(v:number)=>Math.max(0,Math.min(n-1,Math.floor((v+half)/cell)))
const around=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
type Point={x:number,z:number}

export function hunter(){
  const doors=moving.map(m=>m.wall), walls=obstacles.filter(o=>!doors.includes(o))
  const touches=(o:typeof obstacles[number],x:number,z:number)=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w),Math.max(0,Math.abs(z-o.z)-o.d))<body
  const near=new Map<number,typeof obstacles>()
  for(const o of walls)for(let i=Math.floor((o.x-o.w-body)/4);i<=(o.x+o.w+body)/4;i++)for(let j=Math.floor((o.z-o.d-body)/4);j<=(o.z+o.d+body)/4;j++){
    const key=i*1000+j
    if(!near.has(key))near.set(key,[])
    near.get(key)!.push(o)
  }
  // The floor's height where one can stand, worked out when it is first asked for. Infinity is no floor.
  const floors=new Float32Array(n*n).fill(NaN)
  const floor=(id:number)=>{
    if(Number.isNaN(floors[id])){
      const x=mid(id%n), z=mid(Math.floor(id/n))
      floors[id]=pitAt(x,z,body)||hazardAt(x,z)||inManila(x,z)||near.get(Math.floor(x/4)*1000+Math.floor(z/4))?.some(o=>touches(o,x,z))?Infinity:groundAt(x,z)
    }
    return floors[id]
  }
  // Steps left to the walker, for the squares within reach.
  let steps=new Map<number,number>()
  const open=(from:number,to:number)=>Math.abs(floor(from)-floor(to))<=.3
  // Diagonally only where both corners are free.
  const ways=(id:number)=>around.flatMap(([dx,dz])=>{
    const x=id%n+dx, z=Math.floor(id/n)+dz, to=z*n+x
    return x>=0&&z>=0&&x<n&&z<n&&open(id,to)&&(!dx||!dz||open(id,id+dx)&&open(id,id+dz*n))?[to]:[]
  })
  // The closest free square: one may stand nearer to a wall than its squares allow.
  const at=({x,z}:Point)=>{
    let best=-1, least=.6
    for(let i=bin(x)-2;i<=bin(x)+2;i++)for(let j=bin(z)-2;j<=bin(z)+2;j++){
      const id=j*n+i, d=Math.hypot(mid(i)-x,mid(j)-z)
      if(i>=0&&j>=0&&i<n&&j<n&&d<least&&floor(id)<Infinity){
        best=id
        least=d
      }
    }
    return best
  }
  return {
    // Looks for the way to the walker. False if there is none.
    seek(from:Point,to:Point){
      steps=new Map()
      const start=at(to), goal=at(from)
      if(start<0||goal<0)return false
      const shut=new Set<number>()
      for(const o of doors)if(!o.off)for(let i=bin(o.x-o.w-body);i<=bin(o.x+o.w+body);i++)for(let j=bin(o.z-o.d-body);j<=bin(o.z+o.d+body);j++)if(touches(o,mid(i),mid(j)))shut.add(j*n+i)
      const queue=[start]
      steps.set(start,0)
      for(const id of queue){
        const far=steps.get(id)!+1
        if(id===goal)return true
        if(far>reach)return false
        for(const to of ways(id))if(!steps.has(to)&&!shut.has(to)){
          steps.set(to,far)
          queue.push(to)
        }
      }
      return false
    },
    // Moves it that far along the way.
    walk(from:Point,length:number){
      for(let guard=0;length>0&&guard<8;guard++){
        const here=at(from)
        if(here<0)return
        const left=steps.get(here)??Infinity
        const next=ways(here).reduce((a,b)=>(steps.get(b)??Infinity)<(steps.get(a)??Infinity)?b:a,here)
        if(next===here||left===Infinity)return
        const dx=mid(next%n)-from.x, dz=mid(Math.floor(next/n))-from.z, d=Math.hypot(dx,dz), go=Math.min(1,length/d)
        from.x+=dx*go
        from.z+=dz*go
        length-=d
      }
    }
  }
}
