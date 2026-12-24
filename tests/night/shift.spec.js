import {test,expect} from '@playwright/test';
import {button,hit,ask,press} from './helpers/drive.js';
const slot='inad-night-ep1-v1';
const next=async p=>{await button(p,'next').waitFor({timeout:9000});};
async function shot(p,id){
  if(process.env.NIGHT_SHOTS)await p.screenshot({path:process.env.NIGHT_SHOTS+'/'+p.viewportSize().width+'-'+id+'.png',animations:'disabled'});
}
async function check(p){
  expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(el=>el.offsetWidth>0&&(el.offsetHeight<44||el.offsetWidth<44)).map(b=>b.dataset.do))).toEqual([]);
  expect(await p.evaluate(()=>[...document.querySelectorAll('main,.console,.pane,.booth,.end,.footage,.reader')].filter(el=>el.scrollWidth>el.clientWidth+2).map(b=>b.className))).toEqual([]);
}
async function stamp(p,mode){
  await hit(p,'tab:stamp','choose:'+mode);
  if(mode==='split')await hit(p,'seat:27B','proof:live2+sales');
  await hit(p,'ink','stamp');
  await next(p);
}
async function prepare(page,width,height){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400||!r.url().startsWith('http://127.0.0.1:'))errors.push(r.url())});
  await page.setViewportSize({width,height});
  await page.addInitScript(()=>localStorage.setItem('inad-meta-v54','old save stays'));
  await page.goto('./');
  await expect(button(page,'begin')).toBeVisible();
  return errors;
}
for (const [width,height,en] of [[1440,900,false],[390,844,true]]){
  test('six inspections, journal and rehearsal '+width,async({page:p})=>{
    const errors=await prepare(p,width,height);
    if(en)await hit(p,'options','lang','audio','motion','close');
    await shot(p,'title');await check(p);
    await hit(p,'begin');
    await shot(p,'scan');await check(p);
    await hit(p,'scan');await ask(p,'where');await shot(p,'meeting');
    await stamp(p,'admit');await shot(p,'fax');await expect(p.locator('.memo')).toContainText('+1');
    await hit(p,'next','scan');await ask(p,'hotel');await hit(p,'tab:file','file:guest','pin:guest','file:voucher','pin:voucher');
    await expect(p.locator('.reply')).toBeVisible();
    await ask(p,'room');await stamp(p,'admit');
    // The list on the desk grows while the second device is still working. The printed slip does not.
    await hit(p,'next','scan');await expect(p.locator('.roll')).not.toContainText('27B');
    await expect(p.locator('.roll')).toContainText('27B');
    await ask(p,'seat');await hit(p,'tab:camera','tab:file','file:paper');
    await expect(p.locator('.slip')).not.toContainText('27B');
    await hit(p,'file:sales','pin:sales','file:live2');
    await expect(p.locator('.record')).toContainText('27B');
    await hit(p,'pin:live2');await shot(p,'pair');await check(p);
    await stamp(p,'split');await shot(p,'pass');await expect(p.locator('.log span')).toHaveCount(1);
    await expect(p.locator('.monitor time')).toContainText('01:42:36');
    await p.reload();await hit(p,'begin');await next(p);await expect(p.locator('.log span')).toHaveCount(1);
    await hit(p,'next','scan');await ask(p,'year');await hit(p,'tab:file','file:civil');await ask(p,'old');
    await stamp(p,'hold');
    await hit(p,'next','scan');await ask(p,'meeting');await hit(p,'tab:file','file:familyFile');
    await expect(p.locator('.record')).toContainText(en?'eggs':'달걀');
    await stamp(p,'admit');
    await hit(p,'next','scan');await ask(p,'when');await hit(p,'tab:file','file:timeline','pin:timeline','file:said','pin:when');
    await shot(p,'copy');await expect(p.locator('.reply')).toContainText(en?'seventeen':'십칠');
    await stamp(p,'deny');await hit(p,'next');await shot(p,'ending');
    await hit(p,'report');await expect(p.locator('.entry')).toHaveCount(6);
    await expect(p.locator('h1')).toContainText(en?'First light':'날이 밝는다');
    await shot(p,'journal');await check(p);
    const before=await p.evaluate(k=>localStorage.getItem(k),slot);
    await hit(p,'trial:2','scan');await ask(p,'visit');
    await stamp(p,'admit');await expect(p.locator('.log span')).toHaveCount(2);
    await shot(p,'double');await expect(p.locator('.monitor time')).toContainText('01:42:38');
    await hit(p,'next','back');
    expect(await p.evaluate(k=>localStorage.getItem(k),slot)).toEqual(before);
    expect(await p.evaluate(()=>localStorage.getItem('inad-meta-v54'))).toBe('old save stays');
    expect(errors).toEqual([]);
  });
}
for(const [width,height] of [[320,568],[768,1024],[1024,768],[844,390]])test('touch targets and checkpoint '+width,async({page:p})=>{
  const errors=await prepare(p,width,height);
  await hit(p,'audio','begin');await check(p);await shot(p,'desk');
  await hit(p,'scan');await ask(p,'where');await check(p);await hit(p,'tab:file','file:sales');
  await check(p);await shot(p,'ledger');
  await p.reload();await hit(p,'begin','tab:pair');
  await expect(p.locator('.pick')).toHaveCount(5);               // slip, print, photograph, one answer, one file
  await hit(p,'tab:camera');await check(p);await shot(p,'monitor');
  await hit(p,'tab:stamp','choose:admit','ink','undo');
  await expect(button(p,'stamp')).toHaveCount(0);
  await check(p);expect(errors).toEqual([]);
});
test('future and broken slots remain byte-for-byte; keyboard and Escape',async({page:p})=>{
  await prepare(p,390,844);
  for (const data of ['{','{"version":8,"events":[]}']){
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,data]);await p.reload();
    await button(p,'begin').press('Enter');await expect(p.locator('dialog')).toBeVisible();
    await p.keyboard.press('Escape');await button(p,'scan').press('Enter');
    await button(p,'talk').press('Enter');await button(p,'more').press('Enter');
    await expect(button(p,'ask:where')).toBeVisible();
    expect(await p.evaluate(k=>localStorage.getItem(k),slot)).toBe(data);
  }
});
test('write failure keeps a playable session',async({page:p})=>{
  await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('quota')}});
  await p.goto('./');await hit(p,'begin','close','scan');await ask(p,'where');
  await expect(button(p,'saveInfo')).toBeVisible();
  await stamp(p,'admit');
});


