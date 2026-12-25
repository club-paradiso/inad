import {line,doc,sit} from '../lines.js';
import {met,words,linkKey,flagValue} from './conditions.js';
import {fate,tagsFor} from './entity-rules.js';
export {linkKey,met,words,flagValue};

// Nights register themselves when their data arrives. What the desk sees of each case is joined here, so
// the everyday questions travel once with the app and not again with every night.
const nights=new Map();
export const register=({desk,...night})=>{
  if(desk)night.roster=sit(night.roster,desk);
  nights.set(night.day,night);return night;
};
export const known=day=>nights.has(day);
export const nightOf=s=>nights.get(s.day);
export const rosterOf=s=>s.level===null&&nightOf(s).shortRoster||nightOf(s).roster;

export const rulings = {
  admit:line('허가','Admit'), deny:line('불허','Deny'),
  hold:line('격리·인계','Refer'), split:line('분리','Separate')
};
// level: null for the original stand-alone episode, 0 guided, 1 standard, 2 expert.
// reads: what the fingerprint reader and the face camera wrote down, each at the moment it happened.
export const initial = ({day=1,level=null,carry=null}={}) => ({day,level,carry,start:{day,level,carry},
  flags:{},calls:[],vans:0,lines:0,referral:null,
  events:[], history:[],result:null, trial:false, phase:'desk',
  scanned:false, reads:[], inked:false, answers:[], testimony:[], reactions:{}, files:[], links:[], speaking:'first'});

// A case may be a different person, or hide a different truth, depending on earlier nights.
export function caseAt(s,index) {
  const base=rosterOf(s)[index];
  const variant=base?.variants?.find(v=>met(v.if,s));
  return variant?{...base,...variant,variants:null}:base;
}
export const current = s => caseAt(s,s.history.length);
export const last = (s,id) => s.history.find(r=>r.id===id);

// `any` marks a line that was not on the intake slip. It says what brings it onto the list:
// true once both devices are done, or a condition such as the ink pad being opened.
export const registered = s => ['finger','shot'].every(id=>s.reads.some(r=>r.id===id));
export function rows(s) {
  const c=current(s);
  if(!c.rows)return [{seat:c.seat,name:c.name,role:c.role||'human'}];
  return (typeof c.rows==='function'?c.rows(s):c.rows).filter(row=>
    (!row.any||(row.any===true?registered(s):met(row.any,s)))&&met(row.if,s)).map(row=>({name:c.name,...row}));
}
export const seats = s => rows(s).map(r=>r.seat);
const baseRows = s => rows(s).filter(r=>!r.any).length;
export const added = s => rows(s).some(r=>r.any);
const inkTurns = s => !s.inked && String(seats({...s,inked:true}))!==String(seats(s));

// One holding room each night. A night can begin with it already taken.
export const locked = s => !!(nightOf(s).taken && !met(nightOf(s).freed,s));
export const busy = s => locked(s) || s.history.some(r=>r.cell);
const allowance = (v,s) => Array.isArray(v)?v[s.level??1]:v;
export const vansLeft = s => (allowance(nightOf(s).vans,s)??9)+(flagValue(s,'moreVans')||0)-s.vans;
// Only a control-room search spends a credit. Emergency and story calls stay available.
// A referral to records gives no testimony, citation or clearance on its own.
export const linesLeft = s => s.level===2&&nightOf(s).lines!=null?nightOf(s).lines-s.lines:Infinity;
export function handover(s) {
  const c=current(s);
  return !!c.handover && met(c.handover,s) && vansLeft(s)>0;
}
const byVan = s => handover(s) && (busy(s)||!!current(s).van);

const materialize = (v,s) => ({...v,title:words(v.title,s),body:words(v.body,s)});
// What a passenger volunteers, if anything. Otherwise only what the officer can see them do.
export const volunteered = s => words(current(s).first,s);
export const observed = s => words(current(s).look,s);

