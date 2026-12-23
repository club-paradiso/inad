import {roster,line} from './cases.js';
import {initial,act,current,evidence,questions,availableFiles,exchange,busy,seats,permitted,
  rulings,replay,practice,ending,handover,linkKey} from './engines/shift.js';
import {icon,prop,sprite,logo} from './visuals.js';
import {camera,connectCamera,setFrame} from './camera.js';
import {play,power,room,clearCues} from './sound.js';
import {readSlot,storeSet,parseJSON} from '../js/services/storage.js';

const stage=document.querySelector('#stage'), sheet=document.querySelector('#sheet'), signal=document.querySelector('#signal');
const key='inad-night-ep1-v1', config='inad-night-options-v1';
const opt=parseJSON(readSlot(config));
let lang=opt?.lang===1?1:0, sound=opt?.sound!==false, reduced=typeof opt?.reduced==='boolean'?opt.reduced:matchMedia('(prefers-reduced-motion:reduce)').matches;
const t=(ko,en)=>lang?en:ko, tr=v=>v[lang], num=n=>String(n).padStart(2,'0');
let seen=readSlot(key), save=parseJSON(seen), saved=save?.version===1 ? replay(save.events):null;
let protectedSlot=seen!==null&&!saved, noticeTimer, generation=0, jobs=[], screen='start', s, ui, stampLock=false;
function notify(txt) {
  clearTimeout(noticeTimer);signal.textContent=txt;
  noticeTimer=setTimeout(()=>signal.textContent='',3000);
}
function write(){
  if(s.trial) return;
  saved=s;
  if(protectedSlot || readSlot(key)!==seen){ protectedSlot=true;return; }
  const json=JSON.stringify({version:1,events:s.events});
  if(storeSet(key,json))seen=json;
  else protectedSlot=true;
}
function move(type,props){
  const next=act(s,type,props);
  if(next===s) return false;
  s=next;write();return true;
}
const btn=(action,label,cls='',attrs='')=>`<button type="button" data-do="${action}" class="${cls}" ${attrs}>${label}</button>`;
const control=(action,id,title)=>btn(action,icon(id),'tool',`aria-label="${title}" title="${title}"`);
const wing='<img class="wing" alt="" src="art/wing.svg">';
const tools=()=>`<div class="tools">${control('guide','guide',t('근무 지침','Manual'))}${control('audio',sound?'sound':'mute',sound?t('소리 끄기','Mute'):t('소리 켜기','Sound on'))}${control('options','gear',t('설정','Settings'))}</div>`;
function head(c){
  return `<header>${wing}<div class="port">${t('해진국제공항','Haejin Intl.')} <em>${c?'06':'HJX'}</em></div>
    ${c?`<div class="clock">${s.trial?t('연습','Practice'):'KP 417'} &nbsp; / &nbsp; ${c.time}</div>`:''}
    ${protectedSlot?btn('saveInfo',t('저장 꺼짐','No save'),'no-save'):''}
    ${tools()}</header>`;
}
const hall=()=>'<div class="hall"><i class="beacon"></i><i class="rain"></i></div>';
function title(){
  return `${hall()}${head()}<section class="intro">
    <div class="titleblock">
      ${logo}<div class="subtitle">NIGHT SHIFT</div>
      <div class="episode">EP. 01 &nbsp; / &nbsp; ${t('명단에 없는 사람','UNMANIFESTED')}</div>
    </div>
    <div class="slogan">${t('탑승객은 189명이었다.','189 passengers boarded.')}<br>${t('도착한 것은 190이었다.','190 arrived.')}</div>
    <div class="launch">
      ${btn('begin',(saved?(saved.phase==='end'?t('근무 일지','Shift journal'):t('이어하기','Continue')):t('근무 시작','Start shift'))+icon('arrow'),'gold primary')}
      ${saved?btn('reset',t('새 근무','New shift'),'ghost'):''}
    </div></section>
    <footer>2008.11.10 &nbsp; / &nbsp; 01:17 &nbsp; KST <span>KP 417 &nbsp; · &nbsp; ${t('도착','ARRIVED')}</span></footer>`;
}
function dialog(title,html,cls=''){
  sheet.className=cls;
  sheet.innerHTML=`<div class="dialogbar"><h2 id="sheet-title">${title}</h2>${control('close','clear',t('닫기','Close'))}</div><div class="inside">${html}</div>`;
  if(!sheet.open)sheet.showModal();
}
function guide(){
  const rules=[
    line('여권을 스캔하고 한 가지 이상 질문하세요. 입국 도장은 현재 승인 명단 전원에게 문을 엽니다. 찍기 직전 인원과 좌석을 확인하세요.',
      'Scan and ask at least one question. Your stamp opens the gate for everyone on the current list. Check the seats and count before stamping.'),
    line('최초 접수표는 바뀌지 않습니다. 자료와 진술에서 핀을 눌러 두 출처를 대조하세요. 대조 탭에서 다시 볼 수 있습니다.',
      'The paper slip never changes. Pin two different sources from files or testimony. Revisit them in Compare.'),
    line('빈 좌석에 붙는 것은 불허하면 다른 줄로 옮겨갑니다. 접수 후 이름이 늘었다면 출발지 원장과 대조하세요. 분리한 행만 국경 밖에 남고 나머지는 모두 통과합니다.',
      'A stowaway denied entry can move to another line. Check additions against departure sales. Separating a row keeps it out and admits ALL other rows.'),
    line('격리실은 한 자리입니다. 인계 전까지 승객과 동반인 모두 대기합니다. 사망 기록이 보이면 당사자에게 알리지 말고 인계하세요. 만실이면 기록을 확인한 뒤 옛 표에 대해 물어 야간 인계선을 여세요.',
      'There is one holding room. Referral detains the whole party. Refer deceased travelers discreetly. If full, check the death record and ask about the old ticket for the night escort.'),
    line('사람을 대신해 타는 것은 앞서 들은 말을 따라 합니다. 시간과 목소리를 확인하고 사칭자는 불허하세요. 단순한 착오에는 다시 설명할 기회를 주세요.',
      'An impostor in a stolen seat repeats what it hears. Verify times and voices. Deny impostors. Give genuine travelers a chance to explain discrepancies.')
  ];
  dialog(t('야간 인계 메모','Night briefing'),`<div class="manual"><small>HJX &nbsp; / &nbsp; 06 &nbsp; · &nbsp; 2008.11.10</small>${rules.map((r,i)=>`<p><b>${num(i+1)}</b>${tr(r)}</p>`).join('')}</div>`,'paper-dialog');
}
function options(){
  dialog(t('설정','Settings'),`<div class="options">
    ${btn('lang',`Language / 언어 <b>${t('한국어','English')} ⇄</b>`)}
    ${btn('audio',t('소리','Sound')+`<b>${sound?'ON':'OFF'}</b>`)}
    ${btn('motion',t('동작 줄이기','Reduce motion')+`<b>${reduced?'ON':'OFF'}</b>`)}
    ${screen!=='start'?btn('home',t('제목 화면','Title screen')+icon('arrow')):''}
    <p>${protectedSlot?saveWarning():t('이 브라우저에 자동 저장됩니다. 심사 중에 다시 열면 확인한 자료와 결정이 남습니다. 연습은 저장하지 않습니다.','Auto-saves records and decisions in this browser. Practice does not affect your shift.')}</p>
    <small>INAD &nbsp; / &nbsp; NIGHT SHIFT &nbsp; · &nbsp; EP 01</small></div>`);
}
function saveWarning(){return t('기존 저장을 읽을 수 없거나 다른 창에서 진행 중입니다. 저장을 보호하려고 이 탭에서만 진행합니다. 새로 고침하면 이번 진행은 사라집니다.','Save unavailable, incompatible or changed in another tab. This run stays in memory only. Reloading will discard it.');}
function clearUI(){
  ui={tab:'talk',pins:[],item:'paper',mode:'',target:'',proof:'',ink:false,pose:false,scroll:{},selected:'',looked:false,reply:'',cam:'now',frame:0};
}
function cancel(){clearCues();generation++;jobs.forEach(clearTimeout);jobs=[];stampLock=false;signal.textContent='';}
function later(ms,fn){
  const gen=generation;
  jobs.push(setTimeout(()=>{if(gen===generation)fn();},ms));
}
const noteFor=id=>evidence(s).find(n=>n.id===id);
const stampLabel=v=>tr(rulings[v]);
function speaking(){
  if(ui.reply)return ui.reply;
  const id=s.speaking;
  return id.includes('+')?exchange(s,...id.split('+')):noteFor(id).body;
}
function pin(id) {
  const index=ui.pins.indexOf(id);
  return btn('pin:'+id,icon(index<0?'pin':'check')+(index<0?t('대조에 추가','Pin'):t('선택 해제','Unpin')),'pin',`aria-pressed="${index>=0}"`);
}
function note(n,canPin=true){
  return `<article class="note"><div><small>${tr(n.title)}</small>${canPin?pin(n.id):''}</div><p>${tr(n.body)}</p></article>`;
}
function talk(){
  return `<h2>${t('어떻게 물어볼까?','What will you ask?')}</h2>
    <div class="choices">${questions(s).map((q,i)=>{
      const asked=s.answers.includes(q.id);
      return btn('ask:'+q.id,`<b>${asked?icon('check'):num(i+1)}</b><span>${tr(q.title)}</span>${icon('arrow')}`,asked?'read':'');
    }).join('')}</div>
    <div class="subhead">${t('진술 기록','Transcript')}</div>
    ${[...s.answers].reverse().concat('first').map(id=>note(noteFor(id))).join('')}`;
}
function strip(items,chosen){
  return `<div class="strip">${items.map(([a,b,c])=>btn(a,b,'',`aria-pressed="${c===chosen}"`)).join('')}</div>`;
}
function paper(c){
  return `<section class="slip"><div class="between"><b>HJX &nbsp; / &nbsp; ${t('최초 접수','ORIGINAL')}</b><b>06·${num(s.history.length+1)}</b></div>
      <div class="idrow"><div class="photo">${sprite(c.face)}</div><div><strong>${tr(c.name)}</strong>
      <div>${c.born} <br>${c.passport}</div></div></div>
      <div class="between"><span>KP417 · ${c.seat}</span><span>${c.booking}</span></div>
      <div class="perforate">${t('본인 1명　동반 0명','SELF 1　PARTY +0')}<br>2008.11.10　${c.time}</div>
      <div class="barcode"></div></section>${pin('paper')}`;
}
function files(c){
  const opts=[['file:paper',t('접수표','Slip'),'paper'],...availableFiles(s).filter(f=>!f.id.startsWith('cam')).map(f=>['file:'+f.id,tr(f.title),f.id])];
  if(s.history.length) opts.push(['file:fax',t('공항 공지','Bulletin'),'fax']);
  const id=ui.item;
  const content=id==='paper'?paper(c):id==='fax'?fax():note(noteFor(id));
  return `${strip(opts,id)}<div class="record">${content}</div>`;
}
function fax(){
  return `<div class="memo"><small>HJX &nbsp; / &nbsp; 01:20 &nbsp; · &nbsp; FAX 017</small><br>${t('공항 전체 공지','All booths')}<hr>${t('도착 인원 정정 신청　+1','Arrivals correction　+1')}<br>${t('신청인　—','Requested by　—')}</div>`;
}
function logs(history){
  const person=r=>roster.find(c=>c.id===r.id);
  return history.flatMap((r,i)=>Array.from({length:r.exits},(_,j)=>`<div class="between"><span>${person(r).time}:${36+j*2} &nbsp; · &nbsp; ${person(r).seat===r.target||j?'27B':person(r).seat}</span><b>${t('통과','PASS')}　${num(j+1)}</b></div>`)).reverse().join('')||'—';
}
function security(c){
  const cam=availableFiles(s).at(-1);
  const prior=ui.cam==='now'?null:s.history[Number(ui.cam)];
  const cc=prior?roster[Number(ui.cam)]:c;
  return `${strip([['feed:now',t('현재 창구','Now'),'now'],...s.history.map((r,i)=>['feed:'+i,roster[i].time,String(i)])],ui.cam)}
     ${camera(cc,prior?prior.visible:true,ui.frame,ui.frame===2)}
     ${prior?`<div class="log">${logs([prior])}</div>`:note(noteFor(cam.id))}
     <div class="subhead">${t('출구 센서 기록','Exit sensors')}</div><div class="log">${logs(s.history)}</div>`;
}
function pairName(key){
  return key.split('+').map(id=>tr(noteFor(id).title)).join(' × ');
}
function compare(){
  const [a,b]=ui.pins;
  return `<h2>${t('두 기록 대조','Compare two records')}</h2>
    ${ui.pins.map(k=>note(noteFor(k))).join('')}
    ${b?`<div class="reply">${tr(exchange(s,a,b)||line('두 기록 사이에 직접 연결할 내용이 없다.','No direct link between these records.'))}</div>${btn('unpin',t('비우고 다시 대조','Clear and compare again'),'ghost')}`:
    `<p>${t('이미 확인한 출처를 선택하세요. 새 자료는 자료·보안 탭에서 열 수 있습니다.','Pick from inspected records. Open new sources in Files or CCTV.')}</p>
    ${evidence(s).filter(n=>!ui.pins.includes(n.id)).reverse().map(n=>note(n)).join('')}`}
    ${s.links.length?`<div class="subhead">${t('이전 대조','Previous comparisons')}</div>${[...s.links].reverse().map(k=>btn('retrieve:'+k,pairName(k),'list')).join('')}`:''}`;
}

