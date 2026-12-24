import {test,expect} from '@playwright/test';
import {plan,perform,button,hit,listen,slot} from './helpers/drive.js';
import {carryInto} from '../../src/night/engines/campaign.js';
import {initial,step} from '../../src/night/engines/shift.js';
// The exit camera under bad conditions, on nights with drawn-in passengers and moving luggage.
const {save,nights}=plan(0);
function standing(day,index){
  const events=nights[day-1].events.filter(e=>e.index<index);
  let s=initial({day,level:0,carry:carryInto(save,day)});
  for(const e of events)s=step(s,e);
  return {...save,nights:save.nights.slice(0,day-1),endings:[],run:{day,level:0,events:s.events}};
}
async function start(p,day,index,set={}){
  await p.setViewportSize({width:390,height:844});
  await p.addInitScript(([k,v,o])=>{if(!localStorage.getItem(k)){localStorage.setItem(k,JSON.stringify(v));
    localStorage.setItem('inad-night-options-v1',JSON.stringify(o));}},[slot,standing(day,index),{lang:0,reduced:false,sound:false,...set}]);
  await p.goto('./',{waitUntil:'domcontentloaded'});await hit(p,'campaign');
}
async function rule(p,day,index){
  for(const e of nights[day-1].events.filter(e=>e.index===index&&e.type!=='next'))await perform(p,day,e);
}
const done=p=>button(p,'next').waitFor({timeout:12000});
const stamps=async p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).run.events.filter(e=>e.type==='stamp').length,slot);

for(const slow of [['gate','walk'],['gate'],['walk']])test('3.6 seconds late: '+slow.join(' and '),async({page:p})=>{
  const errors=listen(p);
  await p.route(/\/art\/(gate|walk)\.webp/,async r=>{
    if(slow.some(n=>r.request().url().includes(n)))await new Promise(ok=>setTimeout(ok,3600));
    await r.continue().catch(()=>{});
  });
  await start(p,2,1);await rule(p,2,1);
  const monitor=p.locator('.monitor');
  await done(p);
  // Whether the picture made it or not, one ruling is written and the log is readable.
  expect(['ready','failed']).toContain(await monitor.getAttribute('data-state'));
  await expect(p.locator('.log span')).toHaveCount(1);
  expect(await stamps(p)).toBe(2);
  await hit(p,'next');await expect(button(p,'scan')).toBeVisible();
  expect(errors).toEqual([]);
});
test('no answer from the camera falls back to the sensor log in about three seconds',async({page:p})=>{
  await p.route(/\/art\/(gate|walk)\.webp/,()=>{});
  await start(p,2,1);await rule(p,2,1);
  const began=Date.now();
  await expect(p.locator('.feed-status')).toContainText('센서',{timeout:6000});
  expect(Date.now()-began).toBeLessThan(4500);
  await done(p);await expect(p.locator('.log span')).toHaveCount(1);
  await hit(p,'next');await expect(button(p,'scan')).toBeVisible();
});
test('a corrupt picture, then replay, then the next passenger',async({page:p})=>{
  await p.route(/\/art\/walk\.webp/,r=>r.fulfill({contentType:'image/webp',body:'bad'}));
  await start(p,2,1);await rule(p,2,1);
  await expect(p.locator('.feed-status')).toContainText('센서');await done(p);
  await p.unroute(/\/art\/walk\.webp/);
  await hit(p,'again');await done(p);
  await expect(p.locator('.monitor')).toHaveAttribute('data-state','ready');
  expect(await stamps(p)).toBe(2);
  await hit(p,'next','scan');await expect(p.locator('.speaker')).toContainText('조영배');
});
test('hiding the tab or refreshing in the middle of the footage never repeats the ruling',async({page:p})=>{
  await start(p,2,1);await rule(p,2,1);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  await p.waitForTimeout(700);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  expect(await stamps(p)).toBe(2);
  await p.reload();await hit(p,'campaign');await done(p);
  expect(await stamps(p)).toBe(2);
  await expect(p.locator('.log span')).toHaveCount(1);
  await hit(p,'again');await p.waitForTimeout(500);await p.reload();await hit(p,'campaign');await done(p);
  expect(await stamps(p)).toBe(2);
});
test('switching channels quickly keeps one picture, one set of controls and no errors',async({page:p})=>{
  const errors=listen(p);
  await start(p,3,4);await hit(p,'scan','tab:camera');
  const feeds=await p.locator('[data-do^="feed:"]').evaluateAll(b=>b.map(x=>x.dataset.do));
  expect(feeds.length).toBeGreaterThan(3);
  for(let i=0;i<24;i++)await p.locator(`[data-do="${feeds[i%feeds.length]}"]`).first().evaluate(b=>b.click());
  await hit(p,feeds[0]);
  await expect(p.locator('.monitor')).toHaveCount(1);
  await expect(p.locator('.monitor')).toHaveAttribute('data-state','ready');
  await expect(p.locator('.monitor .gate-image')).toHaveCount(1);
  for(const tab of ['tab:file','tab:camera','tab:desk','tab:camera'])await hit(p,tab);
  await expect(p.locator('.monitor .gate-image')).toHaveCount(1);
  expect(errors).toEqual([]);
});
test('the hall behind the desk is built once per passenger, not once per tap',async({page:p})=>{
  await start(p,2,1,{reduced:true});
  // Count from the moment the passenger is standing there, however slowly the night arrived.
  await expect(button(p,'scan')).toBeVisible();
  await p.evaluate(()=>{window.built=0;new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)
    if(n.nodeType===1&&(n.matches('.hall')||n.querySelector('.hall')))window.built++;}).observe(document.querySelector('#stage'),{childList:true,subtree:true});});
  await rule(p,2,1);await done(p);
  // One when the passport goes through, one for the exit monitor.
  expect(await p.evaluate(()=>window.built)).toBeLessThanOrEqual(2);
});
for(const cpu of [1,6])test('last night: every passenger walks out on camera'+(cpu>1?' on a slow phone':''),async({page:p,browserName})=>{
  // Only Chromium can be slowed down. The other engines simply play it again at full speed.
  if(cpu>1&&browserName==='chromium')await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:cpu});
  await start(p,7,6);await rule(p,7,6);await done(p);
  await hit(p,'next');await rule(p,7,7);
  const walkers=p.locator('.walker');
  await expect(walkers).toHaveCount(1);
  // Someone is really drawn there: a figure or a sheet, never an empty box.
  expect(await walkers.first().evaluate(w=>w.childElementCount)).toBeGreaterThan(0);
  await done(p);await expect(p.locator('.log span')).toHaveCount(1);
  await hit(p,'next');await expect(p.locator('h1')).toContainText('교대 완료');
});
