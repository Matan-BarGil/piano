// Learning reduction of Beethoven, WoO 59. Source: Breitkopf & Härtel,
// Beethovens Werke, Serie 25, No. 298 (Leipzig, 1888), pp. 354–356.
// Upper/lower case = right/left hand. Pitch, octave, finger and optional
// duration (in sixteenth notes). Each onset is a single physical key.
export const sourceURL = 'https://upload.wikimedia.org/wikipedia/commons/2/2a/IMSLP51818-PMLP14377-Beethoven_Werke_Breitkopf_Serie_25_No_298_WoO_59_Fuer_Elise.pdf';
const pitches = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}
function phrase(s,unit=1){
  return s.trim().split(/\s+/).map(symbol=>{
    const [,letter,alter,oct,finger,beats]=/^([a-gA-G])([#b]?)(\d)([1-5])(?::([.\d]+))?$/.exec(symbol)
    const key=letter.toUpperCase(), h=letter===key?'R':'L'
    const m=(+oct+1)*12+pitches[key]+(alter==='#'?1:alter==='b'?-1:0)
    return {m,h,f:+finger,d:beats?+beats:unit,letter:key,acc:alter,oct:+oct}
  })
}
const join=(...xs)=>xs.flat(), tail=(a,d=2)=>[...a.slice(0,-1),{...a.at(-1),d}]
const step=(name,tip,notes)=>({name,tip,notes})
const right=xs=>{
  let out=[]
  for(const n of xs) if(n.h==='R')out.push({...n});else if(out.length)out.at(-1).d+=n.d
  return out
}
// A. Move the simultaneous left-hand entries into the space after
// the melody attack. The first two bass notes are retained.
const turn=phrase('E55 D#54 E55 D#54 E55')
const down=phrase('B42 D54 C53 A41')
const opening=join(turn,down)
const bassA=phrase('a25 e32'), bassE=phrase('e25 e31')
const answer=phrase('C41 E42 A44 B45'), lead=phrase('E41 G#42 B44 C55')
const reply=join(bassA,answer,bassE,lead)
const pickup=phrase('E41 E55 D#54')
const echo=phrase('E55 D#54 E55 B42 D54 C53 A41')
const close=phrase('E41 C55 B44 A43')
const second=join(bassA,pickup,echo,bassA,answer,bassE,close)
const first=join(opening,reply,second)
const base=join(first,bassA)
const link=phrase('B41 C52 D53 E54 c35 g32 G41 F55 E54 D53 g25 g31 F41 E55 D54 C53 a25 e32 E41 D55 C54 B43')
const ladder=phrase('e25 e32 E41 E55:2 E41 E54 E65:2 D#54 E55:2 D#54 E55 D#54')
const returning=join(echo,reply,second)
const theme=join(base,link,ladder,returning,bassA)
// B. Top line of the F major episode. Grace notes and inner chord
// voices omitted. The short running figures use the original subdivisions.
const pickupB=phrase('C53 C53 C53')
const sunny=phrase('C53:4 F55:1.5 E54:0.5 E54:2 D53:2 Bb55:1.5 A54:0.5')
const fall=phrase('A55 G54 F53 E52 D51 C53 Bb42:2 A41:2 A42:0.5 G41:0.5 A42:0.5 Bb43:0.5')
const brighten=phrase('C54:4 D55 D#54 E55:3 E54 F55 A41 C53:4 D54:1.5 B42:0.5')
const firstB=join(pickupB,sunny,fall,brighten)
const jump=phrase('C53 G55 G41 G55 A41 G55 B42 G55 C53 G55 D54 G55',0.5)
const run=phrase('E51 G52 C65 B54 A53 G52 F51 E53 D52 G55 E53 D52',0.5)
const cross=phrase('E53 F54 E53 D#52 E53 B41 E53 D52 E53 B41 E53 D52',0.5)
const back=phrase('E53:3 B41 E55 D#54 E55:2 B41 E55:2 D#54 E55 D#54 E55 D#54 E55:2 D#54')
const secondB=join(jump,run,jump,run,cross,back)
// C. Alternate the upper voice with quiet bass pulses. Keep them at
// least an eighth apart where possible so phones can hear repeated notes.
const pulse=phrase('a25:2 a25:2 a25:2')
const dark=phrase('C#54:2 a25:2 a25:2 D54:2 a25:2 E54 F55 F55:2 a25:2 F55:2 E54:2 a25:2 a25:2')
const darkAnswer=phrase('D54:2 a25:2 C53 B42 A42:2 a25:2 A42:2 A42:2 B43:2 A42:2 G41:2 a25:2 a25:2')
const dark2=phrase('C#54:2 a25:2 a25:2 D54:2 a25:2 E54 F55 F55:2 a25:2 F55:2 F55:2 bb24:2 bb24:2')
const resolve=phrase('Eb54:2 bb24:2 D54 C53 Bb43:2 bb24:2 Bb43:2 A42:2 b24:2 A42:2 A42:2 c33:4 B43:2 e32:4')
const dramatic=join(pulse,dark,darkAnswer,dark2,resolve)
const climb=phrase('A31 C42 E43 A41 C52 E54 D53 C52 B41',2/3)
const climb2=phrase('A41 C52 E53 A51 C62 E64 D63 C62 B51',2/3)
// In this study the last ascent is folded down an octave.
const chromatic=phrase('Bb53 A51 G#53 G51 F#53 F52 E51 Eb53 D51 Db53 C51 B42 Bb43 A41 G#43 G41 F#43 F42',2/3)
const sweep=join(climb,climb2,climb2,chromatic)
const finish=join(returning,phrase('a25:3'))
export const sections=[
  {name:'Main theme',notes:theme},
  {name:'The F major episode',notes:join(firstB,secondB)},
  {name:'Return of the theme',notes:join(returning,bassA,link,ladder,returning,bassA)},
  {name:'The A minor episode',notes:join(dramatic,sweep)},
  {name:'Final refrain',notes:join(finish.slice(0,-1),bassA,link,ladder,finish)}
]
export const piece=sections.flatMap(s=>s.notes)
const lowTip='Use your left little finger on the low note. Release each key before playing the next one.'
const alternate='Let the left hand answer just after the right. Follow the orange key and play one note at a time.'
export const lessons=[
  {name:'The opening melody',hand:'Right hand',steps:[
    step('Two neighboring keys','Find middle C, then the next C to the right. E5 is two white keys farther right. Alternate your pinky on E and ring finger on D♯.',turn),
    step('Land on A','Move your index finger to B4. Reach up to D, then walk down to A with your thumb.',tail(down)),
    step('Connect the melody','Rock gently between E and D♯, then let your wrist follow the melody down to A.',tail(opening))
  ]},
  {name:'The answering phrase',hand:'Right hand',steps:[
    step('From middle C','Start with your thumb on middle C (C4). Open your hand to reach A and B without tensing your wrist.',tail(answer)),
    step('Find the black key','Move your thumb to E4. Use your index finger for G♯, the middle black key in a group of three.',tail(lead)),
    step('The second ending','Keep your thumb on E4 and reach for C5 with your pinky. Come back down to A4.',tail(close)),
    step('Play the whole line','Listen for the longer notes. Lift your hand for the octave leap from E4 to E5.',tail(right(first)))
  ]},
  {name:'Left-hand patterns',hand:'Left hand',steps:[
    step('The A bass','Find A2, two A keys below middle C. Rock from A up to E and back. Keep your wrist loose.',join(bassA,bassA,bassA)),
    step('The E octave','Play low E2, then E3. Move your whole hand if the octave feels wide. You can release the low E first.',join(bassE,bassE,bassE)),
    step('Change positions',lowTip,join(bassA,bassE,bassA,bassA,bassE,bassA))
  ]},
  {name:'Hands in dialogue',hand:'Both hands',steps:[
    step('Make the first switch',alternate,join(down,bassA,answer)),
    step('Answer in the bass','Play B4 with the right hand, then let your left hand play the two E notes before the right hand returns.',join(phrase('B44'),bassE,lead)),
    step('Back to the opening','Follow the bass with E4 in the right hand. Jump to E5 to start the familiar pattern again.',join(lead.slice(-1),bassA,pickup,echo)),
    step('Play the first phrase','Keep the bass gentle so the melody stands out. Let the final A settle before lifting your hand.',tail(base))
  ]},
  {name:'The octave bridge',hand:'Both hands',steps:[
    step('A rising line','Build from B4 to E5. Move your thumb down to G4 before you reach up to F5.',tail(right(link.slice(0,10)))),
    step('Descending answers','Each new group starts one key lower. Let the left hand fill the space between groups.',tail(link)),
    step('Follow the E notes','Start low. Release each E and move to the next octave without stretching. Listen for the very high E6.',ladder),
    step('Bring back the melody','Join the rising phrase, the octave jumps and the familiar opening. Keep each D♯ close to its E.',join(link,ladder,echo))
  ]},
  {name:'A brighter theme',hand:'Right hand',steps:[
    step('Three little taps','Release each C completely before playing it again. Listen to the held C and the quick turn from F to E.',join(pickupB,sunny)),
    step('Step down to B-flat','Walk down the white keys. Cross your middle finger over your thumb for C5, then play B♭ just to its left.',fall),
    step('Return to C','Move from D through the black key to E. Keep your thumb ready for the drop to A4.',brighten),
    step('Shape the phrase','Play the upper melody of the F major section. Let the long notes sing and keep the short turns light.',firstB)
  ]},
  {name:'The flowing runs',hand:'Right hand',steps:[
    step('An anchor on G','Return to G5 with your pinky after each lower note. Let your hand shift rather than holding a stretch.',jump),
    step('A quick descent','Climb from E to high C. Descend to F, then cross your middle finger over to E. Practice slowly.',run),
    step('A familiar neighbor','Use your middle finger on E and your index on D♯. Listen for the short detours to B.',cross),
    step('Link the runs','The first two patterns repeat. Keep the rhythm even and ease into the slower notes at the end.',secondB)
  ]},
  {name:'The dramatic turn',hand:'Both hands',steps:[
    step('A steady pulse','Start with three quiet left-hand A notes. Fit the upper line between bass notes, one key at a time.',join(pulse,dark)),
    step('The upper voice','Allow the melody to descend. Touch low A lightly each time it answers the right hand.',darkAnswer),
    step('Shift the bass','As the high F repeats, move your left hand up a half step from A to B♭. Release between repeated notes.',dark2),
    step('Resolve the tension','Listen for the bass rising from B♭ to B and C. Leave some space after the final E.',resolve),
    step('Play the episode','Keep the low notes even. The right hand plays the highest voice of each chord in this arrangement.',dramatic)
  ]},
  {name:'The final refrain',hand:'Both hands',steps:[
    step('Climb in threes','Group the notes in threes. Slide your thumb under after E. The second run starts an octave higher.',join(climb,climb2)),
    step('The chromatic descent','Play every neighboring key in order. Use your middle finger on black keys and your thumb or index on white keys.',chromatic),
    step('Land on the theme','The high pattern repeats in the same octave in this version. From F4, move to E5 to bring the opening back.',join(sweep,echo)),
    step('The last refrain','Join the opening phrase and the bridge. Settle on the low A with a relaxed left hand.',sections[4].notes),
    step('Für Elise','Play the complete study at your own pace. Your place is saved after each note, so you can take a break.',piece)
  ]}
]
