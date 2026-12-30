// Starts the game in Chrome for scripts that try things out: const {page,close}=await play('level=1')
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

export async function play(query='',{port=5391,pages=1,size=[1280,720],locale='zh-TW',args=[],setup=async()=>{}}={}){
  const server=await createServer({server:{host:'127.0.0.1',port,strictPort:true,watch:null,hmr:false},logLevel:'error',cacheDir:'node_modules/.vite-play'+port})
  await server.listen()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--force_high_performance_gpu','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',...args]})
  const close=async()=>{
    await browser.close()
    await server.close()
  }
  const problems=[]
  const open=async()=>{
    const page=await (await browser.newContext({viewport:{width:size[0],height:size[1]},locale})).newPage()
    await setup(page)
    page.on('console',m=>m.type()==='error'&&problems.push(m.text().slice(0,300)))
    page.on('pageerror',e=>problems.push(e.message))
    await page.goto(`http://127.0.0.1:${port}/?${query}`)
    await page.waitForFunction(()=>document.body.classList.contains('ready')||document.querySelector('.failed'),null,{timeout:45000})
    if(await page.$('.failed'))throw Error('The game did not start: '+problems)
    return page
  }
  try{
    const all=await Promise.all(Array.from({length:pages},open))
    return {page:all[0],pages:all,problems,close}
  }catch(error){
    await close()
    throw error
  }
}
