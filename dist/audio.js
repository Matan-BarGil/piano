// Everything in this file runs locally. There is no recorder or audio upload.
export const hz=m=>440*2**((m-69)/12)
export const noteName=m=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][m%12]+(Math.floor(m/12)-1)
export const label=n=>n.letter+(n.acc==='#'?'♯':n.acc==='b'?'♭':'')+n.oct
export const beatTime=(rate,tempo=72)=>30/(tempo*rate/100)
import {detect,Attacks} from './pitch.js'
export {detect,Attacks} from './pitch.js'
// Piano-like struck strings. The demo and the keyboard use the identical
// concert-pitch tuning and the same note events as the visual guide.
export function stringSamples(m,rate){
  const f=hz(m),out=new Float32Array(Math.floor(rate*2.55))
  const partials=[1,.53,.24,.18,.12,.094,.058,.043,.023,.014]
  for(let k=1;k<=partials.length;k++){
    const partial=f*k*Math.sqrt(1+.00009*(k*k-1))
    if(partial>rate*.45)break
    const angle=partial*2*Math.PI/rate,delta=angle*.0011
    const decay=Math.exp(-(.82+f*.00115+k*.5+k*k*.036)/rate)
    let amp=partials[k-1]*.35
    for(let i=0;i<out.length&&amp>.00012;i++){
      out[i]+=amp*(Math.sin(angle*i)+.37*Math.sin((angle+delta)*i+.1))
      amp*=decay
    }
  }
  for(let i=0;i<out.length;i++){
    const t=i/rate
    if(t<.035)out[i]+=.028*(Math.random()-.5)*Math.exp(-145*t)
    out[i]*=Math.min(1,t*310,(out.length-i)/(.1*rate))
  }
  return out
}
export class Piano{
  constructor(){this.samples=new Map;this.active=new Set;this.playing=false;this.volume=.85;this.job=0;this.lastOutput=0}
  init(){
    if(!this.ctx){
      this.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
      const c=this.ctx
      this.master=c.createGain()
      this.master.connect(c.destination)
    }
    this.master.gain.value=this.volume
    if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    return this.ctx
  }
  sound(m,duration=.52,at=null,soft=false){
    const c=this.init()
    if(!this.samples.has(m)){
      const data=stringSamples(m,24000),b=c.createBuffer(1,data.length,24000)
      b.copyToChannel(data,0)
      this.samples.set(m,b)
    }
    const start=at??c.currentTime,src=c.createBufferSource(),g=c.createGain()
    src.buffer=this.samples.get(m)
    src.connect(g);g.connect(this.master)
    const vol=(soft?.65:.92)*(m>80?.87:1)
    g.gain.setValueAtTime(vol,start)
    g.gain.setTargetAtTime(.0001,start+Math.min(duration,1.95),.063)
    this.active.add(src)
    src.onended=()=>{this.active.delete(src);src.disconnect();g.disconnect()}
    src.start(start)
    src.stop(start+Math.min(2.54,duration+.38))
    this.lastOutput=performance.now()+Math.max(0,start-c.currentTime+duration+.34)*1000
  }
  stop(){
    this.job++
    this.playing=false
    clearInterval(this.timer)
    for(const s of this.active){try{s.stop()}catch{}}
    this.active.clear()
    this.lastOutput=performance.now()+280
  }
  play(notes,from,getSpeed,onNote,onEnd,loop=()=>false){
    this.stop()
    const c=this.init(),job=this.job
    let at=c.currentTime+.04,i=from,pending=[]
    this.playing=true
    const tick=()=>{
      if(this.job!==job)return
      while(at<=c.currentTime+.115 && i<notes.length){
        const n=notes[i],unit=beatTime(getSpeed(),this.tempo),d=n.d*unit
        if(n.keys){
          for(const k of n.keys)this.sound(k.m,Math.min(k.hold*unit*.91,k.short?.18:1.95),at,k.h==='L')
        }else this.sound(n.m,Math.max(.17,d*1.18),at,n.h==='L')
        pending.push({at,i})
        at+=d;i++
        if(i===notes.length&&loop()){i=0;at+=.38}
      }
      while(pending.length&&pending[0].at<=c.currentTime)onNote(pending.shift().i)
      if(i===notes.length&&at+.14<=c.currentTime){
        clearInterval(this.timer)
        this.playing=false
        onEnd()
      }
    }
    tick()
    this.timer=setInterval(tick,16)
  }
}
export class Mic{
  constructor(piano){this.piano=piano;this.job=0;this.floor=.003;this.attacks=new Attacks}
  get floor(){return this.threshold}
  set floor(value){
    this.threshold=value
    this.processor?.port.postMessage(value)
  }
  frame(){
    if(!this.meter){
      const c=this.piano.ctx
      this.meter=c.createAnalyser()
      this.meter.fftSize=Math.min(32768,2**Math.ceil(Math.log2(.115*c.sampleRate)))
      this.raw=new Float32Array(this.meter.fftSize)
      this.source.connect(this.meter)
    }
    this.meter.getFloatTimeDomainData(this.raw)
    return this.raw
  }
  stop(){
    this.job++
    this.meter=null
    this.pending=false
    if(this.processor){
      this.processor.port.close()
      this.processor.disconnect()
      this.processor=null
    }
    cancelAnimationFrame(this.raf)
    if(this.stream)this.stream.getTracks().forEach(t=>t.stop())
    this.source?.disconnect()
    this.stream=null;this.source=null
    this.attacks.reset()
  }
  async start(onSample,onError){
    this.stop()
    const job=this.job
    this.pending=true
    try{
      const policy=document.permissionsPolicy||document.featurePolicy
      if(policy?.allowsFeature?.('microphone')===false)throw new DOMException('Blocked by this page','PolicyBlocked')
      if(!navigator.mediaDevices?.getUserMedia)throw new DOMException('No microphone API','NoMediaAPI')
      const ctx=this.piano.init()
      const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,autoGainControl:false,noiseSuppression:false},video:false})
      if(job!==this.job){stream.getTracks().forEach(t=>t.stop());return}
      this.stream=stream;this.pending=false
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      this.source=ctx.createMediaStreamSource(stream)
      stream.getAudioTracks()[0].onended=()=>{if(job===this.job){this.stop();onError('Disconnected')}}
      const deliver=(reading,t)=>{
        if(job!==this.job)return
        if(this.piano.playing||performance.now()<this.piano.lastOutput){this.attacks.reset();return}
        onSample(reading,this.attacks.update(reading,t,this.floor),t)
      }
      const fallback=()=>{
        if(job!==this.job)return
        if(this.processor){
          this.source.disconnect()
          this.meter=null
          this.processor.port.close()
          this.processor.disconnect()
          this.processor=null
        }
        const meter=ctx.createAnalyser()
        meter.fftSize=ctx.sampleRate>72000?8192:4096
        this.source.connect(meter)
        const buf=new Float32Array(meter.fftSize)
        let last=-100
        const process=t=>{
          if(job!==this.job)return
          this.raf=requestAnimationFrame(process)
          if(t-last<8)return
          last=t
          meter.getFloatTimeDomainData(buf)
          deliver(detect(buf,ctx.sampleRate,this.floor),t)
        }
        this.raf=requestAnimationFrame(process)
      }
      if(!ctx.audioWorklet||typeof AudioWorkletNode==='undefined'){fallback();return}
      try{
        this.loaded??=ctx.audioWorklet.addModule('/pitch-worklet.js',{credentials:'same-origin'})
        await this.loaded
        if(job!==this.job)return
        const node=new AudioWorkletNode(ctx,'pianora-input',{
          channelCount:1,channelCountMode:'explicit',outputChannelCount:[1],
          processorOptions:{floor:this.floor}
        })
        this.processor=node
        node.onprocessorerror=fallback
        node.port.onmessage=({data})=>deliver(data.sample,data.t)
        this.source.connect(node)
        node.connect(ctx.destination)
      }catch{
        this.loaded=null
        fallback()
      }
    }catch(e){
      if(job!==this.job)return
      this.stop()
      onError(e.name)
    }
  }
}
