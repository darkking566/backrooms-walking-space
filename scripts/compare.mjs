// Compares ways of filling the screen: GPU time per frame, and how close the picture
// comes to one drawn at twice the size. node scripts/compare.mjs <folder for pictures> <query>
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { writeFile } from 'node:fs/promises'

const [,,out,query='',port='5390']=process.argv
const W=1920, H=1080
const modes={native:[1,1],stretched:[.6,.6],upscaled:[.6,1],truth:[2,2]}
const server=await createServer({server:{host:'127.0.0.1',port:+port,strictPort:true,watch:null,hmr:false},logLevel:'error',cacheDir:'node_modules/.vite-compare'+port})
await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--force_high_performance_gpu']})
try{
  const page=await browser.newPage({viewport:{width:W,height:H}})
  page.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),!m.text().includes('TempNode')&&m.text().slice(0,400)))
  page.on('pageerror',e=>console.log('pageerror',e.message))
  await page.goto(`http://127.0.0.1:${port}/?${query}`)
  await page.waitForFunction(()=>document.body.classList.contains('ready')||document.querySelector('.failed'),null,{timeout:45000})
  if(await page.$('.failed'))throw Error('The game did not start')
  await page.addStyleTag({content:'body>:not(canvas:first-of-type){display:none!important}'})
  await page.evaluate(()=>{
    window.requestAnimationFrame=()=>0
    const {camera,film,renderer}=window.game, yaw=camera.rotation.y, device=renderer.backend.device
    let t=100
    const rest=()=>new Promise(r=>setTimeout(r,30))
    window.run=async(n,turn)=>{
      for(let i=n-1;i>=0;i--){
        camera.rotation.y=yaw+turn*i
        camera.updateMatrixWorld()
        film.draw(t+=1/60,0)
        if(i%8===0){await device.queue.onSubmittedWorkDone();await rest()}
      }
    }
    window.time=async n=>{
      await device.queue.onSubmittedWorkDone()
      const start=performance.now()
      for(let i=0;i<n;i++)film.draw(t+=1/60,0)
      await device.queue.onSubmittedWorkDone()
      return (performance.now()-start)/n
    }
  })
  const set=async(m,k=1)=>{
    await page.evaluate(([w,h,a,b])=>window.game.film.resize(w,h,a,b),[W*k,H*k,...m])
    await page.evaluate(()=>window.run(8,0))
    await page.waitForTimeout(50)
  }
  const shots={}
  for(const [name,m] of Object.entries(modes))for(const move of ['still','turn']){
    await set(m)
    await page.evaluate(turn=>window.run(64,turn),move==='turn'?.012:0)
    shots[name+'-'+move]=await page.screenshot({path:`${out}/${name}-${move}.png`})
  }
  const times={}
  for(let k=0;k<4;k++)for(const [name,m] of Object.entries(modes)){
    if(name==='truth')continue
    // At four times the pixels, or the processor would set the pace.
    await set(m,2)
    ;(times[name]??=[]).push(await page.evaluate(()=>window.time(40)))
  }
  const score=await page.evaluate(async shots=>{
    const read=async b=>{
      const i=await createImageBitmap(await(await fetch('data:image/png;base64,'+b)).blob()), c=new OffscreenCanvas(i.width,i.height).getContext('2d')
      c.drawImage(i,0,0)
      return c.getImageData(0,0,i.width,i.height).data
    }
    const all={}
    for(const k in shots)all[k]=await read(shots[k])
    const result={}
    for(const k in all){
      const a=all[k], b=all['truth-'+k.split('-')[1]]
      let e=0
      for(let i=0;i<a.length;i++)if(i%4<3)e+=(a[i]-b[i])**2
      result[k]=+(10*Math.log10(255**2/(e/(a.length*.75)))).toFixed(2)
    }
    return result
  },Object.fromEntries(Object.entries(shots).map(([k,b])=>[k,b.toString('base64')])))
  const mid=a=>a.sort((x,y)=>x-y)[a.length>>1]
  const report={ms:Object.fromEntries(Object.entries(times).map(([k,a])=>[k,+mid(a).toFixed(2)])),psnr:score}
  console.log(JSON.stringify(report,null,1))
  await writeFile(`${out}/report.json`,JSON.stringify(report))
}finally{
  await browser.close()
  await server.close()
}
