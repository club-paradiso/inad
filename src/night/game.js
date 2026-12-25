// The controller: turns taps into events for the shift engine, saves, and puts a screen up.
import {initial,register,act,current,availableFiles,exchange,seats,ending,practice,rosterOf,nightOf,ringing,openCall,deeds,met,replay,handover,busy,linesLeft,vansLeft,words,rows,registered} from './engines/shift.js';
import {fresh,resume,hold,closeNight,depart,openNight,nextDay,rewind,recall,adopt,readable,finale,coda,LAST_NIGHT} from './engines/campaign.js';
import {app,t,tr,num,week,dayName,levels,saveOptions} from './ui/app.js';
import {btn,hall,head,note,fields,arrow,noteFor,control} from './ui/parts.js';
import {icon,cast} from './ui/visuals.js';
import {desk,device,speech,ready as readyLine,deedButtons,actionOf} from './ui/desk.js';
import {title,titles,waiting,aftermath,wide,exitLog,exitActions,consequence,epilogue,report} from './ui/screens.js';
import {guide,options,saveWarning,ask,askReset} from './ui/sheets.js';
import {connectCamera,setFrame} from './ui/camera.js';
import {power,room,clearCues,volume,play} from './ui/sound.js';
import {sound,dread} from './ui/mood.js';
import {idPhoto,frame,latest} from './ui/devices.js';
import {slot,keepCopy,readCopy} from './services/saves.js';
import {bring,ready,part,morning} from './services/nights.js';

const stage=document.querySelector('#stage'), sheet=document.querySelector('#sheet'), signal=document.querySelector('#signal');
const kept='inad-night-campaign-v1-before-retry';
// Whether the short episode is finished can be told from its record. Reading it needs the first night.
app.short=slot('inad-night-ep1-v1',v=>v?.version===1&&Array.isArray(v.events)?{events:v.events,phase:v.events.filter(e=>e?.type==='next').length>5?'end':'desk'}:null);
app.week=slot('inad-night-campaign-v1',readable);
app.blocked=()=>app.screen==='start'||app.screen==='records'?app.short.blocked||app.week.blocked:week()?(nightOf(app.s).bonus?app.ot:app.week).blocked:app.short.blocked;
const training=()=>week()&&nightOf(app.s).bonus;
app.level=()=>training()?app.ot.level??app.s.level:app.week.value?.level??app.wish??0;
app.hasCopy=()=>!!readable(readCopy(kept));
// The week's screens get this bundle's own functions, so there is only ever one copy of the state.
async function weekParts(){
  if(!app.kit){
    const make=await part('week');
    if(make&&!app.kit)app.kit=make({app,t,tr,num,dayName,levels,titles,btn,hall,head,note,noteFor,fields,icon,arrow,ask,deedButtons,actionOf,
      current,deeds,seats,exchange,handover,busy,linesLeft,vansLeft,ringing,openCall,nightOf,words,met,finale,coda,cast,rows,registered,ready:readyLine});
  }
  return app.kit;
}
let noticeTimer, generation=0, jobs=[], stampLock=false;

