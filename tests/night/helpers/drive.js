// Plays the week in a real page. The plan is worked out by the automatic officers in Node; the page
// only ever receives clicks on the buttons a player sees.
import {expect} from '@playwright/test';
import {nights} from './nights.js';
import {playNight,endgame} from './players.js';
import {replay} from '../../../src/night/engines/shift.js';
import {fresh,nextDay,closeNight,finale,carryInto} from '../../../src/night/engines/campaign.js';

export const button=(p,k)=>p.locator('[data-do="'+k+'"]:visible').last();
// The page ignores a second tap on the same spot within 300 ms when another button has moved in there.
// A person looks first; this waits just as long, and only in that case.
const lately=new WeakMap();
export async function press(p,key,how='click'){
  const b=button(p,key);
  // The desk may redraw itself between the two questions, so ask again if the button has just moved.
  let box=null;
  for(let i=0;i<5&&!box;i++){await b.waitFor({timeout:9000});await b.scrollIntoViewIfNeeded().catch(()=>{});box=await b.boundingBox();}
  const was=lately.get(p), x=box.x+box.width/2, y=box.y+box.height/2;
  if(was&&was.key!==key&&Math.hypot(x-was.x,y-was.y)<20)await p.waitForTimeout(Math.max(0,330-(Date.now()-was.at)));
  await b[how]({timeout:9000});
  lately.set(p,{key,x,y,at:Date.now()});
}
export const hit=async(p,...keys)=>{for(const k of keys)await press(p,k);};
// Questions wait in a drawer: three everyday ones first, the rest one tap further.
export const ask=async(p,...ids)=>{for(const id of ids){
  if(!await p.locator('.askbox').count())await hit(p,'talk');
  if(!await button(p,'ask:'+id).count())await hit(p,'more');
  await hit(p,'ask:'+id);
}};
const outcome=s=>JSON.stringify([s.flags,s.history.map(r=>[r.mode,r.target,r.harm,r.breach,r.exits])]);

// Drop every step that does not change what the night leads to, so a run takes minutes, not an hour.
export function shorten(save,n,all=false){
  const start={day:n.day,level:n.level,carry:carryInto(save,n.day)};
  // The phone joins the desk once the passport is through, so calls are taken after the scan.
  const early=e=>e.type==='pick'||e.type==='reply';
  let events=n.events.flatMap((e,i,all)=>{
    if(e.type==='scan')return [e,...all.filter(x=>x.index===e.index&&early(x))];
    return early(e)?[]:[e];
  });
  const goal=outcome(replay(events,start));
  if(all)return events;
  for(let i=events.length-1;i>=0;i--){
    if(['scan','enroll','stamp','next'].includes(events[i].type))continue;
    // Performing a deed opens its document. A side feed also opens the main
    // camera. These inspections affect the next night's audit and double.
    const e=events[i], c=nights[n.day-1].roster[e.index];
    if(e.type==='look'&&events.some(x=>x.index===e.index&&(
      (x.type==='do'&&c.acts.find(a=>a.id===x.id).on===e.id)||
      (e.id.startsWith('cam')&&x.type==='look'&&c.files.some(f=>f.id===x.id&&f.feed))
    )))continue;
    const less=events.filter((_,k)=>k!==i), s=replay(less,start);
    if(s?.phase==='end'&&outcome(s)===goal)events=less;
  }
  return events;
}
// Each night is planned on top of the shortened record of the ones before it: the last inspection
// depends on everything that was seen, not only on what was stamped.
export function plan(level=0,ruler=endgame('split'),full=[]){
  let save=fresh(level), s;const nights=[];
  while(nextDay(save)<=7){
    const [,played]=playNight(save,ruler), day=played.day, past=save;
    const events=shorten(past,{day,level,events:played.events},full.includes(day));
    s=replay(events,{day,level,carry:carryInto(past,day)});
    nights.push({day,events});save=closeNight(past,s);
  }
  return {save,end:finale(s),nights};
}
const open=async(p,tab)=>{if(await p.locator('#stage').getAttribute('data-panel')!==tab)await hit(p,'tab:'+tab);};
const written=(p,e)=>p.evaluate(([k,e])=>JSON.parse(localStorage.getItem(k)).run.events.some(x=>
  x.index===e.index&&(x.type==='talk'||x.type==='enroll'&&x.id===e.id)),[slot,e]);
export async function perform(p,day,e){
  const c=nights[day-1].roster[e.index];
  switch(e.type){
    case 'scan':return hit(p,'scan');
    case 'enroll':return expect.poll(()=>written(p,e),{timeout:9000}).toBe(true);   // the devices need no one
    case 'retake':await open(p,'file');return hit(p,'file:'+e.id,'retake:'+e.id);
    case 'talk':return ask(p,e.id);
    case 'look':
      if(e.id.startsWith('cam')){await open(p,'camera');return;}
      if(c.files.find(f=>f.id===e.id)?.feed){await open(p,'camera');return hit(p,'feed:f-'+e.id);}
      await open(p,'file');return hit(p,'file:'+e.id);
    case 'pick':await open(p,'phone');return hit(p,'pick:'+e.id);
    case 'reply':return hit(p,`say:${e.id}:${e.b}`);
    case 'do':{
      const deed=c.acts.find(d=>d.id===e.id);
      if(deed.on==='phone')await open(p,'phone');
      else if(c.files.find(f=>f.id===deed.on)?.feed){await open(p,'camera');await hit(p,'feed:f-'+deed.on);}
      else{await open(p,'file');await hit(p,'file:'+deed.on);}
      return hit(p,'do:'+e.id+(e.b?':'+e.b:''));
    }
    case 'pair':{
      await open(p,'pair');
      if(await button(p,'unpin').count())await hit(p,'unpin');
      return hit(p,'pin:'+e.id,'pin:'+e.b);          // anything already opened is on the list
    }
    case 'ink':                                       // someone joined the list: look before stamping
      await open(p,'stamp');await hit(p,'choose:admit','ink');
      await expect(p.locator('.turned')).toBeVisible();return expect(button(p,'stamp')).toHaveCount(0);
    case 'stamp':
      await open(p,'stamp');await hit(p,'choose:'+e.mode);
      if(e.target)await hit(p,'seat:'+e.target);
      if(e.proof)await hit(p,'proof:'+e.proof);
      if(e.b)await hit(p,'mark:'+e.b);
      return hit(p,'ink','stamp');
    case 'next':await button(p,'next').waitFor({timeout:12000});return hit(p,'next');
  }
}

export const slot='inad-night-campaign-v1', options='inad-night-options-v1';
export function listen(p){
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  p.on('response',r=>{if(r.status()>=400||!r.url().startsWith('http://127.0.0.1:'))errors.push(r.url());});
  return errors;
}
// Nothing may spill sideways, shrink under a fingertip, or sit under something else.
export async function sound(p,where){
  const bad=await p.evaluate(()=>{
    const out=[];
    if(document.documentElement.scrollWidth>innerWidth)out.push('page is wider than the screen');
    for(const el of document.querySelectorAll('main,.console,.pane,.booth,.end,.footage,.reader,.sheet,nav,.bar,.askbox,.passport,.facts,.facts div,.reading,.roll,.plateview'))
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
export const comfort=(p,set)=>p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));},[options,set]);
