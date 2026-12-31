import {chromeIntent,copyCheckLink} from './mic-help.js'
import {btn} from './ui.js'

const standalone=matchMedia('(display-mode: standalone)')
const installLink='https://elise-piano.coiledabbey512.chatgpt.site/?install=1'
let pending=null,installed=false
const launched=()=>installed||standalone.matches||navigator.standalone===true

export function installButton(){
  return launched()?'':btn('install','install','Install Pianora','pill outline install-app')
}

function refresh(){
  for(const el of document.querySelectorAll('.install-app'))el.hidden=launched()
  const prompt=document.querySelector('[data-act="install-prompt"]')
  if(prompt)prompt.hidden=!pending||launched()
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  pending=event
  refresh()
})
window.addEventListener('appinstalled',()=>{
  pending=null
  installed=true
  refresh()
  const body=document.querySelector('#install-guide')
  if(body)body.innerHTML='<p>Pianora is installed. Launch it from your home screen.</p>'
})

export function installGuide(show){
  const android=/Android/i.test(navigator.userAgent)
  const embedded=window.self!==window.top||/\bwv\b|ChatGPT/i.test(navigator.userAgent)
  const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)
  const instructions=ios?'In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>. Choose <b>Open as Web App</b> if asked, then tap <b>Add</b>.':
    android?'In Chrome, open the <b>⋮</b> menu. Choose <b>Add to Home screen</b> or <b>Install and create shortcut</b>, then <b>Install</b>.':'Open the browser menu and look for <b>Install Pianora</b> or <b>Install page as app</b>. On Android, use Chrome’s home screen menu.'
  const jump=embedded?`<div class="mic-help install-link"><p>Open this page directly in ${ios?'Safari':'Chrome'} first.</p>
      <div class="mic-links">${android?`<a class="pill" href="${chromeIntent(installLink)}">Open in Chrome</a>`:''}
      ${btn('copy-install',null,'Copy link','pill outline')}</div><div class="copy-result" role="status"></div></div>`:''
  show('install','Install Pianora',`<div id="install-guide">
    <div class="install-title"><img src="/icon-192.png" alt="" width="52" height="52"><b>Pianora</b></div>
    ${launched()?'<p>You’re already using the installed app.</p>':`
      <p>Open your lessons from a home screen icon in their own window.</p>
      <div class="stack">${btn('install-prompt','install','Install app','pill primary')}</div>
      ${jump}<p>${instructions}</p>
      <p class="small">A shortcut may still open a browser tab. Your course stays private and requires a connection. Use the same browser to keep your progress.</p>`}
    </div><div class="stack">${btn('close',null,'Done','pill outline')}</div>`)
  refresh()
}

export async function installAction(button){
  if(button.dataset.act==='copy-install')return copyCheckLink(button,installLink)
  const request=pending
  if(!request)return
  pending=null
  button.disabled=true
  try{
    await request.prompt()
    const {outcome}=await request.userChoice
    if(outcome==='accepted')button.textContent='Installing…'
  }catch{
    // Browsers can withdraw the install prompt. Keep menu instructions visible.
  }finally{
    refresh()
  }
}
