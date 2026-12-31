import {MiddleC} from './advance.js'
import {installButton,installGuide,installAction} from './install.js'
import {micHelp,copyCheckLink} from './mic-help.js'
import {songs,selected,progressKey} from './catalog.js'
import {keysOf} from './arrangement.js'
import {ChordTracker} from './chords.js'
const chordTracker=new ChordTracker()
const names=n=>keysOf(n).map(label).join(' + ')
const noteCount=notes=>notes.reduce((a,n)=>a+keysOf(n).length,0)
import {noteName,label,Piano,Mic,beatTime} from './audio.js'
import {icon,btn,art,bar} from './ui.js'
import {guide} from './guide.js'
const $=s=>document.querySelector(s)
const root=$('#app'),dialog=$('#dialog')
const piano=new Piano(),mic=new Mic(piano)
const shortcut=new MiddleC()
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const song=selected(new URL(location.href),read)
const {lessons,sections,piece}=song
const storageKey=progressKey(song)
try{localStorage.setItem('pianora-song',song.id)}catch{}
piano.tempo=song.tempo
document.title='Pianora · '+song.title
document.body.dataset.song=song.id
document.body.style.setProperty('--cover','url('+song.cover+')')
function renderSongShelf(){
  return '<div class="shelf" role="group" aria-label="Song library">'+songs.map(s=>
    '<button data-act="song:'+s.id+'" aria-pressed="'+(s===song)+'"><img src="'+s.cover+'" alt="">'+s.title+'</button>').join('')+'</div>'
}
const defaults=()=>({progress:{},last:null,total:0,errors:0,weak:[],prefs:{names:true,fingers:true,volume:80,speed:70,sensitivity:65}})
let data=defaults(),storageOk=true
try{data=JSON.parse(localStorage.getItem(storageKey))||data}catch{}
try{
  const prefs=JSON.parse(read('pianora-settings'))||JSON.parse(read('pianora-study-1'))?.prefs
  data.prefs={...defaults().prefs,...data.prefs,...prefs}
}catch{}
data.prefs.middleC??=true
const sync=()=>{
  piano.volume=data.prefs.volume/100
  if(piano.master)piano.master.gain.value=piano.volume
  mic.floor=.035*10**(-data.prefs.sensitivity/55)
}
sync()
let queuedSave
function saveSoon(){
  if(!queuedSave)queuedSave=setTimeout(save,320)
}
function save(){
  clearTimeout(queuedSave);queuedSave=0
  try{localStorage.setItem(storageKey,JSON.stringify(data));localStorage.setItem("pianora-settings",JSON.stringify(data.prefs))}catch{if(storageOk)toast('Storage is disabled. Progress will last until this page closes.');storageOk=false}
}
let session=null,view='learn',toastId,feedbackId,modal='',homeIndex=0,playingIndex=null
const stages=lessons.flatMap((l,i)=>l.steps.map((s,j)=>[i,j]))
const progress=(i,j)=>data.progress[i+'-'+j]||{}
const done=(i,j)=>progress(i,j).complete===true
const count=i=>lessons[i].steps.filter((_,j)=>done(i,j)).length
const finished=i=>count(i)===lessons[i].steps.length
const courseCount=()=>lessons.filter((l,i)=>finished(i)).length
const nextIn=i=>Math.max(0,lessons[i].steps.findIndex((s,j)=>!done(i,j)))
function nextLesson(){
  if(data.last&&!done(...data.last))return data.last
  return stages.find(p=>!done(...p))||[0,0]
}
function toast(txt){
  clearTimeout(toastId)
  $('#toast').textContent=txt;$('#toast').classList.add('shown')
  toastId=setTimeout(()=>$('#toast').classList.remove('shown'),3600)
}
function hand(h){return `<span class="hand ${h.split(' ')[0]}">${icon('hand',16)}${h}</span>`}
function header(){
  return `<header class="site"><div class="wrap"><button class="logo" data-act="learn" aria-label="Pianora home"><img src="/icon.svg" alt="">Pianora</button>
    <nav aria-label="Main navigation">${[['learn','book','Learn'],['practice','keys','Practice'],['progress','bars','Progress']].map(([id,ico,txt])=>btn(id,ico,txt,id===view?'current':'')).join('')}</nav>
    <div class="tools">${btn('test','mic','Mic check','pill outline mic-check')}${btn('settings','settings','','circle','Settings',22)}</div></div></header>`
}
function row(i,next,stats=false){
  const l=lessons[i],current=i===next&&!finished(i),n=count(i),complete=finished(i)
  const pct=Math.round(l.steps.reduce((a,_,j)=>a+(progress(i,j).score||0),0)/Math.max(n,1))
  return `<li class="lesson ${current?'current':''} ${complete?'finished':''}"><div class="number">${complete?icon('check',16):i+1}</div>
    <button data-act="open:${i}" class="tile">
      ${art(i%9)}
      <div class="details"><strong>${l.name}</strong>
      <div class="meta">${hand(l.hand)}<i></i><span>${n&&!complete?n+' of ':''}${l.steps.length} steps</span>${stats&&n?'<i></i>'+pct+'%':''}</div></div>
      <span class="roundplay">${icon(complete?'restart':'play',complete?19:17)}</span>
    </button></li>`
}
function learn(){
  const [next]=nextLesson(),total=courseCount(),started=data.last||Object.keys(data.progress).length
  return `<section class="hero"><div class="hero-copy">
    <h1>${song.title}</h1><p>${song.composer}</p>
    <div class="actions">${btn('start','play',total===lessons.length?'Play again':started?'Continue':'Start lesson','pill primary','',18)}
    ${btn('listen','phones','Listen','pill outline listen','',19)}</div>
    <div id="audio-progress" hidden><input aria-label="Listen position" type="range" min="0" max="${piece.length-1}" value="0"><span></span></div>
    </div></section>
    <section class="curriculum">
      <div class="section-title"><h2>Lessons</h2><div class="summary">${bar(total,lessons.length)}<span>${total} of ${lessons.length} complete</span></div></div>
      <ol class="path">${lessons.map((_,i)=>row(i,next)).join('')}</ol>
    </section>
    <footer>${installButton()}${btn('about','info','About this arrangement','plain','',17)}</footer>`
}
function progressPage(){
  const complete=stages.filter(pair=>done(...pair)).length,accuracy=data.total?Math.round(100*data.total/(data.total+data.errors))+'%':'—'
  return `<div class="subhead"><h1>Your progress</h1><p>${song.title} · Saved on this device</p></div>
    <div class="stats"><article><b>${complete} / ${stages.length}</b>Steps complete</article><article><b>${data.total}</b>Correct notes</article><article><b>${accuracy}</b>Note accuracy</article></div>
    <div class="section-title"><h2>By lesson</h2>${btn('start','play',complete?'Continue':'Start lesson','primary pill','',16)}</div>
    <ol class="path">${lessons.map((_,i)=>row(i,-1,true)).join('')}</ol>
    <footer>Accuracy counts correct notes out of all attempts, including retries. Timing is not scored.</footer>`
}
function practice(){
  return `<div class="subhead"><h1>Practice</h1><p>Pick a section or play through the entire arrangement.</p></div>
    <div class="hero practice-hero"><div class="hero-copy"><h2>${song.title}</h2><p>Full piece · ${noteCount(piece)} notes</p>${btn('section:all','play','Play through','pill primary','',17)}</div></div>
    ${data.weak.length?`<div class="section-title"><h2>Focus practice</h2></div><button class="tile" data-act="focus"><div class="focusicon">${icon('target',30)}</div><div class="details"><strong>Tricky passages</strong><div class="meta">Revisit your recent mistakes</div></div><span class="roundplay">${icon('play',17)}</span></button>`:''}
    <div class="section-title"><h2>Sections</h2></div>
    <div class="blocks">${sections.map((s,i)=>`<button class="tile" data-act="section:${i}">${art([0,5,1,4,8][i]??i%9)}<div class="details"><strong>${s.name}</strong><div class="meta">${noteCount(s.notes)} notes</div></div><span class="roundplay">${icon('play',17)}</span></button>`).join('')}</div>
    <footer>Practice sessions contribute to your note accuracy. Complete the guided steps in Learn to finish a lesson.</footer>`
}
function isDemo(){return playingIndex!==null}
function setListen(){
  const el=$('[data-act=listen]')
  if(!el)return
  el.innerHTML=icon(piano.playing?'pause':'phones',19)+'<span>'+(piano.playing?'Pause':homeIndex?'Resume':'Listen')+'</span>'
  $('#audio-progress').hidden=!(homeIndex||piano.playing)
}
function listen(){
  if(piano.playing){piano.stop();setListen();return}
  const offset=piece.map(n=>n.d*beatTime(100,song.tempo))
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const total=time(offset.reduce((a,b)=>a+b,0))
  piano.play(piece,homeIndex,()=>100,i=>{
    homeIndex=i
    $('#audio-progress input').value=i
    $('#audio-progress span').textContent=time(offset.slice(0,i).reduce((a,b)=>a+b,0))+' / '+total
  },()=>{homeIndex=0;setListen()})
  setListen()
}
function stopAudio(){
  if(queuedSave)save()
  shortcut.clear()
  mic.stop();piano.stop();playingIndex=null
  clearTimeout(feedbackId)
}
function home(tab='learn'){
  stopAudio();session=null;closeModal()
  session=null;view=tab;homeIndex=0
  document.body.classList.remove('player')
  root.innerHTML=header()+'<main class="wrap">'+renderSongShelf()+(tab==='learn'?learn():tab==='practice'?practice():progressPage())+'</main>'
  const shelf=$('.shelf')
  const current=shelf.querySelector('[aria-pressed=true]')
  if(current.offsetLeft+current.offsetWidth>shelf.offsetLeft+shelf.clientWidth)
    shelf.scrollLeft=current.offsetLeft-shelf.offsetLeft-12
  window.scrollTo(0,0)
}
function closeModal(){
  if(modal==='test')mic.stop()
  if(modal==='completed'&&!shortcut.accepted)shortcut.clear()
  if(dialog.open)dialog.close()
  modal=''
  if(session&&session.ended){session.ended=false;restart()}
}
function show(type,title,body){
  modal=type
  dialog.innerHTML=`<div class="popup"><div class="line"><h2 id="dialog-heading">${title}</h2>${btn('close','close','','circle','Close')}</div>${body}</div>`
  if(!dialog.open)dialog.showModal()
}
function start(i,j,reset=false){
  const s=lessons[i].steps[j],p=progress(i,j)
  startPlayer({...s,i,j,pos:reset?0:p.pos||0,errors:reset?0:p.misses||0})
  data.last=[i,j];save()
}
function free(name,notes,tip=notes.some(n=>n.keys?.length>1)?'Play stacked notes together or one at a time. Use Demo to hear the rhythm.':'Play one key at a time. Use Demo to hear the rhythm.'){
  startPlayer({name,notes,tip,i:-1,j:-1,pos:0,errors:0})
}
function startPlayer(s){
  if(session)session.ended=false
  closeModal()
  if(!session)history.pushState({playing:true},'','#play')
  clearTimeout(feedbackId)
  if(piano.playing)piano.stop()
  playingIndex=null
  chordTracker.reset()
  session={...s,heard:new Set(),wrong:0,loop:false,ended:false,demoPos:null}
  const lesson=lessons[s.i],dual=s.notes.some(n=>keysOf(n).some(k=>k.h==='L'))&&s.notes.some(n=>keysOf(n).some(k=>k.h==='R'))
  document.body.classList.add('player')
  root.innerHTML=`<header class="player-head wrap">
    ${btn('exit','close','','circle outline','Exit practice',21)}
    <div class="player-title">${lesson?'Lesson '+(s.i+1)+' · '+lesson.name:'Practice · '+song.title}</div>
    ${btn('settings','settings','','circle','Settings',22)}</header>
    <main class="studio wrap">
    <div class="intro">
      <div>${lesson?`<button data-act="steps" class="step-select">Step ${s.j+1} of ${lesson.steps.length} ${icon('chevron',16)}</button>`:'<span class="step-select">Free practice</span>'}
      <h1>${s.name}</h1></div>
      <p>${s.tip}</p>${btn('tip','info','','circle tipbtn','Lesson tip')}</div>
    <section class="music">
      <div class="line status"><button id="cue" data-act="hint" aria-label="Hear target note"></button>
      <div id="counts">${bar(0,s.notes.length)}<span></span></div></div>
      <div id="staff" class="${dual?'dual':''}"></div>
      <div class="line feedback"><div id="feedback" role="status"></div>
      ${btn('hint','volume','Hear note','hint','Hear note',17)}</div>
      <div id="keyboard" aria-label="On-screen piano"></div>
    </section>
    <div class="controls">
      <div class="transport">
      ${btn('restart','restart','','circle','Restart step')}
      ${btn('demo','phones','Demo','pill outline','',19)}
      ${btn('speed','speed',data.prefs.speed+'%','pill outline','Demo speed',19)}
      ${btn('loop','repeat','','circle','Loop step')}
      </div>
      ${btn('mic','mic','Start mic','pill primary mic-toggle')}</div>
    <div id="notices"></div>
    </main>`
  window.scrollTo(0,0)
  setMic();paint();feedback()
}
function paint(mode,resize=false){
  if(!session)return
  const s=session,idx=playingIndex??s.pos
  guide(s.notes,idx,data.prefs,mode||(isDemo()?'demo':'idle'),resize,isDemo()?null:s.heard)
  $('#counts i').style.width=100*idx/s.notes.length+'%'
  $('#counts span').textContent=s.notes[idx].bar?'Bar '+s.notes[idx].bar:(idx+1)+' / '+s.notes.length
}
function feedback(message='',kind=''){
  if(!session)return
  const el=$('#feedback')
  el.textContent=message||(mic.stream?'Listening for '+names(session.notes[session.pos]):'Start the mic or tap a key')
  el.className=kind
}
function remember(){
  const s=session
  if(s.i>=0){
    data.progress[s.i+'-'+s.j]={...progress(s.i,s.j),pos:s.pos,misses:s.errors}
    data.last=[s.i,s.j]
  }
  saveSoon()
}
function attempt(m,touch){
  const s=session
  if(!s||s.ended||dialog.open)return
  if(touch)shortcut.clear()
  if(isDemo()){if(!touch)return;halt()}
  const expected=s.notes[s.pos]
  clearTimeout(feedbackId)
  if(touch)piano.sound(m,.34)
  const keys=keysOf(expected)
  if(s.heard.has(m))return
  if(!keys.some(k=>k.m===m)){
    data.errors++;s.errors++;s.wrong++
    if(s.i>=0){
      const key=[s.i,s.j,s.pos].join('-')
      data.weak=[key,...data.weak.filter(w=>w!==key)].slice(0,5)
      if(s.wrong===2&&data.prefs.speed>50){
        s.slower=true
        $('[data-act=speed] span').textContent='50%'
      }
    }
    paint('wrong')
    $('#keyboard [data-key="'+m+'"]')?.classList.add('miss')
    const correction=keys.length===1&&Math.abs(expected.m-m)===12?'One octave '+(expected.m>m?'higher':'lower'):'Try '+keys.filter(k=>!s.heard.has(k.m)).map(label).join(' + ')
    feedback('Heard '+noteName(m)+' · '+correction,'bad')
    if(s.wrong>=2)$('#notices').innerHTML=`<div class="tipline">${btn('small-demo','phones','Hear this passage','mini')}<span>Release each key. Play the orange key next.</span></div>`
    remember()
    return
  }
  s.heard.add(m)
  if(s.heard.size<keys.length){
    paint()
    feedback('Next · '+keys.filter(k=>!s.heard.has(k.m)).map(label).join(' + '),'good')
    return
  }
  s.heard.clear()
  $('#notices').innerHTML=''
  if(!s.wrong&&s.i>=0)data.weak=data.weak.filter(k=>k!==[s.i,s.j,s.pos].join('-'))
  s.wrong=0;s.demoPos=null
  data.total+=keys.length
  if(s.pos===s.notes.length-1){complete();return}
  s.pos++
  remember();paint()
  feedback(names(expected)+' correct','good')
  feedbackId=setTimeout(()=>feedback(),650)
}
function complete(){
  const s=session,len=noteCount(s.notes),score=Math.round(100*len/(len+s.errors))
  if(s.i>=0){
    data.progress[s.i+'-'+s.j]={complete:true,score,misses:0,pos:0}
    const next=stages[stages.findIndex(([i,j])=>s.i===i&&s.j===j)+1]
    data.last=next&&!done(...next)?next:null
  }
  save()
  if(s.loop){restart();feedback('Round complete · '+score+'%','good');return}
  s.ended=true
  const last=s.i>=0&&s.j===lessons[s.i].steps.length-1
  const final=last&&s.i===lessons.length-1
  const title=s.i<0?'Practice complete':last&&finished(s.i)?courseCount()===lessons.length?'Course complete!':'Lesson complete!':'Step complete!'
  let txt=s.i<0?'Back to practice':final?'Back to lessons':last?'Next lesson':'Next step'
  show('completed',title,`<div class="successicon">${icon(last?'trophy':'check',34)}</div>
    <h3>${s.name}</h3><p>${len} correct notes · ${score}% accuracy</p>
    ${s.errors?'<p>Try another round to smooth out the tricky notes.</p>':''}
    ${s.i>=0&&!final&&data.prefs.middleC?'<div id="advance"></div>':''}
    <div class="stack">${btn(s.i<0||final?'exit':'next',null,txt,'primary pill')}${btn('again','restart','Play again','outline pill')}${s.i>=0&&!final?btn('exit',null,'Back to lessons','plain'):''}</div>`)
  updateShortcut()
}
function updateShortcut(){
  if(modal!=='completed')return
  const box=$('#advance')
  if(!box)return
  shortcut.clear()
  if(mic.stream){
    shortcut.arm()
    box.innerHTML=`<div class="c4"><div>${icon('mic',18)}<strong>Play middle C (C4) to continue</strong></div>
      <span>Release the last key first.</span></div>`
  }else{
    box.innerHTML=btn('advance-mic','mic',mic.pending?'Cancel':'Enable mic to continue with C4','plain','',18)+'<div id="advance-error"></div>'
  }
}
function setDemo(){
  const b=$('[data-act=demo]')
  if(!b)return
  b.innerHTML=icon(isDemo()?'pause':'phones',18)+'<span>'+(isDemo()?'Pause':session.demoPos!=null?'Resume':'Demo')+'</span>'
}
function halt(){
  if(isDemo())piano.stop()
  playingIndex=null
  if(session){setDemo();paint();feedback()}
}
function demo(short=false){
  clearTimeout(feedbackId)
  const s=session
  if(isDemo()){s.demoPos=playingIndex;halt();return}
  const from=short?Math.max(s.pos-2,0):s.demoPos??s.pos
  const seq=short?s.notes.slice(0,s.pos+2):s.notes
  playingIndex=from
  piano.play(seq,from,()=>s.slower?50:data.prefs.speed,i=>{playingIndex=i;paint()},()=>{
    playingIndex=null;s.demoPos=null;setDemo();paint();feedback('Your turn · '+names(s.notes[s.pos]))
  },()=>s.loop&&!short)
  feedback('Demo · Listen and watch','demo')
  setDemo()
}
function restart(){
  const s=session
  clearTimeout(feedbackId)
  s.heard.clear();chordTracker.reset();s.pos=0;s.errors=0;s.wrong=0;s.demoPos=null
  $('#notices').innerHTML=''
  halt();remember()
}
function setMic(){
  updateShortcut()
  const btn=$('[data-act=mic]')
  if(!btn)return
  btn.classList.toggle('on',!!mic.stream)
  btn.innerHTML=icon('mic',20)+'<span>'+(mic.stream?'Mic on':mic.pending?'Cancel':'Start mic')+'</span><div class="meter"><i></i></div>'
}
function micError(error){
  setMic()
  const container=modal==='test'?$('#test-info'):modal==='completed'?$('#advance-error'):$('#notices')
  if(!container)return
  const message={
    NotReadableError:'The microphone is busy. Close other apps using it, then tap Start mic again.',
    NotFoundError:'No microphone was found. Connect or enable a microphone, then retry.',
    Disconnected:'Your microphone disconnected. Tap Start mic to reconnect.',
    AbortError:'The microphone could not start. Tap Start mic to retry.'
  }[error]
  container.innerHTML=message?'<p class="error" role="alert">'+message+'</p>':micHelp(error,navigator.userAgent,window.top!==window.self)
  container.scrollIntoView({block:'nearest'})
}
async function toggleMic(){
  shortcut.clear()
  chordTracker.reset()
  if(mic.pending||mic.stream){
    mic.stop();setMic();feedback()
    if(modal==='test')$('#test-info').textContent='Microphone off'
    return
  }
  if(session&&!session.ended){halt();$('#notices').innerHTML=''}
  if(modal==='test')$('#test-info').textContent='Allow microphone access, then play a single key.'
  let meter,lastMeter=-100
  const request=mic.start((reading,onset,t)=>{
    if(t-lastMeter>45){
      if(!meter?.isConnected)meter=$('.meter i')
      if(meter)meter.style.transform='scaleX('+Math.min(1,Math.sqrt(reading.level)*2.8)+')'
      lastMeter=t
    }
    const command=shortcut.update(reading,onset,t,mic.floor)
    if(command==='advance' && modal==='completed' && session?.ended && $('#advance')){
      handle('next')
      return
    }
    if(command==='wait'||modal==='completed')return
    if(modal==='test'){
      if(onset!==null)$('#test-info').innerHTML='<b>'+noteName(onset)+'</b> · '+Math.round(reading.frequency)+' Hz'
    }else if(session&&!dialog.open&&!isDemo()){
      const event=session.notes[session.pos]
      if(!event.keys){if(onset!==null)attempt(onset,false);return}
      const hits=chordTracker.read(event,onset,t,reading,mic)
      for(const key of hits){
        if(session.notes[session.pos]!==event||session.ended)break
        attempt(key,false)
      }
    }
  },micError)
  if(mic.pending)setMic()
  await request
  if(mic.stream)setMic()
  feedback()
  if(mic.stream&&modal==='test')$('#test-info').textContent='Listening · Play one key'
}
function slider(key,title,min=0,max=100,inc=1){
  return `<label class="range"><div class="line"><b>${title}</b><output>${data.prefs[key]}%</output></div>
    <input type="range" data-pref="${key}" min="${min}" max="${max}" step="${inc}" value="${data.prefs[key]}" aria-label="${title}"></label>`
}
function settings(){
  if(isDemo())halt()
  show('settings','Settings',`
  ${installButton()}
  ${[['names','Note names'],['fingers','Finger numbers'],['middleC','Play C4 to continue']].map(([key,txt])=>`<label class="line switch">${txt}<input type="checkbox" data-pref="${key}" ${data.prefs[key]?'checked':''}></label>`).join('')}
  ${slider('volume','Piano volume')}${slider('speed','Demo speed',30,120,5)}${slider('sensitivity','Mic sensitivity')}
  <p>Increase sensitivity for a quiet piano. Lower it if the room is noisy.</p>
  <div class="stack">${btn('close',null,'Done','primary pill')}${btn('about','info','About this arrangement','plain')}</div>`)
}
function test(){
  if(piano.playing){piano.stop();setListen()}
  show('test','Mic check',`<p>Set your phone near the piano. Play one note at a time without the sustain pedal. Try middle C (C4).</p>
  <div id="test-info">Ready to listen</div>
  <div class="stack">${btn('mic','mic','Start mic','pill primary mic-toggle')}</div>
  ${slider('sensitivity','Mic sensitivity')}
  <p>Audio stays on your device. Closing this window stops the test.</p>`)
}
function about(){
  show('about','About the music',`${song.about}
  <p>Finger 1 is the thumb, 5 the pinky. Use the suggested fingering where comfortable. C4 is middle C.</p>
  <p>Only note accuracy is scored. Your progress stays in this browser.</p>
  <div class="stack">${btn('close',null,'Got it','primary pill')}</div>`)
}
function chooseStep(){
  halt()
  show('steps',lessons[session.i].name,`<div class="stepchoices">${lessons[session.i].steps.map((s,j)=>`<button data-act="step:${j}" class="${session.j===j?'selected':''}"><b>${j+1}</b><span>${s.name}</span>${done(session.i,j)?icon('check'):''}</button>`).join('')}</div>`)
}
function handle(action){
  const [id,arg]=action.split(':'),s=session
  switch(id){
    case 'song':{
      if(arg===song.id||!songs.some(v=>v.id===arg))break
      stopAudio()
      const url=new URL(location.href)
      url.search='?song='+arg
      url.hash=''
      if(view!=='learn')url.searchParams.set('tab',view)
      location.replace(url.href)
      break
    }
    case 'learn':case 'progress':case 'practice':home(id);break
    case 'start':start(...nextLesson());break
    case 'listen':listen();break
    case 'open':start(+arg,nextIn(+arg));break
    case 'section':arg==='all'?free(song.title,piece):free(sections[arg].name,sections[arg].notes);break
    case 'focus':free('Tricky passages',data.weak.flatMap(k=>{
      const [i,j,pos]=k.split('-').map(Number)
      return lessons[i].steps[j].notes.slice(Math.max(0,pos-2),pos+3)
    }),'Replay the notes around your latest mistakes. The pitch guide waits for the correct key.');break
    case 'mic':case 'advance-mic':toggleMic();break
    case 'copy-mic':copyCheckLink($(modal==='test'?'#test-info [data-act=copy-mic]':modal==='completed'?'#advance-error [data-act=copy-mic]':'#notices [data-act=copy-mic]'));break
    case 'settings':settings();break
    case 'install':installGuide(show);break
    case 'test':test();break
    case 'about':about();break
    case 'tip':show('tip',s.name,`<p>${s.tip}</p><p>Finger 1 is your thumb and 5 is your pinky. Play the orange key. Wait until the next note appears before playing again.</p><div class="stack">${btn('close',null,'Got it','pill primary')}</div>`);break
    case 'close':closeModal();break
    case 'exit':if(history.state?.playing)history.back();else home(view);break
    case 'again':closeModal();break
    case 'steps':chooseStep();break
    case 'step':start(s.i,+arg);break
    case 'next':if(s.j+1===lessons[s.i].steps.length)start(s.i+1,0);else start(s.i,s.j+1);break
    case 'hint':halt();for(const k of keysOf(s.notes[s.pos]))piano.sound(k.m,.65);break
    case 'demo':demo();break
    case 'small-demo':if(isDemo())halt();demo(true);break
    case 'restart':restart();break
    case 'loop':{
      s.loop=!s.loop
      const b=$('[data-act=loop]')
      b.classList.toggle('looping',s.loop);b.setAttribute('aria-pressed',s.loop)
      toast(s.loop?'Loop on · This step will repeat':'Loop off')
      break
    }
    case 'speed':{
      if(s.slower){data.prefs.speed=50;s.slower=false;save()}
      show('speed','Playback speed',slider('speed','Demo speed',30,120,5)+`<p>100% is ${song.tempo} quarter notes per minute. In practice, the guide always waits for the right note.</p><div class="stack">${btn('close',null,'Done','primary pill')}</div>`)
      break
    }
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(['copy-install','install-prompt'].includes(b?.dataset.act))installAction(b)
  else if(b?.dataset.act)handle(b.dataset.act)
  else if(b?.dataset.key)attempt(+b.dataset.key,true)
  else if(e.target===dialog)closeModal()
})
document.addEventListener('input',e=>{
  const el=e.target,k=el.dataset.pref
  if(k){
    data.prefs[k]=el.type==='checkbox'?el.checked:+el.value
    if(el.type==='range')el.closest('label').querySelector('output').textContent=el.value+'%'
    sync();save()
    if(session){
      if(k==='speed'){session.slower=false;$('[data-act=speed] span').textContent=el.value+'%'}
      paint()
    }
  }else if(el.matches('#audio-progress input')){
    if(piano.playing)piano.stop()
    homeIndex=+el.value
    $('#audio-progress span').textContent=Math.round(homeIndex/(piece.length-1)*100)+'%'
    setListen()
  }
})
document.addEventListener('change',e=>{if(e.target.matches('#audio-progress input'))listen()})
dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal()})
window.addEventListener('popstate',()=>home(view))
window.addEventListener('resize',()=>{if(session)paint(undefined,true)})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(isDemo())halt()
    stopAudio();setListen();setMic();feedback()
    if(modal==='test'&&!$('#test-info .mic-help'))$('#test-info').textContent='Microphone off'
  }
})
window.addEventListener('pagehide',stopAudio)
if(location.hash)history.replaceState(null,'',location.pathname+location.search)
const initial=new URL(location.href)
const tab=initial.searchParams.get('tab')
if(initial.searchParams.has('song')||tab){
  initial.searchParams.delete('song')
  initial.searchParams.delete('tab')
  history.replaceState(null,'',initial)
}
home(['practice','progress'].includes(tab)?tab:'learn')

if(new URLSearchParams(location.search).get('mic')==='1')test()
else if(new URLSearchParams(location.search).get('install')==='1')installGuide(show)