function notify(txt) {
  clearTimeout(noticeTimer);signal.textContent=txt;
  noticeTimer=setTimeout(()=>signal.textContent='',3000);
}
function write(){
  const s=app.s;
  if(s.trial)return;
  if(nightOf(s).bonus){app.ot.record(s);return;}
  if(week())app.week.write(hold(app.week.value,s));
  else app.short.write(s,x=>({version:1,events:x.events}));
}
function move(type,props){
  const next=act(app.s,type,props);
  if(next===app.s) return false;
  app.s=next;write();return true;
}
function dialog([title,html,cls='']){
  sheet.className=cls;
  sheet.innerHTML=`<div class="dialogbar"><h2 id="sheet-title">${title}</h2>${control('close','clear',t('닫기','Close'))}</div><div class="inside">${html}</div>`;
  if(!sheet.open)sheet.showModal();
}
function clearUI(){
  app.ui={tab:'desk',asking:false,more:false,pins:[],item:'paper',mode:'',target:'',proof:'',mark:'',ink:false,turned:false,pose:false,scroll:{},reply:'',cam:'now',frame:0};
}
function cancel(){clearCues();generation++;jobs.forEach(clearTimeout);jobs=[];stampLock=false;signal.textContent='';}
function later(ms,fn){
  const gen=generation;
  jobs.push(setTimeout(()=>{if(gen===generation)fn();},ms));
}
// A finger already on a button keeps that button: a screen that refreshes by itself waits for it.
let pressed=false, release=0, queued=[];
function whenFree(fn){if(pressed)queued.push([generation,fn]);else fn();}
for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{clearTimeout(release);pressed=true;},true);
for(const type of ['pointerup','pointercancel','keyup','blur'])addEventListener(type,ev=>{
  if(type==='blur'&&ev.target!==window)return;       // focus moving between buttons is not a finger lifting
  clearTimeout(release);
  release=setTimeout(()=>{
    pressed=false;
    const due=queued;queued=[];
    for(const [gen,fn] of due)if(gen===generation)fn();
  },40);
},true);
// Both devices work by themselves while the officer reads. Coming back to a half-finished reading
// simply starts the rest of it again.
function enroll(){
  const pace=app.reduced?.12:1;
  if(!app.s.scanned||registered(app.s))return;
  app.ui.since=performance.now();
  for(const [id,ms] of [['finger',850],['shot',1650]])later(ms*pace,()=>whenFree(()=>{
    if(!move('enroll',{id}))return;
    play(id==='finger'?'print':'shutter');
    if(app.screen==='desk')render();
  }));
}
function sequence(instant=false){
  const {ui,s}=app;
  cancel();
  ui.frame=instant?4:0;ui.done=instant;ui.hits=instant?s.result.exits:0;
  ui.waiting=!instant;ui.wide??=wide(s,s.result);
  app.screen='after';render(undefined,true);
}
function startFootage(){
  const {ui,s}=app;
  if(!ui.waiting)return;
  ui.waiting=false;
  const r=s.result, pace=(app.reduced?.32:1)*(ui.wide?1:.5);
  // Only change the moving subject, the door and the counter. In particular,
  // never restart the camera request, rebuild the hall or reset scroll per cue.
  function cue(delay,frame,soundName,hits=0){
    later(delay*pace,()=>{
      ui.frame=frame;
      if(hits){
        ui.hits=hits;
        stage.querySelector('.log').innerHTML=exitLog();
      }
      setFrame(stage.querySelector('.monitor'),current(s),frame,ui.hits);
      if(soundName)play(soundName);
    });
  }
  if(s.level===null?r.visible:r.seen.length){cue(530,1,'walk');cue(985,2,'walk');}
  cue(1410,3,r.exits?'gate':null,r.exits?1:0);
  cue(1780,4);
  let at=2660;
  for(let i=2;i<=r.exits;i++){cue(at,r.loose.length?5:4,'gate',i);at+=r.exits>3?110:880;}
  const duration=r.exits>1?at-210:2310;
  // More signals than people: the lights notice too.
  if(s.level!==null&&r.exits>r.seen.length)later(2660*pace,()=>dread());
  later(duration*pace,()=>{
    ui.done=true;
    if(r.loose.length)setFrame(stage.querySelector('.monitor'),current(s),6,ui.hits);
    const echo=stage.querySelector('.echo');
    if(ui.wide){echo.textContent=tr(consequence(s,r));echo.insertAdjacentHTML('afterend',exitActions());}
    else whenFree(()=>{
      const next=document.createElement('template');next.innerHTML=aftermath();
      for(const part of ['.subject','.echo','.readings','.bar'])stage.querySelector(part).replaceWith(next.content.querySelector(part));
    });
    if(r.target==='27B'||r.escaped)sound('radio');
    else if((s.day===1&&!s.history.length)||r.move)play('scan');
  });
}

