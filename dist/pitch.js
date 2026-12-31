export function detect(frame,rate,floor=.004,workspace){
  // Average into short blocks (~12 kHz) and remove DC. A 35 ms window
  // contains over two periods of C2, the lowest key in this score.
  const stride=Math.max(1,Math.round(rate/12000)),sr=rate/stride
  const len=Math.min(Math.floor(frame.length/stride),Math.floor(sr*.035))
  const x=workspace?.x||new Float32Array(len)
  let mean=0,sum=0,fast=0
  for(let i=0,j=frame.length-len*stride;i<len;i++){
    let v=0
    for(let k=0;k<stride;k++)v+=frame[j++]
    x[i]=v/stride
    mean+=x[i]
  }
  mean/=len
  for(let i=0;i<len;i++){
    x[i]-=mean
    sum+=x[i]*x[i]
    if(i>=len*.76)fast+=x[i]*x[i]
  }
  const level=Math.sqrt(fast/(len*.24)),rms=Math.sqrt(sum/len)
  const blank={m:null,level,rms}
  if(rms<floor||level<floor*.75)return blank
  // McLeod normalized square difference. Compare the first strong peak
  // with later peaks to reject harmonics of a decaying piano string.
  const max=Math.min(len>>1,Math.ceil(sr/60)),min=Math.max(2,Math.floor(sr/1630))
  const score=workspace?.score||new Float32Array(max+2),peaks=[]
  score[0]=1
  let energy=2*sum,best=0,negative=false
  for(let lag=1;lag<=max+1;lag++){
    energy-=x[lag-1]**2+x[len-lag]**2
    let corr=0
    for(let i=0;i<len-lag;i++)corr+=x[i]*x[i+lag]
    score[lag]=2*corr/Math.max(1e-10,energy)
    if(score[lag]<0)negative=true
    if(negative&&lag>min&&score[lag-1]>=score[lag-2]&&score[lag-1]>score[lag]&&score[lag-1]>.68){
      peaks.push(lag-1)
      best=Math.max(best,score[lag-1])
    }
  }
  if(best<.74)return blank
  const p=peaks.find(k=>score[k]>=best*.90)
  if(!p)return blank
  const denom=score[p-1]+score[p+1]-2*score[p]
  const period=p+(denom?(score[p-1]-score[p+1])/(2*denom):0)
  const freq=sr/period,raw=69+12*Math.log2(freq/440),m=Math.round(raw)
  if(m<36||m>90||Math.abs(m-raw)>.44)return blank
  return {m,level,rms,clarity:score[p],frequency:freq,cents:Math.round((raw-m)*100)}
}
export class Attacks{
  constructor(){this.reset()}
  reset(){this.prev=0;this.candidate=null;this.last=null;this.when=-1000;this.start=0;this.quietAt=null;this.peak=0;this.restrike=null}
  update({m,level,rms,clarity=0},t,floor){
    if(level<floor||rms<floor){
      if(this.quietAt==null)this.quietAt=t
      if(t-this.quietAt>50){this.last=null;this.peak=0}
    }else this.quietAt=null
    if(t-this.when>64 && level>floor*1.6 && level>this.prev*1.48 && level>this.peak*.16)this.restrike=t
    this.prev=level
    if(m!==this.candidate){this.candidate=m;this.start=t}
    // A clear change of pitch can be accepted sooner than a new attack
    // on the same key. A decaying note must never count as a second press.
    const stable=clarity>=.91 && m>=48 ? 17 : 27
    if(m==null||level<floor||t-this.start<stable||t-this.when<(this.last===m?85:62))return null
    if(this.last===m&&(this.restrike==null||t-this.restrike<38)){this.peak=Math.max(this.peak,level);return null}
    if(this.last!==null && this.last!==m && level<this.peak*.065 && t-this.when<1200)return null
    this.last=m;this.when=t;this.restrike=null;this.peak=level
    return m
  }
}
