// The controller: turns taps into events for the shift engine, saves, and puts a screen up.
import {initial,act,current,availableFiles,exchange,seats,ending,practice,rosterOf,nightOf,ringing,openCall,deeds,met,replay,handover,busy,vansLeft,words,rows} from './engines/shift.js';
import {fresh,resume,hold,closeNight,openNight,nextDay,rewind,recall,adopt,readable,finale,coda,LAST_NIGHT} from './engines/campaign.js';
import {app,t,tr,num,week,dayName,levels,saveOptions} from './ui/app.js';
import {btn,hall,head,note,fields,arrow,paper,noteFor,control} from './ui/parts.js';
import {icon,cast} from './ui/visuals.js';
import {desk,device,speaking,deedButtons,actionOf} from './ui/desk.js';
import {title,titles,waiting,aftermath,exitLog,exitActions,consequence,epilogue,report} from './ui/screens.js';
import {guide,options,saveWarning,ask,askReset} from './ui/sheets.js';
import {connectCamera,setFrame} from './ui/camera.js';
import {power,room,clearCues,volume,play} from './ui/sound.js';
import {sound,dread} from './ui/mood.js';
import {slot,keepCopy,readCopy} from './services/saves.js';
import {bring,ready,part} from './services/nights.js';

const stage=document.querySelector('#stage'), sheet=document.querySelector('#sheet'), signal=document.querySelector('#signal');
const kept='inad-night-campaign-v1-before-retry';
app.short=slot('inad-night-ep1-v1',v=>v?.version===1&&Array.isArray(v.events)?{events:v.events}:null);
function decodeShort(){
  if(app.short.value&&!app.short.value.phase){
    app.short.value=replay(app.short.value.events);
    if(!app.short.value)app.short.blocked=true;
  }
}
async function loadShort(start){
  const here=++generation;
  const loaded=await bring(1);
  if(loaded)decodeShort();
  if(here!==generation)return;
  if(start&&loaded)command('begin');
  else{
    if(!loaded&&start)notify(t('단편을 받지 못했습니다. 다시 눌러 주세요.','Could not load the episode. Try again.'));
    if(app.screen==='start')render();
  }
}
app.week=slot('inad-night-campaign-v1',readable);
app.blocked=()=>app.screen==='start'||app.screen==='records'?app.short.blocked||app.week.blocked:week()?app.week.blocked:app.short.blocked;
app.level=()=>app.week.value?.level??app.wish??0;
app.hasCopy=()=>!!readable(readCopy(kept));
// The week's screens get this bundle's own functions, so there is only ever one copy of the state.
async function weekParts(){
  if(!app.kit){
    const make=await part('week');
    if(make&&!app.kit)app.kit=make({app,t,tr,num,dayName,levels,titles,btn,hall,head,note,noteFor,fields,icon,arrow,ask,deedButtons,actionOf,
      current,seats,exchange,handover,busy,vansLeft,ringing,openCall,nightOf,words,met,finale,coda,cast,rows});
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
  app.ui={tab:'talk',pins:[],item:'paper',mode:'',target:'',proof:'',ink:false,pose:false,scroll:{},reply:'',cam:'now',frame:0};
}
function cancel(){clearCues();generation++;jobs.forEach(clearTimeout);jobs=[];stampLock=false;signal.textContent='';}
function later(ms,fn){
  const gen=generation;
  jobs.push(setTimeout(()=>{if(gen===generation)fn();},ms));
}
function sequence(instant=false){
  const {ui,s}=app;
  cancel();
  ui.frame=instant?4:0;ui.done=instant;ui.hits=instant?s.result.exits:0;
  ui.waiting=!instant;
  app.screen='after';render();
}
function startFootage(){
  const {ui,s}=app;
  if(!ui.waiting)return;
  ui.waiting=false;
  const r=s.result, pace=app.reduced?.32:1;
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
    echo.textContent=tr(consequence(s,r));
    echo.insertAdjacentHTML('afterend',exitActions());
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
    button.className=tabs[i].className;
    if(button.lastElementChild?.tagName==='SUP')button.lastElementChild.remove();
    const badge=tabs[i].querySelector('sup');
    if(badge)button.append(badge);
  });
  if((stage.dataset.panel==='stamp')!==(ui.tab==='stamp')){
    terminal.querySelector('.bar').replaceWith(view.content.querySelector('.bar'));
  }
}
const views={start:title,waiting,desk,after:aftermath,epilogue,report};
function render(focus,force=false) {
  const {ui,s,screen}=app, root=document.documentElement;
  root.lang=t('ko','en');
  for(const [name,on] of [['reduce',app.reduced],['contrast',app.contrast],['large',app.large]])document.body.classList.toggle(name,on);
  document.body.dataset.fear=app.fear;
  const inShift=['desk','after','opening'].includes(screen);
  stage.className=screen==='last'?'epilogue last':screen;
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
  ui.ink=false;
  render('tab:'+name);
}
function show(id){
  if(!['paper','fax'].includes(id)&&!app.s.files.some(f=>f.id===id))move('look',{id});
  app.ui.item=id;tab('file');
  toTop();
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
    if(week()&&!s.trial&&s.history.length>2&&s.day<LAST_NIGHT)bring(s.day+1);
    // What slipped through last time is still in the building.
    if(week()&&!s.scanned&&!s.trial){
      const moment=(nightOf(s).moments||[]).find(m=>m.at===s.history.length&&met(m.if,s));
      if(moment)later(1900,()=>dread(moment.cue,moment.level));
      else if(s.history.at(-1)?.breach)later(1900,()=>dread('knock',2));
    }
  }
  render('scan',true);
}
// A night needs its roster first. The rest of the game waits on a screen that can be retried or left.
async function enterNight(day){
  cancel();app.day=day;app.failed=false;app.s=null;
  if(!ready(day)||!app.kit){app.screen='waiting';render(undefined,true);}
  const here=++generation;
  const [night,kit]=await Promise.all([bring(day),weekParts()]);
  if(here!==generation)return;
  if(!night||!kit){app.failed=true;app.screen='waiting';render('retry',true);return;}
  const save=app.week.value||fresh(app.level());
  if(save.run){
    const s=resume(save);
    if(!s){app.screen='start';render();dialog(kit.damaged(day));return;}
    if(s.phase==='end'){app.s=s;endNight();return;}
    if(s.events.length){switchOn(s);return;}
  }
  clearUI();app.s=openNight(save,day);app.screen='opening';render('enter',true);play('paper');
}
function endNight(){
  const s=app.s;
  app.book=s;app.week.write(closeNight(app.week.value,s));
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
    app.wish=Number(id);
    if(app.week.value)app.week.write({...app.week.value,level:app.wish});
    if(app.screen==='opening')app.s=openNight(app.week.value||fresh(app.wish),app.s.day);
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
    // The short episode keeps its own slot and its own rules.
    case 'reset':dialog(askReset());return;
    case 'fresh':sheet.close();if(!ready(1))return;switchOn(initial());write();return;
    case 'begin':{
      if(!ready(1)){loadShort(true);return;}
      decodeShort();
      const saved=app.short.value;
      switchOn(saved||initial());if(!saved)write();if(app.short.blocked)command('saveInfo');return;
    }
    case 'trial':switchOn(practice(app.book,Number(id)));return;
    case 'back':app.s=app.book;cancel();app.screen='report';render(undefined,true);return;
    // The week.
    case 'campaign':enterNight(app.week.value?.run?.day||nextDay(app.week.value||fresh()));if(app.week.blocked)command('saveInfo');return;
    case 'retry':enterNight(app.day);return;
    case 'enter':
      if(!app.week.value)app.week.write(fresh(app.level()));
      write();switchOn(app.s);return;
    case 'tomorrow':enterNight(nextDay(app.week.value));return;
    case 'final':ui.acted=true;play('hang');render('records',true);return;
    case 'journal':app.s=app.book;app.screen='report';play('paper');render(undefined,true);return;
    case 'leave':
      if(app.from==='closing'){app.screen=nightOf(app.book).final?'last':'closing';if(!app.ui||app.s.trial)clearUI();if(app.screen==='last')app.ui.acted=true;app.s=null;render(undefined,true);}
      else openRecords();return;
    case 'records':openRecords();return;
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
    case 'adopt':weekParts().then(kit=>kit?dialog(kit.askAdopt()):notify(slow()));return;
    case 'adoptNow':{
      sheet.close();
      const save=adopt(app.short.value.events,app.wish??1);
      if(save){app.week.write(save);enterNight(2);}
      return;
    }
    case 'scan':
      if(move('scan')){
        play('scan');render('tab:talk');
        const slip=stage.querySelector('.paperbtn');slip.classList.add('print');
        const fx=document.createElement('div');fx.className='scanfx';fx.innerHTML=paper(current(app.s)).split('<button')[0];stage.querySelector('.console').append(fx);
        later(750,()=>fx.remove());
        if(ringing(app.s).length)later(900,()=>sound('ring'));
      }return;
    case 'tab':tab(id);return;
    case 'question':{
      tab('talk');
      const ask=buttonByKey('ask:'+id);
      ask?.scrollIntoView({block:'nearest'});
      ask?.focus({preventScroll:true});
      return;
    }
    case 'file':show(id);return;
    case 'ask':{
      move('talk',{id});
      const n=noteFor(id);
      ui.pose=!!n.pose;ui.reply=n.body;
      play('talk');
      render();
      toTop();
      const words=stage.querySelector('.words');
      words.getAnimations?.().forEach(a=>a.cancel());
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
      if(deed.on==='phone'){render();toTop();}else{ui.item=id;tab('file');toTop();}
      return;
    }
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
      render();toTop();return;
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
    case 'choose':ui.mark='';ui.mode=id;ui.target='';if(!week())ui.proof='';ui.ink=false;break;
    case 'seat':ui.target=id;ui.ink=false;break;
    case 'proof':ui.proof=id;ui.ink=false;break;
    case 'undo':ui.mode='';ui.ink=false;render();toTop();return;
    case 'ink':ui.ink=true;ui.inkAt=performance.now();play('ink');break;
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
      if(app.s.phase!=='end'||app.s.trial){switchOn(app.s);return;}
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
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-do]');
  // Tap count can span two different buttons on mobile. The ink delay and
  // stamp lock guard the actual commitment, including keyboard activation.
  if(!b||b.disabled)return;
  command(b.dataset.do);
});
document.addEventListener('keydown',ev=>{
  if(ev.repeat && ['Enter',' '].includes(ev.key))ev.preventDefault();
  if(ev.key==='Escape'&&!sheet.open&&app.screen==='desk'&&!stampLock)dialog(options());
});
volume(app.volume);
if(app.short.value)loadShort(false);
render();
warm('east');
warm('tools');
