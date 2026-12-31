// Measure only the pitches printed in the current column. A Hann window
// limits leakage from other strings. This supplements the single-note detector.
export function strengths(frame,rate,keys,floor){
  const skip=Math.max(1,Math.round(rate/8000)),sr=rate/skip
  const n=Math.min(Math.floor(frame.length/skip),Math.round(sr*.11))
  const samples=new Float32Array(n)
  let power=0
  for(let i=0,j=frame.length-n*skip;i<n;i++){
    let v=0
    for(let k=0;k<skip;k++)v+=frame[j++]
    v/=skip
    const w=.5-.5*Math.cos(2*Math.PI*i/(n-1))
    samples[i]=w*v
    power+=w*v*v
  }
  const rms=Math.sqrt(2*power/n)
  if(rms<floor)return keys.map(()=>0)
  function amplitude(f){
    const coeff=2*Math.cos(2*Math.PI*f/sr)
    let p=0,q=0
    for(let i=0;i<n;i++){
      const u=samples[i]+coeff*p-q
      q=p;p=u
    }
    return 4*Math.sqrt(Math.max(0,p*p+q*q-coeff*p*q))/n
  }
  return keys.map(({m})=>{
    const f=440*2**((m-69)/12)
    const a=amplitude(f)
    if(a<Math.max(floor*.92,rms*.18))return 0
    if(a<1.01*Math.max(amplitude(f*.948),amplitude(f*1.055)))return 0
    // A bass note alone has a strong second partial. Do not award the
    // upper octave solely on the basis of this partial.
    for(const [div,ratio] of [[2,.67],[3,.43],[4,.34],[5,.28],[6,.23]]){
      if(f/div>60&&a<ratio*amplitude(f/div))return 0
    }
    return a
  })
}
export class ChordTracker{
  constructor(){this.reset()}
  reset(){this.previous=new Map();this.recent=new Map();this.silent=null;this.last=-1e6;this.event=null;this.changed=-1e6}
  read(event,onset,t,reading,mic){
    const keys=event.keys
    if(this.event!==event){
      if(this.event){
        this.changed=t
        for(const k of this.event.keys)this.recent.set(k.m,t)
      }
      this.event=event
      this.streak=new Map()
    }
    const hits=[]
    if(keys.length===1 && onset!==null && keys.some(k=>k.m===onset) && t-this.changed>45){
      hits.push(onset)
      this.previous.set(onset,{event,t,a:reading.level})
    }
    if(reading.level<mic.floor){
      this.silent??=t
      if(t-this.silent>45){this.previous.clear();this.streak.clear()}
    }else{
      this.silent=null
      if(t-this.last>=20&&t-this.changed>=65){
        this.last=t
        const levels=strengths(mic.frame(),mic.piano.ctx.sampleRate,keys,mic.floor)
        keys.forEach(({m},i)=>{
          const a=levels[i],prev=this.previous.get(m)
          if(!a){this.streak.delete(m);this.previous.delete(m);return}
          if(prev&&prev.event!==event&&t-prev.t<165){
            prev.a=Math.max(prev.a,a)
            return
          }
          if(prev&&prev.event!==event&&a<prev.a*1.55){
            prev.a=Math.min(prev.a,a)
            return
          }
          const count=(this.streak.get(m)||0)+1
          this.streak.set(m,count)
          if(count>=2&&!hits.includes(m)&&prev?.event!==event)hits.push(m)
          if(count>=2)this.previous.set(m,{t,event,a})
        })
      }
    }
    if(onset!==null&&!hits.length&&keys.length===1&&t-this.changed>90&&reading.clarity>.93&&t-(this.recent.get(onset)??-1e6)>2350&&strengths(mic.frame(),mic.piano.ctx.sampleRate,[{m:onset}],mic.floor)[0]>reading.rms*.6)hits.push(onset)
    return hits
  }
}
