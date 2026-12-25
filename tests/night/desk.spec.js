import {test,expect} from '@playwright/test';
import {button,hit,ask,press,sound,comfort,listen,slot} from './helpers/drive.js';
import {nights} from './helpers/nights.js';
import {playNight,best,compareAll,investigate,stamp,outcomes} from './helpers/players.js';
import {current,act,initial} from '../../src/night/engines/shift.js';
import {fresh,nextDay,openNight,resume} from '../../src/night/engines/campaign.js';
// The desk as a routine: passport, two devices, a list, a stamp. Nobody here has to say a word.
const short='inad-night-ep1-v1';
const events=(p,key=short)=>p.evaluate(k=>{const v=JSON.parse(localStorage.getItem(k));return v.events||v.run.events;},key);
const count=async(p,type,key)=>(await events(p,key)).filter(e=>e.type===type).length;
const both=p=>expect(p.locator('.reading:is(button):enabled')).toHaveCount(2);
const next=p=>button(p,'next').waitFor({timeout:12000});
const quick={lang:0,reduced:true,sound:false};
async function begin(p,size=[390,844],set=quick){
  const errors=listen(p);
  await p.setViewportSize({width:size[0],height:size[1]});await comfort(p,set);
  await p.goto('./');await hit(p,'begin');
  return errors;
}
// A week that has reached passenger `id` of night `day`, played by the automatic officers.
const played=new Map();
function standing(day,id,ruler=best,level=0){
  if(!played.has(ruler)){                              // one week for each officer, worked out once
    let save=fresh(level);while(nextDay(save)<=7)[save]=playNight(save,ruler);
    played.set(ruler,save);
  }
  const save=played.get(ruler), at=nights[day-1].roster.findIndex(c=>c.id===id);
  return {...save,nights:save.nights.slice(0,day-1),endings:[],run:{day,level,events:save.nights[day-1].events.filter(e=>e.index<at)}};
}
async function arrive(p,save,size=[390,844],set=quick){
  const errors=listen(p);
  await p.setViewportSize({width:size[0],height:size[1]});await comfort(p,set);
  await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));},[slot,save]);
  await p.goto('./');await hit(p,'campaign');
  if(!save.run.events.length)await hit(p,'enter');
  return errors;
}

test.describe('touch',()=>{
  test.use({hasTouch:true});
  test('a whole shift without a word: admit, deny, separate, hold, on a muted phone',async({page:p})=>{
    const errors=await begin(p);
    let taps=0;
    const tap=async(...keys)=>{for(const k of keys){await press(p,k,'tap');taps++;}};
    const rule=async(mode,...more)=>{await tap('tab:stamp','choose:'+mode,...more,'ink','stamp');await next(p);};
    // An ordinary passenger is six taps: passport, decision, ruling, ink, stamp, next.
    await tap('scan');await rule('admit');await tap('next');expect(taps).toBe(6);
    await tap('scan');await rule('admit');await tap('next');expect(taps).toBe(12);
    // 27B joins the list on the desk itself, in front of an officer who has asked nothing.
    await tap('scan');await expect(p.locator('.roll')).not.toContainText('27B');
    await expect(p.locator('.roll')).toContainText('27B');await expect(p.locator('.roll strong')).toHaveText('2명');
    await tap('file:shot');await expect(p.locator('.record')).toContainText('뒤쪽');
    await tap('file:paper');await expect(p.locator('.slip')).not.toContainText('27B');
    await tap('file:sales','pin:sales','file:live2');await expect(p.locator('.record')).toContainText('27B');
    await tap('pin:live2','tab:stamp','choose:split','seat:27B','proof:live2+sales');
    await expect(p.locator('.sign')).toContainText('27B를 남기고 27A가 통과합니다.');
    await tap('ink','stamp');await next(p);await tap('next');
    await tap('scan','tab:file','file:civil','file:ticket');await rule('hold');await tap('next');
    await tap('scan');await rule('admit');await tap('next');
    await tap('scan','file:finger');await expect(p.locator('.record')).toContainText('오명수');
    await rule('deny');await tap('next');
    expect((await events(p)).some(e=>e.type==='talk')).toBe(false);
    await expect(p.locator('.epilogue.safe')).toBeVisible();
    // Nothing is attributed to anyone afterwards, and the journal says so.
    await tap('report');await expect(p.locator('.entry')).toHaveCount(6);
    await expect(p.locator('.journal')).not.toContainText('시계 밑이요');
    expect(errors).toEqual([]);
  });
});
for(const [ending,modes] of [['cost',['hold','admit','split','hold','admit','deny']],['inside',['admit','admit','admit','admit','admit','admit']]])
  test('the ending “'+ending+'” is also open without questions',async({page:p})=>{
    const errors=await begin(p,[1280,800]);
    for(const [i,mode] of modes.entries()){
      await hit(p,'scan');
      if(mode==='split')await hit(p,'file:shot','file:sales','pin:sales','file:live2','pin:live2');
      if(i===3&&mode==='hold')await hit(p,'tab:file','file:civil','file:ticket');
      await hit(p,'tab:stamp','choose:'+mode);
      if(mode==='split')await hit(p,'seat:27B','proof:live2+sales');
      await hit(p,'ink','stamp');await next(p);await hit(p,'next');
    }
    await expect(p.locator('.epilogue.'+ending)).toBeVisible();
    expect(await count(p,'talk')).toBe(0);expect(errors).toEqual([]);
  });

