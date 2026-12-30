// The walker's camera without its picture: what can be set on it, its lenses and flashes, and
// how it works out an exposure. Nothing here touches the page, so scripts/checkphoto.mjs can try it.
export type Words=readonly [zh:string,en:string]
const {log2,sqrt,min,max}=Math
export const clamp=(v:number,a:number,b:number)=>min(b,max(a,v))

// k: barrel (+) or pincushion (-). ca: colour fringes. dim: dark corners. near: closest focus in metres.
export const lenses={
  zoom:{name:['標準變焦 24–70mm f/2.8','Standard zoom 24–70mm f/2.8'],from:24,to:70,widest:2.8,near:.38,k:.03,ca:.0008,dim:.25},
  wide:{name:['超廣角 14–24mm f/2.8','Ultra-wide 14–24mm f/2.8'],from:14,to:24,widest:2.8,near:.28,k:.09,ca:.0014,dim:.4},
  fish:{name:['魚眼 8–15mm f/4','Fisheye 8–15mm f/4'],from:8,to:15,widest:4,near:.16,k:.42,ca:.0025,dim:.5},
  p35:{name:['人文定焦 35mm f/1.4','Prime 35mm f/1.4'],from:35,to:35,widest:1.4,near:.28,k:.01,ca:.0007,dim:.35},
  p50:{name:['大光圈定焦 50mm f/1.2','Fast prime 50mm f/1.2'],from:50,to:50,widest:1.2,near:.4,k:0,ca:.0006,dim:.4},
  p85:{name:['人像定焦 85mm f/1.4','Portrait 85mm f/1.4'],from:85,to:85,widest:1.4,near:.8,k:-.01,ca:.0004,dim:.3},
  macro:{name:['微距 100mm f/2.8','Macro 100mm f/2.8'],from:100,to:100,widest:2.8,near:.15,k:0,ca:.0002,dim:.1},
  tele:{name:['望遠變焦 70–200mm f/2.8','Telephoto zoom 70–200mm f/2.8'],from:70,to:200,widest:2.8,near:.95,k:-.02,ca:.0005,dim:.2},
  long:{name:['超望遠 200–600mm f/5.6','Super telephoto 200–600mm f/5.6'],from:200,to:600,widest:5.6,near:2.4,k:-.01,ca:.0006,dim:.2},
  toy:{name:['塑膠玩具鏡 30mm f/8','Plastic toy lens 30mm f/8'],from:30,to:30,widest:8,near:.8,k:.14,ca:.006,dim:.95}
} as const satisfies Record<string,{name:Words,from:number,to:number,widest:number,near:number,k:number,ca:number,dim:number}>

// Guide numbers in metres at ISO 100.
export const flashes={
  small:{name:['內建小閃燈 GN12','Pop-up flash GN12'],gn:12},
  shoe:{name:['熱靴閃燈 GN43','Shoe-mounted flash GN43'],gn:43},
  studio:{name:['棚燈 GN90','Studio strobe GN90'],gn:90}
} as const satisfies Record<string,{name:Words,gn:number}>
export const gels={none:[1,1,1],warm:[1,.62,.3],cool:[.45,.68,1],red:[1,.08,.04],green:[.15,1,.2],purple:[.6,.15,1]} as const

const thirds=(from:number,to:number,per=3)=>Array.from({length:Math.round(log2(to/from)*per)+1},(_,i)=>from*2**(i/per))
export const apertures=[1.2,1.4,1.6,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16,18,20,22]
export const shutters=[8000,6400,5000,4000,3200,2500,2000,1600,1250,1000,800,640,500,400,320,250,200,160,125,100,80,60,50,40,30,25,20,15,13,10,8,6,5,4].map(n=>1/n)
  .concat([.3,.4,.5,.6,.8,1,1.3,1.6,2,2.5,3.2,4,5,6,8,10,13,15,20,25,30])
