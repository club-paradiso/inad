// The booth: passenger, five instruments and the decision tray. Reads the shift, never changes it.
import {app,t,tr,num,week} from './app.js';
import {btn,strip,note,paper,fax,noteFor,hall,head,total,moment} from './parts.js';
import {icon,prop,sprite} from './visuals.js';
import {camera} from './camera.js';
import {line} from '../lines.js';
import {words,current,caseAt,evidence,questions,availableFiles,exchange,busy,seats,rows,permitted,rulings,handover,
  deeds,deedOpen,challenge,met,linesLeft,vansLeft,ringing,citable,needsProof} from '../engines/shift.js';

export const stampLabel=v=>tr(rulings[v]);
export function speaking(){
  const {s,ui}=app;
  if(ui.reply)return ui.reply;
  const id=s.speaking;
  return id.includes('+')?exchange(s,...id.split('+')):noteFor(id).body;
}
// The phone joins the desk once it has rung for the first time.
export const phoneOn=s=>week()&&(s.day>1||s.history.length>=3);

function talk(){
  const {s}=app;
  return `<h2>${t('어떻게 물어볼까?','What will you ask?')}</h2>
    <div class="choices">${questions(s).map((q,i)=>{
      const asked=s.answers.includes(q.id);
      return btn('ask:'+q.id,`<b>${asked?icon('check'):num(i+1)}</b><span>${tr(words(q.title,s))}</span>${icon('arrow')}`,asked?'read':'');
    }).join('')}</div>
    <div class="subhead">${t('진술 기록','Transcript')}</div>
    ${[...s.answers].reverse().concat('first').map(id=>note(noteFor(id))).join('')}`;
}
// Actions sit under the record they act on, and disappear into a record of their own once done.
export function deedButtons(on){
  const {s}=app;
  const left=linesLeft(s);
  return deeds(s).filter(d=>d.on===on).map(d=>d.review?
    rowButtons(d.review(s),'do:'+d.id,tr(d.label)):btn('do:'+d.id,`<span>${tr(d.label)}</span>${d.cost&&left<Infinity?`<small>${t('남은 외부 조회 ','Calls left ')}${left}</small>`:''}${icon(on==='phone'?'phone':'arrow')}`,'deed',deedOpen(s,d)?'':'disabled')).join('');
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
    (f.jump?btn('tab:talk',tr(f.jump),'list'):'')+
    (f.analysis?`<details><summary>${t('분석 결과 펼치기','Show analysis')}</summary><p>${tr(f.analysis)}</p></details>`:'')+
    next.map(d=>btn('file:'+d.on,title(d.on)+' · '+tr(d.label)+icon('arrow'),'deed')).join('');
}
export const actionOf=id=>(current(app.s).acts||[]).find(a=>a.id===id);
function files(c){
  const {s,ui}=app;
  const done=s.files.filter(f=>actionOf(f.id)&&actionOf(f.id).on!=='phone');
  const pending=new Set(deeds(s).map(d=>d.on));
  const opts=[['file:paper',t('접수표','Slip'),'paper'],...availableFiles(s).filter(f=>!f.id.startsWith('cam')&&!f.feed).map(f=>['file:'+f.id,tr(f.title)+(pending.has(f.id)?' ＋':''),f.id]),
    ...done.map(f=>['file:'+f.id,icon('check')+tr(f.title),f.id])];
  if(s.history.length&&s.day===1) opts.push(['file:fax',t('공항 공지','Bulletin'),'fax']);
  const id=ui.item;
  const content=id==='paper'?paper(c):id==='fax'?fax():note(noteFor(id),true,deedButtons(id)+follow(id));
  return `${strip(opts,id)}<div class="record">${content}</div>`;
}
export function logs(s,history){
  const person=r=>caseAt(s,s.history.indexOf(r));
  return history.flatMap(r=>Array.from({length:r.exits},(_,j)=>{
    const c=person(r);
    const who=s.day===1&&s.level===null?(c.seat===r.target||j?'27B':c.seat):(r.left[j]||'—');
    return `<div class="between"><span>${moment(c.time,36+j*2)} &nbsp; · &nbsp; ${who}</span><b>${t('통과','PASS')}　${num(j+1)}</b></div>`;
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
      camera(cc,prior?(s.level===null?(prior.visible?[cc.face]:[]):prior.seen):people,ui.frame,ui.frame===2,0,view.thing?[view.thing]:[],true)}
     ${prior?`<div class="log">${logs(s,[prior])}</div>`:note(noteFor(feed?feed.id:cam.id),true,deedButtons(feed?feed.id:cam.id)+follow(feed?feed.id:cam.id))}
     <div class="subhead">${t('출구 센서 기록','Exit sensors')}</div><div class="log">${logs(s,s.history)}</div>`;
}
const pairName=key=>key.split('+').map(id=>tr(noteFor(id).title)).join(' × ');

function compare(){
  const {s,ui}=app;
  const [a,b]=ui.pins, found=b&&exchange(s,a,b), key=b&&[a,b].sort().join('+');
  const open=evidence(s).filter(n=>!ui.pins.includes(n.id)).reverse();
  return `<h2>${b?t('두 기록 대조','Compare two records'):a?t('두 번째 기록 선택','Pick the second record'):t('비교할 기록 선택','Pick a record to compare')}</h2>
    ${week()&&s.level===0&&current(s).example?`<p>${tr(current(s).example)}</p>`:''}
    ${b&&week()?app.kit.table(noteFor(a),noteFor(b)):ui.pins.map(k=>note(noteFor(k))).join('')}
    ${b?`<div class="reply">${tr(found||line('두 기록 사이에 직접 연결할 내용이 없다.','No direct link between these records.'))}</div>
      ${found&&week()&&citable(s,key)?btn('cite:'+key,t('이 비교를 근거로 결정하기','Use this comparison to decide')+icon('stamp'),'cite'):
        found&&week()&&s.level===2&&current(s).expertPair?`<p>${t('보조 자료입니다. 두 진술이 모두 담긴 녹취와 본인 일지를 대조하세요.','Supporting record. Compare both voices on tape with your own journal.')}</p>`:
        found&&week()&&s.level===2?`<p>${t('출처가 하나뿐이라 근거로 쓸 수 없다. 진술 말고 다른 두 곳의 기록이 필요하다.','Not enough to cite. You need records from two different places, not testimony.')}</p>`:''}
      ${deeds(s).filter(d=>d.needs===key).map(d=>btn('file:'+d.on,tr(d.label)+icon('arrow'),'deed')).join('')}
      ${btn('unpin',t('비우고 다시 대조','Clear and compare again'),'ghost')}`:
    `<p>${t('이미 확인한 출처를 선택하세요. 새 자료는 자료·보안 탭에서 열 수 있습니다.','Pick from inspected records. Open new sources in Files or CCTV.')}</p>
    ${open.map(n=>note(n)).join('')}`}
    ${s.links.length?`<div class="subhead">${t('이전 대조','Previous comparisons')}</div>${[...s.links].reverse().map(k=>btn('retrieve:'+k,pairName(k),'list')).join('')}`:''}`;
}

// What the stamp will physically do, in one sentence. It reads the list, not the truth.
export function effect(){
  const {s,ui}=app, list=seats(s), rest=list.filter(x=>x!==ui.target).join(', ');
  switch(ui.mode){
    case 'admit':return t(`${list.join(', ')} · 명단 ${list.length}행 통과`,`${list.join(', ')} · ${list.length} will go through.`);
    case 'split':return rest?t(`남음　${ui.target}<br>통과　${rest}`,`Stays　${ui.target}<br>Passes　${rest}`):t('아무도 통과하지 않습니다.','No one goes through.');
    case 'hold':return handover(s)&&(busy(s)||current(s).van)?t(`인계차 1대 사용 · ${vansLeft(s)} → ${vansLeft(s)-1}대`,`Use 1 escort car · ${vansLeft(s)} → ${vansLeft(s)-1}`):
      t('격리실 한 자리를 사용합니다.','This uses the only holding room.');
    default:return t('아무도 통과하지 않습니다. 모두 돌아갑니다.','No one goes through. Everyone turns back.');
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
  const locks=!s.answers.length, split=ui.mode==='split', hold=busy(s), campaign=week();
  const proof=needsProof(s,ui.mode)&&!!ui.mode;
  const check=challenge(s,ui.mode);
  const ready=(!check||ui.mark)&&ui.mode&&permitted(s,ui.mode)&&(!split||ui.target)&&(!proof||citable(s,ui.proof));
  const list=rows(s), count=list.length;
  const cites=[...s.links].reverse().filter(k=>citable(s,k));
  return `<div class="decision">
    <div class="between"><small>${t('현재 승인 명단','Current list')}</small><small>${t('격리실','Room')} &nbsp; ${hold?'1 / 1':'0 / 1'}</small></div>
    <div class="rows">${list.map((r,i)=>`<div>${r.seat}　${campaign?tr(r.name):i?t('성명 미입력','No name'):tr(c.name)}</div>`).join('')}</div>
    <p>${t('허가 시 명단 전원이 통과합니다. 분리하면 지정한 한 행만 남습니다.',
      'Admission lets every row through. Separation holds back only the selected row.')}</p>
    ${campaign?deskNotes(c):''}
    ${hold?`<p>${campaign?app.kit.roomLine(s):handover(s)?t('야간 인계선 연결됨 · 격리실 불필요','Night escort ready · no cell needed'):t('만실 · 사망 기록과 옛 표 문답으로만 특별 인계 가능','Full · special escort requires death record and old ticket interview')}</p>`:''}
    <div class="rulings">${Object.keys(rulings).map(k=>btn('choose:'+k,k==='split'&&campaign?t('한 행 분리','Separate row'):stampLabel(k),'',`aria-pressed="${ui.mode===k}" ${permitted(s,k)&&!(campaign&&k==='split'&&count<2)?'':'disabled'}`)).join('')}</div>
    ${locks?btn('tab:talk',t('질문 한 가지 이상 하기','Ask at least one question')+icon('arrow'),'gold'):''}
    ${split?`<div class="subhead step" ${ui.target?'':'data-empty="1"'}>${t('남겨 둘 행','Keep this row out')}</div>
    ${strip(list.map(({seat})=>['seat:'+seat,seat,seat]),ui.target)}`:''}
    ${proof?`<div class="subhead step" ${ui.proof&&citable(s,ui.proof)?'':'data-empty="1"'}>${t('인용할 대조 기록','Cite a comparison')}</div>
    ${cites.map(k=>btn('proof:'+k,pairName(k),'list',`aria-pressed="${ui.proof===k}"`)).join('')||(campaign?`<p>${s.level===2&&c.expertPair?t('두 사람의 진술을 녹취한 뒤 일지와 대조하세요.','Record both accounts, then compare the tape with your journal.'):s.level===2?t('서로 다른 두 출처를 이은 비교가 아직 없다.','No comparison between two different sources yet.'):t('말이 되는 비교가 아직 없다. 두 기록을 이어 보자.','No useful comparison yet. Put two records together.')}</p>`:'')}
    ${btn('tab:pair',t('근거 대조하기','Compare sources')+icon('pair'),'ghost')}`:''}
    ${check&&ui.target&&citable(s,ui.proof)?rowButtons(check,'mark',tr(check.label),ui.mark):''}
    ${ready?`<div class="sign">
      <b>${campaign?`${stampLabel(ui.mode)} · ${effect()}`:`${stampLabel(ui.mode)} · ${t('통과 ','Passing ')}${ui.mode==='admit'?count:split?count-1:0}${t('명','')}`}</b>
      ${ui.ink?btn('stamp',prop('seal')+t('도장 찍기 · 확정','Stamp · commit'),'commit gold'):
      btn('ink',prop('pad')+t('인주 묻히기','Ink stamp'),'commit')}
      ${btn('undo',t('선택 취소','Cancel'),'ghost')}</div>`:''}
    </div>`;
}
export function device(c){
  const {s,ui}=app;
  const tabs={talk:t('면담','Ask'),file:t('자료','Files'),camera:t('보안','CCTV'),pair:t('대조','Compare'),...(phoneOn(s)?{phone:t('전화','Phone')}:{})};
  if(!s.scanned)return `<div class="reader">
    <div class="subhead">${t('여권 판독기','Passport reader')}</div>
    ${btn('scan',`<span class="glass">${prop('book')}<i></i></span><span class="gold">${t('여권 스캔','Scan passport')}${icon('arrow')}</span>`,'scanner')}
    <p role="status">${s.history.length?t('접수표가 인쇄되면 면담을 시작하세요.','Interview the traveler once the slip prints.'):''}</p></div>`;
  const content=({talk,file:files,camera:security,pair:compare,phone:app.kit?.phone,stamp:decide})[ui.tab](c);
  const badge={pair:ui.pins.length,phone:ringing(s).length};
  return `<nav class="${phoneOn(s)?'five':''}">${Object.entries(tabs).map(([k,v])=>btn('tab:'+k,icon(k)+v+(badge[k]?`<sup>${badge[k]}</sup>`:''),k==='phone'&&badge.phone?'calling':'',`aria-pressed="${ui.tab===k}"`)).join('')}</nav>
     <div class="pane" tabindex="0">${week()?app.kit.hint():''}${content}</div>
     <div class="bar">${btn('file:paper',icon('passport')+c.seat,'receipt')}
     ${ui.tab==='stamp'?btn('tab:talk',icon('back')+t('심사대','Return'),'ghost'):btn('tab:stamp',icon('stamp')+t('심사 결정','Decision'),'gold')}</div>`;
}
export function desk(){
  const {s,ui}=app, c=current(s);
  return `${hall()}${head(c)}<div class="booth">
    <section class="person">
      <div class="subject ${ui.arrive?'arrive':''}">${sprite(c.face,ui.pose)}</div>
      <div class="rail"></div>
      <div class="speech">
        <div class="speaker"><i></i> ${s.scanned?tr(c.name):t('여행객','Traveler')} <small>${num(s.history.length+1)} / ${num(total())}</small></div>
        <div aria-live="polite" class="words">${tr(speaking())}</div>
      </div>
      <div class="ledge">${btn('guide',prop('folder')+t('인계 메모','Briefing'),'brief')}
      ${s.scanned?btn('file:paper',prop('book')+t('접수표','Slip'),'brief paperbtn'):''}
      ${s.scanned?btn('tab:stamp',prop('seal')+t('도장','Stamp'),'brief'):''}</div>
    </section>
    <section class="console ${ui.tab==='stamp'?'red':''}"><div class="hardware">INAD &nbsp; / &nbsp; T-06 <i></i></div>${device(c)}</section></div>`;
}
