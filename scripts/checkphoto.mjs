// The camera's sums: an exposure must come out as metered, whatever the mode: node scripts/checkphoto.mjs
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
try{
  const {usual,solve,gain,needed,flashEnergy,framing,tidy,lenses,recipes,controls,kelvin}=await server.ssrLoadModule('/src/photoKit.ts')
  const close=(a,b,by,why)=>assert(Math.abs(a-b)<=by,`${why}: ${a}, not ${b}`)
  for(const mode of ['P','A','S'])for(const ec of [-2,0,2])for(let need=5;need<=11;need++){
    const e=solve({...usual,mode,ec},need)
    close(e.ev,need-ec,.01,`mode ${mode}, scene ${need}, compensation ${ec}`)
    assert(e.N>=lenses.zoom.widest&&e.N<=22&&e.t>=1/8000&&e.t<=30&&e.iso>=100&&e.iso<=usual.isoMax,'out of range: '+JSON.stringify(e))
  }
  const manual={...usual,mode:'M',iso:400,aperture:8,shutter:1/100}
  close(solve(manual,3).ev,solve(manual,11).ev,0,'manual must not follow the meter')
  close(solve(manual,7,1).ev,solve(manual,7).ev-1,1e-9,'bracketing in manual')
  close(solve({...usual,nd:3},7).ev,7,.01,'an ND filter is made up for')
  assert.equal(solve({...usual,mode:'S',shutter:1/2000,flash:'on'},7).t,1/250,'flash sync')
  assert(solve({...usual,flash:'slow',iso:100},0).t>solve({...usual,flash:'on',iso:100},0).t,'slow sync must be slower')
  close(gain(needed(.16/1.08)),1.08,1e-6,'a grey scene keeps the look of the game')
  // The flash lights its subject the same at any distance until it runs out of power.
  const lit=d=>{
    const s={...usual,flash:'on',iso:100}, e=solve(s,5)
    return flashEnergy(s,e,d)/e.t/d**2*gain(e.ev)
  }
  close(lit(1),lit(3),1e-6,'automatic flash')
  assert(lit(60)<lit(3)/4,'a flash must not reach 60 m')
  for(const aspect of ['3:2','1:1','2.39:1','9:16'])for(const screen of [.5,1,1.78]){
    const f=framing({...usual,aspect},screen), [w,h]=aspect.split(':').map(Number)
    close(f.x*screen/f.y,w/h,1e-6,'aspect '+aspect)
    assert(f.x<=1&&f.y<=1)
  }
  assert.deepEqual(tidy(null),usual)
  assert.deepEqual(tidy({lens:'none',focal:'x',ec:99,shutter:NaN,steady:1}),{...usual,ec:5})
  for(const k of Object.keys(usual))assert(controls.has(k),'no control for '+k)
  for(const [id,{set}] of Object.entries(recipes))assert.deepEqual(tidy({...usual,...set}),{...usual,...set},'recipe '+id)
  assert(kelvin(2800)[0]>kelvin(5500)[0]&&kelvin(9000)[2]>kelvin(5500)[2],'colour temperature')
  console.log(`Camera OK: ${controls.size} settings, ${Object.keys(lenses).length} lenses, ${Object.keys(recipes).length} recipes`)
}finally{await server.close()}
