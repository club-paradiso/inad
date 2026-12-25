// The booth: passenger, five instruments and the decision tray. Reads the shift, never changes it.
import {app,t,tr,num,week} from './app.js';
import {btn,strip,note,paper,fax,noteFor,hall,head,total,moment} from './parts.js';
import {icon,prop,sprite} from './visuals.js';
import {camera} from './camera.js';
import {line} from '../lines.js';
import {inspection,print,frame,latest} from './devices.js';
import {words,current,caseAt,evidence,questions,availableFiles,exchange,busy,seats,rows,permitted,rulings,handover,
  deeds,challenge,met,linkKey,vansLeft,ringing,citable,needsProof,registered,volunteered,observed} from '../engines/shift.js';

export const stampLabel=v=>tr(rulings[v]);
// Words appear only when somebody has said them. Otherwise the officer just watches.
export function speech(){
  const {s,ui}=app, id=s.speaking, plain=!ui.reply&&id==='first';
  const said=ui.reply||(id.includes('+')?exchange(s,...id.split('+')):plain?volunteered(s):noteFor(id).body);
  return `<div class="speaker"><i></i> ${s.scanned?tr(current(s).name):t('여행객','Traveler')} <small>${num(s.history.length+1)} / ${num(total())}</small></div>
    <div aria-live="polite" class="words">${said?`<p>${tr(said)}</p>`:''}${plain?`<p class="seen">${tr(observed(s))}</p>`:''}</div>`;
}
// The phone joins the desk once it has rung for the first time.
export const phoneOn=s=>week()&&(s.day>1||s.history.length>=3);

