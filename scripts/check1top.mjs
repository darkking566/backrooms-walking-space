// The open top of Level 1: nobody can be shut in, and the only ways off it are
// the two doors and the gaps in the parapet.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

globalThis.location={search:'?level=1&top'}
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
try{
  const load=name=>server.ssrLoadModule(`/src/${name}.ts`)
  const {deck,half,spawn,exit,finds,passage,pitAt,places,sceneAt}=await load('roof')
  assert.equal((await load('here')).pitAt,pitAt,'?level=1&top does not select the top')
  const {obstacles}=await load('parts')
  const r=.248, step=.125, n=Math.round(half*2/step)+1, at=v=>Math.round((v+half)/step)
  const free=(x,z)=>!obstacles.some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w),Math.max(0,Math.abs(z-o.z)-o.d))<r)
  assert(free(spawn.x,spawn.z)&&!passage(spawn.x,spawn.z)&&!pitAt(spawn.x,spawn.z))
  const far=new Set([at(spawn.x)*n+at(spawn.z)]), falls=[], doors=[]
  for(const k of far){
    const x=Math.floor(k/n)*step-half, z=k%n*step-half
    if(pitAt(x,z)){falls.push([x,z]);continue}
    if(passage(x,z)){doors.push([x,z]);continue}
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const to=(at(x)+a)*n+at(z)+b
      if(!far.has(to)&&free(x+a*step,z+b*step))far.add(to)
    }
  }
  assert(doors.length,'the way back down is out of reach')
  assert(far.has(at(exit.x-.6)*n+at(exit.z)),'the purple door is out of reach')
  for(const [x,z] of [[0,-1],[9,1],[-1,-11],[1,11]])
    assert(falls.some(p=>x===0||x===9?Math.abs(p[0]-x)<3&&Math.sign(p[1])===z:Math.abs(p[1]-z)<3&&Math.sign(p[0])===x),'a gap is closed')
  for(const [x,z] of falls){
    const p=pitAt(x,z)
    assert(Math.max(Math.abs(p.x),Math.abs(p.z))-p.r+.3>deck+.2,'falls through the deck')
  }
  let shut=0, floor=0
  for(let x=.5-deck;x<deck;x+=.5)for(let z=.5-deck;z<deck;z+=.5)if(free(x,z)){floor++;if(!far.has(at(x)*n+at(z)))shut++}
  assert(shut/floor<.01,shut+' spots are closed off')
  for(const p of places)assert(sceneAt((p.area[0]+.5)*4-half,(p.area[1]+.5)*4-half)===p||p.scene.id==='top')
  for(const f of finds)assert([...Array(63).keys()].some(a=>far.has(at(f.x+1.2*Math.cos(a/10))*n+at(f.z+1.2*Math.sin(a/10)))),f.id+' is out of reach')
  console.log('ok: the top of Level 1,',floor,'spots,',shut,'closed off')
}finally{await server.close()}
