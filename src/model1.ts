import * as T from 'three'
import { box, paint, rod } from './parts'
import { clad, solid } from './build'
import { boarded, cast, courses, foliage, peeling, planks, plaster, ribbed, scorched, slabFloor, tinted } from './concrete'
import { at } from './furniture'
import { ceilingAt, cells, coats, columns, flight, furnishings, half, height, lamps, low, pits, ramps, stuffOf, twoFaced, walls, zoneAt, zones, type Stuff, type ZoneId } from './level1'
import type { Slab } from './layout'

type Rect=[x0:number,x1:number,z0:number,z1:number]
// What is left of a rectangle round a hole, in up to four pieces.
const cut=(rects:Rect[],[a,b,c,d]:Rect)=>rects.flatMap(([x0,x1,z0,z1]):Rect[]=>{
  const [l,r,n,f]=[Math.max(a,x0),Math.min(b,x1),Math.max(c,z0),Math.min(d,z1)]
  if(l>=r||n>=f)return [[x0,x1,z0,z1]]
  return ([[x0,l,z0,z1],[r,x1,z0,z1],[l,r,z0,n],[l,r,f,z1]] as Rect[]).filter(([p,q,s,t])=>q-p>.001&&t-s>.001)
})
// The rooms of a zone, put together to as few rectangles as rows allow.
const N=half/2
export const zoneRects=(id:ZoneId)=>{
  const out:Rect[]=[]
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    if(zoneAt(i,j)!==id)continue
    let end=i
    while(end<N&&zoneAt(end,j)===id)end++
    const [x0,x1,z0]=[i,end,j].map(v=>v*4-half), above=out.find(r=>r[0]===x0&&r[1]===x1&&r[3]===z0)
    above?above[3]+=4:out.push([x0,x1,z0,z0+4])
    i=end
  }
  return out
}
// Overhead, the ramps need all the height there is, and room for the figures at
// their mouths. In the garden, a few slabs have come down.
const voids:Rect[]=[[-2,12.1,3.9,9.1],[-31.1,-17,8.9,17.1]]
const skylights:Rect[]=[[-46,-43,34,37],[-38,-35,35,38.5],[-29,-26,34,37],[-20,-17.5,43,46]]

