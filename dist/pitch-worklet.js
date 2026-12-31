import {detect} from './pitch.js'

// This node emits silence. Audio never goes to the speakers. Keeping the
// analysis on the audio clock means a delayed paint cannot skip a note.
class PianoInput extends AudioWorkletProcessor {
  constructor({processorOptions}){
    super()
    this.floor=processorOptions.floor
    this.port.onmessage=event=>{this.floor=event.data}
    this.hop=Math.round(sampleRate*.010)
    const block=Math.ceil(.036*sampleRate)
    this.ring=new Float32Array(2*block)
    this.pos=0
    this.wait=this.hop
    this.scratch={x:new Float32Array(640),score:new Float32Array(330)}
  }
  process(inputs){
    const input=inputs[0]?.[0]
    if(!input)return true
    const ring=this.ring,limit=ring.length/2
    for(let i=0;i<input.length;i++){
      const j=this.pos
      ring[j]=ring[j+limit]=input[i]
      this.pos=j+1===limit?0:j+1
      if(--this.wait===0){
        this.wait=this.hop
        const sample=detect(ring.subarray(this.pos,this.pos+limit),sampleRate,this.floor,this.scratch)
        this.port.postMessage({sample,t:(currentFrame+i+1)*1000/sampleRate})
      }
    }
    return true
  }
}
registerProcessor('pianora-input',PianoInput)
