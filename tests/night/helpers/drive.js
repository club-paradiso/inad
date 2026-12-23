// Plays the week in a real page. The plan is worked out by the automatic officers in Node; the page
// only ever receives clicks on the buttons a player sees.
import {nights} from './nights.js';
import {playWeek,endgame} from './players.js';
import {replay} from '../../../src/night/engines/shift.js';
import {carryInto} from '../../../src/night/engines/campaign.js';

export const button=(p,k)=>p.locator('[data-do="'+k+'"]:visible').last();
export const hit=async(p,...keys)=>{for(const k of keys)await button(p,k).click({timeout:8000});};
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
    if(['scan','stamp','next'].includes(events[i].type))continue;
    const less=events.filter((_,k)=>k!==i), s=replay(less,start);
    if(s?.phase==='end'&&outcome(s)===goal)events=less;
  }
  return events;
}
export function plan(level=0,ruler=endgame('split'),full=[]){
  const {save,end}=playWeek(ruler,level);
  return {save,end,nights:save.nights.map(n=>({day:n.day,events:shorten(save,n,full.includes(n.day))}))};
}
const open=async(p,tab)=>{if(await button(p,'tab:'+tab).getAttribute('aria-pressed')!=='true')await hit(p,'tab:'+tab);};
async function pinRecord(p,id,c){
  // Every record can be pinned from the comparison list once it has been opened.
  await hit(p,'pin:'+id);
}
export async function perform(p,day,e){
  const c=nights[day-1].roster[e.index];
  switch(e.type){
    case 'scan':return hit(p,'scan');
    case 'talk':await open(p,'talk');return hit(p,'ask:'+e.id);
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
      return hit(p,'do:'+e.id);
    }
    case 'pair':{
      await open(p,'pair');
      if(await button(p,'unpin').count())await hit(p,'unpin');
      await pinRecord(p,e.id,c);return pinRecord(p,e.b,c);
    }
    case 'stamp':
      await hit(p,'tab:stamp','choose:'+e.mode);
      if(e.target)await hit(p,'seat:'+e.target);
      if(e.proof)await hit(p,'proof:'+e.proof);
      return hit(p,'ink','stamp');
    case 'next':await button(p,'next').waitFor({timeout:12000});return hit(p,'next');
  }
}
