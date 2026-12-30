import * as T from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { level, top } from './level'
import { batchScene, setMaxAtlasSize } from './batch'
import { isMobile } from './device'
import { roomUI, StartupError } from './ui'
import { illuminate } from './illumination'
import { checkTextureSupport, readTexture } from './ktx'
import { loadSurfaces, scuffMap, setScuffMap } from './surface'
import { compressCanvases, prewarmCompression, releaseCompression, releaseUploadedCpuMemory } from './compress'
import { perfMonitor } from './perf'
import { lightMaterials } from './materials'
import { brightness, dimming, loadProbes, syncFlicker } from './probes'
import { optics } from './optics'
import { walker } from './walk'
import { photography } from './photo'
import { dust } from './dust'
import { doorWalls } from './doorWalls'
import { createStage } from './stage'
import { satchel } from './bag'
import { alive } from './alive'
import { together } from './together'
import { blackouts, flickerer, levels, mists } from './flicker'
import { culler } from './sight'
import { castSun } from './sun'
import { pacer } from './pace'
import { yieldPage } from './startup'

const showPerf=new URLSearchParams(location.search).get('perf')==='1'
const ui=roomUI()

async function boot() {
  const canvas=document.querySelector('canvas')!
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.045,top?260:110)
  camera.coordinateSystem=T.WebGPUCoordinateSystem
  ;(camera as unknown as {_reversedDepth:boolean})._reversedDepth=true
  let renderer:WebGPURenderer
  try {
    renderer=new WebGPURenderer({canvas,powerPreference:'high-performance',reversedDepthBuffer:true,trackTimestamp:true})
    await renderer.init()
  } catch(error) {
    throw new StartupError('webgpu', '', error)
  }
  if(!(renderer.backend as {isWebGPUBackend?:boolean}).isWebGPUBackend)throw new StartupError('webgpu')
  // The film pass encodes sRGB itself, so write directly to the swapchain.
  renderer.outputColorSpace=T.LinearSRGBColorSpace
  // Only the avatar casts a real-time shadow.
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  // A lost WebGPU device can leave pending startup work unanswered.
  let lost=false
  renderer.onDeviceLost=()=>{
    lost=true
    ui.fail(new StartupError('lost'))
  }
  checkTextureSupport(renderer)
  // Keep the VRM loader, model and tracking code out of mobile startup.
  const avatar=isMobile?undefined:(await import('./avatar')).createAvatar()
  const maxTexDim=(renderer.backend as unknown as {device?:{limits?:{maxTextureDimension2D?:number}}}).device?.limits?.maxTextureDimension2D??4096
  setMaxAtlasSize(isMobile?Math.min(4096,maxTexDim):maxTexDim)
  const compressionReady=prewarmCompression(renderer)
  ui.progress(5)
  const [probes]=await Promise.all([loadProbes(),loadSurfaces(readTexture)])
  ui.progress(25)
  await yieldPage()
  const {buildModel}=top?await import('./roofModel'):level?await import('./model1'):await import('./model')
  const model=await batchScene(buildModel())
  ui.progress(40)
  await compressionReady
  const scuffs=scuffMap()
  await compressCanvases(
    [model],
    scuffs instanceof T.CanvasTexture
      ? [{texture:scuffs,hint:'singleChannel',colorSpace:'linear',apply:setScuffMap}]
      : []
  )
  lightMaterials(model,probes)
  castSun(renderer,model)
  const doors=doorWalls(model,probes,camera)
  // It shares this device, so it needs no second connection to the GPU.
  const [stage,moving]=await Promise.all([
    createStage(document.getElementById('stage') as HTMLCanvasElement,(renderer.backend as unknown as {device:unknown}).device),
    alive(probes,camera)
  ])
  const bag=satchel(camera,probes,stage)
  scene.add(model,doors.group,bag.group,moving.group)
  ui.progress(50)
  await yieldPage()
  await illuminate(scene,renderer,i=>ui.progress(55+7*i))
  await releaseCompression()
  const particles=dust(scene,probes)
  ui.progress(75)
  const film=optics(renderer,camera,scene,probes,avatar)
  if(avatar)avatar.on.loaded=film.warm
  const pace=pacer()
  const perf=perfMonitor(renderer,showPerf,relayout,()=>film.drawn)
  ui.bindPerf(()=>perf.toggle())
  document.getElementById('toggleStats')!.onclick=()=>ui.togglePerf()
  ui.syncPerf(showPerf)
  const photo=photography(renderer,camera,film,avatar)
  const walk=walker(canvas,camera,ui,doors,bag,moving,photo,avatar)
  const friends=isMobile?undefined:together(moving.friends,doors,walk.tread)
  // Up in the open there are no lamps to fail.
  const flick=top?()=>{}:(level?blackouts:flickerer)(Math.random,matchMedia('(prefers-reduced-motion: reduce)').matches,walk.buzz)
  function relayout() {
    pace.reset()
    layout()
  }
  function layout() {
    const vw=window.visualViewport?.width??innerWidth
    const vh=window.visualViewport?.height??innerHeight
    camera.aspect=vw/vh
    camera.fov=camera.aspect<1
      ? T.MathUtils.clamp(68+(1-camera.aspect)*28,67,84)
      : T.MathUtils.clamp(68-(camera.aspect-1)*9,52,67)
    photo.plain=camera.fov
    camera.updateProjectionMatrix()
    const auto=Math.min(isMobile?1.35:1.6,devicePixelRatio,Math.sqrt((isMobile?1250000:3500000)/(vw*vh)))
    const scale=(!isMobile && perf.pixelRatio) || Math.max(Math.min(auto,.7),auto*Math.sqrt(pace.share))
    const most=maxTexDim/Math.max(vw,vh)
    // Fewer pixels than the screen shows are worked back up to it.
    film.resize(vw,vh,Math.min(scale,most),Math.min(Math.max(scale,auto),most))
  }
  const width=innerWidth,height=innerHeight,dpr=devicePixelRatio
  layout()
  // Draw every part once while loading, so none has to be set up when it comes into view.
  model.traverse(o=>{o.frustumCulled=false})
  // Compile the shaders while the loading sign still covers the canvas.
  walk.update(0,0)
  await film.prepare()
  doors.reset()
  bag.loaded()
  moving.loaded()
  model.traverse(o=>{o.frustumCulled=true})
  const still=[model,doors.group,bag.group], cull=top?()=>{}:culler(camera,still)
  // These never move, so their matrices need no working out for each frame.
  for(const o of still)o.updateMatrixWorld=()=>{}
  ui.progress(95)
  // Keep the skinned model's CPU attributes intact.
  avatar?.root.removeFromParent()
  // The avatar still reads the probes on the CPU, so they are not listed here.
  if(isMobile)releaseUploadedCpuMemory(renderer,[scene],[probes])
  renderer.onDeviceLost=()=>{}
  if(lost)return
  if(width!==innerWidth||height!==innerHeight||dpr!==devicePixelRatio)layout()
  window.addEventListener('resize',relayout)
  window.visualViewport?.addEventListener('resize',relayout)
  let prev=performance.now(),elapsed=0,made=0,spent=0,shown=0
  const fog=scene.fog as T.FogExp2, clear=fog.density, lit=fog.color.clone(), mist=level&&!top?mists(Math.random):undefined
  function frame(now:number) {
    const passed=now-prev, dt=Math.max(0,Math.min(passed*.001,.072))
    prev=now
    if(!document.hidden) {
      spent+=passed
      shown++
      // In-between frames take next to no time, so go by the average since the last full one.
      if(!made){
        if((isMobile||!perf.pixelRatio)&&pace.frame(spent/shown))layout()
        spent=shown=0
      }
      elapsed+=dt
      particles(elapsed)
      flick(dt,walk.heldOut())
      syncFlicker()
      // With every lamp out there is nothing for the haze to catch.
      if(mist){
        const thick=mist(dt)
        fog.density=clear+.085*thick
        fog.color.copy(lit).multiplyScalar(levels[0]*(1+.9*thick))
      }
      walk.hunted=perf.hunted
      const speed=walk.update(dt,elapsed)
      photo.aim(dt)
      friends?.(dt,walk.at)
      if(avatar)avatar.light=T.MathUtils.damp(avatar.light,brightness(probes,avatar.root.position.x,avatar.root.position.z,avatar.root.position.y)*dimming(avatar.root.position.y),6,dt)
      film.tape=perf.tape
      perf.begin(now)
      if(made<perf.extraFrames&&film.between(elapsed))made++
      else{
        cull()
        film.draw(elapsed,speed)
        photo.after(dt)
        made=0
      }
      perf.end(now,!made)
    }
    requestAnimationFrame(frame)
  }
  // For scripts that measure or look at the page; not in the built site.
  if(import.meta.env.DEV)Object.assign(window,{game:{renderer,camera,scene,film,walk,photo,perf,relayout}})
  frame(prev)
  ui.progress(100)
  ui.ready()
}
boot().catch(error=>{
  void releaseCompression()
  console.error(error)
  ui.fail(error)
})
