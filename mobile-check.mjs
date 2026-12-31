import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {hz,Attacks} from './dist/audio.js'
import {MiddleC} from './dist/advance.js'
import {lessons} from './dist/score.js'

const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
assert.equal(manifest.start_url,'/')
assert.equal(manifest.scope,'/')
assert(readFileSync('dist/index.html','utf8').includes('crossorigin="use-credentials"'))
for(const s of [192,512]){
  const file=manifest.icons.find(i=>i.sizes===s+'x'+s).src
  const buf=readFileSync('dist'+file)
  assert.equal(buf.readUInt32BE(16),s)
  assert.equal(buf.readUInt32BE(20),s)
}

let Processor
globalThis.AudioWorkletProcessor=class{constructor(){this.port={}}}
globalThis.registerProcessor=(name,c)=>{assert.equal(name,'pianora-input');Processor=c}
await import('./dist/pitch-worklet.js')
function simulate(rate,sequence,onFrame){
  globalThis.sampleRate=rate
  const worker=new Processor({processorOptions:{floor:.003}})
  const a=new Attacks
  const attacks=[]
  worker.port.postMessage=({sample,t})=>{
    const m=a.update(sample,t,.003)
    if(m!==null)attacks.push([m,t])
    onFrame?.(sample,m,t)
  }
  const samples=new Float32Array(Math.ceil((sequence.at(-1)[0]+sequence.at(-1)[2]+150)*rate/1000))
  for(const [when,m,d] of sequence){
    const start=Math.round(when*rate/1000)
    const freq=hz(m)
    for(let i=0;i<Math.ceil((d+32)*rate/1000);i++){
      const time=i/rate
      const phi=2*Math.PI*time*freq
      const envelope=.15*Math.min(1,time*300)*Math.exp(-time*1.4-Math.max(0,time-d*.001)*100)
      samples[start+i]+=envelope*(Math.sin(phi)+.4*Math.sin(2*phi)+.21*Math.sin(3*phi))
    }
  }
  for(let i=0;i<samples.length;i+=128){
    globalThis.currentFrame=i
    worker.process([[samples.subarray(i,i+128)]])
  }
  return attacks
}
const pitches=lessons[1].steps.at(-1).notes.slice(0,17).map(n=>n.m)
for(let rate of [44100,48000,96000]){
  for(let dt of [90,110,150,220]){
    const heard=simulate(rate,pitches.map((m,j)=>[dt*j,m,dt-8]))
    const delays=heard.map(([,t],j)=>t-dt*j)
    assert.deepEqual(heard.map(e=>e[0]),pitches)
    assert(Math.max(...delays)<85)
    console.log(rate,dt+'ms',heard.length,'notes, median delay',delays.sort((a,b)=>a-b)[8]+'ms')
  }
  const repeats=[60,60,60,60,60]
  assert.deepEqual(simulate(rate,repeats.map((m,i)=>[i*155,m,118])).map(e=>e[0]),repeats)
  for(const final of [60,76]){
    const gate=new MiddleC()
    let stage=0,advances=0,notes=[]
    const seq=[[0,final,780],[1050,72,90],[1390,60,700],[2350,60,220],[2750,64,300]]
    simulate(rate,seq,(reading,onset,t)=>{
      const cmd=gate.update(reading,onset,t,.003)
      if(cmd==='advance'){assert(t>=1390&&t<1580);stage++;advances++}
      else if(cmd==='play'&&onset!==null){
        if(!stage){stage=1;gate.arm()}
        else notes.push(onset)
      }
    })
    assert.equal(advances,1)
    assert.deepEqual(notes,[60,64])
  }
}
console.log('Install manifest, live input pipeline, held C4, wrong octave, distinct next-step C4, and repeated keys passed')
