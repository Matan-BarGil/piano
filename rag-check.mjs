import assert from 'node:assert/strict'
import {piece,lessons} from './dist/entertainer.js'
import {songs,selected,progressKey} from './dist/catalog.js'
import {stringSamples,detect,Attacks} from './dist/audio.js'
import {ChordTracker,strengths} from './dist/chords.js'
assert.equal(progressKey(songs[0]),'pianora-study-1')
assert.equal(new Set(songs.map(progressKey)).size,songs.length)
assert.equal(selected(new URL('https://localhost/?song=entertainer'),()=>null).id,'entertainer')
assert.equal(piece.reduce((a,n)=>a+n.d,0),416)
assert.equal(new Set(piece.map(n=>n.bar)).size,52)
assert.equal(lessons.flatMap(l=>l.steps).length,38)
assert.deepEqual(lessons.at(-1).steps.at(-1).notes,piece)
for(const step of lessons.flatMap(l=>l.steps)){
  assert(step.notes.length)
  for(const event of step.notes){
    assert(event.d>0)
    assert.equal(new Set(event.keys.map(k=>k.m)).size,event.keys.length)
    assert(event.keys.every(k=>k.hold>0&&k.f>=1&&k.f<=5&&k.m>=36&&k.m<=84))
  }
}
const rate=48000,cache=new Map()
function sample(m){
  if(!cache.has(m))cache.set(m,stringSamples(m,rate))
  return cache.get(m)
}
const mix=new Float32Array(rate*195)
const beat=rate*Number(process.argv[2]||.30)
for(const e of piece){
  const chord=new Float32Array(8192)
  for(const k of e.keys){
    const raw=sample(k.m),gain=k.h==='L'?.35:.5
    const hold=k.short?.18*rate:beat*k.hold*.9
    for(let i=0;i<raw.length&&i<hold+3200;i++){
      const v=raw[i]*gain*Math.exp(Math.min(0,hold-i)/620)
      mix[e.t*beat+i]+=v
      if(i<chord.length)chord[i]+=v
    }
  }
  assert(strengths(chord,rate,e.keys,.003).every(a=>a>0))
}
console.log(piece.length,'columns',piece.flatMap(n=>n.keys).length,'keys, isolated tones passed')
let time=0
const mic={frame:()=>mix.subarray(time-8192,time),floor:.003,piano:{ctx:{sampleRate:rate}}}
const tracker=new ChordTracker(),attacks=new Attacks()
const heard=new Set(),miss=[],early=[],wrong=[]
let j=0
for(time=0;time<416*beat+rate&&j<piece.length;time+=480){
  if(time<8192)continue
  let e=piece[j]
  if(time>(e.t+e.d)*beat){
    miss.push([e.bar,e.t,...e.keys.map(k=>k.m).filter(k=>!heard.has(k))])
    heard.clear();e=piece[++j];if(!e)break
  }
  const reading=detect(mix.subarray(time-4096,time),rate,.003)
  const onset=attacks.update(reading,time/48,.003)
  for(const m of tracker.read(e,onset,time/48,reading,mic)){
    if(!e.keys.some(k=>k.m===m)){wrong.push([e.bar,e.t,m]);continue}
    if(heard.has(m))continue
    if(time<e.t*beat)early.push([e.bar,e.t,m])
    heard.add(m)
  }
  if(heard.size===e.keys.length){heard.clear();j++}
}
console.log('miss',miss.length,miss.slice(0,10),'early',early.length,early.slice(0,10),'wrong',wrong.length,wrong.slice(0,10))
assert.deepEqual(piece.slice(0,6).map(n=>n.m),[74,76,72,69,71,67])
assert.equal(j,piece.length)
assert.deepEqual(miss,[])
assert.deepEqual(early,[])
assert.deepEqual(wrong,[])
