// Everything around the booth: title, the hours before and after a shift, exit footage, endings and records.
import {app,t,tr,num,dayName} from './app.js';
import {btn,hall,head,note,fax,arrow,moment} from './parts.js';
import {logo,sprite,icon} from './visuals.js';
import {camera} from './camera.js';
import {stampLabel} from './desk.js';
import {frame,print} from './devices.js';
import {line} from '../lines.js';
import {current,caseAt,rosterOf,nightOf,words,ending} from '../engines/shift.js';
import {LAST_NIGHT,nextDay,finished} from '../engines/campaign.js';

export function title(){
  const short=app.short.value, save=app.week.value;
  const day=save?.pending||save?.run?.day||(save?nextDay(save):1), over=save&&finished(save);
  const going=save&&(save.nights.length||save.run);
  const main=over?t('근무 기록 보기','Read your record'):going?t(`${day}일차 이어하기`,`Continue night ${day}`):t('첫 근무 시작','Start your first shift');
  const adoptable=!going&&short?.phase==='end';
  return `${hall()}${head()}<section class="intro">
    <div class="titleblock">
      ${logo}<div class="subtitle">NIGHT SHIFT</div>
      <div class="episode">${going&&!over?dayName(day)+' &nbsp; / &nbsp; '+tr(titles[day-1]):t('일곱 밤, 마흔여덟 건의 심사','SEVEN NIGHTS, 48 CASES')}</div>
    </div>
    <div class="slogan">${t('“06번, 두 분 다 타셨어요?”','“Both of you from booth 06 aboard?”')}<br>${t('오늘 06번 근무는 나 혼자다.','I worked that booth alone.')}</div>
    <div class="menu">
      <div class="launch">${btn(over?'records':'campaign',main+arrow(),'gold primary')}</div>
      <div class="launch minor">
        ${btn('begin',short?(short.phase==='end'?t('단편 일지','Short episode journal'):t('단편 이어하기','Continue short episode')):t('단편 플레이','Short episode'),'ghost')}
        ${short?btn('reset',t('새 단편','New short'),'ghost'):''}
        ${adoptable?btn('adopt',t('단편 기록으로 2일차부터','Take that record into night 2'),'ghost'):''}
        ${going&&!over?btn('records',t('근무 기록','Records'),'ghost'):''}
      </div>
    </div></section>
    <footer>2008.11.${num(9+Math.min(day,LAST_NIGHT))} &nbsp; / &nbsp; 01:00 &nbsp; KST <span>${t('해진 · 국제선 도착','HJX · ARRIVALS')}</span></footer>`;
}
export const titles=[line('빈 좌석','Empty seats'),line('유실물 06','Lost property 06'),line('도착 전 통화','Calls before arrival'),
  line('비가 새는 터미널','The leaking terminal'),line('만실','No vacancy'),line('교대자','The relief'),line('미입국자','The one who never entered')];
export function waiting(){
  return `${hall()}${head()}<section class="between-nights"><div class="sheet"><h1>${dayName(app.day)}</h1>
    <p role="status">${app.failed?t('자료를 불러오지 못했다. 연결을 확인하고 다시 시도한다. 지금까지의 기록은 그대로 있다.','That didn’t load. Check your connection and try again. Your record is safe.'):t('자료를 받는 중…','Loading…')}</p>
    ${app.failed?`<div class="row">${btn('retry',t('다시 불러오기','Try again'),'gold primary')}${btn('home',t('제목 화면','Title'),'ghost')}</div>`:''}</div></section>`;
}

