// What hunts the walker must get to them round every wall: node scripts/checkhunt.mjs [level]
import assert from 'node:assert/strict'
import { createServer } from 'vite'

globalThis.location={search:process.argv[2]?'?level='+process.argv[2]:''}
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
try{
  const load=name=>server.ssrLoadModule(`/src/${name}.ts`)
  const {haunts,blocked,groundAt,inManila,pitAt}=await load('here')
  const {hunter}=await load('hunt')
  const way=hunter()
  let tried=0, came=0, slowest=0
  for(let i=0;i<haunts.length;i+=Math.ceil(haunts.length/40)){
    const me=haunts[i], from=haunts.find(h=>Math.hypot(h.x-me.x,h.z-me.z)>12&&Math.hypot(h.x-me.x,h.z-me.z)<20)
    if(!from||inManila(me.x,me.z))continue
    tried++
    const it={...from}, t=performance.now(), found=way.seek(it,me)
    slowest=Math.max(slowest,performance.now()-t)
    if(!found)continue
    let walked=0
    while(Math.hypot(it.x-me.x,it.z-me.z)>.6&&walked<60){
      const {x,z}=it
      way.walk(it,.05)
      walked+=.05
      assert(Math.hypot(it.x-x,it.z-z)<=.051,'it jumped')
      assert(!blocked(it.x,groundAt(it.x,it.z)+1.2,it.z),`it is in a wall at ${it.x}, ${it.z}`)
      assert(!pitAt(it.x,it.z)&&!inManila(it.x,it.z),'it went where it must not')
    }
    assert(walked<60,`it got stuck at ${it.x}, ${it.z}`)
    came++
  }
  assert(tried>5&&came>tried*.6,`it reached only ${came} of ${tried}`)
  console.log(`Hunt OK: reached ${came} of ${tried}, slowest search ${slowest.toFixed(1)} ms`)
}finally{await server.close()}
