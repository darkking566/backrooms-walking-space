// Level 1: walk a person-sized circle through it, and check what the shared code relies on.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

globalThis.location={search:'?level=1'}
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
try{
  const load=name=>server.ssrLoadModule(`/src/${name}.ts`)
  const {half,height,spawn,exit,lamps,blocked,places,finds,haunts,movers,moving,walls,areas,cells:lined,core,sceneAt,steep,ramps,rampAt,groundAt,pits,pitAt,aisles,drive,passage,reset}=await load('level1')
  const {half:shown,walls:sameWalls}=await load('here')
  assert(shown===half&&sameWalls===walls,'?level=1 does not select Level 1')
  const {obstacles}=await load('parts')
  const r=.248, step=.125, n=Math.round(half*2/step)+1
  const at=v=>Math.round((v+half)/step), id=(x,z)=>at(x)*n+at(z)
  // Obstacles by the metre they reach into, as there are thousands of them.
  const near=new Map()
  for(const o of obstacles)for(let i=Math.floor(o.x-o.w-r);i<=Math.floor(o.x+o.w+r);i++)for(let j=Math.floor(o.z-o.d-r);j<=Math.floor(o.z+o.d+r);j++){
    const k=i*1000+j
    near.has(k)?near.get(k).push(o):near.set(k,[o])
  }
  const free=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<=half-r&&!near.get(Math.floor(x)*1000+Math.floor(z))?.some(o=>
    !o.off&&Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w),Math.max(0,Math.abs(z-o.z)-o.d))<r)&&!pitAt(x,z)
  const open=new Uint8Array(n*n)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)open[i*n+j]=free(i*step-half,j*step-half)
  const steps=k=>[k+n,k-n,k%n<n-1?k+1:-1,k%n?k-1:-1].filter(to=>to>=0&&to<n*n&&open[to])
  assert(open[id(spawn.x,spawn.z)],'spawn is inside something')
  const far=new Map([[id(spawn.x,spawn.z),0]])
  const spotOf=k=>[Math.floor(k/n)*step-half,k%n*step-half], climbs=(k,to)=>!steep(...spotOf(k),...spotOf(to))
  for(const [k,d] of far)for(const to of steps(k))if(!far.has(to)&&climbs(k,to))far.set(to,d+step)
  // The far corners of the ramps are only reached by way of the shift between storeys.
  const beyond=(x,z)=>ramps.some(r=>x>r.x&&x<r.x+12&&(r.up?z>r.z+2.5&&z<r.z+5:z>r.z&&z<r.z+2.5))
  // Everywhere there is floor to stand on, one can walk to and back out of.
  let shut=0, floor=0
  for(let k=0;k<n*n;k++)if(open[k]){floor++;if(!far.has(k)&&!beyond(Math.floor(k/n)*step-half,k%n*step-half))shut++}
  assert(shut/floor<.01,`${(shut/floor*100).toFixed(1)}% of the floor is closed off`)
  const [i0,j0,i1,j1]=areas.trails
  for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){
    const x=i*4+2-core, z=j*4+2-core
    assert([0,.4,-.4,.8,-.8].some(a=>[0,.4,-.4,.8,-.8].some(b=>far.has(id(x+a,z+b)))),`corridor ${i},${j} is unreachable`)
  }
  assert.equal(lined.length,2)
  assert.equal(new Set(places.map(p=>p.scene.id)).size,places.length)
  for(const p of places){
    const [a,b,c,d]=p.area
    let inside=0
    for(let x=a*4-core+.5;x<c*4-core;x+=.5)for(let z=b*4-core+.5;z<d*4-core;z+=.5)inside+=sceneAt(x,z)===p&&far.has(id(x,z))
    // The districts of the outer land are mostly taken up by their landmarks.
    assert(inside>=(p.scene.build||(c-a)*(d-b)<=200?Math.min(4,(c-a)*(d-b))*4:500),`only ${inside} spots to stand in ${p.scene.id}`)
  }
  const out=far.get(id(exit.x+exit.nx*.7,exit.z))
  assert(out>150,'the exit is unreachable or too close: '+out)
  assert(haunts.length>40&&!moving.length)
  const crates=movers.filter(m=>obstacles.some(o=>o.x===m.x&&o.z===m.z&&o.w===.525))
  assert.equal(crates.length,14)
  // Only now: with a document present, the map would try to paint its signs.
  globalThis.document={documentElement:{lang:'en'}}
  const {items}=await load('items')
  assert(finds.length<=10&&new Set(finds.map(f=>f.id)).size===finds.length)
  for(const f of finds){
    let near=false
    for(let a=0;a<6.28;a+=.1)near||=far.has(id(f.x+1.2*Math.cos(a),f.z+1.2*Math.sin(a)))&&[.25,.5,.75].every(k=>!blocked(f.x+1.2*k*Math.cos(a),1,f.z+1.2*k*Math.sin(a)))
    assert(near&&items[f.id]&&!blocked(f.x,1,f.z),f.id+' is out of reach')
  }
  // Crates come and go, but only behind one's back, and take their obstacle along.
  let gone=0
  for(const m of crates){
    const spot=obstacles.find(o=>o.x===m.x&&o.z===m.z), box={visible:true}, me={x:m.x,z:m.z+6}
    assert(spot,'a crate without an obstacle')
    for(let k=0;k<40;k++){
      const before=box.visible
      m.update({children:[box]},0,me,{...me,yaw:0,pitch:0,half:.6},1/60)
      assert.equal(box.visible,before,'a crate changed while in view')
      m.update({children:[box]},0,me,{...me,yaw:Math.PI,pitch:0,half:.6},1/60)
      assert.equal(box.visible,!spot.off)
      gone+=!box.visible
    }
    spot.off=false
  }
  assert(gone>crates.length*8&&gone<crates.length*32)
  // Each circuit has a lamp for its click to come from.
  for(const g of [0,1])assert(lamps.some(l=>l.group===g&&l.on))
  // Whatever a straight line at eye height reaches must count as seen.
  const {sight}=await load('sight')
  const eyes=sight(), N=half/2
  for(let k=0;k<200;k++){
    // Every fourth one stands exactly on a line between rooms.
    const x=((k*.61803)%1*2-1)*(half-r), z=((k*.75488)%1*2-1)*(half-r-(k%4?0:2))
    const [ex,ez]=k%4?[x,z]:k%8?[x,Math.round(z/4)*4]:[Math.round(x/4)*4,z]
    if(!free(ex,ez))continue
    eyes.from(ex,ez)
    for(let a=0;a<360;a++)for(let d=0;d<100;d+=.09){
      const px=ex+d*Math.cos(a), pz=ez+d*Math.sin(a)
      if(Math.max(Math.abs(px),Math.abs(pz))>=half||[-.07,.07].some(o=>blocked(px+o,1.6,pz)||blocked(px,1.6,pz+o)))break
      assert(eyes.seen[Math.floor((px+half)/4)*N+Math.floor((pz+half)/4)],`${px},${pz} is left out when seen from ${ex},${ez}`)
    }
  }
  // The rows of light probes stop under the ceiling, and every solid wall separates
  // the probes on its two sides.
  const {barrierMap,cells,origin,pitch,rowHeight,rows}=await load('probes')
  assert(rowHeight(rows-1)<height&&rowHeight(rows-1)>height-.5)
  assert(places.every(p=>p.h<=rowHeight(cells.y-1)+2.1),'a hall reaches above the baked light')
  const mask=barrierMap().image.data
  let guarded=0
  for(const [x0,x1,y0,y1,z0,z1] of walls)if(y1>1&&y0<3.2)for(let v=.25-half;v<half;v+=pitch)for(const axis of [0,1]){
    const [p0,p1,r0,r1]=axis?[z0,z1,x0,x1]:[x0,x1,z0,z1]
    const mid=(p0+p1)/2
    if(p1-p0>.21||Math.abs(mid)>half-.2||v<r0||v>r1)continue
    const line=Math.round((mid-pitch/2-origin.x)/pitch), along=Math.round((v-origin.x)/pitch)
    assert.equal(mask[((axis?line:along)*cells.x+(axis?along:line))*4+axis+(y0?2:0)],255,`light leaks through the wall ${x0},${x1},${z0},${z1}`)
    guarded++
  }
  assert(guarded>500)
  // Blackouts: at most three flashes a second, long enough to matter, and light in between.
  const {blackouts,levels}=await load('flicker')
  // Each switch is heard through the nearest lamp of its circuit, and some circuits have none here.
  const {Soundscape}=await load('audio')
  const ear=Object.assign(Object.create(Soundscape.prototype),{ctx:{state:'running'},muted:false,at:{x:1e3,z:1e3,yaw:0}})
  for(const still of [false,true]){
    let now=0, seed=1, lit=true, dark=0, longest=0, since=0, other=1, apart=0
    const flips=[], rand=()=>(seed=seed*16807%2147483647)/2147483647
    levels.fill(1)
    const run=blackouts(rand,still,(group,level)=>ear.buzz(group,level))
    for(;now<3600;now+=1/120){
      run(1/120)
      assert(levels.every((v,i)=>i===1||v===levels[0]))
      // The storerooms go dark at times of their own, and only by fading.
      assert(Math.abs(levels[1]-other)<.034,'the storerooms flash')
      apart+=Math.abs((other=levels[1])-levels[0])>.5
      if(lit!==levels[0]>.5){lit=!lit;flips.push(now);since=now}
      if(!lit){dark+=1/120;longest=Math.max(longest,now-since)}
    }
    for(let i=6;i<flips.length;i++)assert(flips[i]-flips[i-6]>=1,'blackout flashes too fast')
    assert(dark/3600>.08&&dark/3600<.45&&longest>20&&longest<45,`dark for ${dark} s, longest ${longest}`)
    assert(apart/120>60,'the storerooms follow the other lamps')
  }
  // The shifting places of Level 0 must not move anyone here.
  const {warp}=await load('warp'), space=warp()
  for(let x=-40;x<-31.5;x+=.1)assert.equal(space.update({x,y:14},1/60),undefined)
  for(let x=-18;x<27;x+=.1)assert.equal(space.update({x,y:14},1/60),undefined)
  // The floor has no step anywhere on or by the ramps.
  for(let i=1;i<n-1;i++)for(let j=1;j<n-1;j++)if(open[i*n+j])for(const [a,b] of [[1,0],[0,1]])if(open[(i+a)*n+j+b]&&rampAt(i*step-half,j*step-half,1))
    assert(Math.abs(groundAt(i*step-half,j*step-half)-groundAt((i+a)*step-half,(j+b)*step-half))<.05,`a step in the floor at ${i*step-half},${j*step-half}`)
  // Up and down: a walker who keeps going comes out one storey on, at a floor of
  // the same height, and is never set down inside anything.
  const go=route=>{
    const pos={x:route[0][0],y:route[0][1]}
    let moved=0
    for(const [x,z] of route.slice(1))for(let k=0;k<4000;k++){
      const d=Math.hypot(x-pos.x,z-pos.y)
      if(d<.05)break
      pos.x+=(x-pos.x)/d*Math.min(d,.03)
      pos.y+=(z-pos.y)/d*Math.min(d,.03)
      const was=groundAt(pos.x,pos.y)
      if(space.update(pos,1/60)!==undefined){
        moved++
        assert(Math.abs(Math.abs(was-groundAt(pos.x,pos.y))-4)<1e-6,'the storeys do not meet')
        break
      }
      assert(free(pos.x,pos.y),`walked into something at ${pos.x},${pos.y}`)
    }
    assert(free(pos.x,pos.y),`set down inside something at ${pos.x},${pos.y}`)
    return [pos,moved]
  }
  const [a,b]=ramps, storey=()=>Number(places.find(p=>p.scene.id==='up').scene.en.match(/\d+/)[0])
  space.reset()
  assert.equal(storey(),1997)
  for(const [from,to,by] of [
    [[[a.x-1,a.z+1.25],[a.x+11,a.z+1.25],[a.x+11,a.z+4.9]],[[b.x+6,b.z+3.75],[b.x+1,b.z+3.75],[b.x+1,b.z+6.5],[b.x+13,b.z+6.5]],1],
    [[[b.x+13,b.z+6.5],[b.x+1,b.z+6.5],[b.x+1,b.z+3.75],[b.x+11,b.z+3.75],[b.x+11,b.z+.4]],[[a.x+6,a.z+1.25],[a.x-1,a.z+1.25]],-1]
  ])for(let turn=0;turn<2;turn++){
    const was=storey(), [pos,moved]=go(from)
    assert.equal(moved,1,'the ramp leads nowhere')
    assert.equal(storey(),was+by)
    // The new storey is named at once.
    assert.equal(sceneAt(pos.x,pos.y).scene.id,by>0?'down':'up')
    for(let k=0;k<60;k++)space.update(pos,1/60)
    assert.equal(go([[pos.x,pos.y],...to])[1],0)
  }
  // On the last storey the way up is a door to the top.
  reset()
  passage(a.x+11,a.z+4).move({x:0,y:0})
  assert('blink' in passage(a.x+11,a.z+4)===true)
  passage(a.x+11,a.z+4).move({x:0,y:0})
  assert.equal(storey(),1999)
  assert.equal(passage(a.x+11,a.z+2.1).href,'level=1&top')
  // Every aisle of lockers is reached, looks the same and lets go again.
  reset()
  const ends=new Set()
  for(let k=0;k<aisles.n;k++)for(const [from,to] of [[39.99,40.01],[40.01,39.99]]){
    const z=aisles.z+3*k, pos={x:to,y:z}
    reset()
    assert.equal(passage(from,z),undefined)
    passage(to,z).move(pos)
    assert(free(pos.x,pos.y)&&pos.y!==z&&passage(pos.x,pos.y)===undefined)
    if(to>40)ends.add(pos.y)
  }
  assert.equal(ends.size,aisles.n)
  // The drive holds a walker back once, throws them ahead once, and lets go.
  for(const z of [drive.z0+.3,-3,drive.z1-.3]){
    space.reset()
    const pos={x:-24,y:z}, jumps=[]
    for(let k=0;k<3000&&pos.x<6;k++){
      const x=pos.x+=.03
      space.update(pos,1/60)
      if(Math.abs(pos.x-x)>1)jumps.push(Math.round(pos.x-x))
      assert(free(pos.x,pos.y),`the drive leads into something at ${pos.x},${pos.y}`)
    }
    assert(pos.x>=6,'the drive never ends')
    assert.deepEqual(jumps,drive.by)
  }
  // One can go round each false puddle, and it does take whoever steps in.
  for(const p of pits){
    assert(pitAt(p.x,p.z))
    // The great shaft has a parapet.
    const out=p.r>2?1.1:.35
    let round=0
    for(let q=0;q<6.28;q+=.2)round+=far.has(id(p.x+(p.r+out)*Math.cos(q),p.z+(p.r+out)*Math.sin(q)))
    assert(round>12,`the puddle at ${p.x},${p.z} blocks the way`)
  }
  console.log('ok: Level 1,',floor,'spots,',(shut/floor*100).toFixed(2)+'% closed off,',out,'m to the exit,',obstacles.length,'obstacles,',lamps.filter(l=>l.on).length+'/'+lamps.length,'lamps on')
}finally{await server.close()}

