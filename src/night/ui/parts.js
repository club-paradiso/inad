import {app,t,tr,num,week} from './app.js';
import {icon,sprite} from './visuals.js';
import {nightOf,evidence,rosterOf} from '../engines/shift.js';
export const btn=(action,label,cls='',attrs='')=>`<button type="button" data-do="${action}" class="${cls}" ${attrs}>${label}</button>`;
export const control=(action,id,title)=>btn(action,icon(id),'tool',`aria-label="${title}" title="${title}"`);
export const arrow=()=>icon('arrow');
const wing='<img class="wing" alt="" src="art/wing.svg">';
export const hall=()=>'<div class="hall"><i class="beacon"></i><i class="rain"></i></div>';
export const strip=(items,chosen)=>`<div class="strip">${items.map(([a,b,c,off=''])=>btn(a,b,'',`aria-pressed="${c===chosen}" ${off}`)).join('')}</div>`;
export const noteFor=id=>evidence(app.s).find(n=>n.id===id);
const flight=()=>app.s.trial?t('연습','Practice'):week()?nightOf(app.s).flight:'KP 417';
// Sensor times run past the minute when many things pass.
export function moment(time,sec){
  const [h,m]=time.split(':').map(Number), total=(h*60+m)*60+sec;
  return [total/3600,total/60%60,total%60].map(n=>num(Math.floor(n))).join(':');
}
export const dateOf=s=>nightOf(s).date;
export const total=()=>rosterOf(app.s).length;

export function head(c){
  return `<header>${wing}<div class="port">${t('해진국제공항','Haejin Intl.')} <em>${c?'06':'HJX'}</em></div>
    ${c?`<div class="clock">${flight()} &nbsp; / &nbsp; ${c.time}</div>`:''}
    ${app.blocked()?btn('saveInfo',t('저장 꺼짐','No save'),'no-save'):''}
    <div class="tools">${control('guide','guide',t('근무 지침','Manual'))}${control('audio',app.sound?'sound':'mute',app.sound?t('소리 끄기','Mute'):t('소리 켜기','Sound on'))}${control('options','gear',t('설정','Settings'))}</div></header>`;
}
function pin(id) {
  const index=app.ui.pins.indexOf(id);
  return btn('pin:'+id,icon(index<0?'pin':'check')+(index<0?t('대조에 추가','Pin'):t('선택 해제','Unpin')),'pin',`aria-pressed="${index>=0}"`);
}
// Campaign records are written as "label | value" lines so that two of them can be laid side by side.
export const fields=text=>text.split('\n').map(l=>l.includes(' | ')?l.split(' | '):['',l]);
export function body(v){
  const text=tr(v);
  if(!text.includes(' | '))return `<p>${text}</p>`;
  return `<dl>${fields(text).map(([k,x])=>k?`<div><dt>${k}</dt><dd>${x}</dd></div>`:`<div class="plain"><dd>${x}</dd></div>`).join('')}</dl>`;
}
export function note(n,canPin=true,more=''){
  const analysis=n.analysis?`<details><summary>${t('분석 결과 펼치기','Show analysis')}</summary><p>${tr(n.analysis)}</p></details>`:'';
  return `<article class="note"><div><small>${tr(n.title)}</small>${canPin?pin(n.id):''}</div>${body(n.body)}${analysis}${more}</article>`;
}
export function paper(c){
  const own=week()&&c.slip, list=own?fields(tr(noteFor('paper').body)):null;
  return `<section class="slip"><div class="between"><b>HJX &nbsp; / &nbsp; ${t('최초 접수','ORIGINAL')}</b><b>06·${num(app.s.history.length+1)}</b></div>
      <div class="idrow"><div class="photo">${sprite(c.face)}</div><div><strong>${tr(c.name)}</strong>
      <div>${c.born} <br>${c.passport}</div></div></div>
      ${own?`<div class="perforate">${list.map(([k,v])=>`<div class="between"><span>${k}</span><span>${v}</span></div>`).join('')}</div>`:
      `<div class="between"><span>${week()?nightOf(app.s).flight.replace(' ',''):'KP417'} · ${c.seat}</span><span>${c.booking}</span></div>
      <div class="perforate">${app.s.day===1?t('본인 1명　동반 0명','SELF 1　PARTY +0'):tr(noteFor('paper').body).split('\n')[1]}<br>${dateOf(app.s)}　${c.time}</div>`}
      <div class="barcode"></div></section>${pin('paper')}`;
}
export function fax(){
  return `<div class="memo"><small>HJX &nbsp; / &nbsp; 01:20 &nbsp; · &nbsp; FAX 017</small><br><strong>${t('공항 전체 공지','All booths')}</strong><hr>${t('도착 인원 정정 신청　+1','Arrivals correction　+1')}<br>${t('신청인　—','Requested by　—')}</div>`;
}