export const isos=[0,50,64,80,100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,5000,6400,8000,10000,12800,16000,20000,25600,51200,102400]
const distances=[...thirds(3/32,48,6),100]

export const shutterText=(t:number)=>t>=.3?String(Math.round(t*10)/10)+'"':'1/'+Math.round(1/t)
const plus=(v:number)=>(v>0?'+':'')+Math.round(v*100)/100
const share=(v:number)=>(v>0?'+':'')+Math.round(v*100)

export const usual={
  lens:'zoom',focal:35,sensor:1,aspect:'3:2',focusMode:'auto',focus:3,blades:7,anamorphic:0,nd:0,distort:0,fringe:0,vignette:0,mist:0,star:0,points:3,roll:0,steady:true,tripod:false,
  mode:'P',aperture:4,shutter:1/60,iso:0,isoMax:12800,ec:0,meter:'matrix',simulate:true,
  flash:'off',unit:'shoe',ttl:true,ratio:1,fec:0,spread:0,bounce:false,gel:'none',pulses:5,pulseRate:5,lamp:.3,
  recipe:'standard',wb:'seen',kelvin:5500,tint:0,push:0,contrast:0,highlights:0,shadows:0,whites:0,blacks:0,mid:0,saturation:0,vibrance:0,hue:0,red:0,green:0,blue:0,shadowHue:220,shadowTint:0,highHue:40,highTint:0,fade:0,
  sharp:.25,nr:.2,grain:0,grainSize:1.5,glow:1,halation:0,leak:0,posterize:0,invert:false,border:'none',stamp:false,
  drive:'single',every:3,bracket:1,bracketStep:1,layers:1,assist:0,grid:'thirds',histogram:true,sound:true,format:'jpeg'
}
export type Settings=typeof usual
export type Key=keyof Settings

type Control={key:Key,name:Words}&({kind:'range',min:number,max:number,step:number,text?:(v:number)=>string}|{kind:'stops',stops:readonly number[],text:(v:number)=>string}|{kind:'choice',of:readonly (readonly [string|number,Words])[]}|{kind:'switch'})
const range=(key:Key,zh:string,en:string,min=-1,max=1,step=.01,text:(v:number)=>string=share):Control=>({kind:'range',key,name:[zh,en],min,max,step,text})
const stops=(key:Key,zh:string,en:string,list:readonly number[],text:(v:number)=>string):Control=>({kind:'stops',key,name:[zh,en],stops:list,text})
const choice=(key:Key,zh:string,en:string,...of:[string|number,string,string][]):Control=>({kind:'choice',key,name:[zh,en],of:of.map(([v,a,b])=>[v,[a,b]] as const)})
const toggle=(key:Key,zh:string,en:string):Control=>({kind:'switch',key,name:[zh,en]})
const named=(key:Key,zh:string,en:string,of:Record<string,{name:Words}>):Control=>({kind:'choice',key,name:[zh,en],of:Object.entries(of).map(([v,{name}])=>[v,name] as const)})

