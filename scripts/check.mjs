// Walk a person-sized circle through the floor plan: every room must be reachable.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
try{
  const {half,spawn,lamps,exit,manila,manilaDoors,manilaTable,glimmer,inGlimmer,inManila,isDark,pits,pitAt,tears,redSign,blocked,places,groundAt,sceneAt,hazardAt,notes,movers,haunts,steep}=await server.ssrLoadModule('/src/layout.ts')
  const {obstacles}=await server.ssrLoadModule('/src/parts.ts')
  const r=.248, step=.125, n=Math.round(half*2/step)+1
  const at=v=>Math.round((v+half)/step)
  // Obstacles by the 4 m square they may be touched from.
  const near=new Map()
  for(const o of obstacles)for(let i=Math.floor((o.x-o.w-r)/4);i<=(o.x+o.w+r)/4;i++)for(let j=Math.floor((o.z-o.d-r)/4);j<=(o.z+o.d+r)/4;j++){
    const key=i*1000+j
    near.has(key)?near.get(key).push(o):near.set(key,[o])
  }
  const free=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<=half-r && !pitAt(x,z,r) && !near.get(Math.floor(x/4)*1000+Math.floor(z/4))?.some(o=>
    Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w),Math.max(0,Math.abs(z-o.z)-o.d))<r)
  // Where one can stand, and how high the floor is there.
  const open=new Uint8Array(n*n), level=new Float32Array(n*n)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    open[i*n+j]=free(i*step-half,j*step-half)
    level[i*n+j]=groundAt(i*step-half,j*step-half)
  }
  const steps=id=>[id+n,id-n,id%n<n-1?id+1:-1,id%n?id-1:-1].filter(to=>to>=0&&to<n*n&&open[to]&&Math.abs(level[to]-level[id])<=.3)
  const seen=new Set([at(spawn.x)*n+at(spawn.z)])
  assert(free(spawn.x,spawn.z),'spawn is inside a wall')
  for(const id of seen)for(const to of steps(id))seen.add(to)
  for(let x=2-half;x<half;x+=4)for(let z=2-half;z<half;z+=4){
    // Landmarks may have something standing in the middle of a room.
    if(!sceneAt(x,z))assert(seen.has(at(x)*n+at(z)),`room at ${x},${z} is unreachable`)
  }
  // Every landmark can be entered, by each of its doorways, and has room to look around.
  assert(places.length>=115&&new Set(places.map(p=>p.scene.id)).size===places.length)
  for(const p of places){
    let inside=0
    for(let x=p.x-p.w*2+.5;x<p.x+p.w*2;x+=.5)for(let z=p.z-p.d*2+.5;z<p.z+p.d*2;z+=.5)inside+=seen.has(at(x)*n+at(z))
    assert(inside>=p.w*p.d*4,`only ${inside} spots to stand in ${p.scene.id}`)
    const turn=[[1,0],[0,1],[-1,0],[0,-1]][p.quarter]
    for(const [side,k] of p.scene.doors??[['f',(p.scene.w-1)>>1]])for(const out of [-.7,0,.7]){
      const W=p.scene.w*2+out,D=p.scene.d*2+out,along=k*4+2
      const [x,z]=side==='l'||side==='r'?[side==='l'?-W:W,along-p.scene.d*2]:[along-p.scene.w*2,side==='f'?D:-D]
      assert(seen.has(at(p.x+x*turn[0]+z*turn[1])*n+at(p.z-x*turn[1]+z*turn[0])),`a doorway of ${p.scene.id} is blocked`)
    }
  }
  // The landing of the grand stair can be climbed to; one can't walk off its edge.
  assert([...seen].some(id=>level[id]>3.9)&&steep(0,0,0,0)===false)
  // The two ways to die in a landmark lie in the open, away from its doorway.
  for(const how of ['red','shock'])assert([...seen].some(id=>hazardAt(Math.floor(id/n)*step-half,id%n*step-half)?.how===how),how+' cannot happen')
  assert(notes.length>20&&movers.length>20&&haunts.length>200)
  assert(lamps.every(l=>!l.on||!isDark(l.x,l.z)),'a lamp is lit in the blackout')
  assert(seen.has(at(exit.x+exit.nx*.6)*n+at(exit.z+exit.nz*.6)),'exit is unreachable')
  assert(Math.hypot(exit.x-spawn.x,exit.z-spawn.z)>half*.8,'exit is too close to the start')
  // The Manila Room: a way through each of its four doors, and by the table.
  assert.equal(new Set(manilaDoors.map(d=>d.nx+','+d.nz)).size,4)
  for(const d of manilaDoors)for(const out of [-.5,0,.5,1.4])
    assert(seen.has(at(d.x+d.nx*out)*n+at(d.z+d.nz*out)),'a door of the Manila Room is blocked')
  assert(inManila(manilaTable.x,manilaTable.z)&&!inManila(manila.x+4.2,manila.z))
  // Everything there is to pick up can be reached, on open floor or on its box or table.
  const {finds}=await server.ssrLoadModule('/src/layout.ts')
  assert.equal(new Set(finds.map(f=>f.id)).size,finds.length)
  for(const f of finds){
    assert(!blocked(f.x,1,f.z)&&!pitAt(f.x,f.z,.5),f.id+' is in a wall or a pit')
    let near=false
    for(let a=0;a<6.28;a+=.1)near||=seen.has(at(f.x+1.1*Math.cos(a))*n+at(f.z+1.1*Math.sin(a)))
      &&[.25,.5,.75].every(k=>!blocked(f.x+1.1*k*Math.cos(a),1,f.z+1.1*k*Math.sin(a)))
    assert(near,f.id+' is out of reach')
  }
  // The glimmering wall is whole, can be touched, and is out of the way.
  assert(inGlimmer(glimmer.x-r-.02,glimmer.z)&&!inGlimmer(glimmer.x-.6,glimmer.z)&&!inGlimmer(-glimmer.x+r,glimmer.z))
  assert(seen.has(at(glimmer.x-.35)*n+at(glimmer.z)))
  for(let o=-glimmer.w/2;o<=glimmer.w/2;o+=.1)assert(blocked(glimmer.x+.05,1,glimmer.z+o),'the glimmering wall has a hole')
  // The Red Room's signs: red light on steady lamps, and holes only on bare wall.
  assert(lamps.some(l=>l.red===2&&l.on)&&lamps.every(l=>!l.red||l.group<0),'red lamps must be steady')
  assert(tears.length>10&&tears.every(t=>blocked(t.x-t.nx*.02,t.y,t.z-t.nz*.02)&&!blocked(t.x+t.nx*.05,t.y,t.z+t.nz*.05)))
  assert(Math.hypot(exit.x-redSign.x,exit.z-redSign.z)>15)
  // Pits: a grid with room to walk between, and none under a wall.
  assert(pits.length>=9)
  for(const p of pits){
    assert(pitAt(p.x,p.z)&&!pitAt(p.x+p.r+.01,p.z))
    assert(!obstacles.some(o=>Math.abs(o.x-p.x)<o.w+p.r&&Math.abs(o.z-p.z)<o.d+p.r),'a wall hangs over a pit')
    assert(pits.every(q=>q===p||Math.max(Math.abs(q.x-p.x),Math.abs(q.z-p.z))>=p.r+q.r+1.2),'no way between the pits')
  }
  assert(lamps.some(l=>l.on)&&lamps.some(l=>!l.on))
  // Whatever a straight line at eye height reaches must count as seen.
  // The margin keeps it from slipping past a corner between two steps.
  const {sight}=await server.ssrLoadModule('/src/sight.ts')
  const eyes=sight()
  let hidden=0
  for(let k=0;k<400;k++){
    // Some stand exactly on a line between two rooms.
    const on=(v,line)=>line?Math.round(v/4)*4:v
    const x=on(((k*.61803)%1*2-1)*(half-r),k%5===0), z=on(((k*.75488)%1*2-1)*(half-r),k%5===1)
    if(!free(x,z))continue
    eyes.from(x,z)
    hidden+=eyes.seen.filter(v=>!v).length/1600/400
    for(let a=0;a<360;a++)for(let d=0;d<100;d+=.09){
      const px=x+d*Math.cos(a), pz=z+d*Math.sin(a)
      if(Math.max(Math.abs(px),Math.abs(pz))>=half||[-.07,.07].some(o=>blocked(px+o,1.6,pz)||blocked(px,1.6,pz+o)))break
      assert(eyes.seen[Math.floor((px+half)/4)*40+Math.floor((pz+half)/4)],`${px},${pz} is left out when seen from ${x},${z}`)
    }
  }
  assert(hidden>.5,'walls hide too little')
  // The resolution drops only while that makes frames faster.
  const {pacer}=await server.ssrLoadModule('/src/pace.ts')
  const settle=cost=>{
    const pace=pacer()
    for(let i=0;i<3000;i++)pace.frame(cost(pace.share))
    return pace.share
  }
  assert.equal(settle(()=>16.7),1)
  assert.equal(settle(()=>33.3),1)
  let hitch=0
  assert.equal(settle(()=>hitch++%8?7:120),1)
  const paced=settle(share=>4+30*share)
  let count=0
  assert.equal(settle(share=>(count++<900?30:7)*share),1)
  assert(paced<=.5&&4+30*paced<=19)
  // Every solid wall must separate the probes on its two sides.
  const {barrierMap,cells,origin,pitch}=await server.ssrLoadModule('/src/probes.ts')
  const {walls}=await server.ssrLoadModule('/src/layout.ts')
  const mask=barrierMap().image.data
  let guarded=0
  for(const [x0,x1,y0,y1,z0,z1] of walls)if(y1>1)for(let v=.25-half;v<half;v+=pitch)for(const axis of [0,1]){
    const [p0,p1,r0,r1]=axis?[z0,z1,x0,x1]:[x0,x1,z0,z1]
    const at=(p0+p1)/2
    if(p1-p0>.21||Math.abs(at)===half||v<r0||v>r1)continue
    const line=Math.round((at-pitch/2-origin.x)/pitch), along=Math.round((v-origin.x)/pitch)
    assert.equal(mask[((axis?line:along)*cells.x+(axis?along:line))*4+axis+(y0?2:0)],255,'light leaks through a wall')
    guarded++
  }
  assert(guarded>500)
  const {flickerer,failing,levels,quarter}=await server.ssrLoadModule('/src/flicker.ts')
  assert(failing.every(f=>Math.min(Math.abs(f.x),Math.abs(f.z))>=6&&lamps.some(l=>l.group===quarter(f.x,f.z)&&Math.hypot(l.x-f.x,l.z-f.z)<f.r)),'a failing spot has no lamps')
  assert(lamps.every(l=>l.group<0||Math.min(Math.abs(l.x),Math.abs(l.z))>4.5),'failing lamps too close to another circuit')
  let now=0,seed=1
  const switches=levels.map(()=>[])
  const run=flickerer(()=>(seed=seed*16807%2147483647)/2147483647,false,g=>switches[g].push(now))
  for(;now<1800;now+=1/120)run(1/120)
  for(const s of switches){
    assert(s.length>100)
    // Seven switches within a second would exceed three flashes.
    for(let i=6;i<s.length;i++)assert(s[i]-s[i-6]>=1,'flashes too fast at '+s[i])
  }
  flickerer(Math.random,true,()=>assert.fail('reduced motion must not flicker'))(99)
  // Holding a circuit out every few seconds must keep to the same flash limit.
  const held=flickerer(()=>(seed=seed*16807%2147483647)/2147483647,false,()=>{})
  const flips=[]
  for(let t=0,lit=true;t<1800;t+=1/120){
    held(1/120,t%3.1<.75?3:-1)
    if(lit!==levels[3]>.5){lit=!lit;flips.push(t)}
  }
  for(let i=6;i<flips.length;i++)assert(flips[i]-flips[i-6]>=1,'held circuit flashes too fast')
  // Walk straight through the places where space shifts.
  const {warp,repeats,delays}=await server.ssrLoadModule('/src/warp.ts')
  const stroll=(space,pos,dx,dz,stop)=>{
    let moves=0
    for(let t=0;t<60&&!stop(pos);t+=1/60){
      pos.x+=dx/60
      pos.y+=dz/60
      const turned=space.update(pos,1/60)
      if(turned===undefined)continue
      moves++
      assert(space.circuit>=0&&free(pos.x,pos.y),'moved in the light or into a wall')
      if(turned){dx=-dx;dz=-dz}
    }
    assert(stop(pos),'stuck where space shifts')
    return moves
  }
  for(const v of [1,2.65,5]){
    const space=warp(),pos={x:7.5,y:14}
    assert.equal(stroll(space,pos,v,0,p=>p.x>32.5),repeats)
    assert.equal(pos.y,14)
    assert.equal(stroll(space,pos,-v,0,p=>p.x<7.5),0)
    stroll(space,pos,v,0,p=>p.x>23.5)
    stroll(space,pos,v,0,p=>p.x<20)
    stroll(space,pos,-v,0,p=>p.x<8.5)
    assert.equal(pos.y,18,'turning back should lead into the third corridor')
    // The hall sends you back out the way you came, then lets you across.
    for(const [x,y,dx,dz] of [[-31,-22,v,0],[-13,-26,-v,0],[-22,-17,0,-v],[-18,-31,0,v]]){
      const hall=warp(),at={x,y},home=p=>dx?(p.x-x)*dx<0:(p.y-y)*dz<0
      assert.equal(stroll(hall,at,dx,dz,home),1)
      assert.equal(stroll(hall,at,dx,dz,p=>dx?Math.abs(p.x-x)>17:Math.abs(p.y-y)>13),0)
    }
    const end={x:-34,y:-17}
    assert.equal(stroll(space,end,0,-v,p=>p.y<-32.5),delays)
  }
  // With all of it active, the shortest way leads to the exit from every room.
  const goal=at(exit.x+exit.nx*.6)*n+at(exit.z+exit.nz*.6), away=new Map([[goal,goal]])
  for(const id of away.keys()){
    for(const to of steps(id))if(!away.has(to))away.set(to,id)
  }
  let longest=0
  for(let x=2-half;x<half;x+=4)for(let z=2-half;z<half;z+=4){
    if(!open[at(x)*n+at(z)])continue
    const space=warp(),pos={x,y:z}
    let count=0
    for(let id=at(pos.x)*n+at(pos.y);id!==goal;id=at(pos.x)*n+at(pos.y)){
      const next=away.get(id)
      assert(next!==undefined&&++count<9000,`no way out from ${x},${z}`)
      pos.x=Math.floor(next/n)*step-half
      pos.y=next%n*step-half
      space.update(pos,step/3)
    }
    longest=Math.max(longest,count*step)
  }
  // free() counts the moving doors as walls, so all of the above held with every one shut.
  const {doorChanger,inView}=await server.ssrLoadModule('/src/doors.ts')
  const {moving}=await server.ssrLoadModule('/src/layout.ts')
  assert(moving.length>20&&moving.every(m=>m.wall.off&&obstacles.includes(m.wall)))
  let changes=0,view,me
  const changer=doorChanger(()=>(seed=seed*16807%2147483647)/2147483647,i=>{
    changes++
    assert(!inView(moving[i],view)&&Math.hypot(moving[i].x-me.x,moving[i].z-me.z)>1.3,'a door changed in plain view')
  })
  // Wander from door to door, looking around.
  for(let t=0;t<1200;t+=1/30){
    const m=moving[Math.floor(t/12)%moving.length]
    me={x:m.x+2*Math.sin(t*.7),z:m.z+2*Math.cos(t*.9)}
    view={...me,yaw:3*Math.sin(t*.5),pitch:.5*Math.sin(t*.3),half:.8}
    changer.update(1/30,me.x,me.z,view)
  }
  assert(changes>20)
  console.log('ok:',(half/2)**2,'rooms and',places.length,'landmarks reachable and lead out within',longest,'m,',obstacles.length,'walls,',lamps.filter(l=>l.on).length+'/'+lamps.length,'lamps on,',moving.length,'moving doors')
}finally{await server.close()}
