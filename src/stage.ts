import * as T from 'three'
import { PMREMGenerator, WebGPURenderer } from 'three/webgpu'
import { items, type ItemId } from './items'
import { paint, random, rod, slab } from './parts'

// What the walker holds up or unpacks, drawn close to the eye on a canvas of
// its own, over the room and in the room's light.
const {clamp,damp}=T.MathUtils
const distance=3, fov=35, half=distance*Math.tan(T.MathUtils.degToRad(fov/2))
const bagW=2.24, bagD=1.24, gapX=.42, gapZ=.54

function olive(){
  const canvas=document.createElement('canvas'), k=900
  canvas.width=bagW*k
  canvas.height=bagD*k
  const c=canvas.getContext('2d')!, rand=random(61), {width:w,height:h}=canvas
  c.fillStyle='#565338'
  c.fillRect(0,0,w,h)
  // Weave, wear and stains.
  for(let y=0;y<h;y+=4){
    c.fillStyle=`rgba(${rand()<.5?'20,20,8':'190,180,130'},${.03+rand()*.06})`
    c.fillRect(0,y,w,2)
  }
  for(let x=0;x<w;x+=4){
    c.fillStyle=`rgba(${rand()<.5?'20,20,8':'190,180,130'},${.03+rand()*.06})`
    c.fillRect(x,0,2,h)
  }
  for(let i=0;i<34;i++){
    const x=rand()*w,y=rand()*h,r=40+rand()*230, g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,rand()<.6?'#1d1a0a2c':'#c9bd8420')
    g.addColorStop(1,'#00000000')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
  }
  const seam=(x:number,y:number,w:number,h:number,r:number)=>{
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.setLineDash([])
    c.strokeStyle='#1c1a0c66'
    c.lineWidth=9
    c.stroke()
    c.setLineDash([13,8])
    c.strokeStyle='#c2b27a'
    c.lineWidth=3
    c.stroke()
  }
  seam(26,26,w-52,h-52,52)
  // One stitched place for each thing.
  for(let i=0;i<10;i++){
    const x=w/2+((i%5)-2)*gapX*k, y=h/2+(Math.floor(i/5)-.5)*gapZ*k
    c.fillStyle='#16150a26'
    c.beginPath()
    c.roundRect(x-gapX*k*.45,y-gapZ*k*.45,gapX*k*.9,gapZ*k*.9,20)
    c.fill()
    seam(x-gapX*k*.45,y-gapZ*k*.45,gapX*k*.9,gapZ*k*.9,20)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.95,metalness:0})
}

function unrolled(){
  const g=new T.Group(), rim=paint(0x3d3a23,.95,0), leather=paint(0x5b3820,.6,0), brass=paint(0xb58c46,.32,.85), hole=paint(0x1c1108,.9,0)
  // Soft cloth: rounded corners, and never quite flat.
  const wave=(x:number,z:number)=>.009*Math.sin(x*4.1+z*2.3)+.007*Math.sin(z*7.3-x*1.7)-.05*Math.max(0,Math.hypot(x/bagW*2,z/bagD*2)-1)
  const r=.13, sheet=new T.PlaneGeometry(bagW,bagD,90,50).rotateX(-Math.PI/2), p=sheet.attributes.position
  for(let i=0;i<p.count;i++){
    let x=p.getX(i), z=p.getZ(i)
    const cx=Math.sign(x)*(bagW/2-r), cz=Math.sign(z)*(bagD/2-r), dx=(x-cx)*Math.sign(x), dz=(z-cz)*Math.sign(z)
    // Pull the square corners in onto a round one.
    if(dx>0&&dz>0){
      const k=Math.max(dx,dz)/Math.hypot(dx,dz)
      x=cx+(x-cx)*k
      z=cz+(z-cz)*k
    }
    p.setXYZ(i,x,wave(x,z)-.004,z)
  }
  sheet.computeVertexNormals()
  g.add(new T.Mesh(sheet,olive()))
  const edge:T.Vector3[]=[]
  for(const [sx,sz,a0] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=6;i++){
    const a=(a0+i/6)*Math.PI/2, x=sx*(bagW/2-r)+r*Math.cos(a), z=sz*(bagD/2-r)+r*Math.sin(a)
    edge.push(new T.Vector3(x,wave(x,z)-.006,z))
  }
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge,true,'centripetal'),240,.017,10,true),rim))
  for(const x of [-.63,.63]){
    // Straps and buckles that hold it shut when it is rolled up.
    slab(g,leather,x,-.022,-bagD/2-.13,.1,.018,.36,.008)
    slab(g,leather,x,-.022,bagD/2+.12,.1,.018,.34,.008)
    for(let i=0;i<4;i++)rod(g,hole,x,-.0128,-bagD/2-.12-i*.045,x,-.0122,-bagD/2-.12-i*.045,.009,16)
    const z=bagD/2+.22
    for(const s of [-1,1]){
      rod(g,brass,x+s*.066,-.008,z-.045,x+s*.066,-.008,z+.045,.009,12)
      rod(g,brass,x-.066,-.008,z+s*.045,x+.066,-.008,z+s*.045,.009,12)
    }
    rod(g,brass,x,-.004,z-.045,x,-.004,z+.05,.006,10)
  }
  return g
}