export const recipes:Record<string,{name:Words,set:Partial<Settings>}>={
  standard:{name:['標準','Standard'],set:{}},
  vivid:{name:['鮮豔','Vivid'],set:{saturation:.3,vibrance:.25,contrast:.18}},
  portrait:{name:['人像','Portrait'],set:{contrast:-.1,shadows:.25,highlights:-.2,saturation:-.06,red:.03}},
  gold:{name:['暖金負片','Golden negative'],set:{red:.07,blue:-.12,saturation:.12,fade:.18,grain:.22,highHue:45,highTint:.12}},
  chrome:{name:['冷調正片','Cool chrome'],set:{contrast:.22,saturation:-.12,blue:.06,shadowHue:200,shadowTint:.16}},
  tungsten:{name:['夜街電影','Night street cinema'],set:{red:-.08,blue:.16,halation:.8,grain:.25,shadowHue:195,shadowTint:.2,highHue:30,highTint:.14}},
  bleach:{name:['留銀沖洗','Bleach bypass'],set:{saturation:-.55,contrast:.4,grain:.2,highlights:.15}},
  cross:{name:['正負沖','Cross-processed'],set:{contrast:.35,saturation:.3,green:.08,blue:-.12,shadowHue:240,shadowTint:.35,highHue:70,highTint:.3}},
  faded:{name:['褪色舊照','Faded print'],set:{fade:.7,saturation:-.3,contrast:-.15,highHue:35,highTint:.2,grain:.2}},
  mono:{name:['黑白','Black and white'],set:{saturation:-1,contrast:.12}},
  noir:{name:['高反差黑白','Noir'],set:{saturation:-1,contrast:.65,blacks:-.3,grain:.5}},
  sepia:{name:['棕褐','Sepia'],set:{saturation:-1,shadowHue:28,shadowTint:.4,highHue:40,highTint:.4,fade:.25}},
  night:{name:['夜視','Night vision'],set:{saturation:-1,red:-.8,green:.3,blue:-.75,push:1.5,grain:.6}},
  dark:{name:['暗房紅燈','Darkroom red'],set:{saturation:-1,green:-.85,blue:-.9,contrast:.2}},
  negative:{name:['底片負像','Negative'],set:{invert:true,saturation:-.2}},
  toy:{name:['玩具相機','Toy camera'],set:{saturation:.4,contrast:.3,vignette:.6,leak:.4,grain:.3}},
  throwaway:{name:['拋棄式相機','Disposable camera'],set:{grain:.45,fade:.2,contrast:.15,red:.04,sharp:-.2,leak:.15,stamp:true}}
}
// What a recipe may change, and so what the next one puts back.
export const recipeKeys=[...new Set(Object.values(recipes).flatMap(r=>Object.keys(r.set)))] as Key[]