// Three everyday questions first. Everything else waits behind one more tap.
function asking(){
  const {s,ui}=app, all=questions(s), basic=all.filter(q=>q.basic), more=all.filter(q=>!q.basic), open=ui.more||!basic.length;
  return `<section class="askbox" aria-label="${t('질문','Questions')}">
    <div class="choices">${[...basic,...(open?more:[])].map(q=>{
      const asked=s.answers.includes(q.id);
      return btn('ask:'+q.id,`${asked?icon('check'):''}<span>${tr(words(q.title,s))}</span>`,asked?'read':'');
    }).join('')}</div>
    ${open||!more.length?'':btn('more',t(`다른 질문 ${more.length}개`,`${more.length} more`)+icon('plus'),'ghost')}</section>`;
}
// Actions sit under the record they act on, and disappear into a record of their own once done.
export function deedButtons(on){
  const {s}=app;
  return deeds(s).filter(d=>d.on===on).map(d=>d.review?
    rowButtons(d.review(s),'do:'+d.id,tr(d.label)):btn('do:'+d.id,tr(d.label)+icon(on==='phone'?'phone':'arrow'),'deed')).join('');
}
function rowButtons(check,key,title,chosen=''){
  const items=check.items.map(([id,label])=>btn(key+':'+id,tr(label),'list',key==='mark'?`aria-pressed="${chosen===id}"`:''));
  return `<div class="subhead step" ${chosen?'':'data-empty="1"'}>${title}</div><div class="review">${items.join('')}</div>`;
}
// Navigation is based only on opened records, never on the hidden role.
function follow(id){
  const s=app.s, f=s.files.find(x=>x.id===id);
  if(!f||!week())return '';
  const next=deeds(s).filter(d=>d.on!==id&&d.from?.includes(id));
  const title=k=>tr(current(s).files.find(q=>q.id===k)?.title);
  const c=current(s), captions=c.noticeFiles?.includes(id)?c.notices.filter(n=>met(n.if,s)):[];
  return captions.map(n=>`<p class="review-note">${tr(n.text)}</p>`).join('')+
    (f.jumpTo?btn('question:'+f.jumpTo,tr(f.jump)+icon('talk'),'deed'):'')+
    next.map(d=>btn('file:'+d.on,title(d.on)+' · '+tr(d.label)+icon('arrow'),'deed')).join('');
}
// Both readings stay on record, the newer one on top.
const reading=(s,id)=>{const r=noteFor(id);return `<div class="plateview">${r.device==='finger'?print(s,r):frame(s,r)}${note(r)}</div>`;};
export const actionOf=id=>(current(app.s).acts||[]).find(a=>a.id===id);
function files(c){
  const {s,ui}=app;
  const done=s.files.filter(f=>actionOf(f.id)&&actionOf(f.id).on!=='phone');
  const pending=new Set(deeds(s).map(d=>d.on));
  const said=['first',...s.answers];
  // Both devices have their place from the start, so nothing moves under a finger when one finishes.
  const opts=[['file:paper',t('접수표','Slip'),'paper'],...['finger','shot'].map(id=>['file:'+id,id==='finger'?t('지문','Print'):t('얼굴','Face'),id,latest(s,id)?'':'disabled']),
    ['file:said',s.answers.length?t('진술 ','Said ')+s.answers.length:t('관찰','Seen'),'said'],...availableFiles(s).filter(f=>!f.id.startsWith('cam')&&!f.feed).map(f=>['file:'+f.id,tr(f.title)+(pending.has(f.id)?' ＋':s.files.some(x=>x.id===f.id)?' ✓':''),f.id]),
    ...done.map(f=>['file:'+f.id,icon('check')+tr(f.title),f.id])];
  if(s.history.length&&s.day===1) opts.push(['file:fax',t('공항 공지','Bulletin'),'fax']);
  const id=ui.item, again=noteFor(id+'2');
  const content=id==='paper'?paper(c):id==='fax'?fax():
    id==='said'?`${volunteered(s)?`<p class="seen">${tr(observed(s))}</p>`:''}${said.reverse().map(k=>note(noteFor(k),!!(k!=='first'))).join('')}`:
    ['finger','shot'].includes(id)?(again?reading(s,id+'2'):'')+reading(s,id)+(id==='shot'?btn('overlay',t('여권 사진 겹쳐 보기','Compare passport photo'),'deed'):'')+(again?'':btn('retake:'+id,(id==='finger'?t('지문 다시 등록','Take the print again'):t('얼굴 다시 촬영','Photograph again'))+icon(id==='finger'?'stamp':'camera'),'deed')):
    note(noteFor(id),true,deedButtons(id)+follow(id));
  return `${strip(opts,id)}<div class="record">${content}</div>`;
}
export function logs(s,history){
  const person=r=>caseAt(s,s.history.indexOf(r));
  return history.flatMap(r=>Array.from({length:r.exits},(_,j)=>{
    const c=person(r);
    const who=s.day===1&&s.level===null?(c.seat===r.target||j?'27B':c.seat):(r.left[j]||'—');
    return `<div class="between"><span>${moment(c.time,36+j*2)} &nbsp; · &nbsp; ${who}</span><b>${t('감지','HIT')}　${num(j+1)}</b></div>`;
  })).reverse().join('')||'—';
}
function security(c){
  const {s,ui}=app;
  const list=availableFiles(s), cam=list.at(-1), feeds=list.filter(f=>f.feed);
  const prior=/^\d+$/.test(ui.cam)?s.history[Number(ui.cam)]:null, feed=feeds.find(f=>'f-'+f.id===ui.cam);
  const cc=prior?caseAt(s,Number(ui.cam)):c;
  const scene=feed?words(current(s).files.find(f=>f.id===feed.id).scene,s):'', view=!prior&&s.level!==null&&c.view||{};
  // Whoever the lens shows, in the lens's own count. Nobody is marked as out of place.
  const now=rows(s).filter(r=>!r.any&&!r.unseen).map(r=>r.face??c.face);
  const people=view.seen===undefined?now:Array.from({length:Math.min(view.seen,3)},(_,i)=>now[i]??c.face);
  return `${strip([['feed:now',t('현재 창구','Now'),'now'],...feeds.map(f=>['feed:f-'+f.id,tr(f.title),'f-'+f.id]),
      ...s.history.map((r,i)=>['feed:'+i,caseAt(s,i).time,String(i)])],ui.cam)}
     ${feed?`<div class="monitor still" style="background-image:url(art/scene/${scene}.webp),url(art/hall.webp)"><b>● REC</b><time>${cc.time}</time></div>`:
      camera(cc,prior?(s.level===null?(prior.visible?[cc.face]:[]):prior.seen):people,ui.frame,ui.frame===2,0,view.thing&&met(view.if,s)?[view.thing]:[],true)}
     ${prior?`<div class="log">${logs(s,[prior])}</div>`:note(noteFor(feed?feed.id:cam.id),true,deedButtons(feed?feed.id:cam.id)+follow(feed?feed.id:cam.id))}
     <div class="subhead">${t('출구 센서 기록','Exit sensors')}</div><div class="log">${logs(s,s.history)}</div>`;
}
const pairName=key=>key.split('+').map(id=>tr(noteFor(id).title)).join(' × ');

