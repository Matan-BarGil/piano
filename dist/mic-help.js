// A fresh, fixed link includes no authentication parameters or progress data.
// Opening it shows the test. It never requests audio until Start mic is tapped.
export const checkLink='https://elise-piano.coiledabbey512.chatgpt.site/?mic=1'
export const chromeIntent=link=>'intent://'+link.slice(8)+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(link)+';end'

export function micHelp(code,ua,framed){
  const android=/Android/i.test(ua)
  const embedded=framed||/\bwv\b|ChatGPT|FBAN|Instagram/i.test(ua)
  const ios=/iPhone|iPad|iPod/i.test(ua)
  const chrome=android && /Chrome\//.test(ua) && !embedded && !/SamsungBrowser|EdgA|OPR\//.test(ua)
  const unavailable=['PolicyBlocked','NoMediaAPI'].includes(code)
  const useBrowser=embedded||unavailable
  const title=code==='PolicyBlocked'?'This view blocks the microphone':code==='NoMediaAPI'?'Microphone unavailable in this view':'Microphone access blocked'
  const browser=android?'Chrome':ios?'Safari':'your browser'
  const next=useBrowser||(!chrome&&android)
    ? 'Open Pianora directly in '+browser+'. Tap <strong>Start mic</strong> and allow access.'
    : 'Allow the microphone for this site in '+browser+' settings, then tap <strong>Start mic</strong> again.'
  const details=android?`<details ${chrome&&!unavailable?'open':''}>
      <summary>Check permissions on Android</summary>
      <ol><li>In Chrome, go to <strong>Settings › Site settings › Microphone</strong>. Allow sites to ask. If Pianora is blocked, select it and tap <strong>Allow</strong>.</li>
      <li>On your phone, check <strong>Settings › Apps › Chrome › Permissions › Microphone</strong>. Choose <strong>Allow only while using the app</strong>.</li></ol>
    </details>`:''
  const launch=android&&!chrome?`<a href="${chromeIntent(checkLink)}" class="pill outline">Open in Chrome</a>`:''
  return `<section class="mic-help">
    <strong role="alert">${title}</strong>
    <p>${next}</p>
    <div class="mic-links">${launch}<button class="pill outline" data-act="copy-mic">Copy link</button></div>
    <div class="copy-result" role="status"></div>
    ${details}
    </section>`
}
export async function copyCheckLink(button,link=checkLink){
  const result=button.closest('.mic-help').querySelector('.copy-result')
  try{
    await navigator.clipboard.writeText(link)
    result.textContent='Copied. Paste the link in your browser’s address bar.'
  }catch{
    // Some embedded browsers do not offer the Clipboard API.
    result.innerHTML='<label>Press and hold to copy the link.<input readonly aria-label="Pianora link" value="'+link+'"></label>'
    const input=result.querySelector('input')
    input.focus()
    input.select()
  }
}
