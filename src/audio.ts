import { random } from './parts'
import { blocked, carpetAt, isDark, lamps, nearManila, sounds } from './here'
import { levels } from './flicker'
import { level as floor, top } from './level'

// Loud mains hum from the ceiling panels, surging at random, over a low ventilation rumble, with
// occasional sounds of the building itself from somewhere far off.
// Sound only starts on user interaction.
export class Soundscape {
  private ctx?:AudioContext
  private master?:GainNode
  private hum?:GainNode
  private noise?:AudioBuffer
  private muted=false
  private far?:AudioNode
  // Everything but the walker's own sounds, which places can silence.
  private room?:GainNode
  private quiet=false
  // The soft music of the Manila Room, which takes the place of the hum.
  private music?:GainNode
  private nextNote=0
  private beat=0
  private nextCall=0
  private surge=1
  private surging=false
  private nextSurge=0
  private at={x:0,z:0,yaw:0}

  start(){
    if(this.ctx){
      if(this.ctx.state==='suspended')void this.ctx.resume()
      return
    }
    const ctx=this.ctx=new AudioContext()
    this.master=ctx.createGain()
    this.master.gain.value=this.muted?0:.24
    this.master.connect(ctx.destination)
    this.room=ctx.createGain()
    this.room.connect(this.master)
    this.music=ctx.createGain()
    this.music.gain.value=0
    // As if from inside the walls.
    const walls=ctx.createBiquadFilter()
    walls.type='lowpass'
    walls.frequency.value=1500
    this.music.connect(walls).connect(this.master)
    const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
    const data=noise.getChannelData(0)
    const rand=random(39)
    for(let i=0;i<data.length;i++)data[i]=rand()*2-1
    this.air(74,.9,.07,18)
    this.air(210,.16,.11,40)
    // Everything distant passes through long, dull corridors.
    const echo=ctx.createConvolver(),tail=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate)
    for(let c=0;c<2;c++){
      const d=tail.getChannelData(c)
      for(let i=0;i<d.length;i++)d[i]=(rand()*2-1)*Math.exp(-i/ctx.sampleRate*1.7)
    }
    echo.buffer=tail
    const dull=ctx.createBiquadFilter()
    dull.type='lowpass'
    dull.frequency.value=900
    echo.connect(dull).connect(this.room)
    this.far=echo
    this.nextCall=ctx.currentTime+9
    this.nextSurge=ctx.currentTime+12
    this.hum=ctx.createGain()
    this.hum.gain.value=0
    this.hum.connect(this.room)
    for(const [f,v] of [[120,1],[240,.55],[361,.3],[480,.22],[1201,.16],[2399,.1],[3602,.05]]){
      const tone=ctx.createOscillator(),gain=ctx.createGain()
      tone.type='triangle'
      tone.frequency.value=f
      gain.gain.value=v
      tone.connect(gain).connect(this.hum)
      tone.start()
    }
  }
  private air(f:number,v:number,rate:number,drift:number){
    const ctx=this.ctx!
    const source=ctx.createBufferSource()
    source.buffer=this.noise!
    source.loop=true
    const gain=ctx.createGain()
    gain.gain.value=v
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.value=f
    filter.Q.value=1.25
    const osc=ctx.createOscillator(),amp=ctx.createGain()
    osc.frequency.value=rate
    amp.gain.value=drift
    osc.connect(amp).connect(filter.frequency)
    osc.start()
    source.connect(filter).connect(gain).connect(this.room!)
    source.start(0,rate*19)
  }
  private impact(cutoff:number,lag:number,vol:number,length:number,q:number,bus:AudioNode=this.master!){
    const ctx=this.ctx!
    const t=ctx.currentTime+lag
    const s=ctx.createBufferSource()
    s.buffer=this.noise!
    const filter=ctx.createBiquadFilter()
    filter.type='lowpass'
    filter.Q.value=q
    filter.frequency.value=cutoff*(.96+Math.random()*.09)
    const g=ctx.createGain()
    g.gain.setValueAtTime(.001,t)
    g.gain.linearRampToValueAtTime(vol,t+.005)
    g.gain.exponentialRampToValueAtTime(.001,t+length)
    s.connect(filter).connect(g).connect(bus)
    s.start(t,Math.random()*4,length+.01)
  }
  // Carpet: a dull thud and a wet squelch, without a hard heel click. Deep pile
  // muffles the thud; near the Red Room it also lets go of the shoe with a rip.
  step(speed:number,{wood,wet,thick,sticky}:ReturnType<typeof carpetAt>,water=false){
    if(!this.master || this.muted)return
    const v=Math.min(speed,2.65)
    if(water){
      this.impact(900,0,.5*v,.28,3)
      this.impact(2400,.07,.16*v,.3,2)
      return
    }
    // Floorboards: a short, hollow knock. Concrete is duller, with some grit on it.
    if(wood){
      this.impact(floor?170:330,0,.8*v,.12,floor?2:5)
      this.impact(floor?3200:1700,0,.1*v,.05,floor?1:3)
      return
    }
    this.impact(150-45*thick,0,1.1*v,.19+.08*thick,2)
    this.impact(620-250*thick,.02,.12*v,.15,0)
    if(wet>.3)this.impact(1500,.05,.1*v*wet,.13,7)
    if(sticky>.3)this.impact(2100,.2,.09*v*sticky,.16,5)
  }
  // A small thing lifted or put back.
  tap(){
    if(this.ctx?.state!=='running' || this.muted)return
    this.impact(1100,0,.3,.06,4)
    this.impact(420,.03,.35,.08,2)
  }
  // The camera: its mirror and curtains, the crack of the flash and the whine as it charges, and its beeps.
  camera(what:'shutter'|'open'|'close'|'beep'|'flash'){
    if(this.ctx?.state!=='running' || this.muted)return
    const ctx=this.ctx, t=ctx.currentTime
    const tone=(from:number,to:number,lag:number,v:number,length:number)=>{
      const o=ctx.createOscillator(), g=ctx.createGain()
      o.frequency.setValueAtTime(from,t+lag)
      o.frequency.exponentialRampToValueAtTime(to,t+lag+length)
      g.gain.setValueAtTime(0,t+lag)
      g.gain.linearRampToValueAtTime(v,t+lag+.01)
      g.gain.linearRampToValueAtTime(0,t+lag+length)
      o.connect(g).connect(this.master!)
      o.start(t+lag)
      o.stop(t+lag+length)
    }
    if(what==='beep')tone(1900,1900,0,.12,.07)
    else if(what==='flash'){
      this.impact(5200,0,.5,.05,1)
      tone(2600,7800,.12,.025,1.5)
    }else{
      if(what!=='close')this.impact(3200,0,.8,.035,3)
      if(what!=='open')this.impact(2300,what==='close'?0:.07,.7,.05,2)
    }
  }
  // The canvas of the bag.
  rustle(){
    if(this.ctx?.state!=='running' || this.muted)return
    for(let i=0;i<4;i++)this.impact(1500+900*Math.random(),i*.07+.03*Math.random(),.16+.1*Math.random(),.13,.5)
  }
  // A footstep of what comes after you.
  tread(x:number,z:number){
    if(this.ctx?.state!=='running' || this.muted)return
    const d=Math.hypot(x-this.at.x,z-this.at.z), {bus,out}=this.place(x,z), v=2.6/(1+d*d*.03)
    out.connect(this.master!)
    this.impact(190,0,v,.2,3,bus)
    this.impact(1400,.03,.2*v,.09,2,bus)
  }
  // The exit's push bar, then the heavy door.
  door(){
    if(this.ctx?.state!=='running' || this.muted)return
    this.impact(1800,0,.5,.09,6)
    this.impact(190,.28,1.8,.7,3)
  }
  // Air rushing past on the way down, cut off before any landing.
  fall(){
    if(this.ctx?.state!=='running' || this.muted)return
    const ctx=this.ctx, t=ctx.currentTime
    const s=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), g=ctx.createGain()
    s.buffer=this.noise!
    filter.type='bandpass'
    filter.frequency.setValueAtTime(180,t)
    filter.frequency.exponentialRampToValueAtTime(1100,t+1.1)
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(1.6,t+1)
    g.gain.linearRampToValueAtTime(0,t+1.2)
    s.connect(filter).connect(g).connect(this.master!)
    s.start(t,0,1.2)
  }
  // Ballast click and arc, from the nearest failing lamp.
  buzz(group:number,level:number){
    if(this.ctx?.state!=='running' || this.muted)return
    const away=(f:{x:number,z:number})=>Math.hypot(f.x-this.at.x,f.z-this.at.z)
    // A circuit may have no lamps on this level.
    const near=lamps.filter(l=>l.group===group).sort((a,b)=>away(a)-away(b))[0]
    if(!near)return
    const {x,z}=near
    const d=away({x,z})
    if(d>16)return
    const {bus,out}=this.place(x,z), v=1/(1+d*d*.05)
    out.connect(this.master!)
    this.impact(5200,0,.22*v,.05,4,bus)
    if(level>.5)this.impact(2600,.02,.12*v,.16,9,bus)
  }
  private pan(x:number,z:number){
    const {at}=this, dx=x-at.x, dz=z-at.z, sin=Math.sin(at.yaw), cos=Math.cos(at.yaw)
    // Heard as by two ears, so that behind differs from in front. Loudness is up to the caller.
    const p=this.ctx!.createPanner()
    p.panningModel='HRTF'
    p.rolloffFactor=0
    // Close by it comes from all round rather than from one ear.
    p.positionX.value=dx*cos-dz*sin
    p.positionY.value=.6
    p.positionZ.value=dx*sin+dz*cos
    return p
  }
  // The same for something in the rooms: what is behind a wall sounds dull.
  private place(x:number,z:number){
    const {at}=this, n=Math.ceil(Math.hypot(x-at.x,z-at.z)*4), p=this.pan(x,z)
    let walls=0
    // Not the last bit: many things stand against a wall, or in one.
    for(let k=1;k<n-2;k++)if(blocked(at.x+(x-at.x)*k/n,1.5,at.z+(z-at.z)*k/n))walls++
    const bus=this.ctx!.createBiquadFilter()
    bus.type='lowpass'
    bus.frequency.value=walls?650:20000
    bus.Q.value=0
    bus.connect(p)
    return {bus,out:p}
  }
  // No voices or footsteps: only metal, doors, pipes and things that shift.
  private distant(){
    const ctx=this.ctx!, t=ctx.currentTime, angle=Math.random()*Math.PI*2
    this.nextCall=t+11+Math.random()*20
    const bus=this.pan(this.at.x+20*Math.cos(angle),this.at.z+20*Math.sin(angle))
    const kind=Math.floor(Math.random()*4)
    // The long echo thins short sounds out. Measured to sit just above the rumble.
    const loud=ctx.createGain()
    loud.gain.value=[11,24,16,20][kind]
    bus.connect(loud).connect(this.far!)
    if(kind===0){
      this.impact(240,0,1.6,.5,5,bus)
      this.impact(900,.03,.4,.18,2,bus)
    }else if(kind===1){
      const gap=.38+Math.random()*.25
      for(let i=0,n=3+Math.floor(Math.random()*3);i<n;i++)this.impact(620,i*gap*(1+i*.07),.55*(1-.12*i),.09,11,bus)
    }else if(kind===2){
      for(let i=0;i<9;i++)this.impact(420+Math.random()*260,i*.17+Math.random()*.06,.3+Math.random()*.2,.26,6,bus)
    }else{
      const length=3+Math.random()*2.5, base=62+Math.random()*40
      for(const ratio of [1,1.414,2.76]){
        const tone=ctx.createOscillator(),g=ctx.createGain()
        tone.type='sawtooth'
        tone.frequency.setValueAtTime(base*ratio,t)
        tone.frequency.linearRampToValueAtTime(base*ratio*(1.12+Math.random()*.1),t+length*.4)
        tone.frequency.linearRampToValueAtTime(base*ratio*.86,t+length)
        g.gain.setValueAtTime(0,t)
        g.gain.linearRampToValueAtTime(.05/ratio,t+length*.35)
        g.gain.linearRampToValueAtTime(0,t+length)
        tone.connect(g).connect(bus)
        tone.start(t)
        tone.stop(t+length)
      }
    }
  }
  // Sounds that come from the landmarks, each due again after its own pause.
  private due=sounds.map(()=>0)
  private around(){
    const ctx=this.ctx!, t=ctx.currentTime
    sounds.forEach(({kind,x,z},i)=>{
      const d=Math.hypot(x-this.at.x,z-this.at.z)
      if(d>18||t<this.due[i])return
      const {bus,out}=this.place(x,z), level=ctx.createGain(), r=Math.random
      level.gain.value=(1-d/18)**1.5
      out.connect(level).connect(this.master!)
      const ring=(f:number,lag:number,v:number,length:number)=>{
        const tone=ctx.createOscillator(), g=ctx.createGain()
        tone.frequency.value=f
        g.gain.setValueAtTime(0,t+lag)
        g.gain.linearRampToValueAtTime(v,t+lag+.01)
        g.gain.exponentialRampToValueAtTime(.0001,t+lag+length)
        tone.connect(g).connect(bus)
        tone.start(t+lag)
        tone.stop(t+lag+length)
      }
      let pause=1
      if(kind==='tick')this.impact(2600,0,.7,.05,9,bus)
      else if(kind==='drip'){
        ring(900+500*r(),0,.22,.14)
        pause=.8+2.6*r()
      }else if(kind==='fire'){
        this.impact(500,0,.35,.4,1,bus)
        this.impact(2000+2500*r(),.1*r(),.5*r(),.04,3,bus)
        pause=.08+.22*r()
      }else if(kind==='static'){
        this.impact(5200,0,.13,.6,.3,bus)
        pause=.28
      }else if(kind==='spark'){
        for(let k=0;k<4;k++)this.impact(6000,.05*k+.03*r(),.7*r(),.04,5,bus)
        pause=1.2+3*r()
      }else if(kind==='gurgle'){
        for(let k=0;k<5;k++)ring(95+70*r(),k*.16+.08*r(),.5,.16)
        pause=9+16*r()
      }else if(kind==='wind'){
        this.impact(170+110*r(),0,.85,1.5,1.2,bus)
        this.impact(620+300*r(),.2*r(),.2,1.3,3,bus)
        pause=.7+.4*r()
      }else if(kind==='engine'){
        // Something heavy that turns over, a little unevenly.
        ring(47+2*r(),0,.34,.5)
        ring(71,.02,.12,.4)
        this.impact(230,0,.3,.22,2,bus)
        pause=.24+.02*r()
      }else if(kind==='bird'){
        const high=2300+1300*r(), n=2+Math.floor(4*r())
        for(let k=0;k<n;k++)ring(high*(1+.12*Math.sin(k*2.1+t)),k*.11+.02*r(),.07,.09)
        pause=1.4+4.5*r()
      }else if(kind==='bell'){
        // A cast bell: its partials are not quite in tune.
        ;[[.5,.3,9],[1,.34,7],[1.19,.2,5],[1.5,.12,4],[2,.16,3.4],[2.67,.07,2]].forEach(([f,v,l])=>ring(131*f,0,v,l))
        this.impact(900,0,.5,.12,3,bus)
        pause=11+3*r()
      }else if(kind==='phone'){
        for(let k=0;k<24;k++)ring(k%2?1180:1420,k*.05+(k>11?.5:0),.16,.09)
        pause=4.5
      }else{
        // Music box and piano: wandering up and down the same few notes.
        const scale=[0,3,5,7,10,12,15,17], high=kind==='musicbox'
        const n=scale[Math.floor((Math.sin(t*.9+i)*.5+.5)*7+r()*1.5)%8]
        ring((high?880:220)*2**(n/12),0,.2,high?1.4:2.6)
        ring((high?1760:440)*2**(n/12),0,.06,high?.9:1.4)
        if(r()<.35)ring((high?440:110)*2**(scale[Math.floor(r()*3)]/12),0,.14,2.8)
        pause=(high?.34:.44)*(r()<.2?2:1)
      }
      this.due[i]=t+pause
    })
  }
  // A slow piano figure over four chords, one eight-note bar each. Semitones
  // above the A below middle C; gaps are rests.
  private play(){
    const ctx=this.ctx!, bars=[
      [-9,3,7,10,,7,3,],[-12,0,3,7,,3,0,],[-16,-1,3,8,,3,-1,],[-14,-2,2,7,5,,2,]
    ], tune=[[15,,,14,,,10,],[12,,,10,,,,],[15,,,17,,,15,],[14,,10,,,,,]]
    const k=this.beat++, bar=bars[(k>>3)%4], over=tune[(k>>3)%4]
    const t=Math.max(this.nextNote,ctx.currentTime)
    this.nextNote=t+.46+Math.random()*.03
    const strike=(note:number|undefined,v:number)=>{
      if(note===undefined)return
      const f=220*2**(note/12)
      for(const [ratio,share,length] of [[1,1,3.2],[2.002,.32,1.9],[3.006,.12,1.1],[4.013,.05,.6]]){
        const tone=ctx.createOscillator(), g=ctx.createGain()
        tone.frequency.value=f*ratio
        g.gain.setValueAtTime(0,t)
        g.gain.linearRampToValueAtTime(v*share,t+.012)
        g.gain.exponentialRampToValueAtTime(.0001,t+length)
        tone.connect(g).connect(this.music!)
        tone.start(t)
        tone.stop(t+length)
      }
    }
    strike(bar[k%8],k%8?.12:.17)
    // The melody comes in every other time round.
    if(k>>5&1)strike(over[k%8],.2)
  }
  position(x:number,z:number,yaw:number){
    this.at={x,z,yaw}
    if(!this.hum || this.ctx?.state!=='running')return
    // Not a sound where the lamps are dead.
    this.quiet=isDark(x,z)
    const near=nearManila(x,z)
    this.room!.gain.setTargetAtTime(this.quiet?0:1-.92*near,this.ctx.currentTime,.35)
    this.music!.gain.setTargetAtTime(near*near,this.ctx.currentTime,.5)
    if(near&&this.ctx.currentTime>=this.nextNote-.05)this.play()
    if(!this.muted)this.around()
    if(this.ctx.currentTime>=this.nextCall&&!this.quiet&&near<.5)this.distant()
    if(this.ctx.currentTime>=this.nextSurge){
      this.surging=!this.surging
      this.surge=this.surging?1.8+Math.random()*.9:.8+Math.random()*.4
      this.nextSurge=this.ctx.currentTime+(this.surging?1.5+Math.random()*4:7+Math.random()*18)
    }
    let lit=Infinity
    for(const lamp of lamps)if(lamp.on && (lamp.group<0 || levels[lamp.group]>.5))lit=Math.min(lit,(lamp.x-x)**2+(lamp.z-z)**2)
    // The hum belongs to Level 0. Here the tubes are high up and faint.
    this.hum.gain.setTargetAtTime((.006+.15*this.surge/(1+lit*.6))*(top?0:floor?.15:1),this.ctx.currentTime,.16)
  }
  toggle(){
    this.muted=!this.muted
    this.master?.gain.setTargetAtTime(this.muted?0:.24,this.ctx!.currentTime,.04)
    return this.muted
  }
  pause(){void this.ctx?.suspend()}
}
