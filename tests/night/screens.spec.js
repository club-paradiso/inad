import {test,expect} from '@playwright/test';
import {plan,perform,button,hit,ask,sound,comfort,listen,slot} from './helpers/drive.js';
import {carryInto} from '../../src/night/engines/campaign.js';
import {initial,step} from '../../src/night/engines/shift.js';
// Layout checks start from saves worked out by the engine. The played-through week lives in campaign.spec.js.
const weeks=new Map();
const week=level=>weeks.get(level)||weeks.set(level,plan(level,undefined,[1,2,3,4,5,6,7])).get(level);
// The save as it stands just before passenger `index` of night `day` hands over the passport.
function before(level,day,index,upTo=e=>e.index<index){
  const {save,nights}=week(level);
  const events=nights[day-1].events.filter(upTo);
  let s=initial({day,level,carry:carryInto(save,day)});
  for(const e of events)s=step(s,e);
  return {...save,nights:save.nights.slice(0,day-1),endings:[],run:{day,level,events:s.events}};
}
const seed=(p,save,set)=>p.evaluate(([k,v,o,w])=>{localStorage.setItem(k,JSON.stringify(v));localStorage.setItem(o,JSON.stringify(w));},
  [slot,save,'inad-night-options-v1',set]);
const sizes=[[320,568],[375,548],[375,667],[390,664],[390,844],[393,659],[393,852],[430,740],[430,932],[568,320],[667,375],[750,342],[844,390],[852,393],[768,1024],[1366,768]];
for(const [i,[width,height]] of sizes.entries())for(const lang of [0,1])test(`every screen fits ${width}×${height} ${lang?'EN':'KO'}`,async({page:p})=>{
  const errors=listen(p), level=(i+lang)%3, large=i%2===lang;
  await p.setViewportSize({width,height});await p.goto('./');
  await seed(p,before(level,2,1),{lang,reduced:true,sound:false,level,large,contrast:i%4===3});
  await p.reload();await sound(p,'title');
  await hit(p,'campaign');await sound(p,'reader');
  await hit(p,'scan');await sound(p,'registering');
  await expect(p.locator('.reading:is(button):enabled')).toHaveCount(2);await sound(p,'desk');
  await hit(p,'talk');await sound(p,'three questions');
  if(await button(p,'more').count()){await hit(p,'more');await sound(p,'every question');}
  await hit(p,'talk');
  await expect(p.locator('nav [data-do="tab:phone"]')).toHaveClass(/calling/);
  await hit(p,'tab:phone');await sound(p,'ringing');
  await hit(p,'pick:baeCall');await sound(p,'on the line');
  await p.locator('[data-do^="say:"]:visible').first().click();await sound(p,'after the call');
  for(const e of week(level).nights[1].events.filter(e=>e.index===1&&!['scan','pick','reply','next'].includes(e.type))){
    if(e.type==='stamp'){
      await hit(p,'tab:stamp');
      for(const mode of ['deny','hold','admit',e.mode])if(await button(p,'choose:'+mode).isEnabled()){
        await hit(p,'choose:'+mode);await sound(p,'decision '+mode);
      }
      // The committing button has to be reachable with its whole face showing.
      if(e.target)await hit(p,'seat:'+e.target);
      if(e.proof)await hit(p,'proof:'+e.proof);
      await hit(p,'ink');
      await button(p,'stamp').scrollIntoViewIfNeeded();
      await expect(button(p,'stamp')).toBeInViewport({ratio:0.95});
      await sound(p,'inked');await hit(p,'stamp');
    }else{await perform(p,2,e);if(e.type!=='talk')await sound(p,e.type+' '+e.id);}
  }
  await button(p,'next').waitFor({timeout:12000});await sound(p,'exit');
  await button(p,'next').scrollIntoViewIfNeeded();await expect(button(p,'next')).toBeInViewport({ratio:0.95});
  await hit(p,'options');await sound(p,'options');await hit(p,'close','guide');await sound(p,'handover notes');
  // The last inspection and the morning after.
  await seed(p,before(level,7,7,e=>e.index<7||!['stamp','next'].includes(e.type)),{lang,reduced:true,sound:false,level,large,contrast:i%4===3});
  await p.reload();await hit(p,'campaign','tab:pair');await sound(p,'last comparison');
  const end=week(level).nights[6].events.find(e=>e.index===7&&e.type==='stamp');
  await perform(p,7,end);await button(p,'next').waitFor({timeout:12000});await sound(p,'last exit');
  await hit(p,'next');await sound(p,'ending');await hit(p,'final');await sound(p,'coda');
  await hit(p,'journal');await sound(p,'journal');await hit(p,'home','records');await sound(p,'records');
  expect(errors).toEqual([]);
});