export const tabs:{id:string,name:Words,controls:Control[]}[]=[
  {id:'lens',name:['鏡頭','Lens'],controls:[
    named('lens','鏡頭','Lens',lenses),
    range('focal','焦距','Focal length',8,600,1,v=>v+' mm'),
    choice('sensor','感光元件','Sensor',[.79,'中片幅','Medium format'],[1,'全片幅','Full frame'],[1.5,'APS-C','APS-C'],[2,'M4/3','Micro 4/3']),
    choice('aspect','畫面比例','Aspect ratio',...['3:2','4:3','1:1','16:9','2.39:1','4:5','2:3','9:16'].map(a=>[a,a,a] as [string,string,string])),
    choice('focusMode','對焦','Focus',['auto','連續自動（AF-C）','Continuous (AF-C)'],['single','單次自動（AF-S，按右鍵）','Single (AF-S, right button)'],['manual','手動（MF）','Manual (MF)']),
    stops('focus','手動對焦距離','Manual focus distance',distances,v=>v>=100?'∞':v.toFixed(2)+' m'),
    choice('blades','光圈葉片（散景形狀）','Aperture blades (bokeh)',[0,'正圓','Round'],...[5,6,7,8,9].map(n=>[n,n+' 片',n+' blades'] as [number,string,string])),
    range('anamorphic','變形鏡頭橢圓散景','Anamorphic bokeh',0,1),
    range('nd','ND 減光鏡','ND filter',0,10,1,v=>v?`ND${2**v}`:'—'),
    range('mist','黑柔濾鏡','Mist filter',0,1),
    range('star','星芒濾鏡','Star filter',0,1),
    choice('points','星芒數','Star points',[2,'4 道','4'],[3,'6 道','6'],[4,'8 道','8']),
    range('distort','變形（枕狀／桶狀）','Distortion',-.4,.4),
    range('fringe','色散','Colour fringing',0,1),
    range('vignette','暗角（負值補亮）','Vignette'),
    range('roll','相機傾斜','Camera tilt',-90,90,1,v=>v+'°'),
    toggle('steady','防手震','Stabiliser'),
    toggle('tripod','三腳架（站定不動）','Tripod (stand still)')
  ]},
  {id:'light',name:['曝光','Exposure'],controls:[
    choice('mode','拍攝模式','Mode',['P','P 程式自動','P program'],['A','A 光圈先決','A aperture priority'],['S','S 快門先決','S shutter priority'],['M','M 全手動','M manual']),
    stops('aperture','光圈','Aperture',apertures,v=>'f/'+v),
    stops('shutter','快門','Shutter',shutters,shutterText),
    stops('iso','ISO 感光度','ISO',isos,v=>v?String(v):'AUTO'),
    stops('isoMax','自動 ISO 上限','Auto ISO limit',isos.filter(v=>v>=400),String),
    range('ec','曝光補償','Exposure compensation',-5,5,1/3,v=>plus(v)+' EV'),
    choice('meter','測光','Metering',['matrix','評價測光','Matrix'],['center','中央重點','Centre-weighted'],['spot','點測光（跟著對焦點）','Spot (at the focus point)'],['high','高光優先','Highlight-weighted']),
    toggle('simulate','觀景窗顯示實際曝光','Exposure preview')
  ]},
  {id:'flash',name:['閃光燈','Flash'],controls:[
    choice('flash','閃光模式','Flash mode',['off','關','Off'],['auto','自動（暗時才閃）','Auto (when dark)'],['on','強制閃光','Always'],['slow','慢速同步（前簾）','Slow sync (front curtain)'],['rear','後簾同步','Rear curtain'],['strobe','頻閃多重影像','Repeating (stroboscopic)'],['lamp','LED 持續光','LED lamp']),
    named('unit','燈具','Unit',flashes),
    toggle('ttl','自動出力（依對焦距離）','Auto power (by focus distance)'),
    stops('ratio','手動出力','Manual power',thirds(1/128,1,1),v=>'1/'+Math.round(1/v)),
    range('fec','閃光補償','Flash compensation',-3,3,1/3,v=>plus(v)+' EV'),
    range('spread','燈頭照射角（0＝跟鏡頭）','Head angle (0 = match lens)',0,120,5,v=>v?v+'°':'AUTO'),
    toggle('bounce','打天花板反射（跳燈）','Bounce off the ceiling'),
    choice('gel','色片','Gel',['none','無','None'],['warm','暖橘','Warm'],['cool','冷藍','Cool'],['red','紅','Red'],['green','綠','Green'],['purple','紫','Purple']),
    range('pulses','頻閃次數','Pulses',2,20,1,String),
    range('pulseRate','頻閃頻率','Pulse rate',1,20,1,v=>v+' Hz'),
    range('lamp','LED 亮度','LED power',.05,1)
  ]},
  {id:'colour',name:['調色','Colour'],controls:[
    named('recipe','底片配方（一次套整組）','Film recipe (sets the rest)',recipes),
    choice('wb','白平衡','White balance',['seen','如眼所見','As seen'],['auto','自動','Auto'],['kelvin','自訂色溫','Kelvin'],['2800','鎢絲燈','Tungsten'],['4000','日光燈','Fluorescent'],['5600','日光','Daylight'],['6500','陰天','Cloudy'],['7500','陰影','Shade']),
    range('kelvin','色溫','Colour temperature',2000,12000,100,v=>v+' K'),
    range('tint','色調（綠／洋紅）','Tint (green / magenta)'),
    range('push','沖洗增感','Push / pull',-3,3,.1,v=>plus(v)+' EV'),
    range('contrast','對比','Contrast'),range('highlights','亮部','Highlights'),range('shadows','暗部','Shadows'),range('whites','白點','Whites'),range('blacks','黑點','Blacks'),range('mid','中間調','Midtones'),
    range('saturation','飽和度','Saturation'),range('vibrance','自然飽和度','Vibrance'),range('hue','色相旋轉','Hue shift',-180,180,1,v=>v+'°'),
    range('red','紅','Red'),range('green','綠','Green'),range('blue','藍','Blue'),
    range('shadowHue','暗部染色色相','Shadow tint hue',0,360,1,v=>v+'°'),range('shadowTint','暗部染色強度','Shadow tint',0,1),
    range('highHue','亮部染色色相','Highlight tint hue',0,360,1,v=>v+'°'),range('highTint','亮部染色強度','Highlight tint',0,1),
    range('fade','褪色','Fade',0,1)
  ]},
  {id:'film',name:['質感','Finish'],controls:[
    range('sharp','銳利度','Sharpness'),range('nr','雜訊抑制','Noise reduction',0,1),
    range('grain','底片顆粒','Film grain',0,1),range('grainSize','顆粒大小','Grain size',1,5,.5,String),
    range('glow','光暈','Bloom',0,4,.05),range('halation','紅色光暈','Halation',0,1),range('leak','漏光','Light leak',0,1),
    range('posterize','色階分離','Posterise',0,16,1,v=>v?String(17-v):'—'),toggle('invert','負片反相','Invert'),
    choice('border','相框','Border',['none','無','None'],['white','白邊','White'],['black','黑邊','Black'],['instant','拍立得','Instant photo'],['strip','底片齒孔','Film strip']),
    toggle('stamp','日期戳記','Date stamp')
  ]},
  {id:'drive',name:['拍攝','Shooting'],controls:[
    choice('drive','驅動模式','Drive',['single','單張','Single'],['burst','連拍（按住）','Burst (hold)'],['timer2','自拍 2 秒','Timer 2 s'],['timer10','自拍 10 秒','Timer 10 s'],['interval','間隔拍攝（再按停止）','Interval (press again to stop)']),
    range('every','間隔秒數','Interval',1,60,1,v=>v+' s'),
    choice('bracket','包圍曝光','Bracketing',[1,'關','Off'],[3,'3 張','3 shots'],[5,'5 張','5 shots']),
    range('bracketStep','包圍級距','Bracketing step',1/3,3,1/3,v=>plus(v)+' EV'),
    range('layers','重複曝光','Multiple exposure',1,9,1,v=>v>1?v+'×':'—'),
    choice('assist','輔助顯示','Assist',[0,'無','None'],[1,'斑馬紋（過曝）','Zebra (overexposed)'],[2,'對焦峰值','Focus peaking'],[3,'假色','False colour']),
    choice('grid','構圖線','Grid',['none','無','None'],['thirds','三分法','Thirds'],['golden','黃金比例','Golden ratio'],['cross','中央十字','Centre cross'],['diagonal','對角線','Diagonals']),
    toggle('histogram','直方圖','Histogram'),toggle('sound','快門與提示音','Camera sounds'),
    choice('format','檔案格式','File format',['jpeg','JPEG','JPEG'],['webp','WebP','WebP'],['png','PNG（無損）','PNG (lossless)'])
  ]}
]
export const controls=new Map(tabs.flatMap(t=>t.controls).map(c=>[c.key,c]))