export type Rect={x:number,y:number,w:number,h:number}

export async function createStage(canvas:HTMLCanvasElement,device:unknown){
  // Both renderers share one full-screen quad, so their depth must run the same way.
  const renderer=new WebGPURenderer({canvas,alpha:true,antialias:true,reversedDepthBuffer:true,device} as ConstructorParameters<typeof WebGPURenderer>[0])
  await renderer.init()
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.setClearColor(0,0)
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(fov,1,.1,12)
  camera.position.z=distance
  // Ceiling panels overhead and yellow walls around, for metal to reflect.
  const rooms=new T.Scene()
  const glow=(color:number,power:number,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)}))
    m.position.set(x,y,z)
    rooms.add(m)
  }
  const walls=new T.Mesh(new T.BoxGeometry(9,5,9),new T.MeshBasicMaterial({color:new T.Color(0xb09a55).multiplyScalar(.55),side:T.BackSide}))
  rooms.add(walls)
  glow(0x6d6038,.3,0,-2.4,0,9,.1,9)
  for(const x of [-2.6,0,2.6])for(const z of [-2,1.6])glow(0xfff2d2,7,x,2.4,z,1.5,.1,.7)
  const filter=new PMREMGenerator(renderer)
  scene.environment=filter.fromScene(rooms,.02).texture
  filter.dispose()
  const lamp=new T.DirectionalLight(0xfff2d2,2.6), fill=new T.DirectionalLight(0xe8d9a0,.7)
  lamp.position.set(-1.1,2.6,2.2)
  lamp.castShadow=true
  lamp.shadow.mapSize.set(2048,2048)
  lamp.shadow.radius=4
  lamp.shadow.normalBias=.006
  Object.assign(lamp.shadow.camera,{left:-1.8,right:1.8,top:1.8,bottom:-1.8,near:.5,far:6})
  fill.position.set(2,-.4,2.4)
  scene.add(lamp,fill)

  const bag=unrolled()
  bag.rotation.x=1.12
  bag.visible=false
  const cloth=new T.Group()
  cloth.add(...bag.children)
  bag.add(cloth)
  scene.add(bag)

  // Each thing as a unit-sized object turning about its own middle.
  const flat=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0))
  const lying=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
  const level=new T.Quaternion()
  const things=new Map<ItemId,{root:T.Group,thick:number,spin?:T.Object3D}>()
  for(const id of Object.keys(items) as ItemId[]){
    const root=new T.Group(), body=items[id].build(), bounds=new T.Box3().setFromObject(body), size=bounds.getSize(new T.Vector3())
    const unit=1/Math.max(size.x,size.y,size.z)
    body.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-unit)
    body.scale.setScalar(unit)
    root.add(body)
    root.visible=false
    let spin:T.Object3D|undefined
    root.traverse(o=>{
      if(o.userData.spin)spin=o
      if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=!(o.material as T.Material).transparent
    })
    things.set(id,{root,thick:(items[id].flat?size.y:size.z)*unit/2,spin})
    scene.add(root)
  }
  bag.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})

  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let aspect=1, open=false, linger=0, time=0
  let held:ItemId|undefined, leaving:ItemId|undefined, packed:ItemId[]=[], hover=-1
  let zoom=1, vx=0, vy=0
  const pose=new T.Quaternion(), turn=new T.Quaternion(), axis=new T.Vector3(), to=new T.Vector3()
  const tall=()=>aspect<1
  const bagScale=()=>tall()?Math.min(half*2*aspect*.96/bagD,half*2*.78/bagW):Math.min(half*2*aspect*.9/bagW,1.18)
  const slot=(i:number)=>tall()
    ? to.set((i%2-.5)*gapZ,.012,(Math.floor(i/2)-2)*gapX)
    : to.set((i%5-2)*gapX,.012,(Math.floor(i/5)-.5)*gapZ)
  // Where a thing lies in its place, leaving room for its name below.
  const rest=(i:number,y:number)=>{
    slot(i)
    to.y+=y
    to.z-=.035
    return to
  }
  // Move there at once the first time, or when motion is unwelcome.
  const ease=(rate:number,dt:number)=>still?1:1-Math.exp(-rate*dt)
  const startPose=(id:ItemId)=>pose.setFromEuler(new T.Euler(.32,items[id].flat?-.42:-.16,0)).multiply(items[id].flat?flat:level)
  const settle=(id:ItemId)=>{
    zoom=1
    vx=vy=0
    startPose(id)
  }

  function resize(){
    const w=innerWidth,h=innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4200000/(w*h))))
    renderer.setSize(w,h,false)
    camera.aspect=aspect=w/h
    camera.updateProjectionMatrix()
  }
  function put(root:T.Object3D,parent:T.Object3D){
    if(root.parent!==parent)parent.attach(root)
  }

  const api={
    resize,
    // Lift something out of the world, from where it was seen, or out of the bag.
    hold(id:ItemId,from?:T.Vector3){
      const {root}=things.get(id)!
      put(root,scene)
      settle(id)
      if(from){
        root.position.set(from.x*half*aspect,from.y*half,0)
        root.scale.setScalar(.18)
        root.quaternion.copy(items[id].flat?level:lying).premultiply(turn.setFromEuler(new T.Euler(.7,0,0)))
      }
      root.visible=true
      held=id
      leaving=undefined
    },
    // Let go of it: into the bag below, or back to where it came from.
    release(){
      leaving=held
      held=undefined
    },
    show(on:boolean,ids:ItemId[]){
      packed=ids
      if(on&&!bag.visible){
        bag.visible=true
        bag.position.set(0,-half*2.2,0)
        bag.scale.setScalar(bagScale())
        cloth.rotation.y=tall()?Math.PI/2:0
        bag.updateMatrixWorld(true)
        ids.forEach((id,i)=>{
          const {root,thick}=things.get(id)!
          root.visible=true
          bag.add(root)
          root.position.copy(rest(i,thick*.3))
          root.quaternion.copy(items[id].flat?level:lying)
          root.scale.setScalar(.3)
        })
      }
      open=on
      // Whatever was still on its way down now belongs in its place.
      if(on)leaving=undefined
      hover=-1
    },
    hover(i:number){hover=i},
    rotate(dx:number,dy:number){
      vx=dx
      vy=dy
      pose.premultiply(turn.setFromAxisAngle(axis.set(0,1,0),dx)).premultiply(turn.setFromAxisAngle(axis.set(1,0,0),dy)).normalize()
    },
    // Keep turning for a moment after it is let go.
    coast(on:boolean){if(!on)vx=vy=0},
    zoom(factor:number){zoom=clamp(zoom*factor,.6,2.6)},
    front(){if(held)settle(held)},
    light(color:T.Color,power:number){
      lamp.color.copy(color)
      lamp.intensity=2.6*power
      fill.intensity=.7*power
      scene.environmentIntensity=.75*power
    },
    // Where each packed thing is on the screen.
    slots():Rect[]{
      const [w,d]=tall()?[gapZ*.45,gapX*.45]:[gapX*.45,gapZ*.45]
      const at=(i:number,dx:number,dz:number)=>{
        slot(i)
        to.x+=dx
        to.z+=dz
        to.applyMatrix4(bag.matrixWorld).project(camera)
        return [(to.x+1)/2*innerWidth,(1-to.y)/2*innerHeight]
      }
      return packed.map((_,i)=>{
        const [x0,y0]=at(i,-w,-d), [x1,y1]=at(i,w,d), [x2]=at(i,-w,d), [x3]=at(i,w,-d)
        return {x:(x0+x2)/2,y:y0,w:(x1+x3-x0-x2)/2,h:y1-y0}
      })
    },
    draw(dt:number,dragging:boolean){
      if(held||open)linger=.45
      else if((linger-=dt)<=0){
        if(bag.visible||leaving){
          bag.visible=false
          for(const {root} of things.values())root.visible=false
          leaving=undefined
          renderer.render(scene,camera)
        }
        return
      }
      time+=dt
      const size=tall()?Math.min(half*.8,half*aspect*1.5):Math.min(half*1.2,half*aspect*.78)
      // The bag slides below the edge while one thing is being looked at.
      const away=!open||!!held
      bag.position.lerp(to.set(0,away?-half*2.4:tall()?half*.03:0,0),ease(away?7:9,dt))
      bag.scale.setScalar(bagScale())
      cloth.rotation.y=tall()?Math.PI/2:0
      bag.updateMatrixWorld(true)
      if(held){
        const {root}=things.get(held)!
        if(!dragging&&!still){
          vx=damp(vx,0,3.2,dt)
          vy=damp(vy,0,3.2,dt)
          if(Math.abs(vx)+Math.abs(vy)>.0004){
            const [x,y]=[vx,vy], f=Math.min(2,dt*60)
            api.rotate(x*f,y*f)
            vx=x
            vy=y
          }
        }
        const sway=still?0:.006*Math.sin(time*1.6)
        root.position.lerp(tall()?to.set(0,half*.36+sway,0):to.set(-half*aspect*.24,half*.04+sway,0),ease(9,dt))
        root.scale.setScalar(damp(root.scale.x,size*zoom,still?1e3:10,dt))
        root.quaternion.slerp(pose,ease(16,dt))
      }
      if(leaving){
        const {root}=things.get(leaving)!
        root.position.lerp(to.set(0,-half*1.9,0),ease(7,dt))
        root.scale.setScalar(damp(root.scale.x,.2,6,dt))
      }
      if(open)packed.forEach((id,i)=>{
        if(id===held)return
        const {root,thick}=things.get(id)!
        root.visible=true
        put(root,bag)
        const up=i===hover?1:0
        root.position.lerp(rest(i,thick*.3+.09*up),ease(10,dt))
        root.scale.setScalar(damp(root.scale.x,.3+.035*up,still?1e3:10,dt))
        turn.setFromAxisAngle(axis.set(0,1,0),up&&!still?.16*Math.sin(time*2.2):0)
        root.quaternion.slerp(turn.multiply(items[id].flat?level:lying),ease(10,dt))
      })
      if(!still)for(const {spin} of things.values())if(spin)spin.rotation.y+=spin.userData.spin*dt
      renderer.render(scene,camera)
    }
  }
  resize()
  addEventListener('resize',resize)
  // Set everything up while the loading sign still covers it.
  bag.visible=true
  for(const {root} of things.values())root.visible=true
  await renderer.compileAsync(scene,camera)
  renderer.render(scene,camera)
  bag.visible=false
  for(const {root} of things.values())root.visible=false
  renderer.render(scene,camera)
  return api
}
