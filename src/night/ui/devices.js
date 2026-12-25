// The fingerprint plate and the booth camera, drawn from what they recorded. Nothing here reads a
// real finger, face or lens: prints are lines worked out from a fictional name.
import {app,t,tr} from './app.js';
import {btn} from './parts.js';
import {sprite} from './visuals.js';
import {current,rows,added,passport,readings} from '../engines/shift.js';

// The same name always leaves the same print, so two records can be told apart or matched by eye.
function ridges(who){
  let x=who.split('').reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,7), d='';
  const r=()=>(x=(Math.imul(x,1103515245)+12345)>>>0,(x>>>8)%997/997);
  const cx=27+r()*6, cy=32+r()*11, bend=.05+r()*.16, turn=r()*6.3, lobe=r()*.09, open=r()<.35?0:.3+r()*.6, lean=r()*.8-.4;
  for(let ring=1;ring<17;ring++){
    const from=ring<3?0:open;
    let pen='M';
    for(let k=0;k<=20;k++){
      const q=from+(6.283-2*from)*k/20, m=ring*2.6*(1+bend*Math.sin(2*q+turn)+lobe*Math.sin(3*q+ring*.4));
      const px=cx+m*.9*Math.sin(q+lean), py=cy+m*1.2*Math.cos(q+lean);
      if(((px-30)/24)**2+((py-38)/34)**2>1){pen='M';continue;}
      d+=pen+px.toFixed(1)+' '+py.toFixed(1);pen='L';
    }
  }
  return d;
}
const weave='fill="none" stroke="#7fa79a" stroke-width="1.2"';
const marks={
  smear:'<path fill="#5d2c22" opacity=".85" d="M4 52Q22 34 34 40T58 18L58 34Q44 58 30 56T6 70Z"/>',
  wet:'<g fill="#7fb4ac55" stroke="#a9d8c4"><circle cx="18" cy="26" r="6"/><circle cx="38" cy="42" r="9"/><circle cx="24" cy="60" r="5"/><circle cx="44" cy="20" r="3"/></g>',
  glove:`<path ${weave} d="M12 20H48M9 28H51M7 36H53M7 44H53M9 52H51M13 60H47M18 12V66M26 8V70M34 8V70M42 12V66"/>`,
  stamp:`<path ${weave} d="M8 16H52V60H8ZM12 20H48V56H12ZM18 28H42M18 38H42M18 48H42M30 28V48"/>`,
  held:`<path ${weave} d="M30 1C48 1 58 17 58 38S48 75 30 75 2 59 2 38 12 1 30 1Z"/>`
};
const bare=['none','glove','stamp','wet'];
const shown=s=>rows(s).filter(r=>!r.any&&!r.unseen).slice(0,3);
export function print(s,r){
  const names=shown(s).map(x=>r?.print||x.name[0]), focus=r?.focus||'';
  const all=focus==='same'?names.map(()=>names[0]):names;
  return `<span class="plate n${all.length}">${all.map(who=>`<svg viewBox="0 0 60 76" aria-hidden="true"><path fill="#13292b" stroke="#48635f" d="M30 3C47 3 55 18 55 38S47 73 30 73 5 58 5 38 13 3 30 3Z"/>
    ${r&&!bare.includes(focus)?`<g fill="none" stroke="#a9d8c4" stroke-width="1.15" stroke-dasharray="${focus==='worn'?'3 4.5 1.5 6':'19 1.1 8 .8'}"><path d="${ridges(who)}"/>${focus==='double'?`<path opacity=".6" transform="translate(4 3)" d="${ridges(who)}"/>`:''}</g>`:''}${r&&marks[focus]||''}</svg>`).join('')}</span>`;
}
// The passport picture, and the frame the booth camera took. Both reuse the passenger's own portrait.
const head=(face,pose,cls='',style='')=>`<i class="bust ${cls}" style="${style}">${sprite(face,pose)}</i>`;
export function idPhoto(s){
  const c=current(s), other=latest(s,'shot')?.focus==='swap'&&shown(s)[1]?.face;
  return `<span class="idphoto">${head(other||c.face)}</span>`;
}
// Corners of the camera's focus box, in a 70 by 90 frame: where the lens decided to look.
const boxes={back:[46,18,22,28],empty:[12,34,34,38],low:[14,46,38,28],glass:[36,14,30,42]};
const corners=([x,y,w,h])=>`<path d="M${x} ${y+9}v-9h9M${x+w-9} ${y}h9v9M${x+w} ${y+h-9}v9h-9M${x+9} ${y+h}h-9v-9"/>`;
const drawn={
  // Eyelids in the 70 × 90 lens, with the middle singer standing one step higher.
  choir:[[8,41.7],[17.6,41.7],[29,36.3],[38.7,36.3],[50,41.7],[59.7,41.7]].map(([x,y])=>
    `<g transform="translate(${x} ${y})"><ellipse rx="3.15" ry="1.12" stroke="none" fill="#9fbdb6"/><path d="M-3 -.1Q0 1.12 3 -.1" stroke="#142423" stroke-width=".56"/></g>`).join(''),
  seam:'<path stroke="#0a1c1e" d="M23 33C23 49 28 54 35 54S47 49 47 33M21 38l5 2m-4 2 5 2m-4 2 5 1"/>'};
