// What the screen needs to know that is not part of a shift: language, comfort settings, current view.
import {readSlot,storeSet,parseJSON} from '../../js/services/storage.js';
const config='inad-night-options-v1';
const o=parseJSON(readSlot(config))||{};
const pick=(v,list,fallback)=>list.includes(v)?v:fallback;
export const app={
  lang:o.lang===1?1:0, sound:o.sound!==false,
  reduced:typeof o.reduced==='boolean'?o.reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,
  volume:pick(o.volume,[1,2,3,4],3), fear:pick(o.fear,[0,1,2],1),
  contrast:typeof o.contrast==='boolean'?o.contrast:matchMedia('(prefers-contrast:more)').matches,
  large:o.large===true, captions:o.captions!==false,
  screen:'start', s:null, ui:null, book:null, day:1, page:null
};
export function saveOptions(){
  const {lang,reduced,sound,volume,fear,contrast,large,captions}=app;
  storeSet(config,JSON.stringify({lang,reduced,sound,volume,fear,contrast,large,captions}));
}
export const t=(ko,en)=>app.lang?en:ko;
export const tr=v=>v?v[app.lang]:'';
export const num=n=>String(n).padStart(2,'0');
export const week=()=>app.s?.level!==null&&app.s?.level!==undefined;
export const dayName=n=>n===8?t('재근무','Overtime'):t(n+'일차','Night '+n);
export const levels=[
  {name:['첫 근무','First shift'],note:['다음 할 일을 한 줄로 알려 준다. 두 기록에서 다른 곳을 표시한다.','Shows the next step in one line and marks where two records differ.']},
  {name:['야간근무','Night shift'],note:['불허·격리·분리에는 근거 비교를 하나 붙인다.','Cite one comparison to deny, refer or separate.']},
  {name:['심야 당직','Graveyard shift'],note:['표시가 거의 없다. 근거는 서로 다른 출처 두 개. 인계차와 관제실 조회가 제한된다.','Almost no marks. Cite two independent sources. Limited escort cars and hints from control.']}
];
export const fears=[
  {name:['잔잔하게','Quiet'],note:['갑작스러운 소리와 화면 변화를 뺀다. 내용은 같다.','No sudden sounds or flickers. The story is the same.']},
  {name:['기본','Normal'],note:['가끔 불이 어두워지고 잡음이 섞인다.','Lights dip and the line crackles now and then.']},
  {name:['강하게','Intense'],note:['더 어둡고, 더 자주, 더 가까이.','Darker, more often, closer.']}
];