test('questions open beside the passport, and close back to the same place',async({page:p})=>{
  const errors=await begin(p,[390,664]);
  await hit(p,'scan');await both(p);
  await hit(p,'talk');await expect(p.locator('.askbox button')).toHaveCount(4);          // three, and a door to the rest
  await expect(p.locator('.passport')).toBeInViewport({ratio:.97});
  await expect(p.locator('.words')).not.toContainText('원통');
  await ask(p,'stay');await expect(p.locator('.words')).toContainText(/\S/);
  await hit(p,'talk');await expect(p.locator('.askbox')).toHaveCount(0);
  await expect(p.locator('.roll')).toBeInViewport({ratio:.9});
  // Only what was asked is on record.
  await hit(p,'tab:file','file:said');await expect(p.locator('.record .note')).toHaveCount(2);
  // A long page keeps its place while the drawer comes and goes.
  await hit(p,'tab:camera');
  const top=await p.locator('.pane').evaluate(el=>(el.scrollTop=el.scrollHeight,el.scrollTop));
  await hit(p,'talk','talk');expect(await p.locator('.pane').evaluate(el=>el.scrollTop)).toBe(top);
  expect(await count(p,'talk')).toBe(1);expect(errors).toEqual([]);
});
test('two questions settle a doubt that the records raised',async({page:p})=>{
  await begin(p);
  await hit(p,'scan','tab:stamp','choose:admit','ink','stamp');await next(p);await hit(p,'next');
  await hit(p,'scan','tab:file','file:voucher');
  await ask(p,'office');await expect(p.locator('.words p').first()).toContainText(/출장|온도계|창고/);
  await ask(p,'hotel');await expect(p.locator('.words p').first()).toContainText(/정/);
  await hit(p,'tab:pair','pin:voucher','pin:hotel');await expect(p.locator('.reply')).toContainText('정은경');
});

for(const [w,h] of [[375,667],[390,664],[390,844],[393,852],[430,932],[844,390],[852,393]])
  test(`one screen is enough for a ruling at ${w}×${h}`,async({page:p})=>{
    await begin(p,[w,h]);
    await hit(p,'scan','tab:stamp','choose:admit','ink','stamp');await next(p);await hit(p,'next','scan');await both(p);
    for(const part of ['.passport figure:first-child','.passport figure:last-of-type','.facts','.readings','.roll','.bar','nav'])
      await expect(p.locator(part).first(),part).toBeInViewport({ratio:.97});
    expect(await p.locator('.pane').evaluate(el=>el.scrollTop)).toBe(0);
    await sound(p,'desk');
  });

