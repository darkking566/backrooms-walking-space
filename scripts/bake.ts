import * as T from 'three'
import { BVHShaderGLSL as glsl, MeshBVH, MeshBVHUniformStruct, FloatVertexAttributeTexture, SAH } from 'three-mesh-bvh'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { batchScene } from '../src/batch'
import { cells, origin, packProbes, pitch, rowHeight, rows as lowRows } from '../src/probes'
import { sun, sunDir } from '../src/sun'
import { loadSurfaces } from '../src/surface'
import { blocked, groundAt, height, inManila, sceneAt } from '../src/here'
import { level, top } from '../src/level'

// Offline diffuse transport from the ceiling panels through the rooms.
function geometryOf(group:T.Group) {
  const positions:number[]=[], finishes:number[]=[]
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!
  ctx.imageSmoothingQuality='high'
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const p=new T.Vector3(),q=new T.Vector3(),albedo=new T.Color(), tint=new T.Color()
  group.traverse(mesh=>{
    if(!(mesh instanceof T.Mesh) || mesh instanceof T.InstancedMesh) return
    const mat=mesh.material as T.MeshStandardMaterial
    if(mat.transparent||mat.alphaTest||!mat.color)return
    const map=mat.map?.image as CanvasImageSource
    tint.copy(mat.color)
    // Pictures that share one sheet: the colour comes from each one's own spot on it.
    const sheet=map&&mat.userData.atlasEmissive!==undefined&&(ctx.drawImage(map,0,0,256,256),ctx.getImageData(0,0,256,256).data)
    if(map&&!sheet){
      ctx.drawImage(map,0,0,1,1)
      const px=ctx.getImageData(0,0,1,1).data
      tint.multiply(new T.Color().setRGB(px[0]/255,px[1]/255,px[2]/255,T.SRGBColorSpace))
    }
    const glow=mat.emissive?.getHex()?mat.emissiveIntensity:0
    // A negative gain marks failing lamps, whose light is stored apart.
    const sign=mat.userData.finish==='flicker'?-1:1
    const painted=mat.userData.finish==='paint'
    if(!painted)tint.multiplyScalar(1-.52*(mat.metalness||0))
    const g=mesh.geometry, pos=g.attributes.position,col=g.attributes.color
    const ix=g.index
    const n=ix?.count??pos.count
    for(let k=0;k<n;k+=3) {
      const j=ix?.getX(k)??k
      // The sky is told apart by a gain no lamp has: the sun shines through it.
      const em=sign*glow*(g.attributes.emissiveGain?.getX(j)??1)+(mat.userData.finish==='sky'?1000:0)
      a.fromBufferAttribute(pos,j)
      b.fromBufferAttribute(pos,ix?.getX(k+1)??k+1)
      c.fromBufferAttribute(pos,ix?.getX(k+2)??k+2)
      if(p.subVectors(b,a).cross(q.subVectors(c,a)).lengthSq()<(em ? .0000003 : .000016)) continue
      albedo.copy(tint)
      if(sheet){
        const st=g.attributes.uv, l=ix?.getX(k+1)??k+1, m=ix?.getX(k+2)??k+2
        const at=4*(Math.min(255,Math.floor((1-(st.getY(j)+st.getY(l)+st.getY(m))/3)*256))*256+Math.min(255,Math.floor((st.getX(j)+st.getX(l)+st.getX(m))/3*256)))
        albedo.multiply(new T.Color().setRGB(sheet[at]/255,sheet[at+1]/255,sheet[at+2]/255,T.SRGBColorSpace))
      }
      if(painted)albedo.multiplyScalar(1-.052*g.attributes.uv.getY(j))
      if(col)albedo.multiply(new T.Color().fromBufferAttribute(col,j))
      positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
      for(let i=0;i<3;i++)finishes.push(albedo.r,albedo.g,albedo.b,em)
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const paint=new FloatVertexAttributeTexture()
  paint.updateFrom(new T.Float32BufferAttribute(finishes,4))
  const bvh=new MeshBVHUniformStruct()
  bvh.updateFrom(new MeshBVH(geo,{strategy:SAH,targetLeafSize:5,maxDepth:45}))
  console.log('Baking '+positions.length/9+' triangles')
  return {bvh,paint}
}

// npm run bake -- 256 gives a quick, grainy preview.
const rays=Number(new URLSearchParams(location.search).get('rays'))||2048
const rows=512
const pathTrace=/*glsl*/`
  precision highp usampler2D;
  precision highp isampler2D;
  ${glsl.common_functions}
  ${glsl.bvh_struct_definitions}
  ${glsl.bvh_ray_functions}
  uniform BVH sceneBVH;
  uniform sampler2D swatches;
  uniform vec3 origin, cells;
  uniform vec3 sunDir, sunLight;
  uniform vec4 sunArea;
  uniform vec2 sunOpen;
  uniform float pitch, firstRow, rowY[${cells.y}];
  uniform sampler2D directions;
  float seed;
  float rng() {
    seed=fract(seed*.1031+17.071);
    seed*=seed+33.33;
    seed*=seed+seed;
    return fract(seed);
  }
  vec4 trace(vec3 pos,vec3 dir) {
    vec3 sum=vec3(0), weight=vec3(1);
    float failing=0.;
    uvec4 ids=uvec4(0);
    vec3 n=vec3(0),uv=vec3(0);
    float side=0.,dist=0.;
    for(int bounce=0;bounce<=5;bounce++) {
      bool hit=bvhIntersectFirstHit(sceneBVH,pos,dir,ids,n,uv,side,dist);
      if(!hit)break;
      if(bounce==0 && side<0. && dist<.31) return vec4(-1);
      pos+=dir*dist+n*.001;
      vec4 finish=texelFetch1D(swatches,ids.x);
      // Over the courtyard the sky gives more light than it shows.
      if(finish.a>900.)finish.a=(finish.a-1000.)*${sun?.open?'2.6':'1.'};
      sum+=weight*finish.rgb*max(0.,finish.a);
      failing+=weight.g*finish.g*max(0.,-finish.a);
      weight*=min(finish.rgb,vec3(.84));
      vec3 surf=n;
      if(sunLight.g>0. && dot(n,sunDir)>0. && pos.x>sunArea.x && pos.x<sunArea.y && pos.z>sunArea.z && pos.z<sunArea.w) {
        uvec4 id2=uvec4(0);
        vec3 n2=vec3(0),uv2=vec3(0);
        float side2=0.,dist2=0.;
        bool shut=bvhIntersectFirstHit(sceneBVH,pos,sunDir,id2,n2,uv2,side2,dist2);
        if(!shut||texelFetch1D(swatches,id2.x).a>900.)sum+=weight*sunLight*dot(n,sunDir)*.31831*(pos.z>sunOpen.x&&pos.x<0.?sunOpen.y:1.);
      }
      if(bounce==5) break;
      float y=rng()*2.-1., phi=rng()*6.2831853;
      vec2 xz=vec2(cos(phi),sin(phi))*sqrt(1.-y*y);
      dir=normalize(surf+vec3(xz.x,y,xz.y));
    }
    return vec4(sum,failing);
  }
  void main() {
    float k=firstRow+floor(gl_FragCoord.y);
    vec3 grid=vec3(mod(k,cells.x),mod(floor(k/cells.x),cells.y),floor(k/(cells.x*cells.y)));
    vec3 pos=vec3(origin.x+grid.x*pitch,rowY[int(grid.y+.5)],origin.z+grid.z*pitch);
    vec3 dir=texelFetch(directions,ivec2(int(gl_FragCoord.x),0),0).xyz;
    float a=mod(k,61.)*.10300516, c=cos(a), s=sin(a);
    dir.xz=vec2(dir.x*c-dir.z*s,dir.x*s+dir.z*c);
    seed=fract(sin(dot(gl_FragCoord.xy,vec2(31.3,1.24)))*689.43);
    gl_FragColor=trace(pos,dir);
  }`

// Six clamped cosine lobes, packed as adjacent slabs on X for trilinear sampling.
function integrate(batch:Float32Array, first:number, dir:Float32Array, dst:Uint16Array) {
  const sum=new Float64Array(24), failing=new Float64Array(6)
  for(let r=0;r<rows;r++){
    // Each probe looks along directions of its own, so that what one misses the next one finds.
    const a=(first+r)%61*.10300516, c=Math.cos(a), t=Math.sin(a), d3=[0,0,0]
    sum.fill(0)
    failing.fill(0)
    for(let s=0;s<rays;s++){
      const i=(r*rays+s)*4
      if(batch[i]<0)continue
      d3[0]=dir[s*4]*c-dir[s*4+2]*t
      d3[1]=dir[s*4+1]
      d3[2]=dir[s*4]*t+dir[s*4+2]*c
      for(let axis=0;axis<3;axis++){
        const d=d3[axis],w=Math.abs(d)
        const k=(axis*2+(d<0?1:0))*4
        for(let j=0;j<3;j++) sum[k+j]+=w*batch[i+j]
        sum[k+3]+=w
        failing[k/4]+=w*batch[i+3]
      }
    }
    const index=first+r, x=index%cells.x
    for(let lobe=0;lobe<6;lobe++){
      const count=sum[lobe*4+3]
      const off=((index-x)*6+cells.x*lobe+x)*4
      for(let j=0;j<3;j++) {
        const v=count>1?sum[lobe*4+j]/count:.06
        if(!Number.isFinite(v))throw Error('Invalid irradiance')
        dst[off+j]=T.DataUtils.toHalfFloat(v)
      }
      dst[off+3]=T.DataUtils.toHalfFloat(count>1?failing[lobe]/count:0)
    }
  }
}

// Small lamps are found by few rays, so the light comes out blotchy in the
// Manila Room and in the landmarks. Average it over neighbours in the same room.
function smooth(data:Uint16Array){
  // Under a ramp it is dark. Its surface must not be blended with that.
  if(level)for(let k=0;k<cells.z;k++)for(let i=0;i<cells.x;i++){
    const ground=groundAt(origin.x+i*pitch,origin.z+k*pitch)
    let y=0
    while(rowHeight(y)<ground+.1)y++
    for(let lobe=0;lobe<6;lobe++)for(let c=0;c<4;c++)for(let q=0;q<y;q++){
      const at=(row:number)=>((k*cells.y+row)*cells.x*6+lobe*cells.x+i)*4+c
      data[at(q)]=data[at(y)]
    }
  }
  const from=Float32Array.from(data,v=>T.DataUtils.fromHalfFloat(v))
  const rooms=Array.from({length:cells.x*cells.z},(_,n)=>{
    const x=origin.x+n%cells.x*pitch, z=origin.z+Math.floor(n/cells.x)*pitch, p=sceneAt(x,z)
    // Thick columns and the like stay out of it.
    // In the outer land of Level 1 a whole district is one place, with walls in it.
    const plain=level&&!top&&Math.max(Math.abs(x),Math.abs(z))>48&&p&&!('build' in p.scene)
    return inManila(x,z)?'manila':p&&!blocked(x,1,z)?plain?Math.floor(x/4)+','+Math.floor(z/4):p:undefined
  })
  for(let k=0;k<cells.z;k++)for(let i=0;i<cells.x;i++){
    const room=rooms[k*cells.x+i], x=origin.x+i*pitch, z=origin.z+k*pitch
    // The old halls of Level 1 are no rooms: there only those are taken that no wall is between.
    const open=!room&&level&&!top&&!blocked(x,1,z), reach=2
    const inside=(a:number,b:number)=>open?a>=0&&b>=0&&a<cells.x&&b<cells.z&&!rooms[b*cells.x+a]&&!blocked(origin.x+a*pitch,1,origin.z+b*pitch)&&[.25,.5,.75].every(q=>!blocked(x+(a-i)*pitch*q,1,z+(b-k)*pitch*q)):rooms[b*cells.x+a]===room
    if(!room&&!open)continue
    const near:[number,number][]=[]
    for(let dk=-reach;dk<=reach;dk++)for(let di=-reach;di<=reach;di++)if(inside(i+di,k+dk))near.push([di,dk])
    for(let y=0;y<cells.y;y++)for(let lobe=0;lobe<6;lobe++)for(let c=0;c<4;c++){
      let sum=0
      for(const [di,dk] of near)sum+=from[(((k+dk)*cells.y+y)*cells.x*6+lobe*cells.x+i+di)*4+c]
      data[((k*cells.y+y)*cells.x*6+lobe*cells.x+i)*4+c]=T.DataUtils.toHalfFloat(sum/near.length)
    }
  }
}

async function bake() {
  const renderer=new T.WebGLRenderer()
  const gl=renderer.getContext()
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  console.log(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'WebGL2')
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    throw new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '))
  }
  await loadSurfaces(async()=>new T.Texture())
  const {buildModel}=top?await import('../src/roofModel'):level?await import('../src/model1'):await import('../src/model')
  const {bvh,paint}=geometryOf(await batchScene(buildModel()))
  const dir=new Float32Array(rays*4)
  for(let i=0;i<rays;i++){
    const az=i*2.39996323
    const y=1-(i+.5)*2/rays
    const r=Math.sqrt(1-y*y)
    dir.set([Math.cos(az)*r,y,Math.sin(az)*r,0],i*4)
  }
  const directions=new T.DataTexture(dir,rays,1,T.RGBAFormat,T.FloatType)
  directions.needsUpdate=true
  const firstRow={value:0}
  const shader=new T.ShaderMaterial({
    uniforms:{
      sceneBVH:{value:bvh},swatches:{value:paint},origin:{value:origin},cells:{value:cells},pitch:{value:pitch},
      directions:{value:directions},firstRow,sunDir:{value:sunDir},sunLight:{value:new T.Vector3(...sun?.light??[0,0,0])},sunArea:{value:new T.Vector4(...sun?.area??[0,0,0,0])},sunOpen:{value:new T.Vector2(...sun?.open??[1e6,1])},rowY:{value:Array.from({length:cells.y},(_,k)=>rowHeight(k))}
    },
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:pathTrace
  })
  const quad=new FullScreenQuad(shader)
  const rt=new T.WebGLRenderTarget(rays,rows,{type:T.FloatType,depthBuffer:false})
  const buf=new Float32Array(rows*rays*4)
  const count=cells.x*cells.y*cells.z
  const data=new Uint16Array(count*24)
  renderer.setRenderTarget(rt)
  for(let i=0;i<count;i+=rows) {
    // The upper rows only matter inside the high halls.
    const y=Math.floor(i/cells.x)%cells.y
    if(y>=lowRows&&!Array.from({length:rows},(_,r)=>i+r).some(n=>{
      const p=sceneAt(origin.x+n%cells.x*pitch,origin.z+Math.floor(n/(cells.x*cells.y))*pitch)
      return Math.floor(n/cells.x)%cells.y<lowRows||p&&p.h>(level?4:height)
    }))continue
    firstRow.value=i
    quad.render(renderer)
    await renderer.readRenderTargetPixelsAsync(rt,0,0,rays,rows,buf)
    integrate(buf,i,dir,data)
    if(i%(rows*64)===0)console.log('slice',i/rows,'/',count/rows)
  }
  if(!data.some((v,i)=>i%4!==3 && v>0))throw Error('All probes are black')
  smooth(data)
  // The grain of the tracing is coarser than these bits; without them it packs well.
  const plain=level&&!top
  if(!plain)for(let i=0;i<data.length;i++)data[i]=Math.min(0x7bff,data[i]+8)&0xfff0
  const packed=new Response(new Blob([plain?packProbes(data):data.buffer]).stream().pipeThrough(new CompressionStream('gzip')))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(await packed.blob())
  a.download='roomlight.bin'
  a.click()
}
bake().catch(e=>{throw e})
