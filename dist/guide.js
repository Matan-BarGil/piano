import {keysOf} from './arrangement.js'
import {label,noteName} from './audio.js'
const white=m=>![1,3,6,8,10].includes(m%12)
const step=n=>n.oct*7+'CDEFGAB'.indexOf(n.letter)
const glyph=(y,bass)=>`<text class="clef" x="28" y="${y+(bass?50:45)}" font-size="${bass?54:53}" text-anchor="middle">${bass?'𝄢':'𝄞'}</text>`
const staffLines=(y,width)=>Array.from({length:5},(_,i)=>`<path d="M0 ${y+i*11}h${width}"/>`).join('')
function note(n,x,top){
  const y=top+((n.h==='R'?38:26)-step(n))*5.5
  let s=''
  for(let v=top-11;v>=y;v-=11)s+=`<path d="M${x-12} ${v}h24" stroke="currentColor"/>`
  for(let v=top+55;v<=y;v+=11)s+=`<path d="M${x-12} ${v}h24" stroke="currentColor"/>`
  const up=y>top+22,dx=up?6.2:-6.2,dy=up?-34:34
  if(n.acc)s+=`<text x="${x-17}" y="${y+7}" font-size="23" text-anchor="middle" font-family="serif">${n.acc==='#'?'♯':'♭'}</text>`
  s+=`<ellipse rx="7.5" ry="5.35" cx="${x}" cy="${y}" transform="rotate(-21 ${x} ${y})"/>
    <path d="M${x+dx} ${y}v${dy}" stroke="currentColor" stroke-width="1.7"/>`
  const duration=n.hold?n.hold*2:n.d
  const flags=duration>=4?0:duration>=2?1:duration>=.66?2:3
  if(n.hold>=4)s+=`<ellipse rx="5" ry="2.7" cx="${x}" cy="${y}" fill="white" transform="rotate(-21 ${x} ${y})"/>`
  if(flags)s+=`<g transform="translate(${x+dx} ${y+dy}) scale(1 ${up?1:-1})">${Array.from({length:flags},(_,j)=>`<path transform="translate(0 ${j*5.8})" d="M-0.7 0Q2 5 7 8Q15 14 9 23Q12 13 0 9Z"/>`).join('')}</g>`
  if(duration===3||duration===1.5||duration===6)s+=`<circle cx="${x+13}" cy="${y-3}" r="2"/>`
  return s
}
// Keep clefs, highlight and staff mounted for the entire step. Only the
// track moves. A small buffer on each side also bounds the 580-note study.
const displays=new WeakMap()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function makeStaff(box,notes,prefs,idx){
  const width=box.clientWidth||340
  const dual=box.classList.contains('dual')
  const bass=!dual&&notes[0].h==='L'
  const gap=notes[0].keys?(width<480?56:68):width<480?47:width<720?55:62
  const top=65,lower=dual?top+(notes[0].keys?157:88):top
  const ht=lower+103
  const scale=Math.min(1,Math.max(box.clientHeight,1)/ht),w=width/scale
  const anchor=Math.round(Math.max(77+gap,Math.min(w*.32,Math.max(101,(w-(Math.min(notes.length,10)-1)*gap)/2))))
  const baseline=staffLines(top,w)+(dual?staffLines(lower,w):'')
  box.innerHTML=`<svg viewBox="0 0 ${w} ${ht}" role="img">
    <defs><clipPath id="scoreWindow"><rect x="55" width="${w}" height="${ht}"/></clipPath></defs>
    <rect class="band" x="${anchor-gap*.44}" y="0" width="${gap*.88}" height="${ht}" rx="13"/>
    <g stroke="#aba8a3" stroke-width="1.25">${baseline}</g>
    ${glyph(top,bass)}${dual?glyph(lower,true):''}
    <g clip-path="url(#scoreWindow)"><g class="staff-track"></g></g></svg>`
  const track=box.querySelector('.staff-track')
  track.style.transform='translateX('+(-idx*gap)+'px)'
  const cursor=document.querySelector('#cue')
  cursor.innerHTML='<b></b><span></span>'
  const display={notes,top,lower,ht,anchor,gap,span:Math.ceil(w/gap),track,
    svg:box.firstElementChild,band:box.querySelector('.band'),cursor,idx,
    fingers:prefs.fingers,names:prefs.names,nodes:new Map(),when:0}
  displays.set(box,display)
  return display
}
function mountNotes(d,idx){
  if(d.nodes.has(Math.max(0,idx-5)) && d.nodes.has(Math.min(d.notes.length-1,idx+d.span+2)))return
  for(const [i,el] of d.nodes){
    if(i<idx-12||i>idx+d.span+14){el.remove();d.nodes.delete(i)}
  }
  const additions=[]
  for(let i=Math.max(0,idx-10);i<=Math.min(idx+d.span+10,d.notes.length-1);i++){
    if(d.nodes.has(i))continue
    const x=d.anchor+i*d.gap,n=d.notes[i]
    const keys=keysOf(n)
    const groups=['R','L'].map(h=>keys.filter(k=>k.h===h)).filter(g=>g.length)
    let content=''
    for(const g of groups){
      const top=g[0].h==='L'?d.lower:d.top
      for(const k of g)content+=note(k,x,top)
      if(d.fingers)content+=`<text class="finger" x="${x}" y="${n.keys?top-46:19}">${g.map(k=>k.f).join('·')}</text>`
      if(d.names)content+=`<text class="keyname" x="${x}" y="${n.keys?top+94:d.ht-9}">${g.map(k=>g.length>1?label(k).slice(0,-1):label(k)).join('·')}</text>`
    }
    if(n.bar&&i>0&&n.bar!==d.notes[i-1].bar)content+=`<path d="M${x-d.gap/2} ${d.top}V${d.lower+44}" stroke="#c5bab2"/>`
    additions.push(`<g data-index="${i}" class="symbol">${content}</g>`)
  }
  if(additions.length){
    d.track.insertAdjacentHTML('beforeend',additions.join(''))
    for(const el of d.track.children)d.nodes.set(Number(el.dataset.index),el)
  }
}
export function guide(notes,idx,prefs,mode='idle',resize=false,heard=null){
  const box=document.querySelector('#staff')
  if(!box)return
  let d=displays.get(box)
  if(resize||!d||d.notes!==notes||d.names!==prefs.names||d.fingers!==prefs.fingers){
    d=makeStaff(box,notes,prefs,idx)
  }
  mountNotes(d,idx)
  const now=performance.now()
  if(idx!==d.idx){
    const elapsed=now-d.when
    const advance=idx===d.idx+1&&!reduced.matches
    const duration=advance?Math.max(55,Math.min(168,.9*elapsed)):0
    // A new transition starts from the actual in-flight position. Never
    // restart from the previous column when two attacks arrive close together.
    const curve=elapsed<145?'cubic-bezier(.1,.28,.52,1)':'cubic-bezier(.2,.63,.34,1)'
    d.track.style.transition=duration?'transform '+duration+'ms '+curve:'none'
    d.track.style.transform='translateX('+(-idx*d.gap)+'px)'
    d.when=now
    d.idx=idx
  }
  for(const [i,node] of d.nodes){
    const cls='symbol '+(i<idx?'past':i===idx?mode:'future')
    if(node.getAttribute('class')!==cls)node.setAttribute('class',cls)
  }
  const n=notes[idx]
  d.band.setAttribute('class','band '+mode)
  const keys=keysOf(n)
  const multi=keys.length>1
  const names=keys.map(label).join(' + ')
  d.svg.setAttribute('aria-label','Playing guide. '+names)
  d.cursor.classList.toggle('chord',multi)
  d.cursor.firstElementChild.textContent=names
  d.cursor.lastElementChild.textContent=multi?['R','L'].map(h=>{
    const group=keys.filter(k=>k.h===h)
    return group.length?(h==='R'?'Right':'Left')+(prefs.fingers?' '+group.map(k=>k.f).join('·'):''):''
  }).filter(Boolean).join('   /   '):(n.h==='R'?'Right':'Left')+' hand'+(prefs.fingers?' · '+['','Thumb','Index','Middle','Ring','Pinky'][n.f]:'')
  keyboard(notes,idx,prefs,mode,d,resize,heard)
}
function keyboard(notes,idx,prefs,mode,d,resize,heard){
  const box=document.getElementById('keyboard')
  if(!box)return
  if(!d.keyWidth||resize)d.keyWidth=box.clientWidth
  const keys=keysOf(notes[idx]).map(n=>n.m)
  const active=keys[0],wide=d.keyWidth>550
  let max=wide?Math.min(26,Math.floor(d.keyWidth/26)):13
  const count=m=>+white(m)
  function span(lo,hi){
    let size=0
    for(let i=lo;i<=hi;i++)size+=count(i)
    return size
  }
  // Keep a stable keyboard across a phrase. A distant octave or bass
  // passage recenters the viewport when it goes out of range.
  if(d.low===undefined){
    const range=notes.flatMap(keysOf).map(n=>n.m)
    d.low=Math.min(...range)
    d.high=Math.max(...range)
  }
  let lo=d.low,hi=d.high
  if(!white(lo))lo--
  if(!white(hi))hi++
  if(hi===76&&lo===74&&notes.length===5){lo=60;hi=79}
  const low=Math.min(...keys),high=Math.max(...keys)
  const first=low-(!white(low)?1:0),last=high+(!white(high)?1:0)
  if(notes[idx].keys)max=Math.max(max,span(first,last),Math.min(17,span(lo,hi)))
  if(span(lo,hi)>max){
    const old=Number(box.dataset.low),end=Number(box.dataset.high)
    if(first>=old&&last<=end&&box.dataset.max==max){lo=old;hi=end}
    else{
      lo=first;hi=last
      for(const next of notes.slice(idx+1,idx+14).flatMap(keysOf)){
        const left=Math.min(lo,next.m-(white(next.m)?0:1)),right=Math.max(hi,next.m+(white(next.m)?0:1))
        if(span(left,right)>max)continue
        lo=left;hi=right
      }
      while(span(lo,hi)<max){
        if(active-lo<hi-active){lo--;if(!white(lo))lo--}
        else{hi++;if(!white(hi))hi++}
      }
    }
  }else{
    const size=Math.min(max,Math.max(wide?15:10,span(lo,hi)+2))
    let left=true
    while(span(lo,hi)<size){
      if(left){lo--;if(!white(lo))lo--}else{hi++;if(!white(hi))hi++}
      left=!left
    }
  }
  const visible=span(lo,hi)
  if(box.dataset.low!=lo||box.dataset.high!=hi||box.dataset.names!=prefs.names){
    Object.assign(box.dataset,{low:lo,high:hi,names:prefs.names,max})
    let html='',w=100/visible,j=0
    for(let m=lo;m<=hi;m++){
      const type=white(m)?'white':'black'
      html+=`<button class="key ${type}" data-key="${m}" aria-label="${noteName(m)}" style="left:${w*(white(m)?j:j-.31)}%;width:${white(m)?w:w*.62}%">${white(m)&&(prefs.names||m%12===0)?noteName(m):''}</button>`
      if(white(m))j++
    }
    box.innerHTML=html
    box.classList.toggle("dense",visible>14&&!wide)
  }
  box.querySelector('.miss')?.classList.remove('miss')
  for(const el of box.querySelectorAll('.target')){
    if(!keys.includes(+el.dataset.key))el.classList.remove('target','demo','wrong','idle','heard')
  }
  for(const m of keys){
    const key=box.querySelector('[data-key="'+m+'"]')
    key.classList.remove('demo','wrong','idle')
    key.classList.add('target',mode)
    key.classList.toggle('heard',!!heard?.has(m))
  }
}
