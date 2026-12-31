const paths={
 install:'<path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M15 2v11m-4-4 4 4 4-4"/><path d="M8 17h5"/>',
 book:'<path d="M12 6C9 4 6 4 2 4.5v14c4-.5 7-.5 10 1.5 3-2 6-2 10-1.5v-14C18 4 15 4 12 6v14"/>',
 keys:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M8.5 4v16m7-16v16"/><path stroke-width="3.8" d="M8.5 5v7m7-7v7"/>',
 bars:'<path d="M4 20v-7m8 7V4m8 16V9" stroke-width="3.1"/>',
 mic:'<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
 settings:'<path d="m9.5 4 .5-2h4l.5 2 2 1.2 2.2-.6 2 3.5-1.6 1.6v4.6l1.6 1.6-2 3.5-2.2-.6-2 1.2-.5 2h-4l-.5-2-2-1.2-2.2.6-2-3.5 1.6-1.6V9.7L3.3 8.1l2-3.5 2.2.6z"/><circle cx="12" cy="12" r="3.3"/>',
 play:'<path stroke="none" fill="currentColor" d="M5.5 4.8c0-1.7 1.6-2.5 3-1.65l12 7.2c1.25.8 1.25 2.5 0 3.3l-12 7.2c-1.4.85-3 .05-3-1.65Z"/>',
 pause:'<path stroke-width="5" d="M7 5v14M17 5v14"/>',
 phones:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
 hand:'<path d="M7 12V5a1.55 1.55 0 0 1 3.1 0v5.5-7a1.55 1.55 0 1 1 3.1 0v7-6a1.55 1.55 0 0 1 3.1 0v7-4.5a1.55 1.55 0 0 1 3.1 0v8a7 7 0 0 1-7 7h-.9c-3 0-4.6-1.9-6.1-4.7l-2.7-5a1.7 1.7 0 0 1 2.8-1.8L7 12Z"/>',
 note:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="2.7"/><ellipse cx="17.5" cy="15" rx="3.5" ry="2.7"/>',
 steps:'<path d="M2 18h6v-6h7V6h7"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="2.4"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 restart:'<path d="M3 3v6h6M3 9a9 9 0 1 1 1 9"/>',
 repeat:'<path d="m15 2 4 4-4 4M19 6H8a6 6 0 0 0-6 6m7 10-4-4 4-4m-4 4h11a6 6 0 0 0 6-6"/>',
 speed:'<path d="M3 18a10 10 0 1 1 18 0Zm9-4 5-6"/><circle cx="12" cy="14" r="1.2"/>',
 volume:'<path d="M11 4 6 9H3v6h3l5 5zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 15v5M7 21h10"/>'
}
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
export const btn=(act,name,txt='',cls='',aria='',size=20)=>`<button type="button" data-act="${act}" class="${cls}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''}>${name?icon(name,size):''}${txt?'<span>'+txt+'</span>':''}</button>`
export const art=i=>`<div class="art" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></div>`
export const bar=(val,max)=>`<div class="track"><i style="width:${val*100/max}%"></i></div>`