function decide(c){
  const locked=!s.answers.length;
  const split=ui.mode==='split';
  const hold=busy(s);
  const ready=ui.mode&&permitted(s,ui.mode)&&(!split||(ui.target&&ui.proof));
  const count=seats(s).length;
  return `<div class="decision">
    <div class="between"><small>${t('현재 승인 명단','Current list')}</small><small>${t('격리실','Room')} &nbsp; ${hold?'1 / 1':'0 / 1'}</small></div>
    <div class="rows">${seats(s).map((seat,i)=>`<div>${seat}　${i?t('성명 미입력','No name'):tr(c.name)}</div>`).join('')}</div>
    <p>${t('허가 시 명단 전원이 통과합니다. 분리하면 지정한 한 행만 남습니다.',
      'Admission lets every row through. Separation holds back only the selected row.')}</p>
    ${hold?`<p>${handover(s)?t('야간 인계선 연결됨 · 격리실 불필요','Night escort ready · no cell needed'):t('만실 · 사망 기록과 옛 표 문답으로만 특별 인계 가능','Full · special escort requires death record and old ticket interview')}</p>`:''}
    <div class="rulings">${Object.keys(rulings).map(k=>btn('choose:'+k,stampLabel(k),'',`aria-pressed="${ui.mode===k}" ${permitted(s,k)?'':'disabled'}`)).join('')}</div>
    ${locked?btn('tab:talk',t('질문 한 가지 이상 하기','Ask at least one question')+icon('arrow'),'gold'):''}
    ${split?`<div class="subhead">${t('남겨 둘 행','Keep this row out')}</div>
    ${strip(seats(s).map(seat=>['seat:'+seat,seat,seat]),ui.target)}
    <div class="subhead">${t('인용할 대조 기록','Cite a comparison')}</div>
    ${[...s.links].reverse().map(k=>btn('proof:'+k,pairName(k),'list',`aria-pressed="${ui.proof===k}"`)).join('')}
    ${btn('tab:pair',t('근거 대조하기','Compare sources')+icon('pair'),'ghost')}`:''}
    ${ready?`<div class="sign">
      <b>${stampLabel(ui.mode)} · ${t('통과 ','Passing ')}${ui.mode==='admit'?count:split?count-1:0}${t('명','')}</b>
      ${ui.ink?btn('stamp',prop('seal')+t('도장 찍기 · 확정','Stamp · commit'),'commit gold'):
      btn('ink',prop('pad')+t('인주 묻히기','Ink stamp'),'commit')}
      ${btn('undo',t('선택 취소','Cancel'),'ghost')}</div>`:''}
    </div>`;
}
function device(c){
  const tabs={talk:t('면담','Ask'),file:t('자료','Files'),camera:t('보안','CCTV'),pair:t('대조','Compare')};
  if(!s.scanned)return `<div class="reader">
    <div class="subhead">${t('여권 판독기','Passport reader')}</div>
    ${btn('scan',`<span class="glass">${prop('book')}<i></i></span><span class="gold">${t('여권 스캔','Scan passport')}${icon('arrow')}</span>`,'scanner')}
    <p role="status">${s.history.length?t('접수표가 인쇄되면 면담을 시작하세요.','Interview the traveler once the slip prints.'):''}</p></div>`;
  const body=({talk,file:files,camera:security,pair:compare,stamp:decide})[ui.tab](c);
  return `<nav>${Object.entries(tabs).map(([k,v])=>btn('tab:'+k,icon(k)+v+(k==='pair'&&ui.pins.length?`<sup>${ui.pins.length}</sup>`:''),'',`aria-pressed="${ui.tab===k}"`)).join('')}</nav>
     <div class="pane" tabindex="0">${body}</div>
     <div class="bar">${btn('file:paper',icon('passport')+c.seat,'receipt')}
     ${ui.tab==='stamp'?btn('tab:talk',icon('back')+t('심사대','Return'),'ghost'):btn('tab:stamp',icon('stamp')+t('심사 결정','Decision'),'gold')}</div>`;
}
function desk(){
  const c=current(s);
  return `${hall()}${head(c)}<div class="booth">
    <section class="person">
      <div class="subject ${ui.arrive?'arrive':''}">${sprite(c.face,ui.pose)}</div>
      <div class="rail"></div>
      <div class="speech">
        <div class="speaker"><i></i> ${s.scanned?tr(c.name):t('여행객','Traveler')} <small>${num(s.history.length+1)} / ${num(roster.length)}</small></div>
        <div aria-live="polite" class="words">${tr(speaking())}</div>
      </div>
      <div class="ledge">${btn('guide',prop('folder')+t('인계 메모','Briefing'),'brief')}
      ${s.scanned?btn('file:paper',prop('book')+t('접수표','Slip'),'brief paperbtn'):''}
      ${s.scanned?btn('tab:stamp',prop('seal')+t('도장','Stamp'),'brief'):''}</div>
    </section>
    <section class="console ${ui.tab==='stamp'?'red':''}"><div class="hardware">INAD &nbsp; / &nbsp; T-06 <i></i></div>${device(c)}</section></div>`;
}
function consequence(r) {
  if(r.move)return line('다음 줄의 프린터가 한 장을 더 뱉었다.','The printer in the next line fed an extra slip.');
  if(r.escaped)return line('27B가 옆 창구의 명단에 붙었다. 그쪽 출구에서 신호가 울린다.','27B attached to the next line. Its gate chimed.');
  if(r.transfer)return line('야간 인계선에서 차 한 대가 도착했다.','A car arrived from the night escort desk.');
  if(r.mode==='hold')return line('격리실 잠금음. 빈자리가 없다.','The lock clicks. The room is full.');
  if(r.extra&&r.target==='27B')return line('국경 밖 · 빈 창구의 인터폰\n“제 여권은요?”','Outside the border · empty booth\n“What about my passport?”');
  if(r.extra && !r.visible)return line('창구에 승객이 남아 있다. 출구는 열렸다.','The traveler is still here. The gate opened.');
  if(r.exits===2)return line('문 앞에는 아무도 없다.','There is no one at the door.');
  if(!r.exits)return line('돌아가는 발소리가 작아진다.','Footsteps recede.');
  return line('출구가 닫혔다.','The doors close.');
}
function exitLog(){
  return Array.from({length:ui.hits},(_,i)=>`<span>${current(s).time}:${36+2*i} &nbsp; ${t('통과','PASS')} ${num(i+1)}</span>`).join('')||'···';
}
function exitActions(){
  return `${!s.history.length?fax():''}
    <div class="row">${btn('again',t('다시 보기','Replay'),'ghost')}${btn('next',(s.trial?t('연습 결과','Review'):s.history.length+1===roster.length?t('근무 종료','End shift'):t('다음 승객 호출','Call next'))+icon('arrow'),'gold')}</div>`;
}
function aftermath(){
  const c=current(s),r=s.result;
  return `${hall()}${head(c)}<section class="after"><div class="footage">
    <div class="between"><small>${t('출구 감시','Exit monitor')}　/　06</small><small>${stampLabel(r.mode)}　${tr(c.name)}</small></div>
    ${camera(c,r.visible&&ui.frame<3,ui.frame,ui.frame===2 || (ui.frame===3&&r.exits>0),ui.hits)}
    <div class="log">${exitLog()}</div>
    <div class="echo" aria-live="polite">${ui.done?tr(consequence(r)):''}</div>
    ${ui.done?exitActions():''}
    </div></section>`;
}
function sequence(instant=false){
  cancel();
  ui.frame=instant?4:0;ui.done=instant;ui.hits=instant?s.result.exits:0;
  ui.waiting=!instant;
  screen='after';render();
}
function startFootage(){
  if(!ui.waiting)return;
  ui.waiting=false;
  const r=s.result;
  // Only change the moving subject, the door and the counter. In particular,
  // never restart the camera request, rebuild the hall or reset scroll per cue.
  function cue(delay,frame,soundName,hits=0){
    later(reduced?delay*.32:delay,()=>{
      ui.frame=frame;
      if(hits){
        ui.hits=hits;
        stage.querySelector('.log').innerHTML=exitLog();
      }
      setFrame(stage.querySelector('.monitor'),current(s),r.visible,frame,ui.hits);
      if(soundName)play(soundName);
    });
  }
  if(r.visible){cue(530,1,'walk');cue(985,2,'walk');}
  cue(1410,3,r.exits?'gate':null,r.exits?1:0);
  cue(1780,4);
  if(r.exits===2)cue(2660,4,'gate',2);
  const duration=r.exits===2?3330:2310;
  later(reduced?duration*.32:duration,()=>{
    ui.done=true;
    const echo=stage.querySelector('.echo');
    echo.textContent=tr(consequence(r));
    echo.insertAdjacentHTML('afterend',exitActions());
    if(r.target==='27B'||r.escaped)play('radio');
    else if(!s.history.length||r.move)play('scan');
  });
}
const finales={
  safe:line('날이 밝는다.','First light.'),
  cost:line('주인 없는 짐','Unclaimed baggage'),
  inside:line('안쪽에서 울린 벨','A call from inside')
};
function epilogue(){
  const finish=ending(s);
  const words={
    safe:line('유리 너머로 청소차가 지나간다.\n이번에는 발자국이 남지 않는다.','A sweeper passes the glass.\nNo footprints follow.'),
    cost:line('도착장에 서 있던 사람들이 하나둘 돌아간다.\n끝내 오지 않은 사람의 이름이 방송된다.','The last people waiting at arrivals go home.\nA name is called. No one answers.'),
    inside:line('국내선 대합실에서 전화가 왔다.\n“방금 통과한 사람인데요. 다시 한 번만 열어주세요.”','A call from the domestic terminal.\n“I just got through. Open it for me one more time.”')
  };
  return `${hall()}<section class="epilogue ${finish}"><div class="final-art"></div><div class="close-text"><small>05:48 &nbsp; / &nbsp; HJX</small><h1>${tr(finales[finish])}</h1><p>${tr(words[finish])}</p>
  ${btn('report',t('창구 일지 열기','Read journal')+icon('arrow'),'gold')}</div></section>`;
}
function report(){
  const finish=ending(s);
  const harms=s.history.filter(r=>r.harm).map(r=>tr(roster.find(c=>c.id===r.id).name));
  return `${hall()}<div class="end"><section class="journal">
    <small>HJX &nbsp; / &nbsp; 06 &nbsp; · &nbsp; ${s.trial?t('연습','Practice'):'05:48'}</small>
    <h1>${s.trial?t('사건 재연습','Practice report'):tr(finales[finish])}</h1>
    ${s.trial?'':`<p>${t('탑승 기록 189장, 도착 감지 190건. 귀환자와 모방체는 좌석이 있었다. 표 없이 따라붙은 것은 하나였다.','189 boarding passes. 190 arrivals. The returnee and the impostor occupied seats. Only one presence had no ticket.')}</p>
    <p>${t('우리 창구 통과','Our gate')}　${s.history.reduce((n,r)=>n+r.exits,0)}　·　${t('피해','Harmed')}　${harms.join(', ')||'—'}</p>`}
    ${s.history.map((r,i)=>{
      if(s.trial&&i<s.history.length-1)return '';
      const c=roster[i];
      const cited=r.proof?.split('+').map(id=>tr(r.notes.find(n=>n.id===id).title)).join(' × ');
      return `<div class="entry"><div class="between"><b>${num(i+1)}　${tr(c.name)}</b><b>${stampLabel(r.mode)} ${r.target||''}</b></div>
      ${cited?`<small>${cited}</small>`:''}
      <p>${tr(consequence(r))} · ${t('통과','Passed')} ${r.exits} ${r.harm?t(' / 피해',' / Harm'):''} ${r.breach?t(' / 침투',' / Breach'):''}</p>
      <details><summary>${t('확인한 기록과 놓친 단서','Inspected records and clues')}</summary>
      ${r.notes.map(n=>note(n,false)).join('')}
      <b>${t('사건의 전말','What happened')}</b><p>${tr(typeof c.truth==='function'?c.truth(r):c.truth)}</p></details>
      ${!s.trial?btn('trial:'+i,t('이 사건만 다시 연습','Practice this case'),'ghost'):''}</div>`;
    }).join('')}
    <div class="row">${s.trial?btn('back',t('본편 일지','Main journal'),'gold'):btn('reset',t('새 근무','New shift'),'gold')}${btn('home',t('제목 화면','Title'),'ghost')}</div></section></div>`;
}

