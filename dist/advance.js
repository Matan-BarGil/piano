// MIDI 60 is a control only on the completion screen. This state machine
// runs on the input clock, so a slow paint can't count a note twice.
export class MiddleC {
  constructor(){this.clear()}
  clear(){
    this.listening=false
    this.accepted=false
    this.started=null
    this.since=null
    this.released=false
    this.quiet=null
  }
  arm(){
    this.clear()
    this.listening=true
  }
  update({m,level},attack,t,floor){
    if(!this.listening&&!this.accepted)return 'play'
    const isC=m===60 && level>=floor
    if(!isC){
      this.since=null
      this.quiet??=t
      if(t-this.quiet>=50)this.released=true
    }else this.quiet=null
    if(this.accepted){
      if(this.released || (attack!==null && attack!==60)){
        this.clear()
        return 'play'
      }
      // Ignore the ringing tail of C4, even when the next exercise starts on C4.
      return 'wait'
    }
    this.started??=t
    if(t-this.started<270)return 'wait'
    if(isC && attack===60 && this.released)this.since=t
    if(this.since!==null && t-this.since>=40){
      this.accepted=true
      this.released=false
      this.listening=false
      return 'advance'
    }
    return 'wait'
  }
}