function compare(){
  const {s,ui}=app;
  const [a,b]=ui.pins, found=b&&exchange(s,a,b), key=b&&[a,b].sort().join('+');
  const open=evidence(s).filter(n=>!ui.pins.includes(n.id)&&!['first','pass'].includes(n.id)).reverse();
  return `<h2>${b?t('두 기록 대조','Compare two records'):a?t('두 번째 기록 선택','Pick the second record'):t('비교할 기록 선택','Pick a record to compare')}</h2>
    ${week()&&s.level===0&&current(s).example?`<p>${tr(current(s).example)}</p>`:''}
    ${b&&week()?app.kit.table(noteFor(a),noteFor(b)):ui.pins.map(k=>note(noteFor(k))).join('')}
    ${b?`<div class="reply">${tr(found||line('두 기록 사이에 직접 연결할 내용이 없다.','No direct link between these records.'))}</div>
      ${found&&week()&&citable(s,key)?btn('cite:'+key,t('이 비교를 근거로 결정하기','Use this comparison to decide')+icon('stamp'),'cite'):
        found&&week()&&s.level===2&&current(s).expertPair?`<p>${t('이것만으로는 결정할 수 없다. 두 사람의 말이 모두 담긴 녹취를 내 일지와 대조하자.','This alone won’t settle it. Compare the tape, with both voices on it, against your own journal.')}</p>`:
        found&&week()&&s.level===2?`<p>${t('출처가 하나뿐이라 근거로 쓸 수 없다. 진술 말고 다른 두 곳의 기록이 필요하다.','Not enough to cite. You need records from two different places, not testimony.')}</p>`:''}
      ${deeds(s).filter(d=>typeof d.needs==='string'&&d.needs.includes('+')&&linkKey(...d.needs.split('+'))===key).map(d=>btn('file:'+d.on,tr(d.label)+icon('arrow'),'deed')).join('')}
      ${btn('unpin',t('비우고 다시 대조','Clear and compare again'),'ghost')}`:
    `<p>${t('확인한 기록만 나온다. 새 기록은 자료·보안에서 연다.','Only records you have opened. Find more in Files or CCTV.')}</p>
    ${open.map(n=>btn('pin:'+n.id,`<span><b>${tr(n.title)}</b><small>${tr(n.body).replaceAll(' | ',' ').replaceAll('\n',' · ')}</small></span>${icon('pin')}`,'list pick','aria-pressed="false"')).join('')}`}
    ${s.links.length?`<div class="subhead">${t('이전 대조','Previous comparisons')}</div>${[...s.links].reverse().map(k=>btn('retrieve:'+k,pairName(k),'list')).join('')}`:''}`;
}

