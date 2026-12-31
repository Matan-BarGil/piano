// The Entertainer, Scott Joplin. Alon Kaplan's 52-bar arrangement,
// transcribed from the supplied PDF. Unmarked fingerings are suggestions.
import {arrangement} from './arrangement.js'
const bass='C35:2 E33+G31:2 E33+G31:2 -:2'
const jump=['E41 C55:2 E41 C55:2 E41 C55','C35:2 E33+G31:2 C35:2 E33+Bb31:2']
const resolve='F32+A31:2 F32+A31:2 E33+G31:2 -:2'
const pickup='D41 D#42'
const turn='E54 C52 D53 E54:2 B41 D53:2'
const pulse='C35:2 G31:2 E33:2 G31:2'
const run='E41 F42 F#43'
const line='G41:2 A42 G41 - '
const arc=['A42 B41 C52 D53 E54 D53 C52 D53','F32:2 A31:2 C35:2 A31:2']
const rocking='E54 C52 D53 E54:2 C52 D53 C52'
const intro=[
 ['D54 E55 C53 A41:2 B42 G41:2','-:8'],
 ['D44 E45 C43 A31:2 B32 G31:2','-:8'],
 ['-:8','D32 E31 C33 A25:2 B21 A22 Ab23'],
 ['-:4 B31+D42+G45:2 '+pickup,'G24:2 -:2 G31:2 -:2']
]
const a=[
 jump,
 ['_:4 - C51 D52 D#53',resolve],
 [turn,'D35:4 G32+B31:4'],
 ['C52:4 -:2 '+pickup,bass],
 jump,
 ['_:4 -:2 A42 G41',resolve],
 ['F#42 A41 C52 E54:2 D53 C52 A41','D35:2 F#33+A31:2 D35:2 F#33+A31:2'],
 ['D54:4 -:2 '+pickup,'G25:2 A24:2 Bb23:2 B22:2'],
 jump,
 ['_:4 - C51 D52 D#53',resolve],
 [turn,'D35:4 G32+B31:4'],
 ['C52:2 -:4 C51 D52',bass],
 [rocking,'C35:2 G31:2 Bb25:2 G31:2'],
 [rocking,'A25:2 G31:2 Ab25:2 G31:2'],
 ['E54 C52 D53 E54:2 B41 D52:2','G25:4 D32+G31:4']
]
const bridge=[
 ['C51:4 - '+run,bass],
 [line+run,pulse],
 [line+'E55 C53 G41',pulse],
 arc,
 ['G41:4 - '+run,pulse]
]
const b=[
 [line+run,pulse],
 [line+'G41 A42 Bb43',pulse],
 ['B44 B44:2 B44:2 A43 F#42 D41','D35:2 G32+B31:2 D35:2 F#33+A31:2'],
 ['G43:4 - '+run,'G31:2 F32:2 E33:2 D34:2'],
 [line+run,pulse],
 [line+'E55 C53 G41',pulse],
 arc,
 ['C52:4 - G41 F#42 G41','C35:2 G31:2 Bb25:2 G31:2'],
 ['C54:2 A42 C54:2 A42 C54 A42','F32+A31:2 F32+A31:2 F#32+A31:2 F#32+A31:2'],
 ['G41 C52 E53 G55:2 E53 C52 G41','C35:2 -:6'],
 ['A42:2 C53:2 E55 D54:2 C53','F32+A31:2 -:2 G32+B31:2 -:2'],
 ['_:4 -:2 '+pickup,'C31:2 G22:2 C25:2 -:2']
]
const end=['C51:2 -:2 C65:2 -:2','C31:2 -:2 C25:2 -:2']
const score=arrangement([...intro,...a,...bridge,...b,...a,end])
export const sections=[['Introduction',1,4],['A · The theme',5,19],['The bridge',20,24],['B · A new melody',25,36],['A · Return and ending',37,52]]
  .map(([title,i,j])=>({name:title+' · '+i+'–'+j,notes:score(i,j)}))
