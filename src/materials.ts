import * as T from 'three'
import { EnvironmentNode, MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu'
import {
  abs, attribute, cross, dFdx, dFdy, dot, fwidth, int, inverseSqrt, normalViewGeometry, positionView, sign, cameraWorldMatrix, clamp, cos, diffuseColor, float, materialEmissive, materialEnvIntensity,
  materialMetalness, materialRoughness, max, mix, normalMap, normalView, normalWorld, normalWorldGeometry,
  pmremTexture, positionViewDirection, positionWorld, pow4, roughness, select, sin, smoothstep, texture, time, transformNormalToView, uniform, uv, vec2, vec3, vec4
} from 'three/tsl'
import { level } from './level'
import { dimTSL, flickerTSL, irradianceTSL } from './probes'
import { grains, scuffMap, surface } from './surface'
import { avatarVisibility } from './avatarShadow'
import { dryCarpet, glimmer, height, redSign, thickCarpet } from './here'
import { sun, sunTSL } from './sun'
import { flashTSL, glintTSL } from './flash'
import { wetTSL } from './mirror'

// Pixels that are drawn smaller than they are shown pick blurred textures. This
// picks them for the size they are shown at: src/optics.ts sets it.
export const sharper=uniform(0)

// Skip PMREM irradiance because RoomLightingModel replaces it with the
// baked probe field on every surface.
class RadianceOnlyEnvironmentNode extends EnvironmentNode {
  setup(builder:any):any{
    const envTex=builder.scene?.environment
    if(!envTex)return null
    const refDir:any=positionViewDirection.negate().reflect(normalView)
    const mixed:any=mix(refDir,normalView,pow4(roughness)).normalize()
    const worldDir=mixed.transformDirection(cameraWorldMatrix)
    builder.context.radiance.addAssign(pmremTexture(envTex,worldDir,roughness).mul(materialEnvIntensity))
    return null
  }
}

// The same soft-edged areas as carpetAt() in layout.ts.
const insideTSL=([x0,x1,z0,z1]:number[],p:any):any=>
  clamp(p.x.sub(x0).min(p.x.negate().add(x1)).min(p.z.sub(z0)).min(p.z.negate().add(z1)).add(.5),0,1)

// The glimmering wall: bright in the middle, gone at the edges, with slow waves
// that never blink. Under reduced motion it only glows.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const glimmerTSL=(p:any):any=>{
  const t:any=still?float(0):time, y=p.y.div(height)
  // Distance from the middle of an upright oval.
  const edge=smoothstep(0,1,vec2(p.z.sub(glimmer.z).div(glimmer.w/2),y.sub(.45).mul(1.7)).length().oneMinus())
  return edge.mul(sin(t.mul(2.1).add(p.y.mul(3.1)).add(p.z.mul(1.7))).mul(.22)
    .add(sin(t.mul(3.7).sub(p.z.mul(6)).add(p.y)).mul(.16)).add(.62))
}

// Slow ripples on standing water, by the slope of a few crossing waves.
const rippleTSL=(p:any):any=>{
  const t:any=still?float(0):time, wave=(x:number,z:number,speed:number):any=>cos(p.x.mul(x).add(p.z.mul(z)).add(t.mul(speed)))
  return transformNormalToView(vec3(wave(5,2,.9).add(wave(-9,6,1.3)).mul(.022),1,wave(3,-6,-.8).add(wave(8,9,1.1)).mul(.022)).normalize())
}

// The grain of a painted part, laid out by layOut() in batch.ts, and its edges:
// they catch the light as if rounded off, and are rubbed paler.
const grainTSL=():any=>{
  const at:any=attribute('grain','vec4').mul(32), look:any=attribute('look','vec4')
  const st:any=at.xy.mul(look.zw.mul(8)).add(vec2(7.31,3.17).mul(look.y)), layer=int(look.x.mul(255).add(.5))
  const map=grains(), fine:any=(texture(map,st) as any).depth(layer).bias(sharper), broad:any=(texture(map,st.mul(vec2(.17,.23))) as any).depth(layer).bias(sharper)
  const width:any=at.zw.mul(.4).min(.007), left:any=at.zw.sub(abs(at.xy))
  const edge:any=smoothstep(vec2(0),width.max(.0001),left).oneMinus().mul(vec2(at.z.greaterThan(.0005).select(1,0),at.w.greaterThan(.0005).select(1,0)))
    .mul(clamp(width.mul(2).div(fwidth(at.xy).max(.00001)),0,1))
  const slope:any=fine.ba.mul(2).sub(1).mul(.55).sub(edge.mul(sign(at.xy)).mul(-.8))
  // The tangents follow from how the layout changes across the screen.
  const n:any=normalViewGeometry, q0:any=dFdx(positionView), q1:any=dFdy(positionView), s0:any=dFdx(at.xy), s1:any=dFdy(at.xy)
  const a:any=cross(q1,n), b:any=cross(n,q0), tangent:any=a.mul(s0.x).add(b.mul(s1.x)), other:any=a.mul(s0.y).add(b.mul(s1.y))
  const even:any=inverseSqrt(dot(tangent,tangent).max(dot(other,other)).max(1e-20))
  return {
    normal:n.add(tangent.mul(slope.x.mul(even))).add(other.mul(slope.y.mul(even))).normalize(),
    shade:fine.r.mul(2).mul(mix(float(.8),1.2,broad.r)).mul(look.y.sub(.5).mul(.16).add(1)).mul(edge.x.max(edge.y).mul(.16).add(1)),
    rough:fine.g.mul(2).sub(1).mul(.45),
    dust:smoothstep(.42,.62,broad.r.add(broad.g.sub(.5).mul(.2)))
  }
}