// The two devices. A case says only what is unusual about a reading; the rest is routine.
// A second reading is written beside the first one, never over it, and says the same unless the case
// has something else to show (`again`).
export const readings={
  ok:line('등록 완료','Registered'), again:line('다시 등록 필요','Read again'), blank:line('판독 불가','Unreadable'),
  differ:line('기록 불일치','Does not match'), prior:line('이전 기록 확인 필요','Earlier record found')
};
const pickOne=(v,s)=>(Array.isArray(v)?v.find(x=>met(x.if,s)):v)||{};
function reading(s,id) {
  const device=id.replace('2',''), second=id!==device, c=current(s), base=pickOne(c.bio?.[device],s);
  const r={state:'ok',time:c.time,...(second&&base.again?pickOne(base.again,s):base)}, count=baseRows(s);
  const rest=words(r.body,s)||(device==='finger'?line('이전 기록 | 없음','Earlier record | none'):
    line('인원 | '+count+'명\n시각 | '+r.time,'Count | '+count+'\nTime | '+r.time));
  const [ko,en]=device==='finger'?['지문 기록','Fingerprint']:['얼굴 촬영','Face capture'], state=readings[r.state];
  return {id,device,state:r.state,focus:r.focus,time:r.time,...(r.print&&{print:r.print}),title:second?line(ko+' · 다시',en+' · second'):line(ko,en),
    body:line('상태 | '+state[0]+'\n'+rest[0],'State | '+state[1]+'\n'+rest[1])};
}
// Personal details as the reader prints them. Expiry dates are invented from the document's number.
export function passport(s) {
  const c=current(s), travel=/^[BHMN] /.test(c.passport), flying=/^\d+[A-K]$/.test(c.seat);
  const list=[['성명','Name',c.name],['출생','Born',c.born],['번호','No.',c.passport]];
  if(travel)list.push(['국적','Nation',c.country||line('대한민국','Rep. of Korea')],
    ['만료','Until',c.until||2009+Number(c.passport.slice(2))%8+c.born.slice(4)]);
  list.push(flying?['편명','Flight',nightOf(s).flight+' · '+c.seat]:['통로','Lane',c.seat]);
  return list.map(([ko,en,v])=>[line(ko,en),Array.isArray(v)?v:line(v,v)]);
}
export function evidence(s) {
  const c=current(s), said=volunteered(s);
  const first=said?{id:'first',title:line('첫 진술','First statement'),body:said}:
    {id:'first',title:line('관찰','Observation'),body:observed(s)};
  if (!s.scanned) return [first];
  const party=baseRows(s)-1;
  const slip=c.slip?{id:'paper',title:line('최초 접수표','Intake slip'),body:words(c.slip,s)}:
    doc('paper','최초 접수표','Intake slip',
    c.time+'   '+c.name[0]+'   '+c.seat+'\n본인 1명  /  동반 '+party+'명   ·   '+c.booking,
    c.time+'   '+c.name[1]+'   '+c.seat+'\nSelf 1  /  Party +'+party+'   ·   '+c.booking);
  const pass={id:'pass',title:line('여권 판독','Passport reading'),
    body:line(...[0,1].map(i=>passport(s).map(([k,v])=>k[i]+' | '+v[i]).join('\n')))};
  return [first,pass,slip,...s.reads,...s.testimony,...s.files];
}
export function questions(s) {
  if (!s.scanned) return [];
  return current(s).questions.filter(q=>met(q.needs,s));
}
export const availableFiles = s => [
  {id:added(s)?'live2':'live',title:line('승인 명단','Clearance list')},
  ...current(s).files.filter(f=>met(f.needs,s)).map(({id,title,feed})=>feed?{id,title,feed}:{id,title}),
  {id:added(s)?'cam2':'cam',title:line('보안 카메라','CCTV')}
];
// Things an officer can do besides asking and stamping: seal, call, hand over, close, keep.
export const deeds = s => !s.scanned?[]:(current(s).acts||[]).filter(d=>met(d.needs,s)&&!s.files.some(f=>f.id===d.id));
export const deedOpen = (s,d) => deeds(s).includes(d);
function referral(s){
  const docs=current(s).files.filter(f=>met(f.needs,s));
  const linked=pairs(s).find(p=>sourceOf(s,p.a)!==sourceOf(s,p.b)&&[p.a,p.b].every(k=>docs.some(d=>d.id===k)));
  return linked?[linked.a,linked.b]:docs.slice(0,2).map(d=>d.id);
}