// With guidance on, which takes the most room, and with whatever each passenger has to show.
for(const [w,h,lang] of [[390,664,0],[375,548,1]])for(const day of [1,2,3,4,5,6,7])
  test(`night ${day}: list, readings and first words are never cut at ${w}×${h}`,async({browser})=>{
    // One page for the night; each passenger is put in front of it by its own save.
    const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,baseURL:test.info().project.use.baseURL}), p=await c.newPage();
    await p.goto('./');
    for(const {id} of nights[day-1].roster){
      const save=standing(day,id);
      await p.evaluate(([k,v,o,q])=>{localStorage.setItem(k,JSON.stringify(v));localStorage.setItem(o,JSON.stringify(q));},[slot,save,'inad-night-options-v1',{...quick,lang}]);
      await p.reload();await hit(p,'campaign',...(save.run.events.length?[]:['enter']),'scan');await both(p);
      for(const part of ['.readings','.roll'])await expect(p.locator(part),`${id} ${part}`).toBeInViewport({ratio:.85});
      expect(await p.locator('.roll').evaluate(el=>Math.round(el.getBoundingClientRect().bottom-el.closest('.pane').getBoundingClientRect().bottom)),id+' list').toBeLessThanOrEqual(6);
      expect(await p.locator('.words').evaluate(el=>el.scrollHeight-el.clientHeight),id+' words').toBeLessThanOrEqual(2);
    }
    await c.close();
  });

test('a print is taken again and a photograph too, each beside the first one',async({page:p})=>{
  const save=standing(2,'proxy');
  const errors=await arrive(p,save);
  await hit(p,'scan');await both(p);
  await expect(button(p,'file:finger')).toContainText('다시 등록 필요');
  await hit(p,'file:finger','retake:finger');
  await expect(p.locator('.record .plateview')).toHaveCount(2);await expect(p.locator('.record')).toContainText('열 개 모두 읽힘');
  await expect(button(p,'retake:finger')).toHaveCount(0);
  await hit(p,'file:shot','retake:shot');await expect(p.locator('.record .plateview')).toHaveCount(2);
  const done=await events(p,slot);
  await p.reload();await hit(p,'campaign');await both(p);
  await expect(button(p,'file:finger')).toContainText('등록 완료');
  expect(await events(p,slot)).toEqual(done);expect(errors).toEqual([]);
});
// Someone may still be pressing when a device finishes. The press must count, and so must the reading.
async function holding(p,box,ms){
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();
}
test('a long press through both devices loses neither reading',async({page:p})=>{
  const errors=await begin(p,[390,844],{lang:0,sound:false});
  await hit(p,'scan');await p.evaluate(()=>document.activeElement.blur());
  await holding(p,await p.locator('.passport').boundingBox(),2300);
  await both(p);
  expect((await events(p)).filter(e=>e.type==='enroll').map(e=>e.id)).toEqual(['finger','shot']);
  await hit(p,'tab:stamp','choose:admit','ink','stamp');await next(p);expect(errors).toEqual([]);
});
test('a button pressed while a device finishes still does its work',async({page:p})=>{
  const errors=await begin(p,[390,844],{lang:0,sound:false});
  await hit(p,'scan','tab:file');
  const place=()=>button(p,'file:said').boundingBox(), box=await place();
  await holding(p,box,2300);
  await expect(button(p,'file:said')).toHaveAttribute('aria-pressed','true');
  // The readings have their places in the list from the start; nothing slides under the finger.
  await expect(button(p,'file:shot')).toBeEnabled();expect(await place()).toEqual(box);
  await hit(p,'tab:desk');await both(p);expect(errors).toEqual([]);
});
test('a print nobody can read never blocks the desk, and names another way to check',async({page:p})=>{
  await arrive(p,standing(3,'interp'));
  await hit(p,'scan');await both(p);
  // What could not be read is said as clearly as what could.
  await expect(p.locator('.reading.blank b')).toHaveText('판독 불가');
  const ink=await p.locator('.reading b').evaluateAll(all=>all.map(b=>getComputedStyle(b).color));expect(new Set(ink).size).toBe(1);
  await hit(p,'file:finger','retake:finger');
  await expect(p.locator('.record')).toContainText('대신 확인');await expect(p.locator('.record .plateview')).toHaveCount(2);
  await hit(p,'tab:stamp','choose:admit','ink','stamp');await next(p);
  await hit(p,'next');await expect(button(p,'scan')).toBeVisible();
});

