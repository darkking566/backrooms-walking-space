// Finds how many of the usual pixels this device can draw at about 60 frames a
// second. Takes the time of each frame, and returns a new share when it changes.
// Fast devices keep every pixel.
const slow=19, aim=15.5, sample=50, skip=20

export function pacer(least=.3){
  let share=1, wait=skip, before=0, last=1, capped=false
  const times:number[]=[]
  return {
    // Start over, after the window or the chosen resolution has changed.
    reset(){
      share=last=1
      before=times.length=0
      wait=skip
      capped=false
    },
    get share(){return share},
    frame(ms:number){
      // Longer ones are pauses: a hidden tab, or loading.
      if(capped||ms>250)return
      if(wait-->0)return
      if(times.push(ms)<sample)return
      // Leave out the slowest fifth: single hitches say nothing about the resolution.
      const usual=times.sort((a,b)=>a-b).slice(0,sample*.8), mean=usual.reduce((a,b)=>a+b)/usual.length
      times.length=0
      wait=skip
      // Fewer pixels were no help, so something else sets the pace.
      if(before&&mean>before*.95){
        capped=true
        return share=last
      }
      before=0
      // Plenty to spare again, as after a laptop has held its GPU back for a while.
      // shortcut: a 60 Hz screen never shows this, so there it takes a resize; measure GPU time if that matters.
      if(share<1&&mean/share<aim*.8)return share=1
      if(mean<=slow||share<=least)return
      before=mean
      last=share
      return share=Math.max(least,share*Math.max(.5,aim/mean))
    }
  }
}