function traces(s,lang){
  if(s.level===null)return '';
  const foot=words(current(s).trace,s);
  return '\n'+(lang?'Original 1 → Current 2':'최초 1명 → 현재 2명')+(foot?'\n'+foot[lang]:'');
}
function clearance(s,id) {
  const c=current(s);
  if(s.day===1)return doc(id,'승인 명단','Clearance list',
    c.name[0]+'   '+c.seat+(added(s)?'\n성명 미입력   27B   ·   동반 1명'+traces(s,0):'   ·   동반 0명'),
    c.name[1]+'   '+c.seat+(added(s)?'\nNo name   27B   ·   Party +1'+traces(s,1):'   ·   Party +0'));
  const list=rows(s);
  return doc(id,'승인 명단','Clearance list',
    list.map(r=>r.seat+' | '+r.name[0]).join('\n')+'\n인원 | '+(c.group||list.length)+'명',
    list.map(r=>r.seat+' | '+r.name[1]).join('\n')+'\nCount | '+(c.group||list.length));
}
function inspect(s,id) {
  const c=current(s);
  if (id.startsWith('live')) return clearance(s,id);
  if (id.startsWith('cam')) return {id,title:line('보안 카메라','CCTV'),body:id==='cam2'?
    words(c.cam2,s)||line('영상 인원 1명   /   통과 대기 2건\nB 감지선에는 아무도 없다.','1 visible   /   2 waiting\nNo one is standing in lane B.'):words(c.cam,s)};
  return materialize(c.files.find(d=>d.id===id),s);
}

// Comparisons. The original episode accepts any pair as a citation; the campaign wants one that
// says something, and expert wants two records that do not lean on each other.
const pairs = s => {
  const c=current(s);
  return s.level===null||!c.linksPlus?c.links:[...c.links,...c.linksPlus];
};
export function exchange(s,a,b) {
  const key=linkKey(a,b);
  return s.reactions[key]??words(pairs(s).find(p=>linkKey(p.a,p.b)===key)?.body,s);
}
export function sourceOf(s,id) {
  const c=current(s);
  if(c.questions.some(q=>q.id===id))return 'said';
  if(id==='first')return volunteered(s)?'said':'seen';
  if(/^(finger|shot)2?$/.test(id))return id.replace('2','');
  if(id.startsWith('live'))return 'terminal';
  if(id.startsWith('cam'))return 'cctv';
  const item=[...c.files,...(c.acts||[]),...(nightOf(s).calls||[])].find(d=>d.id===id);
  return item?.src||id;
}
export function citable(s,key) {
  if(!s.links.includes(key))return false;
  if(s.level===null)return true;
  const [a,b]=key.split('+');
  if(!exchange(s,a,b))return false;
  if(s.level<2)return true;
  if(current(s).expertPair&&current(s).expertPair!==key)return false;
  const [x,y]=[sourceOf(s,a),sourceOf(s,b)];
  return x!=='said'&&y!=='said'&&x!==y;
}
export const needsProof = (s,mode) => mode==='split' || (s.level>0 && (mode==='deny'||mode==='hold'));

// Long-term marks. `flag` sets a value, `add` counts.
function marks(list,s,r) {
  const flags={};
  for(const rule of list||[]){
    if(!met(rule.if,s,r))continue;
    if(rule.add)flags[rule.add[0]]=(flags[rule.add[0]]??(flagValue(s,rule.add[0])||0))+rule.add[1];
    if(rule.flag)flags[rule.flag]=rule.to??true;
  }
  return flags;
}
// The clearance stamp grants passage to every remaining row, even if the wrong one was removed.
function resolve(s,action) {
  const {mode,target,proof}=action;
  const c=current(s), list=rows(s), extra=added(s);
  const tags=new Set(), left=[], loose=[];
  for(const row of list){
    const where=fate(row,mode,target);
    if(where==='out')left.push(row.seat);
    for(const tag of tagsFor(row,where))tags.add(tag);
  }
  // A hazard has no seat of its own: a bag, a corridor, a voice on the line.
  for(const h of c.hazards||[]){
    if(!met(h.if,s)||(h.clear&&met(h.clear,s,{mode,left})))continue;
    for(const tag of h[left.length?'out':mode==='hold'?'held':'stay']||[])tags.add(tag);
    if(h.thing&&left.length)loose.push(h.thing);
  }
  const slipped=tags.has('slip');
  const escaped=slipped&&c.slipTo==='escape', move=slipped&&!escaped;
  const transfer=mode==='hold'&&byVan(s);
  const r={id:c.id, mode, target:mode==='split'?target:null, proof:proof||null,
    cell:mode==='hold'&&!transfer, transfer, extra,
    breach:tags.has('breach')||escaped, harm:tags.has('harm'), move, escaped, exits:left.length+loose.length,
    visible:left.includes(list[0].seat), left, loose,
    seen:list.filter(row=>left.includes(row.seat)&&!row.unseen&&!row.any).map(row=>row.face??c.face),
    notes:evidence(s), links:s.links, stop:s.events.length};
  r.asked=c.questions.filter(q=>s.answers.includes(q.id)).map(q=>q.title);
  if(s.level!==null){
    // What later nights may quote: only titles of questions that were really asked, and one that was not.
    const left=c.questions.filter(q=>!s.answers.includes(q.id));
    r.name=list[0].name;
    // An unavailable receipt was never a clue the officer could have missed.
    r.unread=c.files.filter(f=>met(f.needs,s)&&!s.files.some(x=>x.id===f.id)).map(f=>f.title);
    r.skip=words((left.find(q=>!q.basic)||left[0])?.title,s)||null;
  }
  r.flags=marks(c.sets,s,r);
  // Resolve both languages before next clears the desk or a later call changes a flag.
  // These live in the replayed result, never in the stored command stream.
  if(s.level!==null){
    if(challenge(s,mode)&&action.b)r.review=action.b;
    if(c.after)r.echo=words(c.after,s,r);
    r.story=typeof c.truth==='function'?c.truth(r):words(c.truth,s,r);
  }
  return r;
}
export const ending = s => s.history.some(r=>r.breach)? 'inside' : s.history.some(r=>r.harm)? 'cost':'safe';
// A ruling needs a scanned passport and both readings, whatever they say. It never needs an answer.
export function permitted(s,mode,restoring=false) {
  return s.phase==='desk' && s.scanned && registered(s) && typeof mode==='string' && Object.hasOwn(rulings,mode)
    && (mode!=='split'||s.level===null||restoring||seats(s).length>1)
    && (mode!=='hold'|| !busy(s)||handover(s));
}

