import {test,expect} from '@playwright/test';
import {plan,perform,button,hit} from './helpers/drive.js';
const slot='inad-night-campaign-v1', options='inad-night-options-v1';
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
const shot=async(p,id)=>{if(process.env.NIGHT_SHOTS)await p.screenshot({path:process.env.NIGHT_SHOTS+'/week-'+p.viewportSize().width+'-'+id+'.png'});};
function listen(p){
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  p.on('response',r=>{if(r.status()>=400||!r.url().startsWith('http://127.0.0.1:'))errors.push(r.url());});
  return errors;
}
// Nothing may spill sideways, shrink under a fingertip, or sit under something else.
async function sound(p,where){
  const bad=await p.evaluate(()=>{
    const out=[];
    if(document.documentElement.scrollWidth>innerWidth)out.push('page is wider than the screen');
    for(const el of document.querySelectorAll('main,.console,.pane,.booth,.end,.footage,.reader,.sheet,nav,.bar'))
      if(el.scrollWidth>el.clientWidth+2)out.push(el.className+' overflows');
    for(const b of document.querySelectorAll('button')){
      if(!b.offsetWidth)continue;
      const r=b.getBoundingClientRect();
      if(r.width<43.5||r.height<43.5)out.push('small '+b.dataset.do);
      if(b.closest('nav,.bar,header')&&!document.querySelector('dialog[open]')){
        const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(!b.contains(top))out.push(b.dataset.do+' is covered by '+top?.className);
        if(b.scrollWidth>b.clientWidth+1)out.push('label cut: '+b.dataset.do);
      }
    }
    return out;
  });
  expect(bad,where).toEqual([]);
}
// Only the comfort settings are chosen up front. The save itself is always earned by playing.
const comfort=(p,set)=>p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));},[options,set]);

test('all seven nights, 48 inspections, by clicking alone',async({page:p})=>{
  test.setTimeout(540000);
  const errors=listen(p), week=plan(0,undefined,[2]);
  await p.setViewportSize({width:390,height:844});
  await comfort(p,{lang:0,reduced:true,sound:false});
  await p.goto('./');
  expect(await p.evaluate(k=>localStorage.getItem(k),slot)).toBeNull();
  await hit(p,'campaign');
  let stamps=0;
  for(const night of week.nights){
    await button(p,'enter').waitFor({timeout:10000});await sound(p,night.day+' opening');
    await hit(p,'enter');
    for(const e of night.events){
      await perform(p,night.day,e);
      if(e.type==='scan')await sound(p,`night ${night.day}, passenger ${e.index+1}`);
      if(e.type==='stamp'){stamps++;await button(p,'next').waitFor({timeout:12000});await sound(p,`night ${night.day}, exit ${e.index+1}`);}
      // Come back to the page in the middle of every night, right after a stamp.
      if(e.type==='stamp'&&e.index===2){
        const before=await read(p);
        await p.reload();
        await expect(button(p,'campaign')).toContainText(night.day+'일차 이어하기');
        await hit(p,'campaign');await button(p,'next').waitFor({timeout:12000});
        expect(await read(p)).toEqual(before);
      }
    }
    if(night.day<7){
      await button(p,'tomorrow').waitFor();await sound(p,night.day+' closing');
      const saved=await read(p);
      expect(saved.nights.length).toBe(night.day);
      expect(saved.nights.at(-1).out.flags).toEqual(week.save.nights[night.day-1].out.flags);
      await hit(p,'tomorrow');
    }
  }
  expect(stamps).toBe(48);
  await expect(p.locator('h1')).toContainText('교대 완료');await shot(p,'ending');
  await hit(p,'final');await expect(p.locator('.coda li').first()).toBeVisible();
  await hit(p,'journal');await expect(p.locator('.entry')).toHaveCount(8);
  await p.reload();await expect(button(p,'records')).toContainText('근무 기록 보기');
  expect((await read(p)).endings).toEqual(['shift']);
  expect(errors).toEqual([]);
});

test('records, practice, redo and restore never lose the main record',async({page:p})=>{
  const errors=listen(p), week=plan(0);
  await p.setViewportSize({width:375,height:667});
  await comfort(p,{lang:0,reduced:true,sound:false});
  await p.goto('./');await hit(p,'campaign','enter');
  for(const e of week.nights[0].events)await perform(p,1,e);
  await button(p,'tomorrow').waitFor();
  const done=await read(p);
  await hit(p,'journal');await expect(p.locator('.entry')).toHaveCount(6);await sound(p,'journal');
  await p.locator('.entry summary').nth(2).click();await expect(p.locator('.entry details[open]')).toContainText('사건의 전말');
  await hit(p,'trial:0','scan','ask:where','tab:stamp','choose:deny');
  // A practice inspection follows the same rules but is never written down.
  if(await button(p,'tab:pair').count())await hit(p,'undo');
  await hit(p,'choose:admit','ink','stamp');await button(p,'next').waitFor({timeout:12000});
  await hit(p,'next','back','leave');
  expect(await read(p)).toEqual(done);
  await hit(p,'home','records');await expect(p.locator('.found li')).toHaveCount(6);
  await expect(p.locator('.found')).not.toContainText('교대 완료');           // unseen endings stay unnamed
  await expect(p.locator('.records')).not.toContainText('수하물 기생체');      // so do things not met yet
  await expect(p.locator('.records')).toContainText('빈자리 동반자');
  await sound(p,'records');
  await hit(p,'redo:1');await expect(p.locator('dialog')).toContainText('보관');
  await hit(p,'redoNow:1','enter');expect((await read(p)).nights).toEqual([]);
  await hit(p,'options','home');
  await hit(p,'campaign','options','home');
  // The short episode has its own slot throughout.
  expect(await p.evaluate(()=>localStorage.getItem('inad-night-ep1-v1'))).toBeNull();
  await p.reload();
  await hit(p,'records','restore','restoreNow');
  expect((await read(p)).nights).toEqual(done.nights);
  expect(errors).toEqual([]);
});

