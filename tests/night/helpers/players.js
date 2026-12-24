// Automatic officers. They use only the commands a player has.
import {act,questions,availableFiles,deeds,deedOpen,ringing,openCall,caseAt,current,permitted,citable,needsProof,
  seats,rosterOf,linkKey,sourceOf,vansLeft,busy,handover} from '../../../src/night/engines/shift.js';
import {fresh,openNight,closeNight,nextDay,hold,finale} from '../../../src/night/engines/campaign.js';

export function rng(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}

// What the desk does by itself once the passport is down.
export const register=s=>act(act(s,'enroll',{id:'finger'}),'enroll',{id:'shot'});
// Open everything there is to open. Deeds are left alone unless asked for.
export function investigate(s,{ask=true,look=true,deed=()=>false,call=(c)=>c.choices.find(o=>o)}={}){
  for(;;){
    const before=s;
    for(const c of ringing(s)){
      s=act(s,'pick',{id:c.id});
      const open=openCall(s);
      if(open){const o=call(open,s);if(o)s=act(s,'reply',{id:c.id,b:o.id});}
    }
    s=register(act(s,'scan'));
    if(ask)for(const q of questions(s))if(ask===true||ask(q,s))s=act(s,'talk',{id:q.id});
    if(look)for(const f of availableFiles(s))s=act(s,'look',{id:f.id});
    for(const d of deeds(s))if(deed(d,s)&&deedOpen(s,d))s=act(s,'do',{id:d.id,b:d.review?.(s).answer});
    if(s===before)return s;
  }
}
export function compareAll(s){
  const c=current(s);
  for(const l of [...c.links,...(c.linksPlus||[])])s=act(s,'pair',{id:l.a,b:l.b});
  return s;
}
export const proofs=s=>s.links.filter(k=>citable(s,k));
export function stamp(s,mode,target){
  s=act(s,'ink');
  const proof=proofs(s)[0];
  if(needsProof(s,mode)&&!proof)return s;
  return act(s,'stamp',{mode,...(mode==='split'&&s.level===2&&current(s).review?{b:current(s).review(s).answer}:{}),...(target?{target}:{}),...(needsProof(s,mode)?{proof}:{})});
}
export const options=s=>[...['admit','deny','hold'].filter(m=>permitted(s,m)).map(m=>[m]),
  ...(permitted(s,'split')?seats(s).map(x=>['split',x]):[])];

// Look one ruling ahead for the outcome with no harm and no breach. Resources break ties.
const subsets=list=>list.reduce((all,x)=>[...all,...all.map(a=>[...a,x])],[[]]);
export function outcomes(s,pickCall,ask=true){
  const base=current(s), found=[];
  for(const chosen of subsets((base.acts||[]).map(d=>d.id))){
    let x=investigate(s,{ask,deed:d=>chosen.includes(d.id),...(pickCall?{call:pickCall}:{})});
    // A comparison may unlock another action in a document already inspected.
    x=compareAll(x);
    for(const d of deeds(x))if(chosen.includes(d.id)&&deedOpen(x,d))
      x=act(x,'do',{id:d.id,b:d.review?.(x).answer});
    if(!chosen.every(id=>x.files.some(f=>f.id===id)))continue;
    // Opening the ink may bring someone onto the list. Then there is more to read.
    const wet=act(x,'ink');
    if(wet!==x)x=investigate(wet,{ask,deed:d=>chosen.includes(d.id),...(pickCall?{call:pickCall}:{})});
    x=compareAll(x);
    for(const [mode,target] of options(x)){
      const y=stamp(x,mode,target);
      if(y.phase!=='after')continue;
      const r=y.result;
      found.push({s:y,mode,target,chosen,bad:(r.breach?10:0)+(r.harm?10:0)+(r.move?4:0)+(r.loose.length?2:0),
        price:(r.cell?2:0)+(r.transfer?1.5:0)+(x.lines-s.lines)*.5-chosen.length*.2+(mode==='admit'?0:.1)});
    }
  }
  return found.sort((a,b)=>a.bad-b.bad||a.price-b.price);
}
export const best=s=>outcomes(s)[0]?.s||s;

export function playNight(save,ruler){
  let s=openNight(save), steps=0;
  while(s.phase!=='end'){
    if(++steps>400)throw Error('no progress in night '+s.day+' case '+s.history.length);
    const before=s;
    s=ruler(s);
    if(s.phase!=='after')throw Error(`night ${s.day} ${current(s)?.id}: the ruling did not go through`);
    if(!hold(save,s).run)throw Error('nothing to resume');
    s=act(s,'next');
    if(s===before)throw Error('stuck');
  }
  return [closeNight(save,s),s];
}
export function playWeek(ruler,level=1,onNight=()=>{}){
  let save=fresh(level), s;
  while(nextDay(save)<=7){[save,s]=playNight(save,ruler);onNight(s,save);}
  return {save,s,end:finale(s)};
}

// The last inspection decides the ending; everything before it is played as well as it can be.
export const endgame=mode=>x=>{
  if(current(x).id!=='self')return best(x);
  const all=outcomes(x);
  return (mode==='copy'?all.find(o=>o.s.result.breach):all.find(o=>o.mode===mode&&!o.s.result.breach)).s;
};