// Phone and radio. A call rings before a given passenger and can be missed.
export const ringing = s => s.phase!=='desk'||s.level===null?[]:(nightOf(s).calls||[]).filter(c=>
  c.at===s.history.length && met(c.if,s) && !s.calls.some(k=>k.id===c.id));
export const openCall = s => {
  const live=s.calls.at(-1);
  if(!live||live.choice!==undefined||live.at!==s.history.length)return null;
  const c=nightOf(s).calls.find(k=>k.id===live.id);
  return c.choices?.some(o=>met(o.if,s))?c:null;
};
const keep=['id','b','mode','target','proof','level'];
// Ignore repeated commands and invalid/stale selections. Rehydration uses this same boundary.
export const challenge=(s,mode)=>s.level===2&&mode==='split'?current(s).review?.(s):null;
// Old v1 events predate row selection. Only existing event streams can omit that field.
export function step(s,a,restoring=false) {
  const go = patch => {
    const event={index:a.index,type:a.type};
    const fields={stamp:a.mode==='split'?['mode','target','proof','b']:s.level===null?['mode']:['mode','proof'],
      enroll:['id'],retake:['id'],look:['id'],talk:['id'],do:['id','b'],pair:['id','b'],pick:['id'],reply:['id','b'],
      next:s.level===null?[]:['level']}[a.type]||[];
    for(const k of keep)if(fields.includes(k)&&a[k]!==undefined&&a[k]!=='')event[k]=a[k];
    return {...s,...patch,events:[...s.events,event]};
  };
  if (!a || a.index!==s.history.length) return s;
  if (s.phase==='after' && a.type==='next') {
    if(a.level!==undefined&&(s.level===null||![0,1,2].includes(a.level)))return s;
    const history=[...s.history,s.result];
    const flags={...s.flags,...s.result.flags};
    if(s.level!==null)for(const tag of ['harm','breach'])
      if(s.result[tag])flags[tag+'s']=(flagValue({...s,flags},tag+'s')||0)+1;
    if(s.level!==null)for(const c of nightOf(s).calls||[])
      if(c.at===s.history.length&&met(c.if,s)&&!s.calls.some(k=>k.id===c.id))Object.assign(flags,marks(c.missed,s));
    return go({...initial(s.start),history,trial:s.trial,flags,calls:s.calls,lines:s.lines,
      vans:s.vans+(s.result.transfer?1:0),level:a.level??s.level,
      phase:s.trial || history.length===rosterOf(s).length?'end':'desk'});
  }
  if (s.phase!=='desk') return s;
  const {type,id}=a;
  if (type==='pick' && ringing(s).some(c=>c.id===id)) {
    const c=nightOf(s).calls.find(k=>k.id===id);
    const heard={id,src:'line',title:c.title,body:words(c.body,s)};
    return go({calls:[...s.calls,{id,at:s.history.length,title:c.title,body:heard.body}],
      files:[...s.files,heard],flags:{...s.flags,...marks(c.sets,s)}});
  }
  if (type==='reply' && openCall(s)?.id===id) {
    const option=openCall(s).choices.find(o=>o.id===a.b&&met(o.if,s));
    if(!option||(option.van&&vansLeft(s)<option.van))return s;
    const answer=words(option.reply,s);
    return go({calls:s.calls.map((k,i)=>i===s.calls.length-1?{...k,choice:option.id,said:option.title,reply:answer}:k),
      vans:s.vans+(option.van||0),flags:{...s.flags,...marks(option.sets,s)}});
  }
  if (type==='scan'&&!s.scanned) return go({scanned:true});
  if (!s.scanned) return s;
  const has=key=>s.reads.some(r=>r.id===key);
  if (type==='enroll' && ['finger','shot'].includes(id) && !has(id)) return go({reads:[...s.reads,reading(s,id)]});
  if (type==='retake' && has(id) && !id.endsWith('2') && !has(id+'2')) return go({reads:[...s.reads,reading(s,id+'2')]});
  // Opening the ink pad is only worth writing down when it changes who is on the list.
  if (type==='ink' && registered(s) && inkTurns(s)) return go({inked:true});
  // Talking takes longer than the devices do. Records made before the devices existed rely on this too.
  if (type==='talk' && !s.answers.includes(id)) {
    const q=questions(s).find(x=>x.id===id);
    if(!q)return s;
    // Capture both languages when spoken, before a later call or deed changes the facts.
    const answers=[...s.answers,id];
    return go({answers,testimony:[...s.testimony,materialize(q,{...s,answers})],speaking:id,
      reads:[...s.reads,...['finger','shot'].filter(k=>!has(k)).map(k=>reading(s,k))]});
  }
  if(type==='consult'&&s.level!==null&&s.day>1&&registered(s)&&!s.referral&&linesLeft(s)>0)
    return go({referral:referral(s),lines:s.lines+1});
  if (type==='look' && !s.files.some(x=>x.id===id) && availableFiles(s).some(x=>x.id===id))
    return go({files:[...s.files,inspect(s,id)]});
  if (type==='do') {
    const deed=deeds(s).find(d=>d.id===id);
    if(!deed)return s;
    if(deed.review&&!(restoring&&a.b===undefined)&&deed.review(s).answer!==a.b)return s;
    const done={...s,files:[...s.files,{...materialize(deed,s),chosen:deed.review?a.b:undefined}]};
    return go({files:done.files,flags:{...s.flags,...marks(deed.sets,done)}});
  }
  if (type==='pair' && id!==a.b && [id,a.b].every(k=>evidence(s).some(x=>x.id===k))) {
    const key=linkKey(id,a.b);
    if (!s.links.includes(key)) {
      const reply=exchange(s,id,a.b);
      return go({links:[...s.links,key],reactions:reply?{...s.reactions,[key]:reply}:s.reactions,
        speaking:reply?key:s.speaking});
    }
  }
  // Nobody joins the list unseen: if the ink would bring someone, it has to be opened first.
  if (type==='stamp' && permitted(s,a.mode,restoring) && !inkTurns(s)) {
    if (a.mode==='split' && !seats(s).includes(a.target)) return s;
    const check=challenge(s,a.mode), old=restoring&&a.b===undefined&&check;
    if(check&&!old&&a.b!==check.answer)return s;
    const legacy=restoring&&a.b===undefined&&a.proof&&a.proof===current(s).oldProof&&s.links.includes(a.proof);
    if ((needsProof(s,a.mode)||(a.proof&&s.level!==null))&&!legacy&&!citable(s,a.proof))return s;
    const action=a.mode==='split'?a:{mode:a.mode,proof:s.level===null?null:a.proof};
    return go({phase:'after',result:resolve(s,action)});
  }
  return s;
}
export const act=(s,type,props={})=>step(s,{type,index:s.history.length,...props});
export function replay(events,start) {
  if(!Array.isArray(events)||events.length>1000) return null;
  let s=initial(start);
  for(const a of events) {
    const next=step(s,a,true);
    if(next===s) return null;
    s=next;
  }
  return s;
}
export function practice(s,index) {
  const before=s.events.slice(0,index===0?0:s.history[index-1].stop+2);
  return {...replay(before,s.start),trial:true};
}