// Standing water in the middle, carpet that is merely damp round it, and no hard rim.
const soakTSL=():any=>{
  const p:any=positionWorld, t:any=uv().x.add(sin(p.x.mul(15).add(sin(p.z.mul(11)))).mul(sin(p.z.mul(14).add(sin(p.x.mul(9))))).mul(.07))
  return {damp:smoothstep(.5,.93,t).oneMinus(),water:smoothstep(.48,.6,t).oneMinus()}
}

// Green irradiance on the floor of the starting room.
const LIT=2

class RoomLightingModel extends PhysicalLightingModel {
  constructor(private field:T.Data3DTexture,private made:string){super()}
  indirectSpecular(builder:any){
    // Ceiling light reaches the floor from overhead: darken it under the avatar.
    const shade=avatarVisibility(positionWorld).oneMinus().mul(max(0,normalWorld.y)).mul(.62)
    builder.context.iblIrradiance.assign(irradianceTSL(this.field,positionWorld,normalWorld).mul(shade.oneMinus()).mul(dimTSL(positionWorld)))
    if(sun)builder.context.iblIrradiance.addAssign(sunTSL(positionWorld,normalWorld).mul(shade.oneMinus()))
    builder.context.radiance.mulAssign(dimTSL(positionWorld))
    // Reflections were captured in the lit first room. Damp carpet shows them
    // clearly, so match them to the light that falls here, dulled by the pile.
    if(this.made==='floor')builder.context.radiance.mulAssign(clamp(builder.context.iblIrradiance.g.div(LIT),0,1).mul(.4))
    // Elsewhere they take on the colour of the light: red in the red room, gone in the dark.
    else if(this.made==='paint'||this.made==='water'||this.made==='puddle'||this.made==='concrete'||this.made==='slick')builder.context.radiance.mulAssign(clamp(builder.context.iblIrradiance.div(LIT),0,1))
    builder.context.iblIrradiance.addAssign(flashTSL(positionWorld,normalWorld))
    builder.context.radiance.addAssign(glintTSL())
    super.indirectSpecular(builder)
  }
}