// What the stamp will physically do, in one sentence. It reads the list, not the truth.
const closed=w=>/[가-힣]$/.test(w)?(w.charCodeAt(w.length-1)-44032)%28>0:/[013678LMNR]$/.test(w);
const josa=(w,a,b)=>w+(closed(w)?a:b);
export function effect(){
  const {s,ui}=app, list=seats(s), rest=list.filter(x=>x!==ui.target).join(', '), n=current(s).group||list.length, all=n>1;
  switch(ui.mode){
    case 'admit':return t(`${n}명이 통과합니다.`,n>1?`${n} people will go through.`:'1 person will go through.');
    case 'split':return rest?t(`${josa(ui.target,'을','를')} 남기고 ${josa(rest,'이','가')} 통과합니다.`,`${ui.target} stays. ${rest} goes through.`):t('아무도 통과하지 않습니다.','No one goes through.');
    case 'hold':return handover(s)&&(busy(s)||current(s).van)?t(`인계차로 보냅니다. 남은 차 ${vansLeft(s)} → ${vansLeft(s)-1}대.`,`They leave by escort car. Cars left: ${vansLeft(s)} → ${vansLeft(s)-1}.`):
      all?t('승객과 동반인이 격리실에서 대기합니다.','The traveler and companions wait in the holding room.'):t('승객이 격리실에서 대기합니다.','The traveler waits in the holding room.');
    default:return t('아무도 통과하지 않습니다. 돌아갑니다.','No one goes through. They turn back.');
  }
}
function deskNotes(c){
  const {s,ui}=app;
  const receipts=s.files.filter(f=>f.label).map(f=>tr(f.title));
  const notes=(c.notices||[]).filter(n=>met(n.if,s)).map(n=>tr(n.text));
  if(busy(s)&&c.checklist)for(const [condition,label] of c.checklist)
    notes.push((met(condition,s)?'✓ ':'○ ')+tr(label));
  if(c.group)notes.push(t('처리 1건 · 대상 '+c.group+'명','One entry · '+c.group+' people'));
  if(receipts.length)notes.unshift(t('완료한 조치　','Actions taken　')+receipts.join(' · '));
  if(ui.mode==='hold'&&c.dual&&met(c.dual,s)&&handover(s))
    notes.push(t('출구에 구급대가 대기합니다. 인계차 1대를 추가로 사용합니다.','Medics are waiting at the exit. This also uses one escort car.'));
  return notes.length?`<div class="review-note">${notes.join('<br>')}</div>`:'';
}
function decide(c){
  const {s,ui}=app;
  const split=ui.mode==='split', hold=busy(s), campaign=week();
  const proof=needsProof(s,ui.mode)&&!!ui.mode;
  const check=challenge(s,ui.mode);
  const ready=(!check||ui.mark)&&ui.mode&&permitted(s,ui.mode)&&(!split||ui.target)&&(!proof||citable(s,ui.proof));
  const list=rows(s), count=list.length;
  const cites=[...s.links].reverse().filter(k=>citable(s,k));
  return `<div class="decision">
    <div class="between"><small>${t('현재 승인 명단','Current list')}</small><small>${t('격리실','Room')} &nbsp; ${hold?'1 / 1':'0 / 1'}</small></div>
    <div class="rows">${list.map((r,i)=>`<div>${r.seat}　${campaign?tr(r.name):i?t('성명 미입력','No name'):tr(c.name)}</div>`).join('')}</div>
    ${registered(s)?'':`<p role="status">${t('지문과 얼굴을 등록하는 중…','Registering print and face…')}</p>`}
    ${ui.turned?`<p role="status" class="turned">${t(`인주를 여는 사이 명단이 바뀌었다. 지금 ${count}줄.`,`The list changed while you opened the ink. ${count} lines now.`)}</p>`:''}
    ${campaign?deskNotes(c):''}
    ${hold?`<p>${campaign?app.kit.roomLine(s):handover(s)?t('야간 인계선 연결됨 · 격리실 불필요','Night escort ready · no cell needed'):t('만실 · 사망 기록과 옛 표를 확인하면 야간 인계선을 부를 수 있다','Full · the death record and the old ticket open the night escort')}</p>`:''}
    <div class="rulings">${Object.keys(rulings).map(k=>btn('choose:'+k,k==='split'&&campaign?t('한 행 분리','Separate row'):stampLabel(k),'',`aria-pressed="${ui.mode===k}" ${permitted(s,k)?'':'disabled'}`)).join('')}</div>
    ${split?`<div class="subhead step" ${ui.target?'':'data-empty="1"'}>${t('남겨 둘 행','Keep this row out')}</div>
    ${strip(list.map(({seat})=>['seat:'+seat,seat,seat]),ui.target)}`:''}
    ${proof?`<div class="subhead step" ${ui.proof&&citable(s,ui.proof)?'':'data-empty="1"'}>${t('인용할 대조 기록','Cite a comparison')}</div>
    ${cites.map(k=>btn('proof:'+k,pairName(k),'list',`aria-pressed="${ui.proof===k}"`)).join('')||(campaign?`<p>${s.level===2&&c.expertPair?t('창구 녹취와 내 일지를 대조하세요. 녹취에는 두 사람의 말이 모두 있습니다.','Compare the booth recording with your own journal. Both voices are on the tape.'):s.level===2?t('서로 다른 두 출처를 이은 비교가 아직 없다.','No comparison between two different sources yet.'):t('말이 되는 비교가 아직 없다. 두 기록을 이어 보자.','No useful comparison yet. Put two records together.')}</p>`:'')}
    ${btn('tab:pair',t('근거 대조하기','Compare sources')+icon('pair'),'ghost')}`:''}
    ${check&&ui.target&&citable(s,ui.proof)?rowButtons(check,'mark',tr(check.label),ui.mark):''}
    ${ready?`<div class="sign">
      <b>${effect()}</b>
      ${ui.ink?btn('stamp',prop('seal')+t('도장 찍기 · 확정','Stamp · commit'),'commit gold'):
      btn('ink',prop('pad')+t('인주 묻히기','Ink stamp'),'commit')}
      ${btn('undo',t('선택 취소','Cancel'),'ghost')}</div>`:''}
    </div>`;
}
// A new officer is told what the desk can do, never what to make of it.
const firstSteps=s=>s.level===null&&!s.history.length&&!s.trial&&['desk','stamp'].includes(app.ui.tab)?`<div class="hint"><span>${
  app.ui.tab==='stamp'?t('처분을 고르고, 인주를 묻히고, 도장을 찍으세요.','Choose a ruling, ink the stamp, then press it.'):registered(s)?ready():t('승객과 등록 자료를 확인하세요.','Look at the traveler and what was registered.')}</span></div>`:'';