const overlay=(focus,n,second)=>`<svg viewBox="0 0 70 90" fill="none" stroke="#bfeeddcc" stroke-width="1.4" aria-hidden="true"><g${second&&focus==='seam'?' transform="translate(70 0) scale(-1 1)"':''}>${drawn[focus]||''}</g>${focus==='swap'?'':corners(boxes[focus]||(n>1?[5,14,60,46]:[17,14,36,42]))}</svg>`;
export function frame(s,r){
  const c=current(s), focus=r?.focus||'';
  const faces=focus==='empty'||!r||r.left?[]:focus==='officer'?shown(s).map(()=>'self'):shown(s).map(x=>x.face??c.face);
  return `<span class="lens f-${focus} n${faces.length} ${r?'':'idle'}">${focus==='back'?head(c.face,true,'behind',r.id==='shot2'?'width:146%;top:0;left:12%':''):''}${faces.map((f,i)=>head(f,focus==='later','p'+i,focus==='officer'&&r.id==='shot2'?'transform:rotate(9deg)':'')).join('')}${focus==='glass'?head(faces[0],true,'mirrored',r.id==='shot2'?'transform:none':''):''}
    ${r?`${overlay(focus,faces.length,r.id==='shot2')}<time>${r.time}</time>`:''}</span>`;
}
export const latest=(s,device)=>[...s.reads].reverse().find(r=>r.device===device);
const waiting=(s,id)=>id==='finger'||s.reads.length?t('등록 중','Registering'):t('등록 대기','Waiting');
export const state=(s,id)=>{const r=latest(s,id);return r?tr(readings[r.state]):waiting(s,id);};

// The middle of the desk: who the passport says, what the devices have, who will go through.
export function inspection(){
  const {s,ui}=app, info=passport(s), list=rows(s), live=added(s)?'live2':'live';
  const cell=(id,title,picture)=>{
    const r=latest(s,id);
    return btn('file:'+id,`${picture}<span><small>${title}</small><b>${state(s,id)}</b></span>`,'reading '+(r?r.state:'wait'),r?'':'disabled');
  };
  const run=performance.now()-(ui.since||0);
  return `<div class="passport ${run<900?'swept':''}">
      <figure>${idPhoto(s)}<figcaption>${t('여권','Passport')}</figcaption></figure>
      <figure>${frame(s,latest(s,'shot'))}<figcaption>${t('현재','Now')}</figcaption></figure>
      <div class="facts"><strong>${tr(info[0][1])}</strong>${info.slice(1).map(([k,v])=>`<div><i>${tr(k)}</i><span>${tr(v)}</span></div>`).join('')}</div></div>
    <div class="readings" role="status">${cell('finger',t('지문','Fingerprint'),print(s,latest(s,'finger')))}${cell('shot',t('얼굴','Face'),frame(s,latest(s,'shot')))}</div>
    ${btn('file:'+live,`<span><small>${t('승인 명단','Clearance list')}</small>${list.map((r,i)=>`<b><i>${r.seat}</i>${tr(r.name)}</b>`).join('')}</span>
      <em>${t('통과 예정','To pass')}<strong>${current(s).group||list.length}${t('명','')}</strong></em>`,'roll')}`;
}
