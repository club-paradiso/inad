// Atmosphere only. Nothing here carries information a player needs: every cue has a line of text elsewhere,
// and at the quiet setting, or with reduced motion, the picture never changes on its own.
import {app,t} from './app.js';
import {play} from './sound.js';
const captions={
  ring:['전화벨이 울린다','A phone is ringing'],knock:['유리를 세 번 두드리는 소리','Three knocks on the glass'],
lamp:['형광등이 잦아드는 소리','The lights hum and sink'],
  radio:['무전기 잡음','Radio static'],gate:['출구 신호음','Gate chime']
};
let timer;
export function caption(name){
  const el=document.querySelector('#caption');
  if(!captions[name]||!app.captions)return;
  clearTimeout(timer);
  el.textContent='['+t(...captions[name])+']';
  timer=setTimeout(()=>el.textContent='',2600);
}
export function sound(name){play(name);caption(name);}
// strength 1: from the normal setting on. strength 2: only when the player asked for more.
export function dread(kind,strength=1){
  if(app.fear<strength)return;
  if(!app.reduced){
    const stage=document.querySelector('#stage');
    stage.classList.remove('dip');void stage.offsetWidth;stage.classList.add('dip');
  }
  if(kind)sound(kind);
}
