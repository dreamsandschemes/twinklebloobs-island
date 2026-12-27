// The "New this week" sign. The first item whose dates cover today is shown; with none, it becomes "Bloob of the week".
// Dates are New York time (-05:00 in winter, -04:00 in summer). Lines are said by `who`.
import {weekOf} from './surprise.js';
const EYE=['Watch Eye Jam','on YouTube','https://www.youtube.com/@twinklebloobs/shorts'];
export const EYE_JAM_FROM=Date.parse('2026-12-28T16:30:00-05:00'),EYE_JAM=EYE;
// Each one starts half an hour after its video is due (dates: captions/youtube.md in the project files). Goldie's trumpet has no date yet.
const NEWS=[
  {id:'eyejam-soon',to:'2026-12-28T16:30:00-05:00',big:'EYE JAM',small:'starts Monday, Dec 28',who:'Mo',lines:['Our new music show, Eye Jam, starts Monday, December 28! I play the piano. It is very big. I am very small.','Want to practice first? Our stage is on this island. Step on the pads!'],link:['Visit our YouTube','for the first one Monday','https://www.youtube.com/@twinklebloobs']},
  {id:'eyejam-here',from:'2026-12-28T16:30:00-05:00',to:'2027-01-01T16:30:00-05:00',big:'EYE JAM',small:'is here!',who:'Pip',lines:['Eye Jam is here! Come meet the whole band. I play the drums. You have probably heard me already.','More music lessons are on the way. Eye jam, you jam, we all jam!'],link:EYE},
  {id:'eyejam-piano',from:'2027-01-01T16:30:00-05:00',to:'2027-01-07T16:30:00-05:00',big:'EYE JAM',small:'Meet the piano with Mo',who:'Mo',lines:['My piano lesson is out! The piano is very big. I am very small. We made it work.','More music lessons are on the way. Eye jam, you jam, we all jam!'],link:EYE},
  {id:'eyejam-guitar',from:'2027-01-07T16:30:00-05:00',to:'2027-01-14T16:30:00-05:00',big:'EYE JAM',small:'Meet the guitar with Tang',who:'Tang',lines:['My guitar lesson is out! I was told to turn it down. I did not turn it down.','More music lessons are on the way. Eye jam, you jam, we all jam!'],link:EYE}
];
const WEEK={Cubbo:'I am bloob of the week! I would like to thank you, a stranger, for being here.',Bawknana:'BAWK! They gave me a whole WEEK! I have so many plans! I have no plans!',Terry:'I am bloob of the week. I am a towel. I will do my best.',Shelly:'Bloob of the week. How lovely. No, I am still not hatching.','Big Zest':'BLOOB OF THE WEEK! That is what hard work gets you, team! HUT HUT!',Pip:'Bloob of the week! Drum roll please. Never mind, I will do it.',Goldie:'I am bloob of the week. I cried a little. All three eyes.',Blu:'Bloob of the week. I wrote a very quiet song about it.',Tang:'Bloob of the week! I celebrated loudly. The neighbors know.',Mo:'I am bloob of the week. I am taller this week. Do not check.'};
export function news(now=Date.now()){const n=NEWS.find(n=>(!n.from||now>=Date.parse(n.from))&&now<Date.parse(n.to));if(n)return n;
  const w=weekOf(now),k=Object.keys(WEEK),who=k[w%k.length];return{id:'week'+w,big:who.toUpperCase(),small:'is bloob of the week',who,lines:[WEEK[who]+` Want to run around as me? Open the menu and pick “Change bloob”.`],link:null};}