for(const [what,upset] of [
  ['turning the phone',async p=>{await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150);await p.setViewportSize({width:390,height:844});}],
  ['leaving the app',async p=>{for(const value of [true,false]){await p.evaluate(v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));},value);await p.waitForTimeout(150);}}],
  ['closing and reopening the page',async p=>{await p.reload();await hit(p,'begin');}],
  ['opening the questions',async p=>{await hit(p,'talk');}],
  ['going through the tabs',async p=>{await hit(p,'tab:file','tab:camera','tab:pair','tab:desk');}]
])test(what+' in the middle of a registration finishes it once',async({page:p})=>{
  const errors=await begin(p,[390,844],{lang:0,reduced:false,sound:false});
  await hit(p,'scan');
  await expect.poll(()=>count(p,'enroll')).toBe(1);                                      // the print is in, the camera is not
  await upset(p);
  await both(p);
  expect((await events(p)).map(e=>e.type+':'+(e.id||''))).toEqual(expect.arrayContaining(['scan:','enroll:finger','enroll:shot']));
  expect(await count(p,'enroll')).toBe(2);
  await hit(p,'tab:stamp','choose:admit','ink','stamp');await next(p);
  expect(await count(p,'stamp')).toBe(1);expect(errors).toEqual([]);
});

test('the count can change while the ink is opened, and no stamp falls before that is seen',async({page:p})=>{
  // Night five let a second signature stand, so on night six 27B waits behind the couple.
  const lazy=s=>current(s).id==='witness'?stamp(compareAll(investigate(s)),'admit'):best(s);
  await arrive(p,standing(6,'couple',lazy));
  await hit(p,'scan');await both(p);await expect(p.locator('.roll strong')).toHaveText('2명');
  await hit(p,'tab:stamp','choose:admit');await expect(p.locator('.sign')).toContainText('2명이 통과합니다.');
  await hit(p,'ink');
  await expect(p.locator('.turned')).toContainText('3줄');await expect(button(p,'stamp')).toHaveCount(0);
  await expect(p.locator('.rows')).toContainText('27B');await expect(p.locator('.sign')).toContainText('3명이 통과합니다.');
  expect(await count(p,'stamp',slot)).toBe((await events(p,slot)).filter(e=>e.type==='next').length);
  // Coming back later still shows it. The list never shrinks on its own.
  await p.reload();await hit(p,'campaign');await expect(p.locator('.roll strong')).toHaveText('3명');
  await hit(p,'tab:stamp','choose:admit','ink','stamp');await next(p);
  await expect(p.locator('.log span')).toHaveCount(3);
});
test('impatient double taps never decide anything twice',async({page:p})=>{
  const errors=await begin(p);
  const twice=async key=>{await button(p,key).waitFor();await button(p,key).dblclick();};
  await twice('scan');await both(p);
  await twice('tab:stamp');await expect(p.locator('.decision')).toBeVisible();            // not straight back to the desk
  await twice('choose:admit');await twice('ink');
  await expect(button(p,'stamp')).toBeEnabled();expect(await count(p,'stamp')).toBe(0);
  await twice('stamp');await next(p);await twice('next');
  await expect(button(p,'scan')).toBeVisible();
  expect((await events(p)).map(e=>e.index+e.type)).toEqual(['0scan','0enroll','0enroll','0stamp','0next']);
  expect(errors).toEqual([]);
});
test('an ordinary exit plays on the small monitor and can be enlarged',async({page:p})=>{
  const errors=await begin(p,[390,844],{lang:0,reduced:false,sound:false});
  await hit(p,'scan','tab:stamp','choose:admit','ink','stamp');await next(p);await hit(p,'next');
  await hit(p,'scan','tab:stamp','choose:admit','ink');
  const began=Date.now();await hit(p,'stamp');
  await expect(p.locator('.exit .monitor')).toHaveAttribute('data-state','ready');await next(p);
  expect(Date.now()-began).toBeLessThan(6000);
  await expect(p.locator('.log span')).toHaveCount(1);await expect(button(p,'next')).toBeInViewport({ratio:.97});
  await sound(p,'small exit');
  const before=await events(p);
  await hit(p,'wide');await expect(p.locator('.footage .monitor')).toHaveAttribute('data-state','ready');
  await expect(p.locator('.log span')).toHaveCount(1);await hit(p,'again');await next(p);
  expect(await events(p)).toEqual(before);expect(errors).toEqual([]);
});