for (const mode of ['admit','deny'])test('consequence of blanket '+mode,async({page:p})=>{
  const errors=await prepare(p,390,844);
  await hit(p,'options','motion','audio','close','begin');
  for (const id of ['where','office','seat','bus','meeting','when']){
    await hit(p,'scan');await ask(p,id);
    if(id==='meeting'){
      await hit(p,'tab:file');
      await expect(button(p,mode==='deny'?'file:live2':'file:live')).toBeVisible();
    }
    await stamp(p,mode);
    await hit(p,'next');
  }
  await expect(p.locator('.epilogue.inside')).toBeVisible(); // a second denial sends the parasite to the next gate
  await shot(p,'intrusion');await hit(p,'report');
  await expect(p.locator('.entry')).toHaveCount(6);
  await expect(p.locator('.journal')).toContainText('침투');
  expect(errors).toEqual([]);
});
test('collateral ending, repeated taps and remote escort',async({page:p})=>{
  const errors=await prepare(p,1440,900);
  await hit(p,'options','motion','audio','close','begin');
  for(const [id,mode] of [['where','hold'],['office','admit'],['seat','split'],['bus','hold'],['meeting','admit'],['when','deny']]){
    await hit(p,'scan');await ask(p,id);
    if(id==='seat')await hit(p,'tab:file','file:sales','pin:sales','file:live2','pin:live2');
    if(id==='bus'){
      await hit(p,'tab:stamp');
      await expect(button(p,'choose:hold')).toBeDisabled();
      await hit(p,'tab:file','file:civil');await ask(p,'old');
    }
    if(id==='where'){
      await hit(p,'tab:stamp','choose:hold');
      await button(p,'ink').dblclick();
      await expect(button(p,'stamp')).toBeVisible();
      await hit(p,'stamp');await next(p);
    }else await stamp(p,mode);
    if(id==='bus')await expect(p.locator('.echo')).toContainText('인계선');
    await hit(p,'next');
  }
  await expect(p.locator('.epilogue.cost')).toBeVisible();
  await shot(p,'cost');await hit(p,'report');
  await expect(p.locator('.journal')).toContainText('오명수');
  await expect(p.locator('.entry')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test.describe('touch and sound',()=>{
  test.use({hasTouch:true,viewport:{width:390,height:844}});
  test('ink and stamp accept consecutive taps; resume is silent until replay',async({page:p})=>{
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      window.sounds={gate:0,rooms:[]};
      const original=AudioParam.prototype.setValueAtTime;
      AudioParam.prototype.setValueAtTime=function(...args){
        if(args[0]===970)window.sounds.gate++;
        return original.apply(this,args);
      };
      const start=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(!window.sounds.rooms.includes(this))window.sounds.rooms.push(this);
        return start.call(this);
      };
    });
    await p.goto('./');
    const tap=async(...keys)=>{for(const k of keys)await press(p,k,'tap');};
    const cues=()=>p.evaluate(()=>[window.sounds.gate,window.sounds.rooms.length]);
    const visibility=hidden=>p.evaluate(value=>{
      Object.defineProperty(document,'hidden',{value,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    },hidden);
    await visibility(true);await visibility(false);
    expect(await cues()).toEqual([0,0]);
    await tap('begin','scan','talk','more','ask:where','tab:stamp','choose:admit','ink','stamp');
    await next(p);
    expect(await cues()).toEqual([1,1]);
    await visibility(true);
    expect(await p.evaluate(()=>window.sounds.rooms.every(a=>a.paused))).toBe(true);
    await visibility(false);await tap('options','home','begin');await next(p);
    expect(await cues()).toEqual([1,1]);
    await p.reload();await tap('begin');await next(p);
    expect(await cues()).toEqual([0,1]);
    await tap('again');await next(p);
    expect(await cues()).toEqual([1,1]);
    await expect(p.locator('.log span')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});

test('short Safari viewport keeps the stamp legible and exit controls on screen after rotation',async({browser,browserName,baseURL})=>{
  const p=await browser.newPage({baseURL,viewport:{width:390,height:664},hasTouch:true,
    ...(browserName==='webkit'?{isMobile:true}:{})});
  try{
    await p.goto('./');
    const tap=async(...keys)=>{for(const k of keys)await press(p,k,'tap');};
    const gold=await button(p,'campaign').evaluate(el=>getComputedStyle(el).backgroundImage);
    await tap('audio','begin','scan','talk','more','ask:where','tab:stamp','choose:admit','ink');
    const stamp=button(p,'stamp');
    await expect(stamp).toBeEnabled();
    await expect(stamp).toBeInViewport({ratio:0.98});
    expect(await stamp.evaluate(el=>getComputedStyle(el).backgroundImage)).toBe(gold);
    await p.setViewportSize({width:430,height:750});
    await expect(stamp).toBeInViewport({ratio:0.98});
    await p.setViewportSize({width:750,height:342});
    await expect(stamp).toBeInViewport({ratio:0.98});
    await expect(button(p,'undo')).toBeInViewport({ratio:0.98});
    await tap('stamp');await next(p);
    await expect(button(p,'next')).toBeInViewport({ratio:0.98});
    await shot(p,'rotated');
    await tap('next');await expect(button(p,'scan')).toBeVisible();
  }finally{await p.close()}
});

test('cold camera starts loading on entry and waits for both images before the first signal',async({page:p})=>{
  const requested=new Set();
  let release;
  const delay=new Promise(resolve=>{release=resolve});
  await p.route('**/art/{gate,walk}.webp',async route=>{
    requested.add(route.request().url().split('/').pop());
    await delay;
    await route.continue();
  });
  try{
    await p.goto('./',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>requested.size).toBe(2);
    await hit(p,'audio','begin','scan');
    const scene=await p.locator('.hall').elementHandle();
    await ask(p,'where');await hit(p,'tab:stamp','choose:admit','ink','stamp');
    expect(await scene.evaluate(el=>el.isConnected)).toBe(true);
    const monitor=p.locator('.monitor');
    await expect(monitor).toHaveAttribute('data-state','pending');
    expect(await p.locator('.log span').count()).toBe(0);
    release();
    await expect(monitor).toHaveAttribute('data-state','ready');
    const background=await monitor.locator('.gate-image').elementHandle();
    await next(p);
    expect(await background.evaluate(el=>el.isConnected&&el.naturalWidth>0)).toBe(true);
    expect(await monitor.locator('.walk-image').evaluate(el=>el.naturalWidth>0)).toBe(true);
    await expect(p.locator('.log span')).toHaveCount(1);
  }finally{release()}
});

test('a damaged feed still gives the log, and replay reconnects without a second ruling',async({page:p})=>{
  await p.route('**/art/gate.webp*',route=>route.fulfill({contentType:'image/webp',body:'bad'}));
  await p.goto('./');
  await hit(p,'options','audio','motion','close','begin','scan');await ask(p,'where');
  await stamp(p,'admit');
  await expect(p.locator('.feed-status')).toContainText('센서');
  const state=await p.evaluate(k=>localStorage.getItem(k),slot);
  await p.unroute('**/art/gate.webp*');
  await hit(p,'again');await next(p);
  await expect(p.locator('.monitor')).toHaveAttribute('data-state','ready');
  expect(await p.evaluate(k=>localStorage.getItem(k),slot)).toBe(state);
  await hit(p,'next');
  await expect(button(p,'scan')).toBeVisible();
});