// Settings from storage may be old or broken: keep only what is still valid.
export function tidy(raw:unknown):Settings{
  const out:Record<string,unknown>={...usual}, from=(raw&&typeof raw==='object'?raw:{}) as Record<string,unknown>
  for(const [key,c] of controls){
    const v=from[key]
    if(typeof v!==typeof usual[key])continue
    if(c.kind==='range'&&Number.isFinite(v))out[key]=clamp(v as number,c.min,c.max)
    else if(c.kind==='stops'&&Number.isFinite(v))out[key]=nearest(c.stops,v as number)
    else if(c.kind==='switch'||c.kind==='choice'&&c.of.some(([o])=>o===v))out[key]=v
  }
  return out as Settings
}
export const nearest=(list:readonly number[],v:number)=>list.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a)

export const fires=(s:Settings,need:number)=>s.flash!=='off'&&s.flash!=='lamp'&&(s.flash!=='auto'||need<6)

// How far one stop of light reaches in the picture: at EV 7 it looks as it does to the eye.
export const gain=(ev:number)=>1.08*2**(7-ev)
export const needed=(brightness:number)=>7-log2(.16/max(brightness,1e-5)/1.08)

// Aperture, shutter and ISO for a scene that needs `need` (EV at ISO 100). `bias` is for bracketing.
export function solve(s:Settings,need:number,bias=0){
  const lens=lenses[s.lens as keyof typeof lenses], flash=fires(s,need), want=need-s.ec-(s.mode==='M'?0:bias)-s.nd
  const steady=1/max(60,s.focal*s.sensor)*(s.steady?2:1), dragging=['slow','rear','strobe'].includes(s.flash)
  const longest=s.tripod?30:flash&&!dragging?1/60:.5, auto=!s.iso, handheld=min(steady,longest)
  let N=max(s.aperture,lens.widest), t=s.shutter, iso=s.iso||100
  const time=()=>N*N/2**(want+log2(iso/100))
  if(s.mode==='P'||s.mode==='A'){
    if(s.mode==='P'){
      N=max(lens.widest,2.8)
      if(time()<handheld/4)N=clamp(N*sqrt(handheld/4/time()),N,11)
    }
    t=time()
    if(auto&&t>handheld){
      iso=clamp(100*t/handheld,100,s.isoMax)
      t=time()
    }
    t=clamp(t,1/8000,longest)
  }else{
    if(s.mode==='S')N=clamp(sqrt(t*2**(want+log2(iso/100))),lens.widest,22)
    if(auto)iso=clamp(100*N*N/t/2**want,100,s.isoMax)
    if(s.mode==='M')t*=2**bias
  }
  // Any faster and the curtains cover part of the frame when the flash goes off.
  if(flash)t=max(t,1/250)
  return {N,t,iso,flash,ev:log2(N*N/t)-log2(iso/100)+s.nd}
}
export type Exposure=ReturnType<typeof solve>

