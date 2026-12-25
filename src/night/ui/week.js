// Everything only the seven-night week needs: its mornings and evenings, the phone, the side-by-side
// table, the people met after night one. Loaded when the player first goes there, and handed the
// entry bundle's own modules, so both files share one state.
export default kit=>{
const {app,t,tr,num,dayName,levels,titles,btn,hall,head,note,noteFor,fields,icon,arrow,ask,deedButtons,actionOf,
  current,deeds,seats,exchange,handover,busy,linesLeft,vansLeft,ringing,openCall,nightOf,words,met,finale,coda,cast,rows,registered,ready}=kit;

const weekday=day=>t('월화수목금토일'[(day-1)%7]+'요일',['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][(day-1)%7]);

// Before the shift: a duty sheet. After it: what the night left behind.
function opening(){
  const s=app.s, n=nightOf(s);
  cast.ahead(s);
  return `${hall()}${head()}<section class="between-nights"><div class="sheet">
    <small>${n.date} &nbsp; ${weekday(n.day)}　·　${n.flight}</small>
    <h1><span>${dayName(n.day)}</span>${tr(n.title)}</h1>
    <p>${tr(words(n.open,s))}</p><p>${tr(words(n.openMore,s))}</p>
    <div class="row">${btn('enter',t('창구에 앉는다','Sit down at the booth')+arrow(),'gold primary')}</div>
    <div class="choice">${btn('options',`${t('난이도','Difficulty')} · ${tr(levels[app.level()].name)}`,'ghost')}${btn('guide',t('인계 메모','Briefing'),'ghost')}</div>
  </div></section>`;
}
function closing(){
  const s=app.book, n=nightOf(s), r=s.history.at(-1);
  return `${hall()}${head()}<section class="between-nights dawn"><div class="sheet">
    ${n.fork?`<h1 style="display:flex;align-items:center;background:#ead298;border:1px solid;padding-left:4%;font:700 1.2rem var(--mono)">
      <b><span>${dayName(n.day)} · HJX</span>05:48　${t('직원 통근','Staff bus')}</b>
      <b style="margin-left:auto;border-left:2px dashed;padding:12px 5%;font-size:2rem">06</b></h1>`:`
    <small>${n.date} &nbsp; 05:48　·　${t('근무 종료','End of shift')}</small>
    <h1><span>${dayName(n.day)}</span>${tr(n.title)}</h1>`}
    ${n.receipt?`<p class="custody">${tr(words(n.receipt,s,r))}</p>`:''}
    <p>${tr(words(n.close,s,r))}</p><p>${tr(words(n.closeMore,s,r))}</p>
    <div class="row">${n.fork?btn('tomorrow',tr(n.fork[0]),'ghost')+btn('tomorrow:wait',tr(n.fork[1]),'ghost'):btn('tomorrow',t('다음 밤으로','To the next night')+arrow(),'gold primary')}</div>
    <div class="choice">${btn('journal',t('오늘 일지','Journal'),'ghost')}${btn('home',t('제목 화면','Title screen'),'ghost')}</div>
  </div></section>`;
}
// The seventh morning. The last thing the player does is one plain action, then the week answers.
function last(){
  const s=app.book, end=finale(s);
  return `${hall()}<section class="epilogue week ${app.ui?.acted?"acted":""}"><div class="final-art" style="background-image:url(art/end/${end.art}.webp)"></div><div class="close-text"><small>05:48 &nbsp; / &nbsp; HJX</small><h1>${tr(end.title)}</h1><p>${tr(end.body)}</p>
  ${app.ui?.acted?`<p class="after-act">${tr(end.reply)}</p><ul class="coda">${coda(s).map(l=>`<li>${tr(l)}</li>`).join('')}</ul>
    <div class="row">${btn('journal',t('마지막 일지','Last journal'),'ghost')}${btn('records',t('근무 기록','Records')+arrow(),'gold')}</div>`:btn('final',tr(end.act)+arrow(),'gold')}</div></section>`;
}

function records(){
  const save=app.week.value||{nights:[],endings:[]}, page=app.page;
  const seen=new Set(save.nights.flatMap(n=>Object.keys(n.out.past)));
  const endings=page?.endings||[], beings=page?.beings||[];
  return `${hall()}<div class="end"><section class="journal records"><small>HJX &nbsp; / &nbsp; 06</small><h1>${t('근무 기록','Records')}</h1>
    ${save.nights.length===7?btn('overtime',t('재근무 · 야간 모의 심사 7건','Overtime · 7 alternate cases'),'gold primary'):''}
    ${save.nights.map(n=>`<div class="entry"><div class="between"><b>${dayName(n.day)}　${tr(titles[n.day-1])}</b><b>${Object.keys(n.out.past).length}${t('건',' cases')}</b></div>
      <div class="row">${btn('night:'+n.day,t('일지와 재연습','Journal and practice'),'ghost')}${btn('redo:'+n.day,t('이 밤부터 다시','Redo from here'),'ghost')}</div></div>`).join('')||`<p>${t('아직 끝낸 밤이 없다.','No finished nights yet.')}</p>`}
    <div class="entry"><b>${t('아침','Mornings')}</b><ul class="found">${endings.map(e=>`<li>${save.endings.includes(e.id)?tr(e.title):'———'}</li>`).join('')}</ul></div>
    <div class="entry"><b>${t('창구에 온 것들','What has come to the booth')}</b>${beings.map(b=>b.cases.some(id=>seen.has(id))?`<details><summary>${tr(b.name)}</summary><p>${tr(b.note)}</p></details>`:'<p class="vacant">———</p>').join('')}</div>
    ${app.hasCopy()?`<div class="entry"><p>${t('되돌리기 전의 기록이 보관돼 있다.','A copy from before you started over is kept here.')}</p>${btn('restore',t('되돌리기 전 기록으로','Bring back the earlier record'),'ghost')}</div>`:''}
    <div class="row">${save.nights.length?btn('restart',t('1일차부터 새로','Start over from night 1'),'ghost'):''}${btn('home',t('제목 화면','Title'),'gold')}</div></section></div>`;
}
const askRedo=day=>ask(t(`${day}일차부터 다시`,`Redo from night ${day}`),[
  t(`${day}일차와 그 뒤의 밤을 지우고 다시 시작한다. 앞의 밤에서 한 일은 그대로 이어진다.`,`Night ${day} and everything after it will be cleared. What you did before then still counts.`),
  t('지금 기록은 한 벌 보관해 두고, 근무 기록에서 되돌릴 수 있다.','A copy of the current record is kept. You can bring it back from Records.')],'redoNow:'+day,t('다시 시작','Start over'));
const askRestore=()=>ask(t('되돌리기 전 기록으로','Bring back the earlier record'),[t('지금 기록과 보관된 기록을 서로 바꾼다. 지금 기록도 지워지지 않는다.','This swaps the current record with the kept one. Nothing is lost.')],'restoreNow',t('바꾸기','Swap'));
const askAdopt=()=>ask(t('단편 기록으로 2일차부터','Continue into night 2'),[
  t('단편에서 실제로 찍은 도장 여섯 개와 확인한 기록을 1일차로 삼는다. 단편 저장은 그대로 남는다.','The six stamps you pressed and the records you opened become night 1. The short episode’s save is left untouched.'),
  t('없던 통화와 추가 질문은 하지 않은 것으로 친다.','Calls and questions the episode didn’t have count as not done.')],'adoptNow',dayName(2)+t(' 시작',''));
const damaged=day=>ask(t('이어 읽을 수 없는 밤','A night that can’t be resumed'),[
  t(`${day}일차 진행 기록을 읽지 못했다. 끝낸 밤들은 무사하다. 원래 기록은 따로 보관하고 이 밤만 처음부터 시작할까요?`,`Night ${day}’s progress couldn’t be read. Your finished nights are safe. Keep a copy of it aside and start just this night again?`)],'redoNow:'+day,t('이 밤만 다시','Restart this night'));
// One line of guidance for the first-shift level. It follows what has been done, never what is true.
function hint(){
  const {s,ui}=app;
  if(s.level!==0||s.trial)return '';
  const say=(text,action,label)=>`<div class="hint"><span>${text}</span>${action&&action!=='tab:'+ui.tab?btn(action,label+icon('arrow')):''}</div>`;
  if(ui.tab==='stamp'){
    const pending=deeds(s).find(d=>d.on!=='phone');
    if(pending)return say(t('자료에 추가 조치가 있습니다.','An action is available in Files.'),'file:'+pending.on,t('확인','View'));
    if(deeds(s).length)return say(t('연결 가능한 전화가 있습니다.','An outgoing call is available.'),'tab:phone',t('전화','Phone'));
  }
  const first=s.day===1?s.history.length:9, records=s.files.length;
  if(ringing(s).length&&ui.tab!=='phone')return say(t('전화가 울린다.','The phone is ringing.'),'tab:phone',t('전화','Phone'));
  if(openCall(s)&&ui.tab==='phone')return say(t('대답을 고르면 통화가 끝난다.','Pick an answer to end the call.'));
  if(!registered(s))return say(t('승객과 등록 자료를 확인하세요.','Look at the traveler and what was registered.'));
  if(first===0&&records&&!s.links.length&&ui.tab==='file')return say(tr(current(s).example),'tab:pair',t('대조','Compare'));
  if(ui.tab==='stamp')return first<1?say(t('처분을 고르고, 인주를 묻히고, 도장을 찍는다.','Choose a ruling, ink the stamp, then press it.')):'';
  if(ui.tab==='pair'&&!s.links.some(k=>exchange(s,...k.split('+'))))return say(t('기록 두 개를 고르면 나란히 볼 수 있다.','Pick two records to see them side by side.'));
  if(seats(s).length>1&&first<3)return say(t('명단이 두 줄이다. 한 줄만 막으려면 ‘분리’를 쓴다.','The list has two lines. “Separate” holds back just one.'),'tab:stamp',t('결정','Decide'));
  // From the second passenger on, a reminder that there is more to open for anyone who wants to look.
  if(first<3&&first&&ui.tab==='desk'&&!records)return say(t('더 볼 기록은 자료와 보안에 있다. 바로 결정해도 된다.','There is more in Files and CCTV. You can also decide now.'),'tab:file',t('자료','Files'));
  return say(ready());
}
const isCall=id=>(nightOf(app.s).calls||[]).some(k=>k.id===id);
// Calls: who rang, what was said, what you answered. Everything stays readable for the night.
function transcript(k){
  return `<div class="said"><p>${tr(k.body)}</p>${k.said?`<p class="mine">${tr(k.said)}</p><p>${tr(k.reply)}</p>`:''}</div>`;
}
function phone(){
  const {s}=app, wait=ringing(s), live=openCall(s);
  const past=(nightOf(s).calls||[]).filter(c=>c.at<s.history.length&&met(c.if,s)&&!s.calls.some(k=>k.id===c.id));
  const left=linesLeft(s);
  const search=s.day<=1||!registered(s)?'':s.referral?
    '<div class="subhead">'+t('관제실 회신 · 대조할 자료','Control · suggested records')+'</div>'+
    s.referral.map(id=>{
      const file=current(s).files.find(f=>f.id===id);
      return btn((file.feed?'feed:f-':'file:')+id,tr(file.title)+icon('arrow'),'list');
    }).join(''):
    btn('consult',t('관제실에 대조 자료 문의','Ask control where to look')+
      (left<Infinity?t(' · 1회 사용 / 남음 ',' · costs 1 / left ')+left:''),'deed',left?'':'disabled');
  const outside=deedButtons('phone')+search;
  const got=s.files.filter(f=>actionOf(f.id)?.on==='phone'||isCall(f.id));
  return `${wait.length||live?'<div class="subhead">'+t('걸려 온 전화','Incoming')+'</div>':''}${wait.map(c=>`<div class="ring"><small>${t('울리는 중','Ringing')}</small><b>${tr(c.title)}</b>
      <p>${t('이 승객 심사가 끝나면 끊긴다.','It stops when this inspection ends.')}</p>${btn('pick:'+c.id,icon('phone')+t('받기','Answer'),'gold')}</div>`).join('')}
    ${live?`<div class="ring live"><small>${t('통화 중','On the line')}</small><b>${tr(live.title)}</b>${transcript(s.calls.at(-1))}
      <div class="choices">${live.choices.filter(o=>met(o.if,s)).map(o=>btn(`say:${live.id}:${o.id}`,`<span>${tr(o.title)}</span>${icon('arrow')}`)).join('')}</div></div>`:''}
    ${outside?`<div class="subhead">${t('직접 걸기 · 구조와 인계는 조회 횟수 유지','Outgoing · assistance uses no tips')}</div>${outside}`:''}
    ${got.length?`<div class="subhead">${t('통화로 얻은 기록','Records from calls')}</div>${got.map(f=>note(noteFor(f.id))).join('')}`:''}
    ${s.calls.length||past.length?`<div class="subhead">${t('오늘 통화','Tonight’s calls')}</div>
      ${[...s.calls].reverse().filter(k=>k.id!==live?.id).map(k=>`<details><summary>${tr(k.title)}</summary>${transcript(k)}</details>`).join('')}
      ${past.map(c=>`<p class="missed">${t('부재중','Missed')} · ${tr(c.title)}</p>`).join('')}`:''}
    ${!wait.length&&!live&&!outside&&!got.length&&!s.calls.length?`<p>${t('조용하다. 신호음만 들린다.','Quiet. Just the dial tone.')}</p>`:''}`;
}
// Two records laid side by side, line by line. On a phone each line stacks A over B.
function table(a,b){
  const s=app.s, c=current(s);
  // One diary entry can corroborate both speakers, even when it lists several questions.
  if(c.recollections&&[a.id,b.id].sort().join('+')===c.expertPair){
    return '<div class="versus memory">'+c.recollections(s).map(({name,entry,voices},i)=>
      `<section class="note"><b>${i+1}　${tr(name)}</b><p>${t('일지','Journal')} · ${tr(entry)}</p>
      ${voices.map((v,j)=>{
        const symbol=s.level===2?'':v.agrees?'=':'≠';
        return `<p class="${s.level===0&&!v.agrees?'off':''}"><b>06-${j?'B':'A'} ${symbol}</b>　${tr(v.text)}</p>`;
      }).join('')}</section>`).join('')+'</div>';
  }
  const [x,y]=[a,b].map(n=>fields(tr(n.body))), marks=app.s.level;
  const labels=[...new Set([...x,...y].map(([k])=>k).filter(Boolean))];
  const cell=(list,k)=>list.filter(r=>r[0]===k).map(r=>r[1]).join('\n');
  const loose=list=>list.filter(r=>!r[0]).map(r=>r[1]).join('\n');
  // The first shift also underlines the numbers that are not shared. No level says what it means.
  const other=v=>new Set(v.match(/[\d:.]+/g)||[]);
  const show=(v,w)=>marks!==0||!v||!w||v===w?v||'—':v.replace(/[\d:.]*\d/g,n=>other(w).has(n)?n:`<u>${n}</u>`);
  return `<div class="versus"><div class="vs head"><i></i><b>${tr(a.title)}</b><b>${tr(b.title)}</b></div>
    ${loose(x)||loose(y)?`<div class="vs"><i></i><p data-of="${tr(a.title)}">${loose(x)||'—'}</p><p data-of="${tr(b.title)}">${loose(y)||'—'}</p></div>`:''}
    ${labels.map(k=>{
      const [p,q]=[cell(x,k),cell(y,k)], both=p&&q;
      const sign=both&&marks<2?(p===q?'=':'≠'):'';
      return `<div class="vs ${both&&marks===0&&p!==q?'off':''}"><i>${k}${sign?`<em>${sign}</em>`:''}</i><p data-of="${tr(a.title)}">${show(p,q)}</p><p data-of="${tr(b.title)}">${show(q,p)}</p></div>`;
    }).join('')}</div>`;
}
const roomLine=s=>handover(s)?t(`야간 인계차를 부를 수 있다. 남은 차 ${vansLeft(s)}대.`,`An escort car can come. ${vansLeft(s)} left.`):
  current(s).handover&&vansLeft(s)<1&&s.day===7?t('격리실과 인계차를 모두 사용했습니다. 7일차의 앞선 인계 또는 5일차 배차 기록을 확인하세요.','Room and cars all used. Review earlier referrals on night 7 or dispatch on night 5.'):
  current(s).handover&&vansLeft(s)<1?t('격리실이 찼고 남은 인계차도 없다.','The room is full and no escort car is left.'):
  t('격리실이 찼다. 보호나 인계가 필요한 사람은 기록과 사정을 확인하면 인계차로 보낼 수 있다.','The room is full. People who need protection can go by escort car once you confirm their records and situation.');
// People met after the first night. Until their picture arrives, or if it never does, a figure
// behind wet glass stands in. `looks` describes that figure, nothing more.
const looks={
  jaeho:'short',mingyeong:'bob',yeongbae:'cap wide',daeun:'tail',gicheol:'short coat',malsun:'perm',
  lan:'long',yujeong:'bun',doyun:'short uniform',minu:'short',boksun:'perm',bokhui:'perm wide',seoyeong:'long',boseok:'cap',
  junseo:'short small',jiho:'short coat',jeongho:'bald',hagyeong:'bob',taesik:'short wide',sera:'pill uniform',sunim:'perm uniform',
  yuri:'long wide',juhui:'bun uniform',sangu:'beanie',haneul:'bob child',jihun:'short wide',juntaek:'cap',oldman:'hat coat',
  gyeongran:'bob coat',taeo:'short',semi:'long',mungi:'peak uniform',jinu:'short coat',jihunpyo:'short',suntaek:'cap',
  haeil:'beanie wide',seonju:'tail uniform',self:'peak uniform',handset:'phone'
};
const hair={
  short:'M176 178Q164 92 240 86Q316 92 304 178Q300 130 240 128Q180 130 176 178Z',
  bob:'M168 236Q150 92 240 84Q330 92 312 236L290 232Q306 142 240 134Q174 142 190 232Z',
  long:'M162 310Q142 92 240 82Q338 92 318 310L286 300Q308 146 240 136Q172 146 194 300Z',
  bun:'M176 178Q164 96 240 90Q316 96 304 178Q300 132 240 130Q180 132 176 178ZM206 84A34 30 0 1 1 274 84Z',
  tail:'M176 178Q164 92 240 86Q316 92 304 178Q300 130 240 128Q180 130 176 178ZM300 120Q352 168 326 262Q316 200 292 158Z',
  perm:'M164 206Q142 160 168 122Q184 74 240 76Q298 74 312 122Q338 160 316 206Q308 146 240 140Q172 146 164 206Z',
  cap:'M172 166Q170 92 240 88Q310 92 308 166L346 172L344 182L172 176Z',
  peak:'M164 146Q158 104 240 88Q322 104 316 146L302 160L318 178Q240 194 162 178L178 160Z',
  pill:'M186 122L190 84Q240 72 290 84L294 122Q240 108 186 122ZM176 178Q172 120 240 116Q308 120 304 178Q300 140 240 136Q180 140 176 178Z',
  beanie:'M172 170Q160 84 240 80Q320 84 308 170Q240 150 172 170Z',
  hat:'M140 146Q240 116 340 146L336 158Q240 140 144 158ZM182 138L190 78Q240 62 290 78L298 138Q240 122 182 138Z',
  bald:''
};
function figure(id,back=false){
  const [cut='short',...more]=(looks[id]||'short').split(' '), has=x=>more.includes(x);
  if(cut==='phone')return `<svg class="figure" viewBox="0 0 480 480" aria-hidden="true"><g class="ink"><path d="M92 214Q92 150 240 146Q388 150 388 214L382 250H310L304 214Q240 204 176 214L170 250H98Z"/><path d="M168 268H312L352 418H128Z"/></g><g class="rim"><circle cx="240" cy="338" r="42"/><path d="M128 418Q60 440 40 480"/></g></svg>`;
  const w=has('wide')?1.12:has('small')?.9:1, size=has('child')?.66:1;
  const torso=back?'M240 250Q340 262 352 340L346 560H134L128 340Q140 262 240 250Z':'M240 262Q372 280 410 480H70Q108 280 240 262Z';
  return `<svg class="figure" viewBox="0 0 480 ${back?760:480}" aria-hidden="true"><g transform="translate(${240-240*size} ${(back?740:480)*(1-size)}) scale(${size})">
    <g class="ink"><path transform="translate(${240-240*w} 0) scale(${w} 1)" d="${torso}"/>${back?'<path d="M150 540H232L226 742H164ZM248 540H330L316 742H254Z"/>':''}<path d="M212 222H268V290H212Z"/><ellipse cx="240" cy="172" rx="64" ry="78"/><path d="${hair[cut]}"/></g>
    <g class="rim"><path transform="translate(${240-240*w} 0) scale(${w} 1)" d="${back?'M262 252Q340 262 352 340L346 560':'M270 268Q376 288 410 480'}"/><path d="M292 124Q318 170 288 224"/>
    ${has('uniform')&&!back?'<path d="M206 276L240 330L274 276M330 336H366"/>':''}${has('coat')&&!back?'<path d="M200 272L228 480M280 272L252 480"/>':''}</g></g></svg>`;
}
// Things that follow someone through the gate on their own.
const items={
  bag:'M34 40H86V22H34ZM22 40H98V128H22ZM34 128V138H46V128M74 128V138H86V128M40 56V112M60 56V112M80 56V112',
  umbrella:'M60 18Q74 60 76 96H44Q46 60 60 18ZM60 96V136Q60 146 50 144',
  cart:'M14 34H24L34 104H100L108 52H30M42 126A7 7 0 1 0 42 125M92 126A7 7 0 1 0 92 125',
  board:'M20 30H100V84H20ZM60 84V140M36 50H84M36 64H70',
  reflection:'M60 20A15 17 0 1 0 60.1 20ZM32 68Q60 50 88 68L82 140H38Z'
};
const item=id=>`<svg viewBox="0 0 120 150" aria-hidden="true"><path d="${items[id]}"/></svg>`;
// One small file per person and per object, asked for when they are next in line. The figure on
// screen is swapped where it stands, so a slow picture never rebuilds the booth.
const pictures=new Map();
// An image element reuses the copy already in the page; a CSS background may fetch it again.
const drawn=file=>`<img class="drawn" alt="" decoding="sync" src="${pictures.get(file).path}">`;
function fetchArt(file){
  const before=pictures.get(file);
  if(before&&before!=='lost')return before;
  const image=new Image();
  pictures.set(file,image);
  image.onload=async()=>{
    try{await image.decode?.();}catch{/* WebKit may already have decoded it. */}
    image.ready=true;
    for(const el of document.querySelectorAll(`[data-art="${file}"]`))el.outerHTML=drawn(file);
  };
  image.onerror=()=>pictures.set(file,'lost');
  image.src=image.path=`art/cast/${file}.webp`+(before?'?retry='+Date.now():'');
  return image;
}
const art=(file,stand)=>fetchArt(file).ready?drawn(file):`<span data-art="${file}">${stand}</span>`;
const known=(face,walk)=>Object.hasOwn(looks,face)&&!(walk&&face==='handset');
cast.look=(face,walk='')=>known(face,walk)?art(face+walk,figure(face,!!walk)):figure(face,!!walk);
cast.thing=id=>art('thing-'+id,item(id));
cast.ahead=(s,next)=>{
  const c=current(s), faces=rows(s).map(r=>r.face??c.face), move=[c.view,...c.hazards||[]].map(h=>h?.thing).filter(Boolean);
  for(const face of new Set([c.face,...faces]))if(known(face))fetchArt(face);
  for(const face of new Set(faces))if(known(face,'-walk'))fetchArt(face+'-walk');
  for(const id of move)fetchArt('thing-'+id);
  if(known(next))fetchArt(next);
};


return {opening,closing,last,records,askRedo,askRestore,askAdopt,damaged,hint,phone,table,roomLine};
};
