import {test,expect} from '@playwright/test';
import {plan,perform,button,hit,comfort,listen,slot} from './helpers/drive.js';
import {initial,step} from '../../src/night/engines/shift.js';
import {carryInto} from '../../src/night/engines/campaign.js';
const week=plan(0);
// The week as it stands when passenger `index` of night `day` steps up.
function before(day,index){
  let s=initial({day,level:0,carry:carryInto(week.save,day)});
  for(const e of week.nights[day-1].events.filter(e=>e.index<index))s=step(s,e);
  return {...week.save,nights:week.save.nights.slice(0,day-1),endings:[],run:{day,level:0,events:s.events}};
}
async function arrive(p,day,index){
  await comfort(p,{lang:0,reduced:true,sound:false});
  await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));},[slot,before(day,index)]);
  await p.goto('./');await hit(p,'campaign',...(index?[]:['enter']),'scan');
}
const face=p=>p.locator('.subject .drawn');

test('only the people at the booth and the next in line are downloaded, once',async({page:p})=>{
  const errors=listen(p), asked=[];
  p.on('request',r=>{const m=/art\/cast\/([\w-]+)\.webp/.exec(r.url());if(m)asked.push(m[1]);});
  await arrive(p,3,4);
  await expect(face(p)).toBeVisible();
  await expect.poll(()=>[...asked].sort()).toEqual(['bokhui','bokhui-walk','boksun','boksun-walk','seoyeong']);
  // Working through the inspection keeps the same drawn face on screen and asks for nothing more.
  const kept=await face(p).elementHandle();
  for(const e of week.nights[2].events.filter(e=>e.index===4&&!['scan','next'].includes(e.type))){
    await perform(p,3,e);
    if(e.type!=='stamp')expect(await kept.evaluate(el=>el.isConnected&&!document.querySelector('.subject .figure'))).toBe(true);
  }
  await button(p,'next').waitFor({timeout:12000});
  expect(asked.length).toBe(5);expect(errors).toEqual([]);
});

test('without pictures the shift still runs on silhouettes, and they fill in when the line is back',async({page:p})=>{
  let down=true;
  await p.route(/art\/cast\//,r=>down?r.abort():r.continue());
  await arrive(p,2,1);
  await expect(p.locator('.subject .figure')).toBeVisible();await expect(face(p)).toHaveCount(0);
  await hit(p,'tab:camera');await expect(p.locator('.walker .figure')).toBeVisible();
  await expect(p.locator('.pane .note').first()).toContainText('가방');
  down=false;
  await hit(p,'tab:desk','tab:camera');await expect(p.locator('.walker .drawn')).toBeVisible();
  await expect(p.locator('.thing .drawn')).toBeVisible();
  await p.reload();await hit(p,'campaign');await expect(face(p)).toBeVisible();
});

test('the clock camera shows a coat or a person, whichever the week made true',async({page:p})=>{
  await arrive(p,7,0);
  await hit(p,'tab:camera','feed:f-clockcam');
  const seen=await p.locator('.monitor.still').evaluate(el=>getComputedStyle(el).backgroundImage), text=await p.locator('.pane').innerText();
  expect(seen).toContain(text.includes('외투가 하나')?'scene/clock.webp':'scene/clock-man.webp');
});

test('three people on the floor camera and one shadow, as the log says',async({page:p})=>{
  await arrive(p,3,3);await hit(p,'tab:camera');
  await expect(p.locator('.pane .note').first()).toContainText('그림자는 가운데 하나뿐');
  await expect(p.locator('.walker')).toHaveCount(3);
  expect(await p.locator('.walker').evaluateAll(all=>all.map(el=>el.hasAttribute('data-shade')))).toEqual([false,true,false]);
});

test('the choir opens its eyes on the second exposure and the original stays on file',async({page:p})=>{
  const errors=listen(p);
  await p.setViewportSize({width:390,height:844});
  await arrive(p,3,3);await hit(p,'tab:file','file:shot','overlay');
  await expect(p.locator('#sheet .lens ellipse')).toHaveCount(6);
  await hit(p,'close','retake:shot','overlay');
  await expect(p.locator('#sheet .lens')).toBeVisible();
  await expect(p.locator('#sheet .lens ellipse')).toHaveCount(0);
  await hit(p,'close');
  await expect(p.locator('.record .plateview').first()).toContainText('셋 다 뜨고 있음');
  await expect(p.locator('.record .plateview').last()).toContainText('셋 다 감고 있음');
  await expect(p.locator('.record .plateview').last().locator('.lens ellipse')).toHaveCount(6);
  expect(errors).toEqual([]);
});
