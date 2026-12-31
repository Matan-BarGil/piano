import {strict as assert} from 'node:assert'
import {piece,lessons} from './dist/score.js'
import {detect,Attacks,stringSamples,hz} from './dist/audio.js'
const set=new Set([...piece,...lessons.flatMap(l=>l.steps.flatMap(s=>s.notes))].map(n=>n.m))
let passed=0,n=0
for(const rate of [44100,48000]){
 for(const m of set){
  let data=stringSamples(m,rate)
  for(let i of [0,4000,12000,26000]){
    let frame=data.slice(i,i+4096).map(v=>v*.18+(Math.random()-.5)*.001)
    const d=detect(frame,rate)
    if(d.m===m)passed++
    else console.log('miss',rate,m,i,d.m)
    n++
  }
 }
}
assert.equal(passed,n)
console.log('hit',passed,n,'unique keys',set.size)
assert.equal(detect(new Float32Array(4096),48000).m,null)
for(let speed of [150,220,360,650]){
 const rate=48000,hop=rate*speed/1000
 const audio=new Float32Array(4096+hop*14)
 const melody=[76,75,76,75,76,71,74,72,69,60,60,60,60,60]
 melody.forEach((m,k)=>{
  const note=stringSamples(m,rate)
  for(let i=0;i<hop*.95;i++)audio[4096+k*hop+i]+=note[i]*.3*Math.min(1,(hop*.95-i)/500)
 })
 let a=new Attacks(),heard=[]
 for(let i=0;i+4096<=audio.length;i+=800){
   let d=detect(audio.slice(i,i+4096),rate)
   const key=a.update(d,i*1000/rate,.003)
   if(key!==null)heard.push(key)
 }
 assert.deepEqual(heard,melody)
 console.log(speed,heard.join(' '),heard.join()==melody.join())
}
// Exercise the actual stream-to-note callback using a simulated analyser.
// No device permissions are required. Include a silent tail in each sample.
import {Mic} from './dist/audio.js'
let next,stopped=false,data,offset,callback=[]
const analyser={getFloatTimeDomainData(buffer){buffer.fill(0);buffer.set(data.subarray(offset,offset+buffer.length))}}
globalThis.requestAnimationFrame=fn=>{next=fn;return 1}
globalThis.cancelAnimationFrame=()=>{next=null}
globalThis.document={}
Object.defineProperty(globalThis,'navigator',{value:{mediaDevices:{getUserMedia:async()=>({
 getTracks:()=>[{stop(){stopped=true}}],getAudioTracks:()=>[{}]
})}}})
const player={lastOutput:0,playing:false,init:()=>({sampleRate:48000,createMediaStreamSource:()=>({connect(){},disconnect(){}}),createAnalyser:()=>analyser})}
const mic=new Mic(player)
await mic.start((reading,key)=>{if(key!==null)callback.push(key)},error=>assert.fail(error))
let time=0
const all=[...lessons[0].steps[2].notes.map(n=>n.m),...set,60,60,60]
for(const m of all){
  data=new Float32Array(48000*.38)
  for(let i=0;i<48000*.18;i++){
    const phi=2*Math.PI*hz(m)*i/48000
    data[i+4096]=(.06*Math.sin(phi)+.022*Math.sin(2*phi)+.01*Math.sin(3*phi))*Math.exp(-i*.00014)
  }
  for(offset=0;offset<data.length-4096;offset+=800){
    time+=1000/60;next(time)
  }
}
assert.deepEqual(callback,all)
player.playing=true
for(offset=0;offset<8000;offset+=800){time+=1000/60;next(time)}
assert.deepEqual(callback,all)
mic.stop()
assert(stopped&&!next)
console.log('Microphone simulation passed, including suppression of speaker playback and stream cleanup')
assert.equal(lessons.length,9)
assert.equal(lessons.flatMap(l=>l.steps).length,36)
assert.equal(piece.length,580)
for(let l of lessons)for(let s of l.steps)for(let n of s.notes)assert(n.d>0 && n.m>=40 && n.m<=88 && n.f>=1 && n.f<=5)
// A browser denial must not be treated as a weak audio signal.
import {micHelp,checkLink} from './dist/mic-help.js'
let denied=null,requests=0
const receive=reason=>{denied=reason}
navigator.mediaDevices.getUserMedia=async()=>{requests++;throw new DOMException('blocked','NotAllowedError')}
await mic.start(()=>{},receive)
assert.equal(denied,'NotAllowedError')
assert.equal(mic.pending,false)
assert.equal(mic.stream,null)
document.featurePolicy={allowsFeature:()=>false}
await mic.start(()=>{},receive)
assert.equal(denied,'PolicyBlocked')
assert.equal(requests,1)
delete document.featurePolicy
delete navigator.mediaDevices
await mic.start(()=>{},receive)
assert.equal(denied,'NoMediaAPI')
const mobile=micHelp('NotAllowedError','Android 14; wv) Chrome/120.0',false)
assert(mobile.includes('Open in Chrome')&&mobile.includes('Copy link')&&mobile.includes(encodeURIComponent(checkLink)))
const chrome=micHelp('NotAllowedError','Android 14 Chrome/120.0',false)
assert(chrome.includes('Site settings')&&chrome.includes('Apps › Chrome')&&!chrome.includes('intent://'))
assert(!micHelp('NotAllowedError','iPhone',true).includes('intent://'))
console.log('Permission error and Android browser recovery tests passed')