test('difficulty changes only from the next passenger; finished rulings stay',async({page:p})=>{
  const errors=listen(p);
  await p.setViewportSize({width:1280,height:800});
  await comfort(p,{lang:1,reduced:true,sound:false});
  await p.goto('./');await hit(p,'campaign','enter','scan');
  await expect(p.locator('.hint')).toBeVisible();
  await hit(p,'options','level:2');
  await expect(p.locator('.soon')).toContainText('next passenger');
  await hit(p,'close','ask:where');await expect(p.locator('.hint')).toBeVisible();
  await hit(p,'tab:stamp','choose:deny');
  await expect(button(p,'ink')).toHaveCount(1);                              // no citation asked at the first level
  await hit(p,'ink','stamp');await button(p,'next').waitFor({timeout:12000});await hit(p,'next','scan');
  await expect(p.locator('.hint')).toHaveCount(0);
  await hit(p,'ask:hotel','tab:stamp','choose:deny');
  await expect(button(p,'ink')).toHaveCount(0);                              // now it is
  await expect(p.locator('.decision')).toContainText('two different sources');
  const save=await read(p);
  expect(save.level).toBe(2);expect(save.run.level).toBe(0);
  expect(errors).toEqual([]);
});

test('a finished short episode can continue into night two, and only with what it really recorded',async({page:p})=>{
  const errors=listen(p);
  await p.setViewportSize({width:390,height:844});
  await comfort(p,{lang:0,reduced:true,sound:false});
  await p.goto('./');await hit(p,'begin');
  for(const id of ['where','office','seat','bus','meeting','when']){
    await hit(p,'scan','ask:'+id,'tab:stamp','choose:admit','ink','stamp');
    await button(p,'next').waitFor({timeout:12000});await hit(p,'next');
  }
  await hit(p,'report','home');
  const episode=await p.evaluate(()=>localStorage.getItem('inad-night-ep1-v1'));
  await expect(button(p,'campaign')).toContainText('첫 근무 시작');
  await hit(p,'adopt','adoptNow');await button(p,'enter').waitFor({timeout:10000});
  await expect(p.locator('.sheet')).toContainText('2일차');
  const save=await read(p);
  expect(save.nights.length).toBe(1);
  expect(Object.keys(save.nights[0].out.past)).toHaveLength(6);
  expect(save.nights[0].out.past.father.asked).toHaveLength(1);
  expect(await p.evaluate(()=>localStorage.getItem('inad-night-ep1-v1'))).toBe(episode);
  expect(errors).toEqual([]);
});

test('a night that fails to download can be retried or left, and nothing is lost',async({page:p})=>{
  await p.setViewportSize({width:390,height:844});
  await comfort(p,{lang:0,reduced:true,sound:false});
  let block=true;
  await p.route(/night-?1[.\w]*\.js/,r=>block?r.abort():r.continue());
  await p.goto('./');await hit(p,'campaign');
  await expect(button(p,'retry')).toBeVisible();await sound(p,'failed download');
  await hit(p,'home');await expect(button(p,'begin')).toBeVisible();
  await hit(p,'campaign');await button(p,'retry').waitFor();
  block=false;
  await hit(p,'retry');await button(p,'enter').waitFor({timeout:10000});
  await hit(p,'enter','scan');await expect(button(p,'ask:where')).toBeVisible();
});

test('unreadable, newer and foreign saves are left alone',async({page:p})=>{
  await comfort(p,{lang:0,reduced:true,sound:false});
  await p.goto('./');
  for(const data of ['{','{"version":9}','{"version":1,"content":1,"level":0,"nights":[{"day":4}],"run":null}']){
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,data]);await p.reload();
    await hit(p,'campaign');await expect(p.locator('dialog')).toContainText('저장');
    await hit(p,'close');await button(p,'enter').click();await hit(p,'scan','ask:where');
    await expect(button(p,'saveInfo')).toBeVisible();
    expect(await p.evaluate(k=>localStorage.getItem(k),slot)).toBe(data);
  }
});
test('a second tab cannot be overwritten by the first',async({context})=>{
  const a=await context.newPage();await comfort(a,{lang:0,reduced:true,sound:false});
  await a.goto('./');await hit(a,'campaign','enter','scan','ask:where');
  const b=await context.newPage();await b.goto('./');await hit(b,'campaign','ask:errand');
  const saved=await b.evaluate(k=>localStorage.getItem(k),slot);
  await hit(a,'tab:file','file:sales');await expect(button(a,'saveInfo')).toBeVisible();
  expect(await a.evaluate(k=>localStorage.getItem(k),slot)).toBe(saved);
});
