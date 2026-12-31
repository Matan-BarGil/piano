import * as elise from './score.js'
import * as rag from './entertainer.js'

// Stable IDs are used for links and local progress. Add a song here with a
// score module exposing lessons, sections, and piece, in playback order.
export const songs=[
  {...elise,id:'elise',title:'Für Elise',composer:'Ludwig van Beethoven',cover:'/elise.webp',tempo:72,
    about:`<p>Beethoven’s <i>Für Elise</i> (WoO 59) is in A minor, in 3/8 time. This study follows the five main sections of the <a href="${elise.sourceURL}" target="_blank" rel="noreferrer">1888 Breitkopf &amp; Härtel edition</a>.</p>
    <p>For one-note microphone practice, the hands take turns. The arrangement simplifies chords, bass lines, ornaments, repeats and the highest run. The moving staff guides pitch. Listen to the demo for rhythm.</p>`},
  {...rag,id:'entertainer',title:'The Entertainer',composer:'Scott Joplin',cover:'/rag.webp',tempo:100,
    about:`<p>Scott Joplin’s <i>The Entertainer</i> in 4/4, arranged by Alon Kaplan (© 2018 JoyTunes). This course follows all 52 bars in your sheet music. Where the score leaves fingers open, the guide suggests a comfortable position.</p>
    <p>Use Demo to hear the rhythm, rests and held notes. The guide shows each new attack. Notes in a vertical stack sound together. If your microphone misses a key, play it separately without the pedal. A green key has already been heard.</p>`}
]
export function selected(url,storage){
  const find=id=>songs.find(s=>s.id===id)
  return find(url.searchParams.get('song'))||find(storage('pianora-song'))||songs[0]
}
export const progressKey=s=>s.id==='elise'?'pianora-study-1':'pianora-study-'+s.id
