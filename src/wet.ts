// Where water stands on the floor of Level 1, as a sheet of numbers seen from
// above: r is how deep it lies (water from .5 on), g how damp the tyre marks are,
// b how polished the floor is. src/mirror.ts and src/materials.ts draw from it.
export const wetSize=1280
export type Wet=Uint8Array<ArrayBuffer>
const lattice=(i:number,k:number)=>{
  const v=Math.sin(i*127.1+k*311.7)*43758.5453
  return v-Math.floor(v)
}
const noise=(x:number,z:number)=>{
  const i=Math.floor(x), k=Math.floor(z), u=x-i, w=z-k, a=u*u*(3-2*u), b=w*w*(3-2*w)
  return (lattice(i,k)*(1-a)+lattice(i+1,k)*a)*(1-b)+(lattice(i,k+1)*(1-a)+lattice(i+1,k+1)*a)*b
}
// `soak` says how readily water stands at a spot, `track` how far it is from a tyre mark.
export function wetSheet(half:number,soak:(x:number,z:number)=>number,track:(x:number,z:number)=>number,polish:(x:number,z:number)=>number):Wet{
  const data=new Uint8Array(wetSize*wetSize*4), byte=(v:number)=>Math.max(0,Math.min(255,Math.round(v*255)))
  for(let k=0;k<wetSize;k++)for(let i=0;i<wetSize;i++){
    const x=(i+.5)/wetSize*half*2-half, z=(k+.5)/wetSize*half*2-half, s=soak(x,z), at=(k*wetSize+i)*4
    data[at+2]=byte(polish(x,z))
    if(s<=0)continue
    const rough=noise(x*2.6+9,z*2.6), deep=.5*noise(x*.31,z*.31+40)+.3*noise(x*.8+7,z*.8)+.2*rough
    data[at]=byte((deep-.5)*2.4+.5+(s-.5))
    data[at+1]=byte(Math.max(0,1-Math.abs(track(x,z)))*Math.min(1,Math.max(0,noise(x*.45,z*1.7+90)*1.9-.35))*Math.min(1,s*2.4))
  }
  return data
}
export const waterAt=(wet:Wet,half:number,x:number,z:number)=>{
  const at=(v:number)=>Math.max(0,Math.min(wetSize-1,Math.floor((v+half)/half/2*wetSize)))
  return wet[(at(z)*wetSize+at(x))*4]>133
}