export function consequence(s,r) {
  if(r.echo)return r.echo;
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
export function exitLog(){
  const hits=app.ui.hits, mark=i=>`<span>${moment(current(app.s).time,36+2*i)} &nbsp; ${t('감지','SIGNAL')} ${num(i+1)}</span>`;
  if(hits>4)return mark(0)+'<i>…</i>'+mark(hits-1);
  return Array.from({length:hits},(_,i)=>mark(i)).join('')||'···';
}
const bulletin=s=>s.day===1&&!s.history.length?fax():'';
export function exitActions(){
  const s=app.s;
  return `${app.ui.wide?bulletin(s):''}
    <div class="row">${btn('again',t('다시 보기','Replay'),'ghost')}${btn('next',(s.trial?t('연습 결과','Review'):s.history.length+1===rosterOf(s).length?t('근무 종료','End shift'):t('다음 승객 호출','Call next'))+arrow(),'gold')}</div>`;
}
// Some exits fill the screen: now and then an ordinary one, and always when the count is off.
export const wide=(s,r)=>r.exits!==r.seen.length||r.move||r.escaped||(s.history.length+s.day*2)%4===2;
// The rest play on a small monitor in the desk while the next passenger is already waiting.
function passing(c,r,faces){
  // The camera goes on counting. Now and then somebody is still in front of it.
  const s=app.s, ui=app.ui, stays=ui.done&&r.extra;
  return `${hall()}${head(c)}<div class="booth">
    <section class="person"><div class="subject ${ui.done?'gone':r.exits?'leaving':'turning'}">${sprite(c.face)}</div><div class="rail"></div>
      <div class="speech"><div class="speaker"><i></i> ${tr(c.name)} <small>${stampLabel(r.mode)}</small></div>
      <div class="words echo" aria-live="polite">${ui.done?tr(consequence(s,r)):''}</div></div></section>
    <section class="console"><div class="hardware">INAD &nbsp; / &nbsp; T-06 <i></i></div>
      <div class="pane exit"><div class="between"><small>${t('출구 감시','Exit monitor')}　/　06</small>${btn('wide',t('크게 보기','Enlarge')+icon('camera'),'ghost')}</div>
        ${camera(c,faces,ui.frame,ui.frame===2||(ui.frame===3&&r.exits>0),ui.hits,r.loose)}
        <div class="log">${exitLog()}</div>
        <div class="readings"><span class="reading">${print(s,null)}<span><small>${t('지문','Fingerprint')}</small>${t('등록 대기','Waiting')}</span></span>
        <span class="reading">${frame(s,stays?{focus:'back',time:c.time,left:true}:null)}<span><small>${t('카메라 앞','Camera')}</small>${stays?1:0}${t('명','')}</span></span></div></div>
      <div class="bar">${ui.done?exitActions():`<p role="status">${t('출구 확인 중…','Checking the exit…')}</p>`}</div></section></div>`;
}
export function aftermath(){
  const s=app.s, ui=app.ui, c=current(s), r=s.result;
  const faces=s.level===null?(r.visible?[c.face]:[]):r.seen;
  if(!ui.wide)return passing(c,r,faces);
  return `${hall()}${head(c)}<section class="after"><div class="footage">
    <div class="between"><small>${t('출구 감시','Exit monitor')}　/　06</small><small>${stampLabel(r.mode)}　${tr(c.name)}</small></div>
    ${camera(c,faces,ui.frame,ui.frame===2||(ui.frame===3&&r.exits>0),ui.hits,r.loose)}
    <div class="log">${exitLog()}</div>
    <div class="echo" aria-live="polite">${ui.done?tr(consequence(s,r)):''}</div>
    ${ui.done?exitActions():''}
    </div></section>`;
}

const finales={
  safe:line('날이 밝는다.','First light.'),
  cost:line('주인 없는 짐','Unclaimed baggage'),
  inside:line('안쪽에서 울린 벨','A call from inside')
};
export function epilogue(){
  const finish=ending(app.s);
  const say={
    safe:line('유리 너머로 청소차가 지나간다.\n이번에는 발자국이 남지 않는다.','A sweeper passes the glass.\nNo footprints follow.'),
    cost:line('도착장에 서 있던 사람들이 하나둘 돌아간다.\n끝내 오지 않은 사람의 이름이 방송된다.','The last people waiting at arrivals go home.\nA name is called. No one answers.'),
    inside:line('국내선 대합실에서 전화가 왔다.\n“방금 통과한 사람인데요. 다시 한 번만 열어주세요.”','A call from the domestic terminal.\n“I just got through. Open it for me one more time.”')
  };
  return `${hall()}<section class="epilogue ${finish}"><div class="final-art"></div><div class="close-text"><small>05:48 &nbsp; / &nbsp; HJX</small><h1>${tr(finales[finish])}</h1><p>${tr(say[finish])}</p>
  ${btn('report',t('창구 일지 열기','Read journal')+arrow(),'gold')}</div></section>`;
}
const truth=(s,r,i)=>{
  const value=r.story||caseAt(s,i).truth;
  return tr(typeof value==='function'?value(r):value);
};
export function report(){
  const s=app.s?.trial&&app.s.phase==='end'?app.s:app.book, story=s.level===null, finish=ending(s);
  const n=nightOf(s);
  const harms=s.history.filter(r=>r.harm).map(r=>tr(caseAt(s,s.history.indexOf(r)).name));
  const heading=s.trial?t('사건 재연습','Practice report'):story?tr(finales[finish]):`${dayName(s.day)} · ${tr(n.title)}`;
  return `${hall()}<div class="end"><section class="journal">
    <small>HJX &nbsp; / &nbsp; 06 &nbsp; · &nbsp; ${s.trial?t('연습','Practice'):story?'05:48':n.date}</small>
    <h1>${heading}</h1>
    ${s.trial?'':`${story?`<p>${t('탑승 기록 189장, 도착 감지 190건. 귀환자와 모방체는 좌석이 있었다. 표 없이 따라붙은 것은 하나였다.','189 boarding passes. 190 arrivals. The returnee and the impostor occupied seats. Only one presence had no ticket.')}</p>`:''}
    <p>${t('출구 센서 합계','Exit signals')}　${s.history.reduce((k,r)=>k+r.exits,0)}　·　${t('피해','Harmed')}　${harms.join(', ')||'—'}</p>`}
    ${s.history.map((r,i)=>{
      if(s.trial&&i<s.history.length-1)return '';
      const c=caseAt(s,i);
      const cited=r.proof?.split('+').map(id=>tr(r.notes.find(x=>x.id===id).title)).join(' × ');
      return `<div class="entry"><div class="between"><b>${num(i+1)}　${tr(c.name)}</b><b>${stampLabel(r.mode)} ${r.target||''}</b></div>
      ${!story&&c.group?`<small class="filing">${t('처리 1건 · 대상 '+c.group+'명','One entry · '+c.group+' people')}${r.mode==='admit'?t(' · 입국 처리 '+c.group+'명 · 영상 0명',' · '+c.group+' cleared · 0 on camera'):''}</small>`:''}
      ${!story&&r.mode==='split'?`<small class="filing">${t('남음 ','Stayed ')}${r.target} · ${t('통과 ','Passed ')}${r.left.join(', ')}</small>`:''}
      ${r.notes.filter(x=>x.label).map(x=>`<small class="filing">✓ ${tr(x.title)}${x.chosen?' · '+x.chosen:''}</small>`).join('')}
      ${r.review?`<small class="filing">${t('인용한 행','Cited row')} ${r.review}</small>`:''}
      ${r.cell||r.transfer?`<small class="filing">${r.cell?t('격리실 1자리','One holding space'):t('인계차 1대','One escort car')}</small>`:''}
      ${cited?`<small>${cited}</small>`:''}
      <p>${tr(consequence(s,r))} · ${t('출구 신호','Exit signals')} ${r.exits} ${r.harm?t(' / 피해',' / Harm'):''} ${r.breach?t(' / 침투',' / Breach'):''}</p>
      <details><summary>${t('확인한 기록과 놓친 단서','Inspected records and clues')}</summary>
      ${r.notes.map(x=>note(x,false)).join('')}
      ${story?'':missed(r)}
      <b>${t('사건의 전말','What happened')}</b><p>${truth(s,r,i)}</p></details>
      ${!s.trial?btn('trial:'+i,t('이 사건만 다시 연습','Practice this case'),'ghost'):''}</div>`;
    }).join('')}
    <div class="row">${s.trial?btn('back',t('일지로','Back to journal'),'gold'):story?btn('reset',t('새 근무','New shift'),'gold'):btn('leave',t('일지 덮기','Close journal'),'gold')}${btn('home',t('제목 화면','Title'),'ghost')}</div></section></div>`;
}
// Records that existed but were never opened, by title only.
function missed(r){
  const left=r.unread;
  return left.length?`<b>${t('펼치지 않은 자료','Never opened')}</b><p>${left.map(tr).join(' · ')}</p>`:'';
}
