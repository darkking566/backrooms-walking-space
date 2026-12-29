import * as T from 'three'
import { random } from './parts'
import type { Slab } from './layout'

// What the models of both levels are built with.
export function material(size:number,finish:string,draw:(c:CanvasRenderingContext2D,n:number,rand:()=>number)=>void){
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

export function solid(parent:T.Group,mat:T.Material,[x0,x1,y0,y1,z0,z1]:Slab,su:number,sv:number,shift=0){
  clad(parent,mat,new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),su,sv,shift)
}

// UVs follow world position, so neighbouring pieces share one surface.
export function clad(parent:T.Group,mat:T.Material,g:T.BufferGeometry,su:number,sv:number,shift=0){
  const {position:p,normal:q,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const flat=Math.abs(q.getY(i))>.5
    uv.setXY(i,((!flat&&Math.abs(q.getX(i))>.5?p.getZ(i):p.getX(i))+shift)/su,(flat?-p.getZ(i):p.getY(i))/sv)
  }
  parent.add(new T.Mesh(g,mat))
}

// A group on a wall face, with +z pointing into the room.
export function onWall(root:T.Group,{x,z,nx,nz}:{x:number,z:number,nx:number,nz:number}){
  const g=new T.Group()
  g.position.set(x,0,z)
  g.rotation.y=Math.atan2(nx,nz)
  root.add(g)
  return g
}
