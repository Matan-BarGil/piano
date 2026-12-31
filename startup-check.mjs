// Smoke-test app initialization without a browser or any actual user data.
import assert from 'node:assert/strict'
import {songs} from './dist/catalog.js'
const noop=()=>{}
const root={},dialog={addEventListener:noop}
const nodes={'#app':root,'#dialog':dialog,'.shelf':{querySelector:()=>({offsetLeft:0,offsetWidth:100}),clientWidth:360,offsetLeft:0}}
globalThis.document={body:{style:{setProperty:noop},dataset:{},classList:{remove:noop}},querySelector:s=>nodes[s],addEventListener:noop}
globalThis.window={scrollTo:noop,addEventListener:noop}
globalThis.matchMedia=()=>({matches:false})
globalThis.history={replaceState:noop}
globalThis.localStorage={getItem:()=>null,setItem:noop}
Object.defineProperty(globalThis,'navigator',{value:{}})
globalThis.cancelAnimationFrame=noop
for(const song of songs){
  for(const tab of ['learn','progress','practice']){
    globalThis.location=new URL('https://localhost/?song='+song.id+'&tab='+tab)
    root.innerHTML=''
    await import('./dist/app.js?test='+song.id+tab)
    assert(root.innerHTML.includes('aria-label="Song library"'))
    assert(root.innerHTML.includes('data-act="song:'+song.id+'" aria-pressed="true"'))
    assert(root.innerHTML.includes({learn:'<h2>Lessons',practice:'<h1>Practice',progress:'<h1>Your progress'}[tab]))
    console.log(song.id,tab,'OK')
  }
}
