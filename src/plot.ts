import * as T from 'three'
import { random } from './parts'
import type { block } from './parts'
import type { Kit, Mover, Scene, Side, SoundKind } from './kit'
import type { Slab } from './layout'

// How a landmark is set into the map of either level: turned into place, with its
// raised floors, water, dangers, sounds and moving parts put on the map's lists.
export type Place={scene:Scene,i:number,j:number,w:number,d:number,quarter:number,x:number,z:number,h:number}
const cell=4
// From a landmark's own axes to the map's.
export const turnTo=(p:Place,x:number,z:number)=>{
  const c=[1,0,-1,0][p.quarter], s=[0,1,0,-1][p.quarter]
  return [p.x+x*c+z*s,p.z-x*s+z*c]
}
export const doorsOf=(scene:Scene)=>scene.doors??[['f',(scene.w-1)>>1]] as [Side,number][]
type Box={x0:number,x1:number,z0:number,z1:number}
type LampAsk=NonNullable<Parameters<Kit['lamp']>[2]>
type Map={
  // Half a wall's thickness, the ordinary ceiling, and half the width and the height of a way in.
  thick:number, height:number, gap:(scene:Scene)=>[number,number]
  walls:Slab[], pits:{x:number,z:number,r:number}[], block:typeof block
  wall:(p:Place,x0:number,x1:number,z0:number,z1:number,y0:number,y1:number)=>void
  lamp:(p:Place,x:number,z:number,o:LampAsk)=>void
  // The usual lighting of its rooms.
  light:(k:Kit,scene:Scene)=>void
}
export function plots({thick,height,gap,walls,pits,block,wall,lamp,light}:Map){
  const rises:(Box&{at:(x:number,z:number)=>number})[]=[], pools:number[][]=[], hazards:(Box&{how:'red'|'shock'})[]=[]
  const sounds:{kind:SoundKind,x:number,z:number}[]=[], movers:Mover[]=[], furnishings=new T.Group()
  const within=(b:Box,x:number,z:number)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1
  const groundAt=(x:number,z:number)=>{
    let y=0
    for(const r of rises)if(within(r,x,z))y=Math.max(y,r.at(x,z))
    return y
  }
  function furnish(p:Place){
    const g=new T.Group(), turn=p.quarter*Math.PI/2, W=p.scene.w*2-thick, D=p.scene.d*2-thick
    g.position.set(p.x,0,p.z)
    g.rotation.y=turn
    furnishings.add(g)
    const to=(x:number,z:number)=>turnTo(p,x,z)
    const span=(x0:number,x1:number,z0:number,z1:number)=>{
      const [a,b]=to(x0,z0), [c,d]=to(x1,z1)
      return {x0:Math.min(a,c),x1:Math.max(a,c),z0:Math.min(b,d),z1:Math.max(b,d)}
    }
    const slab=(mat:T.Material,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number)=>{
      const m=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),mat)
      m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
      g.add(m)
    }
    // Above the ordinary ceiling the walls of a high hall go on.
    if(p.h>height){
      const x0=p.x-p.w*2, x1=p.x+p.w*2, z0=p.z-p.d*2, z1=p.z+p.d*2
      for(const x of [x0,x1])wall(p,x-thick,x+thick,z0-thick,z1+thick,height,p.h)
      for(const z of [z0,z1])wall(p,x0-thick,x1+thick,z-thick,z+thick,height,p.h)
    }
    const k:Kit={
      g,x:p.x,z:p.z,turn,W,D,h:p.h,rand:random(p.scene.id.length*977+p.scene.id.charCodeAt(0)*31+p.scene.id.charCodeAt(1)),
      block(x,z,w,d,h=4){
        const [a,b]=to(x,z)
        block(a,b,p.quarter%2?d:w,p.quarter%2?w:d,h)
      },
      wall(x0,x1,z0,z1,y0=0,y1=p.h){
        const s=span(x0,x1,z0,z1)
        wall(p,s.x0,s.x1,s.z0,s.z1,y0,y1)
      },
      rise(x0,x1,z0,z1,y0,y1=y0){
        const [ox,oz]=to(0,0), [ex,ez]=to(0,1)
        rises.push({...span(x0,x1,z0,z1),at:(x,z)=>y0+(y1-y0)*Math.min(1,Math.max(0,((x-ox)*(ex-ox)+(z-oz)*(ez-oz)-z0)/(z1-z0)))})
      },
      pit(x,z,r){
        const [a,b]=to(x,z)
        pits.push({x:a,z:b,r})
      },
      water(x0,x1,z0,z1){
        const s=span(x0,x1,z0,z1)
        pools.push([s.x0,s.x1,s.z0,s.z1])
        const mat=new T.MeshStandardMaterial({color:0x143c3c,roughness:.06,metalness:0})
        mat.userData.finish='water'
        slab(mat,x0,x1,0,.045,z0,z1)
      },
      hazard(how,x0,x1,z0,z1){hazards.push({how,...span(x0,x1,z0,z1)})},
      lamp(x,z,o={}){
        const [a,b]=to(x,z)
        lamp(p,a,b,o)
      },
      line(mat,y1=p.h){
        const skin=.02, [half,high]=gap(p.scene)
        for(const side of ['f','b','l','r'] as Side[]){
          const across=side==='f'||side==='b', L=across?W:D, at=across?D:W, sign=side==='f'||side==='r'?1:-1
          const put=(a:number,b:number,y0:number)=>{
            const lo=Math.min(sign*at,sign*(at-skin)), hi=lo+skin
            across?slab(mat,a,b,y0,y1,lo,hi):slab(mat,lo,hi,y0,y1,a,b)
          }
          let from=-L
          for(const [s,cellAt] of doorsOf(p.scene))if(s===side){
            const mid=cellAt*cell+2-(L+thick)
            put(from,mid-half,0)
            if(y1>high)put(mid-half,mid+half,high)
            from=mid+half
          }
          put(from,L,0)
        }
      },
      floor(mat,x0=-W,x1=W,z0=-D,z1=D){slab(mat,x0,x1,0,.006,z0,z1)},
      sound(kind,x,z){
        const [a,b]=to(x,z)
        sounds.push({kind,x:a,z:b})
      },
      plan(m,scale,y){
        const mat=new T.MeshStandardMaterial({color:0xd0c48b,roughness:.9,metalness:0})
        for(const [x0,x1,y0,y1,z0,z1] of walls){
          if(y0||y1<height)continue
          const o=new T.Mesh(new T.BoxGeometry((x1-x0)*scale,height*scale,(z1-z0)*scale),mat)
          o.position.set((x0+x1)/2*scale,y+height*scale/2,(z0+z1)/2*scale)
          m.add(o)
        }
      },
      move(x,y,z,own,make,update){
        const [a,b]=to(x,z)
        movers.push({x:a,y,z:b,turn:turn+own,make,update})
      }
    }
    light(k,p.scene)
    p.scene.build(k)
  }
  return {
    rises,pools,hazards,sounds,movers,furnishings,groundAt,furnish,
    // Too high to step up, or to step down.
    steep:(x0:number,z0:number,x1:number,z1:number)=>Math.abs(groundAt(x1,z1)-groundAt(x0,z0))>.3,
    hazardAt:(x:number,z:number)=>hazards.find(h=>within(h,x,z)),
    inPool:(x:number,z:number)=>pools.some(([x0,x1,z0,z1])=>x>x0&&x<x1&&z>z0&&z<z1)
  }
}
