import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'

// npm run bake -- <rays> <level: 0, 1 or top>
const [,,rays='',level='0']=process.argv
const server = await createServer({ server: {host:'127.0.0.1',port:5389, strictPort:true, watch:null, hmr:false} })
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome',headless:true, args:['--enable-gpu','--force_high_performance_gpu']})
  const page=await browser.newPage({acceptDownloads:true})
  page.on('console', message=>console.log(message.text()))
  const done=new Promise((resolve,reject)=>{
    page.once('pageerror', reject)
    page.once('download', resolve)
    page.once('crash',()=>reject(new Error('GPU bake page crashed')))
  })
  await page.goto('http://127.0.0.1:5389/scripts/bake.html?rays='+rays+'&level='+(level==='top'?'1&top':level))
  const download=await done
  await download.saveAs(resolve({1:'public/roomlight1.bin',top:'public/roomlight1top.bin'}[level]??'public/roomlight.bin'))
} finally {
  await browser?.close()
  await server.close()
}