test('nineteen people on one line are nineteen people at the gate',async({page:p})=>{
  const errors=await arrive(p,standing(7,'nineteen'));
  await hit(p,'scan','tab:stamp','choose:admit');
  await expect(p.locator('.sign b')).toHaveText('19명이 통과합니다.');
  expect(errors).toEqual([]);
});

test('the hardest last ruling can be made without a word all week',async({page:p})=>{
  const mute=s=>outcomes(s,undefined,false)[0].s, save=standing(7,'self',mute,2);
  const {b,target}=outcomes(resume(save),undefined,false).find(o=>o.mode==='split'&&!o.bad).s.events.at(-1);
  expect(save.nights.flatMap(n=>n.events).some(e=>e.type==='talk')).toBe(false);
  const errors=await arrive(p,save,[390,664]);
  await hit(p,'scan','tab:file','file:journal7','file:tape7','tab:pair','pin:journal7','pin:tape7');
  await sound(p,'journal against tape');
  await hit(p,'cite:journal7+tape7','choose:split','seat:'+target);
  if(await button(p,'proof:journal7+tape7').getAttribute('aria-pressed')!=='true')await hit(p,'proof:journal7+tape7');
  await hit(p,'mark:'+b);await sound(p,'the row that does not match');
  await hit(p,'ink','stamp');await next(p);
  expect(await count(p,'talk',slot)).toBe(0);
  await hit(p,'next','final');await expect(p.locator('.coda li').first()).toBeVisible();
  expect(errors).toEqual([]);
});

