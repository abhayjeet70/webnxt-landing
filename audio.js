export function soundtrack(){
 let ctx,bus,bed,pad,riser
 function enable(active){
  if(!ctx&&active){
   ctx=new AudioContext()
   bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
   pad=ctx.createGain();pad.gain.value=.055;pad.connect(bus)
   bed=[55,82.41,110.15,164.86].map(f=>{
    const osc=ctx.createOscillator()
    osc.frequency.value=f;osc.connect(pad);osc.start()
    return osc
   })
  }
  if(ctx){
   if(active)ctx.resume()
   bus.gain.setTargetAtTime(active?.38:0,ctx.currentTime,.04)
  }
 }
 function tone(f,end,duration,volume=.18,delay=0,type='sine'){
  if(!ctx)return
  const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay
  a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,t+duration)
  v.gain.value=.0001;v.gain.linearRampToValueAtTime(volume,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  a.connect(v);v.connect(bus);a.start(t);a.stop(t+duration+.01);return a
 }
 function play(id,stage=0){
  if(!ctx)return
  if(id==='award')[523,659,784,1046].forEach((n,i)=>tone(n,n,1,.15,i*.09))
  if(id==='hold')riser=tone(76,850,stage===3?1.5:3,.24)
  if(id==='shatter')for(let i=0;i<24;i++)tone(600+Math.random()*2400,160+Math.random()*1200,.25+Math.random()*.6,.05,i*.009,'triangle')
  if(id==='click')tone(550,150,.12)
  if(id==='scene'){
   bed.forEach(o=>o.detune.setTargetAtTime([0,500,-300,-500,200,700][stage],ctx.currentTime,.55))
   tone(stage===3?440:165,46,1.9,.25,0,'triangle')
   if(stage===3)for(let i=0;i<36;i++)tone(800,50,.07,.07,Math.random()*3,'triangle')
  }
 }
 return {enable,play,release(){riser?.stop();riser=null},stop:()=>ctx?.close()}
}