export const ready=()=>t('필요하면 질문하거나 심사 결정을 내릴 수 있습니다.','Ask if you need to, or make a decision.');
export function device(c){
  const {s,ui}=app;
  const tabs={desk:t('심사','Desk'),file:t('자료','Files'),camera:t('보안','CCTV'),pair:t('대조','Compare'),...(phoneOn(s)?{phone:t('전화','Phone')}:{})};
  if(!s.scanned)return `<div class="reader">
    <div class="subhead">${t('여권 판독기','Passport reader')}</div>
    ${btn('scan',`<span class="glass">${prop('book')}<i></i></span><span class="gold">${t('여권 판독','Read passport')}${icon('arrow')}</span>`,'scanner')}
    <p role="status">${!s.history.length||s.level===0&&!s.trial?t('여권을 눌러 판독하세요.','Tap the passport to read it.'):''}</p></div>`;
  const content=({desk:inspection,file:files,camera:security,pair:compare,phone:app.kit?.phone,stamp:decide})[ui.tab](c);
  const badge={pair:ui.pins.length,phone:ringing(s).length};
  for(const d of deeds(s)){
    const tab=d.on==='phone'?'phone':'file';
    if(!badge[tab])badge[tab]='+';
  }
  return `<nav class="${phoneOn(s)?'five':''}">${Object.entries(tabs).map(([k,v])=>btn('tab:'+k,icon(k==='desk'?'passport':k)+v+(badge[k]?`<sup>${badge[k]}</sup>`:''),k==='phone'&&badge.phone>0?'calling':'',`aria-pressed="${ui.tab===k}"`)).join('')}</nav>
     <div class="pane" tabindex="0">${app.kit&&week()?app.kit.hint():firstSteps(s)}${content}</div>${ui.asking?asking():''}
     <div class="bar">${btn('talk',ui.asking?icon('clear')+t('질문 닫기','Close'):icon('talk')+t('질문하기','Ask'),'ghost',`aria-expanded="${!!ui.asking}"`)}
     ${ui.tab==='stamp'?btn('tab:desk',icon('back')+t('심사로','Back'),'ghost'):btn('tab:stamp',icon('stamp')+t('심사 결정','Decide'),'gold')}</div>`;
}
const ledge=s=>`<div class="ledge">${btn('guide',prop('folder')+t('인계 메모','Briefing'),'brief')}
      ${s.scanned?btn('file:paper',prop('book')+t('접수표','Slip'),'brief paperbtn'):''}
      ${s.scanned?btn('tab:stamp',prop('seal')+t('도장','Stamp'),'brief'):''}</div>`;
export function desk(){
  const {s,ui}=app, c=current(s);
  return `${hall()}${head(c)}<div class="booth">
    <section class="person">
      <div class="subject ${ui.arrive?'arrive':''}">${sprite(c.face,ui.pose)}</div>
      <div class="rail"></div>
      <div class="speech">${speech()}</div>
      ${ledge(s)}
    </section>
    <section class="console"><div class="hardware">INAD &nbsp; / &nbsp; T-06 <i></i></div>${device(c)}</section></div>`;
}