// Remain playable with no sound or motion and no interview.
for(const level of [0,1,2])test('one conflicting speaker, journal first or last, level '+level,async({page:p})=>{
  const save=standing(7,'self',s=>outcomes(s,undefined,false)[0].s,level);
  const errors=await arrive(p,save,[390,844],{...quick,lang:level%2});
  await hit(p,'scan');await both(p);
  await hit(p,'tab:file','file:journal7','file:tape7','tab:pair');
  for(const pair of [['journal7','tape7'],['tape7','journal7']]){
    await hit(p,...pair.map(k=>'pin:'+k));
    const box=p.locator('.memory');
    await expect(box.locator('section')).toHaveCount(3);
    await expect(box.locator('.off')).toHaveCount(level===0?1:0);
    expect((await box.innerText()).match(/≠/g)?.length||0).toBe(level===2?0:1);
    expect(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
    await hit(p,'unpin');
  }
  expect(errors).toEqual([]);
});
test('a control tip opens a real file and the photo overlay uses the last shot',async({page:p})=>{
  const errors=await arrive(p,standing(2,'umbrella',s=>best(s),2));
  await hit(p,'scan');await both(p);
  await hit(p,'tab:phone','consult');
  await expect(button(p,'consult')).toHaveCount(0);
  expect(await count(p,'look',slot)).toBe(0);
  await hit(p,'file:claim');
  expect(await count(p,'look',slot)).toBe(1);
  await hit(p,'file:shelf','tab:stamp');
  await expect(button(p,'tab:file')).toContainText('+');
  await hit(p,'tab:file','file:shelf','do:grip06','tab:stamp');
  await expect(p.locator('.review-note').first()).toContainText('우산 손잡이');
  await hit(p,'tab:file','file:shot','retake:shot','overlay');
  const slider=p.locator('#sheet input[type=range]');
  await expect(slider).toBeVisible();
  await slider.press('Home');await expect(p.locator('#sheet .lens')).toHaveCSS('opacity','0');
  await slider.press('End');await expect(p.locator('#sheet .lens')).toHaveCSS('opacity','1');
  await hit(p,'close');
  expect(await count(p,'talk',slot)).toBe(0);
  expect(errors).toEqual([]);
});
test('overtime unlocks on completion, resumes separately and plays a fresh reel',async({page:p})=>{
  const errors=listen(p), key='inad-night-overtime-v1';
  const read=k=>p.evaluate(k=>localStorage.getItem(k),k);
  let save=fresh(0);
  while(nextDay(save)<=7)[save]=playNight(save,best);
  await p.setViewportSize({width:390,height:844});await comfort(p,quick);
  await p.goto('./');await expect(button(p,'overtime')).toHaveCount(0);
  await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[slot,save]);
  await p.reload();
  const original=await read(slot);
  await hit(p,'records','overtime','options','level:1','level:0','close','enter');
  const decide=async(...actions)=>{await hit(p,'tab:stamp',...actions,'ink','stamp');await next(p);await hit(p,'next');};
  const readPair=async(a,b)=>hit(p,'tab:file','file:'+a,'file:'+b,'tab:pair','pin:'+a,'pin:'+b);
  const scan=async()=>{await hit(p,'scan');await both(p);};
  await scan();await readPair('seats','tear');
  await decide('choose:split','seat:27B','proof:seats+tear');
  await scan();await hit(p,'tab:file','file:tray','do:wrap');
  await p.reload();await hit(p,'records','overtime');
  await expect(p.locator('.speaker')).toContainText('정재호');
  await decide('choose:admit');
  await scan();await decide('choose:deny');
  await scan();await decide('choose:admit');
  await scan();await decide('choose:admit');
  await scan();await hit(p,'tab:file','file:meter','tab:phone','do:isolate');await decide('choose:admit');
  await scan();await readPair('carboncopy','voices');
  await decide('choose:split','seat:06-B','proof:carboncopy+voices');
  await expect(p.locator('.journal .entry')).toHaveCount(7);
  await expect(p.locator('.journal')).not.toContainText('/ 침투');
  const roll=JSON.parse(await read(key)).roll;
  await hit(p,'leave','overtime','enter','scan');
  expect(JSON.parse(await read(key)).roll).not.toBe(roll);
  expect(await read(slot)).toBe(original);
  expect(errors).toEqual([]);
});
test('a control tip can point straight to a remote camera',async({page:p})=>{
  const errors=await arrive(p,standing(5,'child'));
  await hit(p,'scan');await both(p);
  await hit(p,'tab:phone','consult','feed:f-pillar');
  await expect(p.locator('#stage')).toHaveAttribute('data-panel','camera');
  await expect(p.locator('.monitor.still')).toBeVisible();
  expect((await events(p,slot)).at(-1).id).toBe('pillar');
  expect(errors).toEqual([]);
});

for(const left of [true,false])test('a bag behind the cart follows the previous ruling and seal, left='+left,async({page:p})=>{
  const ruler=s=>current(s).id==='grip'&&left?outcomes(s).find(o=>o.mode==='deny'&&!o.chosen.length).s:best(s);
  const errors=await arrive(p,standing(2,'cleaner',ruler));
  await hit(p,'scan','tab:camera');
  await expect(p.locator('.monitor .thing-bag')).toHaveCount(left?1:0);
  await expect(p.locator('.pane .note').first()).toContainText(left?'남색 가방':'걸레 자국');
  expect(errors).toEqual([]);
});