class RoomNodeMaterial extends MeshStandardNodeMaterial {
  private finish:string
  private grain:any
  private soak:any
  constructor(source:T.MeshStandardMaterial,private field:T.Data3DTexture,private abrasions:T.Texture,private aggregate:T.Texture){
    super()
    this.finish=source.userData.finish||''
    this.color.copy(source.color)
    this.roughness=source.roughness
    this.metalness=source.metalness
    this.map=source.map
    this.normalMap=source.normalMap
    this.normalScale.copy(source.normalScale)
    this.emissive.copy(source.emissive)
    this.emissiveIntensity=source.emissiveIntensity
    this.side=source.side
    this.vertexColors=source.vertexColors
    this.userData={...source.userData}
    if(this.map)this.colorNode=vec4(uniform(this.color),1).mul(texture(this.map).bias(sharper))
    if(this.normalMap)this.normalNode=normalMap(texture(this.normalMap).bias(sharper),uniform(this.normalScale))
    const picture=source.emissiveMap&&texture(source.emissiveMap).bias(sharper).rgb.mul(source.userData.atlasEmissive?attribute('emissiveGain','float'):float(source.emissiveIntensity))
    if(this.finish==='paint'&&!source.userData.paintEmissive){
      this.grain=grainTSL()
      this.normalNode=this.grain.normal
    }
    if(this.finish==='puddle'){
      this.soak=soakTSL()
      this.transparent=true
      this.depthWrite=false
      this.opacityNode=this.soak.damp.mul(.5).add(this.soak.water.mul(.3))
    }
    // Glass and film; steam thins out towards its edge.
    if(source.transparent&&(!this.finish||this.finish==='steam')){
      this.transparent=true
      this.opacity=source.opacity
      this.depthWrite=source.depthWrite
      if(this.finish==='steam')this.opacityNode=abs(dot(normalView,positionViewDirection)).pow(2.5).mul(source.opacity)
    }
    if(this.finish==='water'||this.finish==='puddle')this.normalNode=rippleTSL(positionWorld)
    const glow:any=picture?picture:source.userData.paintEmissive?diffuseColor.rgb.mul(attribute('emissiveGain','float')):this.finish==='flicker'?materialEmissive.mul(level?flickerTSL(positionWorld).pow(2):flickerTSL(positionWorld)):this.finish==='glimmer'?materialEmissive.mul(glimmerTSL(positionWorld)):this.finish==='sky'?materialEmissive.mul(attribute('color','vec3')):materialEmissive
    this.emissiveNode=glow.mul(dimTSL(positionWorld))
  }
  customProgramCacheKey(){return super.customProgramCacheKey()+'|'+this.finish+!!this.userData.paintEmissive+!!this.userData.atlasEmissive}
  setupEnvironment(builder:any){return builder.scene?.environment?new RadianceOnlyEnvironmentNode():null}
  setupLightingModel(){return new RoomLightingModel(this.field,this.finish)}
  setupVariants(builder:any){
    const painted=this.finish==='paint'
    const rough=(painted?uv().x:materialRoughness).toVar()
    const metal=(painted?uv().y:materialMetalness).toVar()
    if(this.finish==='sky')diffuseColor.rgb.assign(vec3(0))
    else if(!painted&&this.finish!=='flicker'&&this.finish!=='water'&&!this.soak){
      // Blurred mips give soft stains, at unrelated scales to hide the repeat.
      const n=abs(normalWorldGeometry),p=positionWorld
      const st=select(n.y.greaterThan(.62),p.xz,select(n.x.greaterThan(.7),p.zy,p.xy)).toVar()
      const broad=texture(this.aggregate,st.mul(vec2(.043,.031))).level(float(5)).g
      const middle=texture(this.aggregate,st.mul(.137).add(.37)).level(float(4)).g
      const marks=texture(this.abrasions,st.mul(this.finish==='floor'?.21:.13)).bias(sharper).r
      const stain=smoothstep(.095,.121,broad.mul(.65).add(middle.mul(.35)))
      const floor=this.finish==='floor'
      // Wallpaper is grubby along the floor. In the texture this came back at every repeat up a high wall.
      if(this.finish==='paper'||this.finish==='glimmer')
        diffuseColor.rgb.assign(mix(diffuseColor.rgb,vec3(.074,.044,.007),smoothstep(-.1,.6,p.y).oneMinus().mul(.54)))
      const wet=floor?insideTSL(dryCarpet,p).oneMinus().toVar():float(1)
      diffuseColor.rgb.mulAssign(mix(floor?mix(float(.8),.42,wet):float(.82),1.08,stain))
      if(floor){
        // Deeper pile: coarse tufts with dark gaps between them.
        const near=clamp(float(10).sub(p.xz.sub(vec2(redSign.x,redSign.z)).length()).div(6),0,1)
        const tuft=smoothstep(.22,.4,texture(this.map!,p.xz.mul(.11)).bias(sharper).g)
        diffuseColor.rgb.mulAssign(mix(float(1),mix(float(.5),1.12,tuft),insideTSL(thickCarpet,p).max(near)))
      }
      diffuseColor.rgb.mulAssign(mix(float(1),marks,this.finish==='floor'?.4:.14))
      // The carpet's stains are soaked, the rest only damp.
      rough.assign(floor?mix(mix(float(.85),.36,wet),mix(float(.95),.8,wet),stain):clamp(rough.sub(stain.oneMinus().mul(.12)),.3,.98))
    }
    if(this.finish==='slick'){
      // Water shows what is above it: src/optics.ts draws that in afterwards.
      const wet:any=wetTSL(positionWorld)
      diffuseColor.rgb.mulAssign(mix(float(1),.36,wet.y).mul(mix(float(1),.42,wet.x)))
      rough.assign(mix(mix(rough,.4,wet.y),.9,wet.x))
    }
    if(this.soak)rough.assign(mix(float(.95),.05,this.soak.water))
    if(this.grain){
      // Glass, puddles and holes keep clean; elsewhere dust settles on top.
      const plain=smoothstep(.1,.26,rough).toVar(), lit=smoothstep(.0015,.006,diffuseColor.r.max(diffuseColor.g))
      const dust=smoothstep(.7,.95,normalWorldGeometry.y).mul(this.grain.dust.mul(.2).add(.05)).mul(plain).mul(lit).toVar()
      diffuseColor.rgb.mulAssign(mix(float(1),this.grain.shade,plain))
      diffuseColor.rgb.assign(mix(diffuseColor.rgb,vec3(.42,.37,.25),dust))
      rough.assign(clamp(rough.add(this.grain.rough.mul(plain)).add(dust),.04,1))
    }
    this.roughnessNode=rough
    this.metalnessNode=metal
    super.setupVariants(builder)
  }
}

// One lit version of each material, so the shader is put together only once.
const made=new Map<T.Material,RoomNodeMaterial>()
export function lightMaterials(model:T.Group,field:T.Data3DTexture){
  const abrasions=scuffMap(),aggregate=surface('asphalt_02')
  model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const own=made.get(o.material)??new RoomNodeMaterial(o.material,field,abrasions,aggregate)
    made.set(o.material,own)
    o.material=own
  })
}