export function buildModel(){
  const root=new T.Group()
  const base=cast(), block=courses(), ground=slabFloor(), white=boarded(), smooth=plaster(), sheets=ribbed(), leaf=foliage()
  const slick=(color:number)=>{
    const m=tinted(ground,color)
    m.userData.finish='slick'
    return m
  }
  const stuff:Record<Stuff,T.Material>={
    concrete:tinted(base,0xb9bbb8),white,block:tinted(block,0xc9cac6),ribbed:tinted(sheets,0xd9dbd6),plaster:smooth,
    aquila:peeling(),tan:tinted(white,0xd6b99c),bay:tinted(smooth,0xf0eee8),legend:tinted(smooth,0x8a5a34),gothic:tinted(base,0xbab7a4),trails:white,
    gild:tinted(smooth,0xf2f0ea),stores:tinted(smooth,0xc9c5ba),works:scorched(),garden:tinted(base,0x9aa08e),pipes:tinted(base,0xa39d92),lockers:tinted(smooth,0xb9c2be)
  }
  const floors:Record<ZoneId,T.Material>={
    aquila:slick(0xd2d2cc),tan:slick(0xc9c0ca),bay:slick(0x7c8478),legend:tinted(planks(26,3.4),0xaa9d84),gothic:slick(0xbdb798),trails:slick(0xaeb3b4),
    gild:slick(0xdcc6a8),stores:slick(0xc2ad8b),works:slick(0xd6cab8),garden:leaf,pipes:slick(0x9a948a),lockers:slick(0xd2d2cc)
  }
  const pine=planks(20,0), over:Record<ZoneId,T.Material>={
    aquila:tinted(base,0xa9aba8),tan:tinted(pine,0xf0d29c),bay:tinted(smooth,0xb9b8b0),legend:paint(0x14110f,.9,0,0,'stone'),gothic:stuff.gothic,trails:white,
    gild:tinted(sheets,0x927a62),stores:tinted(sheets,0x6a6258),works:tinted(base,0x35363a),garden:tinted(base,0x7f8674),pipes:tinted(base,0x77766f),lockers:paint(0x55605f,.45,.3,0,'metal')
  }
  for(const id of Object.keys(zones) as ZoneId[]){
    const h=zones[id].h
    for(const [x0,x1,z0,z1] of zoneRects(id)){
      const inside=(x:number,z:number)=>x>x0&&x<x1&&z>z0&&z<z1
      // Lying the shape down turns its y into -z.
      const rect=<P extends T.Path>(p:P,a:number,b:number,c:number,d:number)=>p.moveTo(a,-c).lineTo(b,-c).lineTo(b,-d).lineTo(a,-d).lineTo(a,-c) as P
      const shape=rect(new T.Shape(),x0,x1,z0,z1)
      for(const {x,z,r} of pits)if(inside(x,z))shape.holes.push(new T.Path().absarc(x,-z,r,0,2*Math.PI) as T.Path)
      for(const {x,z,up,wide} of ramps)if(!up&&inside(x,z)){
        const c=Math.max(z,z0+.001), d=Math.min(z+wide,z1-.001)
        shape.holes.push(rect(new T.Path(),x,x+12,c,d))
      }
      clad(root,floors[id],new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false,curveSegments:20}).rotateX(-Math.PI/2).translate(0,-.1,0),id==='garden'?2:4,id==='garden'?2:4)
      let above:Rect[]=[[x0,x1,z0,z1]]
      if(id==='trails')above=[[x0,x1,z0,-19]]
      if(h<height)for(const v of voids)above=cut(above,v)
      if(id==='garden')for(const v of skylights)above=cut(above,v)
      const top=id==='garden'?h+.45:Math.max(h,height)+.1
      for(const [a,b,c,d] of above)solid(root,over[id],[a,b,h,top,c,d],4,4)
      if(id==='trails')solid(root,over.bay,[x0,x1,height,height+.1,-19.01,z1],4,4)
    }
  }
  for(const [a,b,c,d] of voids)solid(root,over.aquila,[a,b,height,height+.1,c,d],4,4)
  // Where a beam or a fall of concrete breaks the ceilings, as in the pictures.
  const beam=(mat:T.Material,x0:number,x1:number,y0:number,z0:number,z1:number,y1=height)=>solid(root,mat,[x0,x1,y0,y1,z0,z1],4,4)
  for(const x of [-24,-8,8])beam(over.aquila,x-.16,x+.16,3.08,-15.9,-.1)
  for(const z of [28,36,44])beam(over.pipes,-15.9,47.9,3.02,z-.2,z+.2)
  for(const z of [32,41])beam(over.garden,-47.9,-16.1,3.35,z-.3,z+.3)
  for(const x of [-41,-32,-23])beam(over.garden,x-.3,x+.3,3.35,24.1,47.9)
  for(const z of [12,16,20])beam(over.bay,-15.9,-.1,2.98,z-.2,z+.2)
  for(let x=20;x<48;x+=8)beam(over.works,x-.18,x+.18,3.62,-15.9,3.9)

  // The lanes of the ramps: a level piece at each end and the slope between.
  const lane=tinted(ground,0xb4b7b5)
  for(const {x,z,up} of ramps){
    const piece=(a:number,b:number,c:number,d:number,y0:number,y1=y0)=>{
      const g=new T.BoxGeometry(b-a,.15,d-c), p=g.attributes.position
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.075+(p.getX(i)<0?y0:y1))
      g.translate(x+(a+b)/2,0,z+(c+d)/2)
      g.computeVertexNormals()
      clad(root,lane,g,4,4)
    }
    const f=flight, o=up?0:-3*f
    piece(2,10,0,2.5,o,o+f)
    piece(10,12,0,5,o+f)
    piece(2,10,2.5,5,o+2*f,o+f)
    if(up){
      piece(0,2,0,2.5,.002)
      piece(0,2,2.5,5,2*f)
    }else{
      piece(0,2,2.5,8,-f)
      piece(2,10,5,8,-f,0)
      piece(10,12.1,5,8,0)
    }
  }

  // Walls. The high ones are plaster below and ribbed sheet above in the storerooms.
  const upper=tinted(sheets,0xaaa9a2), cap=paint(0x8f8f8a,.85,0,0,'stone')
  const put=(kind:Stuff,s:Slab)=>{
    const [x0,x1,y0,y1,z0,z1]=s, n=kind==='block'?2:4, split=3.6
    if(kind==='stores'&&y1>split){
      if(y0<split)solid(root,stuff.stores,[x0,x1,y0,split,z0,z1],4,4)
      solid(root,upper,[x0,x1,Math.max(y0,split),y1,z0,z1],4,4)
    }else solid(root,stuff[kind],s,n,n)
  }
  for(const w of walls){
    const [x0,x1,y0,y1,z0,z1]=w, faces=twoFaced.get(w)
    if(faces){
      const [axis,a,b]=faces, x=(x0+x1)/2, z=(z0+z1)/2
      put(a,axis==='v'?[x0,x,y0,y1,z0,z1]:[x0,x1,y0,y1,z0,z])
      put(b,axis==='v'?[x,x1,y0,y1,z0,z1]:[x0,x1,y0,y1,z,z1])
    }else put(stuffOf.get(w)!,w)
    // Low walls and the white house have a coping.
    if(y1<3||y1===3.6)box(root,cap,(x0+x1)/2,y1+.01,(z0+z1)/2,x1-x0+.02,.02,z1-z0+.02)
  }
  for(const [s,kind] of coats)put(kind,s)

  // Gothic: columns that open like trumpets, and meet under the ceiling.
  const trumpet=[[.36,0],[.36,1.44],[.34,1.45],[.41,1.52],[.41,1.62],[.37,1.66],...Array.from({length:14},(_,k)=>{
    const t=(k+1)/14
    return [.37+1.62*t**2.7,1.66+(3.2-1.66)*t**.86]
  })].map(([x,y])=>new T.Vector2(x,y))
  for(const {x,z} of columns){
    const g=new T.LatheGeometry(trumpet,36), uv=g.attributes.uv, p=g.attributes.position
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.75+x*.13+z*.07,p.getY(i)/4)
    root.add(new T.Mesh(g.translate(x,0,z),stuff.gothic))
  }

  // The two lined cells: bare brick, and rubber.
  cells.forEach(({i,j,a,b},n)=>{
    const x=i*4+2-half, z=j*4+2-half, skin=.02, brick=tinted(block,0xb06a50)
    const mat=n?paint(0x5c6a66,.95,0,0,'plastic'):brick
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(a-i===dx&&b-j===dz)continue
      solid(root,mat,[x+(dx>0?1-skin:-1),x+(dx<0?-1+skin:1),0,low,z+(dz>0?1-skin:-1),z+(dz<0?-1+skin:1)],1,1)
    }
    if(n)box(root,paint(0x3c4744,.95,0,0,'plastic'),x,.004,z,2,.008,2)
  })

  // Lamps. Those that fail have a finish of their own; the others keep burning.
  const dead=paint(0x6f7470,.35,0), casing=paint(0x8b8f8c,.5,.4), hues={warm:0xfff0d2,cold:0xd6ecff,gold:0xffd27e,plain:0xf2f7ff}
  const failing=new Map<string,T.Material>()
  const burning=(power:number,tone:keyof typeof hues,steady?:boolean)=>{
    const calm=paint(hues[tone],.4,0,power)
    if(steady)return calm
    const key=power+tone
    if(!failing.has(key)){
      const m=calm.clone()
      m.userData.finish='flicker'
      failing.set(key,m)
    }
    return failing.get(key)!
  }
  for(const {x,z,y,on,kind,turn=0,warm,steady,tone='plain',power=1} of lamps){
    const p=at(root,x,z,turn,y), top=ceilingAt(x,z)-y, glow=(base:number)=>on?burning(base*power,tone,steady||warm):dead
    if(kind==='tube'){
      box(p,casing,0,0,-.005,.14,1.36,.03)
      for(const s of [-.034,.034])rod(p,glow(80),s,-.62,.045,s,.62,.045,.024,10)
      for(const s of [-1,1])box(p,casing,0,s*.65,.03,.13,.06,.06)
    }else if(kind==='box'){
      for(const a of [-.6,.6])for(const b of [-.3,.3])rod(p,casing,a,.18,b,a,top,b,.008,5)
      box(p,paint(0xd9d6ca,.5,.1,0,'metal'),0,.09,0,1.62,.18,.86)
      box(p,glow(24),0,-.012,0,1.54,.03,.78)
    }else if(kind==='spot'){
      rod(p,casing,0,-.02,0,0,0,0,.17,24)
      rod(p,glow(84),0,-.028,0,0,-.012,0,.135,24)
    }else if(kind==='batten'){
      box(p,casing,0,.03,0,1.36,.06,.2)
      for(const s of [-.055,.055])rod(p,glow(90),-.62,-.022,s,.62,-.022,s,.024,10)
      for(const s of [-1,1])box(p,casing,s*.65,-.01,0,.05,.07,.19)
    }else{
      for(const s of [-.5,.5])rod(p,casing,s,0,0,s,top,0,.006,5)
      box(p,casing,0,.02,0,1.4,.05,.2)
      box(p,glow(62),0,-.02,0,1.34,.03,.17)
    }
  }

  // Beyond the garden: a bright haze over leaves, and the sky in the broken slabs.
  const sky=(g:T.BufferGeometry,shade:(x:number,y:number)=>number[],power:number)=>{
    const p=g.attributes.position, colors=new Float32Array(p.count*3)
    for(let i=0;i<p.count;i++)colors.set(shade(p.getX(i),p.getY(i)),i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    const mat=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffffff,emissiveIntensity:power})
    mat.userData.finish='sky'
    root.add(new T.Mesh(g,mat))
  }
  sky(new T.PlaneGeometry(76,18,152,36).rotateY(Math.PI).translate(-32,8,61),(x,y)=>{
    // A wall the colour of sand, with leaves at its foot, and haze over it.
    const q=Math.min(1,Math.max(0,(y-.7-.5*Math.sin(x*.7)*Math.sin(x*.23+1)-.25*Math.sin(x*2.3))/.7)), h=Math.min(1,Math.max(0,(y-3.4)/1.2)), v=.86+.14*Math.sin(x*.41)
    return [[.12,.72,1],[.2,.5,.95],[.03,.24,.72]].map(([a,b,c])=>(a+(b-a)*q)*(1-h)*v+c*h)
  },2.4)
  sky(new T.PlaneGeometry(76,42).rotateX(Math.PI/2).translate(-32,14,41),()=>[.92,.98,.86],16)
  solid(root,leaf,[-60,-4,-.1,0,half,61],2,2)
  root.add(furnishings)
  return root
}