const buttonByKey=key=>Array.from(stage.querySelectorAll('button')).find(b=>b.dataset.do===key&&b.offsetWidth);
// Keep the large composited layers alive across questions, comparisons and
// decision changes. A fresh passenger, scan or language change gets a new desk.
function updateDesk(){
  const portrait=stage.querySelector('.subject .portrait');
  portrait.classList.toggle('pose',ui.pose);
  const words=stage.querySelector('.words'), reply=tr(speaking());
  if(words.textContent!==reply)words.textContent=reply;
  const terminal=stage.querySelector('.console');
  terminal.classList.toggle('red',ui.tab==='stamp');
  terminal.querySelector('.scanfx')?.remove();
  const view=document.createElement('template');
  view.innerHTML=device(current(s));
  const pane=terminal.querySelector('.pane');
  const next=view.content.querySelector('.pane');
  pane.replaceChildren(...next.childNodes);
  const tabs=view.content.querySelectorAll('nav button');
  terminal.querySelectorAll('nav button').forEach((button,i)=>{
    button.setAttribute('aria-pressed',tabs[i].getAttribute('aria-pressed'));
    if(button.lastElementChild?.tagName==='SUP')button.lastElementChild.remove();
    const badge=tabs[i].querySelector('sup');
    if(badge)button.append(badge);
  });
  if((stage.dataset.panel==='stamp')!==(ui.tab==='stamp')){
    terminal.querySelector('.bar').replaceWith(view.content.querySelector('.bar'));
  }
}
function render(focus,force=false) {
  document.documentElement.lang=t('ko','en');
  document.body.classList.toggle('reduce',reduced);
  stage.className=screen;
  const key=focus || document.activeElement?.dataset.do;
  const previous=stage.querySelector('.pane')?.scrollTop;
  const active=stage.dataset.panel;
  if(active && previous!=null && ui && active===ui.tab)ui.scroll[active]=previous;
  if(!force&&screen==='desk'&&active&&s.scanned&&previous!=null
      &&protectedSlot===!!stage.querySelector('.no-save'))updateDesk();
  else stage.innerHTML=({start:title,desk,after:aftermath,epilogue,report})[screen]();
  const monitor=stage.querySelector('.monitor');
  if(monitor)connectCamera(monitor,lang===1,{retry:true,onReady:screen==='after'?startFootage:null});
  stage.dataset.panel=screen==='desk'?ui.tab:'';
  if(screen==='desk'){
    const pane=stage.querySelector('.pane');
    if(pane)pane.scrollTop=ui.scroll[ui.tab]||0;
    ui.arrive=false;
    if(!s.history.length && !s.scanned){
      const hint=stage.querySelector('.reader p');
      later(5800,()=>{
        if(hint.isConnected)hint.textContent=t('여권을 눌러 접수표를 뽑으세요.','Tap the passport to print an intake slip.');
      });
    }
  }
  if(!sheet.open&&key)buttonByKey(key)?.focus({preventScroll:true});
}
function tab(name){
  const old=stage.querySelector('.pane');
  if(old)ui.scroll[ui.tab]=old.scrollTop;
  if(ui.tab!==name)signal.textContent='';
  ui.tab=name;
  if(name==='camera')move('look',{id:availableFiles(s).at(-1).id});
  if(name==='file'&&ui.item==='live'&&seats(s).length>1){
    ui.item='live2';move('look',{id:ui.item});
  }
  ui.ink=false;
  render('tab:'+name);
}
function show(id){
  if(!['paper','fax'].includes(id))move('look',{id});
  ui.item=id;tab('file');
  stage.querySelector('.pane').scrollTop=0;
  play('paper');
}
// Only warm artwork for the current/next chapter. Never hold up the controls.
const warming=new Map();
function warm(name){
  if(warming.has(name))return;
  const image=new Image();
  image.fetchPriority='low';
  image.decoding='async';
  image.src='art/'+name+'.webp';
  warming.set(name,image);
}
function switchOn(state) {
  cancel();clearUI();s=state;room(s.phase!=='end');
  if(s.phase==='after'){sequence(true);return;}
  screen=s.phase==='end'?'report':'desk';
  if(screen==='desk'){
    ui.arrive=!s.scanned;play('call');
    const following=roster[s.history.length+1];
    if(following&&following.face>=3&&current(s).face<3)warm('west');
    if(!following)warm('dawn');
  }
  render('scan',true);
}
function drop(){room(false);cancel();sheet.close();screen='start';render('begin');}
function command(action) {
  const [cmd,id]=action.split(':');
  if(stampLock)return;
  if(cmd!=='audio')power(sound);
  if(!['stamp','audio','again'].includes(cmd))play('key');
  switch(cmd){
    case 'close':sheet.close();return;
    case 'saveInfo':dialog(t('저장 상태','Save status'),`<p>${saveWarning()}</p>`);return;
    case 'guide':play('paper');guide();return;
    case 'options':options();return;
    case 'audio': case 'motion': case 'lang':
      if(cmd==='audio'){sound=!sound;power(sound);if(sound)play('gate');}
      if(cmd==='motion')reduced=!reduced;
      if(cmd==='lang')lang=1-lang;
      storeSet(config,JSON.stringify({lang,reduced,sound}));
      render(undefined,true);
      if(sheet.open) {options();sheet.querySelector('[data-do="'+cmd+'"]').focus();}
      return;
    case 'home':drop();return;
    case 'reset':
      dialog(t('새 근무','New shift'),`<p>${t('현재 근무와 일지를 덮어쓰고 처음부터 시작할까요?','Replace this shift and its journal and start over?')}</p>
      <div class="row">${btn('close',t('취소','Cancel'),'ghost')}${btn('fresh',t('처음부터','Restart'),'gold')}</div>`);return;
    case 'fresh':sheet.close();switchOn(initial());write();return;
    case 'begin':switchOn(saved||initial());if(!saved)write();if(protectedSlot)command('saveInfo');return;
    case 'trial':switchOn(practice(saved,Number(id)));return;
    case 'back':switchOn(saved);return;
    case 'scan':
      if(move('scan')){
        play('scan');render('tab:talk');
        const slip=stage.querySelector('.paperbtn');slip.classList.add('print');
        const fx=document.createElement('div');fx.className='scanfx';fx.innerHTML=paper(current(s)).split('<button')[0];stage.querySelector('.console').append(fx);
        later(750,()=>fx.remove());
      }return;
    case 'tab':tab(id);return;
    case 'file':show(id);return;
    case 'ask':{
      move('talk',{id});
      const n=noteFor(id);
      ui.pose=!!n.pose;ui.reply=n.body;
      play('talk');
      render();
      stage.querySelector('.pane').scrollTop=0;
      const words=stage.querySelector('.words');
      words.getAnimations?.().forEach(a=>a.cancel());
      if(!reduced) words.animate([{opacity:.04},{opacity:1}],{duration:210,delay:ui.pose?320:100,fill:'backwards'});
      return;
    }
    case 'feed':ui.cam=id;ui.frame=1;render();stage.querySelector('.pane').scrollTop=0;return;
    case 'pin':
      if(ui.pins.includes(id)){ui.pins=ui.pins.filter(x=>x!==id);render();return;}
      if(ui.pins.length===2)ui.pins=[];
      ui.pins.push(id);
      if(ui.pins.length===2){
        signal.textContent='';
        const [a,b]=ui.pins;move('pair',{id:a,b});
        const body=exchange(s,a,b);
        if(body){ui.pose=true;ui.reply=body;play('radio');}
        tab('pair');stage.querySelector('.pane').scrollTop=0;
      }else{render();notify(t('첫 기록 고정 · 다른 출처를 하나 더 선택하세요.','Pinned. Pick another source.'));}
      return;
    case 'unpin':ui.pins=[];render();return;
    case 'retrieve':ui.pins=id.split('+');render();stage.querySelector('.pane').scrollTop=0;return;
    case 'choose':ui.mode=id;ui.target='';ui.proof='';ui.ink=false;break;
    case 'seat':ui.target=id;ui.ink=false;break;
    case 'proof':ui.proof=id;ui.ink=false;break;
    case 'undo':ui.mode='';ui.ink=false;render();stage.querySelector('.pane').scrollTop=0;return;
    case 'ink':ui.ink=true;ui.inkAt=performance.now();play('ink');break;
    case 'stamp':
      if(!ui.ink||performance.now()-ui.inkAt<240||!move('stamp',{mode:ui.mode,target:ui.target,proof:ui.proof}))return;
      stampLock=true;
      stage.querySelector('.decision').classList.add('sealed');
      later(reduced?0:145,()=>play('stamp'));
      later(reduced?100:610,()=>sequence());
      return;
    case 'again':sequence();return;
    case 'next':
      if(!ui.done||!move('next'))return;
      if(s.phase==='end'&&!s.trial){
        room(false);
        cancel();screen='epilogue';play(ending(s)==='inside'?'radio':'end');render('report');
      }else switchOn(s);
      return;
    case 'report':room(false);screen='report';play('paper');render();return;
    default:return;
  }
  render(cmd==='ink'?'stamp':undefined);
  if(cmd==='ink'){
    const confirm=buttonByKey('stamp');
    if(confirm){
      confirm.disabled=true;
      later(255,()=>{
        confirm.disabled=false;
        if(confirm.isConnected&&!sheet.open&&document.activeElement===document.body)confirm.focus({preventScroll:true});
      });
    }
  }
  if(ui.tab==='stamp')revealDecision();
}
function revealDecision(){
  const pane=stage.querySelector('.pane');
  // On a short screen, jumping to the end hides unselected seats or proof.
  const split=ui.mode==='split';
  const step=split&&!ui.target?pane.querySelector('.subhead'):
    split&&!ui.proof?pane.querySelector('.strip + .subhead'):null;
  pane.scrollTop=step?Math.max(0,step.offsetTop-8):pane.scrollHeight;
}
// Rotation or the return of Safari's bars can shorten the pane after inking.
// Only follow the active ruling, leaving notes and document scroll untouched.
window.addEventListener('resize',()=>{
  if(screen==='desk'&&ui.tab==='stamp'&&ui.mode)revealDecision();
});
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-do]');
  // Tap count can span two different buttons on mobile. The ink delay and
  // stamp lock guard the actual commitment, including keyboard activation.
  if(!b||b.disabled)return;
  command(b.dataset.do);
});
document.addEventListener('keydown',ev=>{
  if(ev.repeat && ['Enter',' '].includes(ev.key))ev.preventDefault();
  if(ev.key==='Escape'&&!sheet.open&&screen==='desk'&&!stampLock)options();
});
render();
warm('east');
warm('tools');
