import {roster, line, doc} from '../cases.js';

export const rulings = {
  admit:line('허가','Admit'), deny:line('불허','Deny'),
  hold:line('격리·인계','Refer'), split:line('분리','Separate')
};
export const initial = () => ({events:[], history:[],result:null, trial:false, phase:'desk',
  scanned:false, answers:[], files:[], links:[], speaking:'first'});
export const current = s => roster[s.history.length];
export const last = (s,id) => s.history.find(r=>r.id===id);
export const busy = s => s.history.some(r=>r.cell);
export function attached(s) {
  const c=current(s);
  return c.kind==='host' || (c.kind==='family' && last(s,'red')?.move);
}
export const added = s => !!(attached(s) && s.answers.length);
export const seats = s => added(s)? [current(s).seat,'27B']:[current(s).seat];
export const linkKey = (a,b) => [a,b].sort().join('+');
const dynamic = (v,s) => typeof v==='function'? v(s):v;
const materialize = (v,s) => ({...v,body:dynamic(v.body,s)});
export function evidence(s) {
  const c=current(s);
  const first={id:'first',title:line('첫 진술','First statement'),body:dynamic(c.first,s)};
  if (!s.scanned) return [first];
  const slip=doc('paper','최초 접수표','Intake slip',
    c.time+'   '+c.name[0]+'   '+c.seat+'\n본인 1명  /  동반 0명   ·   '+c.booking,
    c.time+'   '+c.name[1]+'   '+c.seat+'\nSelf 1  /  Party +0   ·   '+c.booking);
  return [first,slip,...s.answers.map(id=>materialize(c.questions.find(q=>q.id===id),s)),...s.files];
}
export function questions(s) {
  if (!s.scanned) return [];
  const seen = evidence(s);
  return current(s).questions.filter(q=> !q.needs || seen.some(e=>e.id===q.needs));
}
export const availableFiles = s => [
  {id:added(s)?'live2':'live',title:line('승인 명단','Clearance list')},
  ...current(s).files.map(({id,title})=>({id,title})),
  {id:added(s)?'cam2':'cam',title:line('보안 카메라','CCTV')}
];
function inspect(s,id) {
  const c=current(s);
  if (id.startsWith('live')) return doc(id,'승인 명단','Clearance list',
    c.name[0]+'   '+c.seat+(added(s)?'\n성명 미입력   27B   ·   동반 1명':'   ·   동반 0명'),
    c.name[1]+'   '+c.seat+(added(s)?'\nNo name   27B   ·   Party +1':'   ·   Party +0'));
  if (id.startsWith('cam')) return {id,title:line('보안 카메라','CCTV'),body:added(s)?
    line('영상 인원 1명   /   통과 대기 2건\nB 감지선에는 아무도 없다.','1 visible   /   2 waiting\nNo one is standing in lane B.'):dynamic(c.cam,s)};
  return materialize(c.files.find(d=>d.id===id),s);
}
export function exchange(s,a,b) {
  const key=linkKey(a,b);
  return current(s).links.find(p=>linkKey(p.a,p.b)===key)?.body;
}
export function handover(s) {
  return current(s).handover?.every(id=>s.files.some(f=>f.id===id)||s.answers.includes(id));
}
// The clearance stamp grants passage to remaining rows, even if the wrong seat was removed.
function resolve(s,action) {
  const {mode,target,proof}=action;
  const c=current(s), extra=added(s);
  const ghost=c.kind==='return', mimic=c.kind==='copy';
  const split=mode==='split', hold=mode==='hold', admit=mode==='admit';
  const removed=split && target===c.seat;
  const leaving=admit || (split && !removed);
  const transfer=hold && ghost && busy(s);
  const breach=!!((leaving && (mimic||ghost)) || (extra && (admit||removed)));
  const harm=ghost ? !hold : !mimic && !leaving;
  const move=extra && mode==='deny' && c.kind==='host';
  const escaped=extra && mode==='deny' && c.kind==='family';
  const exits=+(leaving) + +(extra && (admit||removed));
  return {id:c.id, mode, target:split?target:null, proof:split?proof:null, cell:hold&&!transfer, transfer, extra,
    breach:breach||escaped, harm, move, escaped, exits, visible:leaving,
    notes:evidence(s), links:s.links, stop:s.events.length};
}
export const ending = s => s.history.some(r=>r.breach)? 'inside' : s.history.some(r=>r.harm)? 'cost':'safe';
export function permitted(s,mode) {
  return s.phase==='desk' && s.scanned && s.answers.length>0 && typeof mode==='string' && Object.hasOwn(rulings,mode)
    && (mode!=='hold'|| !busy(s)||handover(s));
}
// Ignore repeated commands and invalid/stale selections. Rehydration uses this same boundary.
export function step(s,a) {
  const go = patch => {
    const event={index:a.index,type:a.type};
    if(a.type==='stamp'){
      event.mode=a.mode;
      if(a.mode==='split'){event.target=a.target;event.proof=a.proof;}
    }
    if(a.type==='look'||a.type==='talk'||a.type==='pair')event.id=a.id;
    if(a.type==='pair')event.b=a.b;
    return {...s,...patch,events:[...s.events,event]};
  };
  if (!a || a.index!==s.history.length) return s;
  if (s.phase==='after' && a.type==='next') {
    const history=[...s.history,s.result];
    return go({...initial(),history,trial:s.trial,
      phase:s.trial || history.length===roster.length?'end':'desk'});
  }
  if (s.phase!=='desk') return s;
  if (a.type==='scan'&&!s.scanned) return go({scanned:true});
  if (!s.scanned) return s;
  const {type,id}=a;
  if (type==='talk' && !s.answers.includes(id) && questions(s).some(q=>q.id===id))
    return go({answers:[...s.answers,id],speaking:id});
  if (type==='look' && !s.files.some(x=>x.id===id) && availableFiles(s).some(x=>x.id===id))
    return go({files:[...s.files,inspect(s,id)]});
  if (type==='pair' && id!==a.b && [id,a.b].every(k=>evidence(s).some(x=>x.id===k))) {
    const key=linkKey(id,a.b);
    if (!s.links.includes(key)) return go({links:[...s.links,key],speaking:exchange(s,id,a.b)?key:s.speaking});
  }
  if (type==='stamp' && permitted(s,a.mode)) {
    if (a.mode==='split' && (!seats(s).includes(a.target) || !s.links.includes(a.proof))) return s;
    return go({phase:'after',result:resolve(s,a)});
  }
  return s;
}
export const act=(s,type,props={})=>step(s,{type,index:s.history.length,...props});
export function replay(events) {
  if(!Array.isArray(events)||events.length>1000) return null;
  let s=initial();
  for(const a of events) {
    const next=step(s,a);
    if(next===s) return null;
    s=next;
  }
  return s;
}
export function practice(s,index) {
  const before=s.events.slice(0,index===0?0:s.history[index-1].stop+2);
  return {...replay(before),trial:true};
}