export const piece=sections.flatMap(s=>s.notes)
function part(name,tip,i,j,hand){
  return {name,tip:'Bar'+(i===j?' '+i:'s '+i+'–'+j)+' · '+tip,notes:score(i,j,hand)}
}
const right=(name,tip,i,j=i)=>part(name,'Right hand. '+tip,i,j,'R')
const left=(name,tip,i,j=i)=>part(name,'Left hand. '+tip,i,j,'L')
const play=(name,tip,i,j)=>part(name,tip,i,j,'both')
export const lessons=[
 {name:'The opening echo',hand:'Right hand',steps:[
  right('High and light','Start with finger 4 on D5. Hold A across the beat, then lift off G.',1),
  right('An octave lower','Move down to D4. Repeat the same rhythm. Shift your thumb to the last G.',2),
  right('Echo the rhythm','Repeat the shape lower. Lift your wrist between the two phrases.',1,2)
 ]},
 {name:'Pass it to the bass',hand:'Both hands',steps:[
  left('The low echo','Start on D3. After A, move your thumb to B and step down to G.',3,4),
  right('Three keys together','Play B, D and G together. You can also play the highlighted keys one by one.',4),
  play('Complete the intro','Trade the melody between hands. Land together on the chord and finish with D and D♯.',1,4)
 ]},
 {name:'The ragtime bounce',hand:'Both hands',steps:[
  right('E to C','Let the wrist travel between thumb and pinky. Hold the last C into the next bar.',5,6),
  right('Lean into the beat','Keep E ringing across the beat. Move the thumb to B before D.',7,8),
  left('Bass and pairs','Bounce from low C to E and G. Reach to B♭ with your thumb the second time.',5,6),
  left('A quieter answer','Hold low D for two beats. Play G and B together, then return to C.',7,8),
  play('Fit the hands','Count four steady beats with your left hand. The upper C comes between beats.',5,8)
 ]},
 {name:'A second answer',hand:'Both hands',steps:[
  right('A different exit','Repeat the jump, then follow the long C with A and G.',9,10),
  right('Climb from F♯','Slip the thumb under to A. Hold the top E before walking down.',11,12),
  left('Four bass steps','Alternate D with F♯ and A, then climb G, A, B♭, B.',11,12),
  play('Answer the theme','Keep the bass moving while the right hand holds D.',9,12)
 ]},
 {name:'The descending bass',hand:'Both hands',steps:[
  right('Back to the jump','Listen for the two silent beats before C and D in bar 16.',13,16),
  right('Rock around D','Repeat the rhythm twice. On the third pass, land on B with your thumb.',17,19),
  left('A moving pinky','Keep the thumb on G. Move the pinky from C to B♭, A, A♭ and G.',17,19),
  play('Join the phrases','Keep your left hand soft so the repeated melody stands out.',13,19),
  play('Play section A','Listen for the three different answers after the opening jump.',5,19)
 ]},
 {name:'Across the bridge',hand:'Both hands',steps:[
  right('Three short pickups','Leave space after the long C. Play E, F and F♯ lightly.',20,21),
  right('Over the thumb','Land on high E, come down to G, then pass your thumb to B.',22,24),
  left('Keep the pulse','Repeat C, G, E, G in a steady pulse. Watch the change in bar 23.',20,24),
  play('Cross the bridge','Place the pickups between the left-hand beats. Keep counting through the rests.',20,24)
 ]},
 {name:'The B theme',hand:'Both hands',steps:[
  right('Find B♭','Repeat the figure on G. Change the second ending to G, A, B♭.',25,26),
  right('Three taps on B','Repeat B natural three times. Hold the last one, then drop to D.',27,28),
  left('Walk down','Shift from the pulse to two pairs, then step down from G to D.',25,28),
  play('Balance both hands','Keep the left thumb light. Notice how the taps on B fall around the bass.',25,28)
 ]},
 {name:'The high arch',hand:'Both hands',steps:[
  right('A familiar climb','Repeat the bridge, then change the pickup to G, F♯, G.',29,32),
  right('Reach the top','Rock between A and C. Open your hand for G, C, E and high G.',33,34),
  left('Change one key','Move F to F♯ while keeping A. Finish with three descending bass notes.',33,36),
  play('Land on C','Let C ring into bar 36. The two pickup notes lead back to the theme.',33,36),
  play('Play section B','Keep counting through the pauses before the return.',25,36)
 ]},
 {name:'The final return',hand:'Both hands',steps:[
  play('Bring back A','Use the same light bounce as before. Listen for both endings.',37,44),
  play('Build to the finish','Let the bass descend under the repeating right hand.',45,51),
  play('Two crisp chords','At bar 52, play two Cs. Lift both hands and move them apart for the final Cs.',51,52),
  play('The final refrain','Leave a beat of silence after each of the last two chords.',37,52),
  play('The Entertainer','Play all 52 bars. Start slowly and let the left hand keep the pulse.',1,52)
 ]}
]
// Staccato attacks are short even when a rest follows the written value.
for(const group of [piece,...lessons.flatMap(l=>l.steps.map(s=>s.notes))]){
  for(const event of group)for(const key of event.keys){
    if(event.bar===52 || (event.bar<=2&&event.t%8===6) || (event.bar===4&&event.t===28&&key.h==='R'))key.short=true
  }
}
