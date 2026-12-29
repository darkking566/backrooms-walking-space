import * as T from 'three'
import { CubeRenderTarget, PMREMGenerator, type WebGPURenderer } from 'three/webgpu'
import { gpuReady, uploadCanvases } from './startup'
import { spawn } from './here'
import { level, top } from './level'

// Use the final reflection shader during the probe capture too. The empty
// target contributes no light until the rooms have been filtered into it.
// Three r187 filters the 384px faces to a 256px PMREM ending at 8px.
function reflectionTarget() {
  const target=new CubeRenderTarget(256,{
    type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,
    colorSpace:T.LinearSRGBColorSpace,depthBuffer:false,generateMipmaps:false
  })
  target.texture.isPMREMTexture=true
  target.texture.mipmapsAutoUpdate=false
  const levels:T.CompressedTextureMipmap[]=[]
  for(let size=target.width;size>=8;size>>=1){
    levels.push({width:size,height:size} as T.CompressedTextureMipmap)
  }
  target.texture.mipmaps=levels
  return target
}

// Pre-filter the lit rooms themselves for view-dependent reflections.
export async function illuminate(scene:T.Scene,renderer:WebGPURenderer,progress:(step:number)=>void){
  scene.fog=new T.FogExp2(new T.Color(...(top?[.86,.9,.94]:level?[.12,.13,.135]:[.3,.24,.115]) as [number,number,number]),top?.0015:.016)
  const filter=new PMREMGenerator(renderer)
  const cube=new CubeRenderTarget(384,{type:T.HalfFloatType})
  const capture=new T.CubeCamera(.05,top?200:60,cube)
  capture.position.set(spawn.x,1.57,spawn.z)
  const radiance=reflectionTarget()
  renderer.initRenderTarget(radiance)
  scene.environment=radiance.texture
  scene.environmentIntensity=0
  renderer.setRenderTarget(cube)
  progress(0)
  await filter.compileCubemapShader()
  const compiled=renderer.compileAsync(scene,capture.children[0] as T.Camera)
  renderer.setRenderTarget(null)
  await Promise.all([compiled,uploadCanvases(renderer,scene)])
  progress(1)
  capture.update(renderer,scene)
  await gpuReady(renderer)
  progress(2)
  filter.fromCubemap(cube.texture,radiance)
  scene.environmentIntensity=.88
  await gpuReady(renderer)
  cube.dispose()
  filter.dispose()
}