// Energy of one flash. Radiance in the picture is this over the time the shutter is open.
export function flashEnergy(s:Settings,e:Exposure,distance:number){
  const most=.0102*flashes[s.unit as keyof typeof flashes].gn**2
  if(!s.ttl)return most*s.ratio
  const far=s.bounce?(distance*distance+4)/.6:distance*distance
  return min(most,1.41*far*2**s.fec*e.t/gain(e.ev))
}

// The picture's half size as a share of the screen's, and the angle of view up and down.
export function framing(s:Settings,screen:number){
  const [w,h]=s.aspect.split(':').map(Number), a=w/h, x=min(1,a/screen), y=min(1,screen/a)
  const tall=(a>=1.5?36/a:24)/s.sensor
  return {x,y,tall,fov:min(125,2*Math.atan(tall/2/s.focal/y)*180/Math.PI)}
}
// Radius of the blur of something infinitely far, in shares of the picture's height. At z it is that times |z-focus|/z.
export const blurring=(s:Settings,N:number,focus:number,tall:number)=>{
  const f=s.focal, d=max(focus*1000,f*1.2)
  return f*f/(N*(d-f))/tall/2
}
// Light of that colour temperature, linear, green at 1.
export function kelvin(k:number):[number,number,number]{
  const t=k/100, line=(v:number)=>(clamp(v,1,255)/255)**2.2
  const r=line(t<=66?255:329.7*(t-60)**-.1332), g=line(t<=66?99.47*Math.log(t)-161.12:288.12*(t-60)**-.0755), b=line(t>=66?255:t<=19?1:138.52*Math.log(t-10)-305.04)
  return [r/g,1,b/g]
}
