// One row per bar, one string per hand. Timings are in eighth notes.
// "_" continues the previous attack, "-" rests, "+" groups simultaneous keys.
export function arrangement(rows,beats=8){
  const events=new Map()
  for(const [part,h] of ['R','L'].entries()){
    let last=[]
    rows.forEach((row,i)=>{
      let t=0
      for(const token of row[part].split(' ')){
        const [keys,len='1']=token.split(':')
        const time=i*beats+t
        if(keys==='_'){
          if(!last.length)throw Error('Unattached tie in bar '+(i+1))
          for(const k of last)k.hold+=Number(len)
        }else if(keys==='-')last=[]
        else{
          last=keys.split('+').map(key=>{
            const [,letter,acc,o,f]=/^([A-G])([#b]?)(\d)([1-5])$/.exec(key)
            const oct=+o,m=12*(oct+1)+[0,2,4,5,7,9,11]['CDEFGAB'.indexOf(letter)]+(acc==='#'?1:acc==='b'?-1:0)
            return {m,h,letter,acc,oct,f:+f,hold:+len}
          })
          events.set(time,[...(events.get(time)||[]),...last])
        }
        t+=Number(len)
      }
      if(t!==beats)throw Error('Check '+h+' bar '+(i+1)+' length '+t)
    })
  }
  const ordered=Array.from(events).sort(([a],[b])=>a-b)
  return (from,to,hand='both')=>{
    const end=to*beats
    const subset=ordered.filter(([t])=>t>=(from-1)*beats&&t<end)
      .map(([t,keys])=>[t,keys.filter(k=>hand==='both'||hand===k.h)
        .map(k=>({...k,hold:Math.min(k.hold,end-t)}))]).filter(([,keys])=>keys.length)
    return subset.map(([t,keys],i)=>({...keys[0],keys,d:(subset[i+1]?.[0]??end)-t,bar:Math.floor(t/beats)+1,t}))
  }
}
export const keysOf=n=>n.keys||[n]