const buttonByKey=key=>Array.from(stage.querySelectorAll('button')).find(b=>b.dataset.do===key&&b.offsetWidth);
// Keep the large composited layers alive across questions, comparisons and
// decision changes. A fresh passenger, scan or language change gets a new desk.
function updateDesk(){
  const {ui,s}=app;
  const portrait=stage.querySelector('.subject .portrait');
  portrait.classList.toggle('pose',ui.pose);
  const said=stage.querySelector('.speech'), line=speech();
  if(ui.line!==line)said.innerHTML=ui.line=line;
  const terminal=stage.querySelector('.console');
  const view=document.createElement('template');
  view.innerHTML=device(current(s));
  // Swap what is inside each part and keep the part itself, with its scroll position.
  for(const part of ['nav','.pane','.askbox','.bar']){
    const old=terminal.querySelector(part), fresh=view.content.querySelector(part);
    if(!old&&fresh)terminal.querySelector('.bar').before(fresh);
    else if(old&&!fresh)old.remove();
    else if(old&&(part==='.pane'||old.innerHTML!==fresh.innerHTML)){old.replaceChildren(...fresh.childNodes);old.className=fresh.className;}
  }
}
const views={start:title,waiting,desk,after:aftermath,epilogue,report};
function render(focus,force=false) {
  const {ui,s,screen}=app, root=document.documentElement;
  root.lang=t('ko','en');
  for(const [name,on] of [['reduce',app.reduced],['contrast',app.contrast],['large',app.large]])document.body.classList.toggle(name,on);
  document.body.dataset.fear=app.fear;
  const inShift=['desk','after','opening'].includes(screen);
  const passing=screen==='after'&&!ui.wide;
  stage.className=screen==='last'?'epilogue last':passing?'desk passing':screen;
  if(inShift&&week())stage.dataset.night=s.day;else delete stage.dataset.night;
  const key=focus || document.activeElement?.dataset.do;
  const previous=stage.querySelector('.pane')?.scrollTop;
  const active=stage.dataset.panel;
  if(active && previous!=null && ui && active===ui.tab)ui.scroll[active]=previous;
  if(!force&&screen==='desk'&&active&&s.scanned&&previous!=null
      &&app.blocked()===!!stage.querySelector('.no-save'))updateDesk();
  else stage.innerHTML=(views[screen]||app.kit[screen])();
  const monitor=stage.querySelector('.monitor:not(.still)');
  if(monitor)connectCamera(monitor,app.lang===1,{retry:true,onReady:screen==='after'?startFootage:null});
  stage.dataset.panel=screen==='desk'?ui.tab:'';
  stage.classList.toggle('asking',!!ui?.asking);
  if(screen==='desk'){
    const pane=stage.querySelector('.pane');
    if(pane)pane.scrollTop=ui.scroll[ui.tab]||0;
    ui.arrive=false;
  }
  if(!sheet.open&&key)buttonByKey(key)?.focus({preventScroll:true});
}
// On a short screen the list of files can push the opened one out of sight.
function toRecord(){
  const pane=stage.querySelector('.pane'), record=pane?.querySelector('.record');
  if(record)pane.scrollTop=Math.max(0,record.offsetTop-Math.max(8,pane.clientHeight-record.offsetHeight-16));
}
const toTop=()=>{const pane=stage.querySelector('.pane');if(pane)pane.scrollTop=0;};
function tab(name){
  const {ui}=app;
  const old=stage.querySelector('.pane');
  if(old)ui.scroll[ui.tab]=old.scrollTop;
  if(ui.tab!==name)signal.textContent='';
  ui.tab=name;
  if(name==='camera'&&ui.cam==='now')move('look',{id:availableFiles(app.s).at(-1).id});
  if(name==='file'&&ui.item==='live'&&seats(app.s).length>1&&availableFiles(app.s)[0].id==='live2'){
    ui.item='live2';move('look',{id:ui.item});
  }
  ui.ink=false;ui.asking=false;
  render('tab:'+name);
}
function show(id){
  if(!['paper','fax','said','finger','shot'].includes(id)&&!app.s.files.some(f=>f.id===id))move('look',{id});
  app.ui.item=id;tab('file');
  toRecord();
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
  cancel();clearUI();app.s=state;
  const {ui}=app, s=state;
  room(s.phase!=='end');
  if(s.phase==='after'){sequence(true);return;}
  if(s.phase==='end'){
    if(!s.trial)app.book=s;
    app.screen='report';
  }else{
    app.screen='desk';
    ui.arrive=!s.scanned;play('call');
    const following=rosterOf(s)[s.history.length+1]?.face;
    if(following>=3&&!(current(s).face>=3))warm('west');
    else if(following<3)warm('east');
    cast.ahead(s,following);
    if(following===undefined&&(s.day===1&&!week()||s.day===LAST_NIGHT))warm('dawn');
    if(week()&&!s.trial&&!nightOf(s).bonus&&s.history.length>2)nightOf(s).final?morning(s):bring(s.day+1);
    // What slipped through last time is still in the building.
    if(week()&&!s.scanned&&!s.trial){
      const moment=(nightOf(s).moments||[]).find(m=>m.at===s.history.length&&met(m.if,s));
      const delay=1050+(s.day*353+s.history.length*731)%2100;
      if(moment)later(delay,()=>dread(moment.cue,moment.level));
      else if(s.history.at(-1)?.breach)later(delay,()=>dread('knock',2));
    }
  }
  render('scan',true);
  if(app.screen==='desk')enroll();
}
// A night needs its roster first. The rest of the game waits on a screen that can be retried or left.
async function enterNight(day){
  cancel();app.day=day;app.failed=false;app.s=null;app.resume=()=>enterNight(day);
  if(!ready(day)||!app.kit){app.screen='waiting';render(undefined,true);}
  const here=++generation;
  const [night,kit]=await Promise.all([bring(day),weekParts()]);
  if(here!==generation)return;
  if(!night||!kit){app.failed=true;app.screen='waiting';render('retry',true);return;}
  const save=app.week.value||fresh(app.level());
  if(save.run||save.pending){
    const s=save.pending?recall(save,day):resume(save);
    if(!s){app.screen='start';render();dialog(kit.damaged(day));return;}
    if(s.phase==='end'){app.s=s;endNight();return;}
    if(s.events.length){switchOn(s);return;}
  }
  clearUI();app.s=openNight(save,day);app.screen='opening';render('enter',true);play('paper');
}
// The short episode is the first night by itself. It keeps its own slot and its own rules.
function checkShort(){
  const {short}=app;
  if(short.value&&!replay(short.value.events)){short.value=null;short.blocked=true;}
  return short.value;
}
async function enterShort(anew){
  cancel();app.day=1;app.failed=false;app.s=null;app.resume=()=>enterShort(anew);
  if(!ready(1)){app.screen='waiting';render(undefined,true);}
  const here=++generation, night=await bring(1);
  if(here!==generation)return;
  if(!night){app.failed=true;render('retry',true);return;}
  const saved=!anew&&checkShort();
  switchOn(saved?replay(saved.events):initial());
  if(!saved)write();
  if(app.short.blocked)command('saveInfo');
}
async function endNight(){
  const s=app.s;
  if(nightOf(s).final&&!nightOf(s).endings){
    cancel();app.day=s.day;app.failed=false;app.s=null;app.resume=()=>{app.s=s;endNight();};
    app.screen='waiting';render(undefined,true);
    const here=++generation, told=await morning(s);
    if(here!==generation)return;
    if(!told){app.failed=true;render('retry',true);return;}
    app.s=s;
  }
  app.book=s;app.week.write(closeNight(app.week.value,s,true));
  room(false);cancel();clearUI();app.from='closing';
  app.screen=nightOf(s).final?'last':'closing';
  const end=finale(s);
  if(end)stage.dataset.end=end.id;
  play(end?.sound||'end');render(end?'final':'tomorrow',true);
}
function drop(){room(false);cancel();if(sheet.open)sheet.close();app.screen='start';app.s=null;render('campaign',true);}
async function openRecords(){
  cancel();room(false);
  const here=++generation;
  if(!await weekParts()){notify(slow());return;}
  if(here!==generation)return;
  app.s=null;app.screen='records';render(undefined,true);
  if(!app.page){
    app.page=await part('archive');
    if(app.page&&here===generation&&app.screen==='records')render(undefined,true);
  }
}
const slow=()=>t('자료를 불러오지 못했다. 연결을 확인하고 다시 눌러 주세요.','That didn’t load. Check your connection and try again.');
async function overtime(){
  if(app.week.value?.nights.length!==LAST_NIGHT)return;
  const here=++generation, load=await part('overtime');
  if(here!==generation)return;
  if(!load){notify(slow());return;}
  app.ot??=load({slot,register,initial,replay});
  const s=app.ot.start(app.ot.level??app.level());
  app.ot.level=s.level;
  app.from='records';
  if(s.events.length){switchOn(s);return;}
  cancel();clearUI();app.s=s;app.screen='opening';render('enter',true);
}
async function openJournal(day){
  const save=app.week.value, here=++generation;
  const ok=await bring(day);
  if(here!==generation)return;
  if(!ok){notify(slow());return;}
  const s=recall(save,day);
  if(!s){notify(t('사건 자료가 바뀌어 이 일지는 다시 펼칠 수 없다.','The case files have changed. This journal can’t be reopened.'));return;}
  app.book=s;app.from='records';app.s=s;app.screen='report';render(undefined,true);
}
const toggles={audio:'sound',motion:'reduced',contrast:'contrast',large:'large',captions:'captions'};
function setting(cmd,id){
  if(toggles[cmd])app[toggles[cmd]]=!app[toggles[cmd]];
  if(cmd==='lang')app.lang=1-app.lang;
  if(cmd==='volume')app.volume=app.volume%4+1;
  if(cmd==='fear')app.fear=Number(id);
  if(cmd==='level'){
    if(training()){
      app.ot.level=Number(id);
      if(app.screen==='opening')app.s=app.ot.start(app.ot.level);
    }else{
      app.wish=Number(id);
      if(app.week.value)app.week.write({...app.week.value,level:app.wish});
      if(app.screen==='opening')app.s=openNight(app.week.value||fresh(app.wish),app.s.day);
    }
  }
  if(cmd==='audio'){power(app.sound);if(app.sound)play('gate');}
  if(cmd==='volume'){volume(app.volume);play('gate');}
  saveOptions();
  const at=sheet.scrollTop;
  render(undefined,true);
  if(sheet.open){dialog(options());sheet.scrollTop=at;sheet.querySelector(`[data-do="${id===undefined?cmd:cmd+':'+id}"]`).focus({preventScroll:true});}
}
function command(action) {
  const [cmd,id,extra]=action.split(':');
  if(stampLock)return;
  if(cmd!=='audio')power(app.sound);
  if(!['stamp','audio','again','volume'].includes(cmd))play('key');
  const {ui}=app;
  switch(cmd){
    case 'close':sheet.close();return;
    case 'saveInfo':dialog([t('저장 상태','Save status'),`<p>${saveWarning()}</p>`]);return;
    case 'guide':play('paper');dialog(guide());return;
    case 'options':dialog(options());return;
    case 'audio': case 'motion': case 'lang': case 'volume': case 'fear': case 'level': case 'contrast': case 'large': case 'captions':
      setting(cmd,id);return;
    case 'home':drop();return;
    case 'reset':dialog(askReset());return;
    case 'fresh':sheet.close();enterShort(true);return;
    case 'begin':enterShort();return;
    case 'trial':switchOn(practice(app.book,Number(id)));return;
    case 'back':app.s=app.book;cancel();app.screen='report';render(undefined,true);return;
    // The week.
    case 'campaign':enterNight(app.week.value?.pending||app.week.value?.run?.day||nextDay(app.week.value||fresh()));if(app.week.blocked)command('saveInfo');return;
    case 'retry':app.resume();return;
    case 'enter':
      if(!app.week.value)app.week.write(fresh(app.level()));
      write();switchOn(app.s);return;
    case 'tomorrow':
      if(app.week.value.pending)app.week.write(depart(app.week.value,id==='wait'));
      enterNight(nextDay(app.week.value));return;
    case 'final':ui.acted=true;play('hang');render('records',true);return;
    case 'journal':app.s=app.book;app.screen='report';play('paper');render(undefined,true);return;
    case 'leave':
      if(app.from==='closing'){app.screen=nightOf(app.book).final?'last':'closing';if(!app.ui||app.s.trial)clearUI();if(app.screen==='last')app.ui.acted=true;app.s=null;render(undefined,true);}
      else openRecords();return;
    case 'records':openRecords();return;
    case 'overtime':overtime();return;
    case 'night':openJournal(Number(id));return;
    case 'redo':dialog(app.kit.askRedo(Number(id)));return;
    case 'restart':dialog(app.kit.askRedo(1));return;
    case 'redoNow':
      if(sheet.open)sheet.close();
      keepCopy(kept,app.week.value);app.week.write(rewind(app.week.value,Number(id)));enterNight(Number(id));return;
    case 'restore':dialog(app.kit.askRestore());return;
    case 'restoreNow':{
      sheet.close();
      const copy=readable(readCopy(kept)), now=app.week.value;
      if(copy){keepCopy(kept,now);app.week.write(copy);}
      openRecords();return;
    }
    case 'adopt':Promise.all([weekParts(),bring(1)]).then(([kit,night])=>kit&&night&&checkShort()?dialog(kit.askAdopt()):notify(slow()));return;
    case 'adoptNow':{
      sheet.close();
      const save=adopt(app.short.value.events,app.wish??1);
      if(save){app.week.write(save);enterNight(2);}
      return;
    }
    case 'scan':
      if(move('scan')){
        play('scan');ui.since=performance.now();render('tab:desk',true);
        stage.querySelector('.paperbtn').classList.add('print');
        stage.querySelector('.subject').classList.add('handing');
        enroll();
        if(ringing(app.s).length)later(900,()=>sound('ring'));
      }return;
    case 'tab':tab(id);return;
    // Opens the questions over the record that raised one. Nothing is asked until the player asks it.
    case 'question':ui.asking=ui.more=true;render('ask:'+id);buttonByKey('ask:'+id)?.scrollIntoView({block:'nearest'});return;
    case 'file':show(id);return;
    case 'overlay':{
      const s=app.s, shot=latest(s,'shot');
      if(!shot)return;
      dialog([t('여권 사진 ↔ 촬영본','Passport ↔ camera'),
        `<div style="display:grid;place-items:center">${idPhoto(s)}${frame(s,shot)}</div>
        <label>${t('촬영본 비율','Camera opacity')}<input type="range" style="width:100%;height:44px;accent-color:var(--gold)"></label>`]);
      for(const el of sheet.querySelectorAll('.idphoto,.lens'))el.style.cssText='grid-area:1/1;width:min(52vw,40vh,224px)';
      const slider=sheet.querySelector('input'), lens=sheet.querySelector('.lens');
      slider.oninput=()=>{lens.style.opacity=slider.value/100;};
      slider.oninput();slider.focus();return;
    }
    case 'talk':ui.asking=!ui.asking;render('talk');return;
    case 'more':ui.more=true;render('talk');return;
    case 'retake':if(move('retake',{id})){play(id==='finger'?'print':'shutter');render();toTop();}return;
    case 'wide':ui.wide=true;if(ui.done)sequence(true);else sequence();return;
    case 'ask':{
      move('talk',{id});
      const n=noteFor(id);
      ui.pose=!!n.pose;ui.reply=n.body;
      play('talk');
      render();
      const words=stage.querySelector('.words');
      if(!app.reduced) words.animate([{opacity:.04},{opacity:1}],{duration:210,delay:ui.pose?320:100,fill:'backwards'});
      return;
    }
    case 'mark':ui.mark=id;ui.ink=false;break;
    case 'do':{
      const deed=deeds(app.s).find(d=>d.id===id);
      if(!deed)return;
      if(!move('do',{id,b:extra})){
        if(deed.review)notify(t('기록이 일치하지 않습니다. 두 자료를 다시 대조하세요.','No match. Compare both records again.'));
        return;
      }
      play(deed.on==='phone'?'line':'ink');
      if(deed.on==='phone'){render();toTop();}else{ui.item=id;tab('file');toRecord();}
      return;
    }
    case 'consult':
      if(move('consult')){play('line');render();stage.querySelector('.pane .list')?.focus();}
      return;
    case 'pick':
      if(!move('pick',{id}))return;
      play('line');render();toTop();return;
    case 'say':
      if(move('reply',{id,b:extra})){play('hang');render('tab:phone');toTop();}
      return;
    case 'feed':
      ui.cam=id;ui.frame=1;
      if(id.startsWith('f-'))move('look',{id:id.slice(2)});
      if(id==='now')move('look',{id:availableFiles(app.s).at(-1).id});
      if(ui.tab!=='camera')tab('camera');else render();
      toTop();return;
    case 'pin':
      if(ui.pins.includes(id)){ui.pins=ui.pins.filter(x=>x!==id);render();return;}
      if(ui.pins.length===2)ui.pins=[];
      ui.pins.push(id);
      if(ui.pins.length===2){
        signal.textContent='';
        const [a,b]=ui.pins;move('pair',{id:a,b});
        const body=exchange(app.s,a,b);
        if(body){
          ui.pose=true;
          ui.reply=body;play('radio');
        }
        tab('pair');toTop();
      }else{render();notify(t('첫 기록 고정 · 다른 출처를 하나 더 선택하세요.','Pinned. Pick another source.'));}
      return;
    case 'unpin':ui.pins=[];render();return;
    case 'retrieve':ui.pins=id.split('+');render();toTop();return;
    case 'cite':ui.proof=id;ui.ink=false;tab('stamp');return;
    case 'choose':ui.turned=false;ui.mark='';ui.mode=id;ui.target='';if(!week())ui.proof='';ui.ink=false;break;
    case 'seat':ui.target=id;ui.ink=false;break;
    case 'proof':ui.proof=id;ui.ink=false;break;
    case 'undo':ui.mode='';ui.ink=false;render();toTop();return;
    case 'ink':
      // Whoever joins the list now has to be seen before anything is stamped.
      if(move('ink')){ui.turned=true;ui.ink=false;ui.target='';play('ink');later(260,()=>play('scan'));render('ink');toTop();return;}
      ui.turned=false;ui.ink=true;ui.inkAt=performance.now();play('ink');break;
    case 'stamp':
      if(!ui.ink||performance.now()-ui.inkAt<240)return;
      if(!move('stamp',{mode:ui.mode,target:ui.target,proof:ui.mode==='admit'?'':ui.proof,b:ui.mark})){
        ui.ink=false;ui.mark='';render();revealDecision();
        notify(t('표시한 줄의 질문을 일지에서 다시 확인하세요.','Recheck the question on that line in your journal.'));return;
      }
      stampLock=true;
      stage.querySelector('.decision').classList.add('sealed');
      later(app.reduced?0:145,()=>play('stamp'));
      later(app.reduced?100:610,()=>sequence());
      return;
    case 'again':sequence();return;
    case 'next':{
      const s=app.s, wanted=app.level();
      if(!ui.done||!move('next',week()&&!s.trial&&wanted!==s.level?{level:wanted}:{}))return;
      if(app.s.phase!=='end'||app.s.trial||nightOf(app.s).bonus){switchOn(app.s);return;}
      if(week()){endNight();return;}
      room(false);cancel();
      app.book=app.s;app.screen='epilogue';play(ending(app.s)==='inside'?'radio':'end');render('report');
      return;
    }
    case 'report':room(false);app.screen='report';play('paper');render();return;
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
  const step=[...pane.querySelectorAll('.decision .step')].find(x=>x.dataset.empty);
  pane.scrollTop=step?Math.max(0,step.offsetTop-8):pane.scrollHeight;
}
// Rotation or the return of Safari's bars can shorten the pane after inking.
// Only follow the active ruling, leaving notes and document scroll untouched.
window.addEventListener('resize',()=>{
  if(app.screen==='desk'&&app.ui.tab==='stamp'&&app.ui.mode)revealDecision();
});
let tapped={};
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-do]');
  // Tap count can span two different buttons on mobile. The ink delay and
  // stamp lock guard the actual commitment, including keyboard activation.
  if(!b||b.disabled)return;
  // A quick second tap belongs to the button that was there first, not to the one that took its place.
  const key=b.dataset.do, twice=ev.detail&&key!==tapped.key&&ev.timeStamp-tapped.at<300&&Math.hypot(ev.clientX-tapped.x,ev.clientY-tapped.y)<14;
  if(twice)return;
  tapped={key,at:ev.timeStamp,x:ev.clientX,y:ev.clientY};
  command(key);
});
document.addEventListener('keydown',ev=>{
  if(ev.repeat && ['Enter',' '].includes(ev.key))ev.preventDefault();
  if(ev.key==='Escape'&&!sheet.open&&app.screen==='desk'&&!stampLock)dialog(options());
});
volume(app.volume);
render();
bring(1).then(night=>{
  if(!night||app.screen!=='start')return;
  const was=app.short.blocked;checkShort();
  if(was!==app.short.blocked)render();
});
warm('east');
warm('tools');
