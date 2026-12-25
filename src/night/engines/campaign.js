// Seven nights joined by what the player actually did. Pure functions, no storage and no DOM.
import {initial,replay,known,nightOf,rosterOf,met} from './shift.js';
export const LAST_NIGHT=7;
export const VERSION=1;
// Raised when finished nights could no longer be replayed. Finished nights never need replaying to continue.
export const CONTENT=1;

export const fresh=(level=0)=>({version:VERSION,content:CONTENT,revisedFrom:1,level,nights:[],run:null,endings:[],trials:0});

// What a finished night leaves behind: flags, and one line per passenger.
export function leave(s){
  const past={};
  s.history.forEach((r,at)=>{
    const correction=r.notes.find(n=>n.keepReceipt);
    past[r.id]={...(correction?{correction:correction.body}:{}),day:s.day,at,mode:r.mode,target:r.target,left:r.left,harm:r.harm,breach:r.breach,
      saw:r.notes.map(n=>n.id),asked:r.asked||[],skip:r.skip||null,name:r.name};
  });
  return {flags:s.flags,past};
}
// Everything remembered at the start of a night. Later nights win.
export function carryInto(save,day){
  const flags={}, past={};
  for(const n of save.nights)if(n.day<day){
    Object.assign(flags,n.out.flags);Object.assign(past,n.out.past);
    // A choice on the way home cannot alter the night that just ended.
    if(n.stayed===true)flags['wait'+n.day]=true;
  }
  return {flags,past,revised:day>=save.revisedFrom};
}
export const nextDay=save=>Math.min(LAST_NIGHT+1,save.nights.length+1);
export const finished=save=>save.nights.length===LAST_NIGHT;

export function openNight(save,day=nextDay(save)){
  return initial({day,level:save.level,carry:carryInto(save,day)});
}
// The running night is stored as its events. The carry comes from finished nights only.
export function resume(save){
  const run=save.run;
  if(!run||!known(run.day))return null;
  return replay(run.events,{day:run.day,level:run.level,carry:carryInto(save,run.day)});
}
// `save.level` is the level the player wants next; the running night keeps its own.
export function hold(save,s){
  if(s.trial)return save;
  return {...save,run:{day:s.day,level:s.start.level,events:s.events}};
}
export function closeNight(save,s,interactive=false){
  if(s.trial||s.phase!=='end'||save.nights.some(n=>n.day===s.day))return save;
  const night={day:s.day,level:s.start.level,events:s.events,out:leave(s)};
  const end=finale(s);
  return {...save,nights:[...save.nights,night],run:null,pending:interactive&&nightOf(s).fork?s.day:0,
    endings:end&&!save.endings.includes(end.id)?[...save.endings,end.id]:save.endings};
}
// No new event in the shift stream. Reloading at the stop still offers both choices.
export function depart(save,stayed){
  if(!save.pending||save.run||save.pending!==save.nights.length)return save;
  return {...save,pending:0,nights:save.nights.map(n=>n.day===save.pending?{...n,stayed}:n)};
}
// Start one night over. Every later night depended on it, so those go too.
export const rewind=(save,day)=>({...save,pending:0,revisedFrom:Math.min(day,save.revisedFrom??day),nights:save.nights.filter(n=>n.day<day),run:null});

// A finished night, rebuilt for reading or practice. Null when its content has changed since.
export function recall(save,day){
  const n=save.nights.find(x=>x.day===day);
  if(!n||!known(day))return null;
  const s=replay(n.events,{day,level:n.level,carry:carryInto(save,day)});
  return s?.phase==='end'?s:null;
}

// Endings are a table in the last night: the first row whose condition holds is played.
export function finale(s){
  const night=nightOf(s);
  if(!night.final||s.history.length<rosterOf(s).length)return null;
  const r=s.history.at(-1);
  return night.endings.find(e=>met(e.if,s,r));
}
export const coda=s=>(nightOf(s).coda||[]).filter(l=>met(l.if,s)).map(l=>l.text);

// The stand-alone first episode can become the first night, but only if every event still replays.
export function adopt(events,level=1){
  const old=replay(events,{day:1,level:null,carry:null});
  if(old?.phase!=='end')return null;
  // The short episode stored no citation for denials; keep its own rules and mark the origin.
  const past={};
  old.history.forEach((r,at)=>{
    const c=rosterOf(old)[at];
    past[r.id]={day:1,at,mode:r.mode,target:r.target,left:r.left,harm:r.harm,breach:r.breach,
      saw:r.notes.map(n=>n.id),asked:c.questions.filter(q=>r.notes.some(n=>n.id===q.id)).map(q=>q.title),
      skip:c.questions.find(q=>!r.notes.some(n=>n.id===q.id))?.title||null,name:c.name};
  });
  const count=tag=>old.history.filter(r=>r[tag]).length;
  return {...fresh(level),nights:[{day:1,level:null,events,adopted:true,
    out:{flags:{...old.flags,harms:count('harm'),breachs:count('breach')},past}}]};
}

// A record from a file or another version is accepted only when its shape is right.
const levelOk=l=>l===null||[0,1,2].includes(l);
export function readable(v){
  if(!v||v.version!==VERSION||v.content!==CONTENT||!levelOk(v.level)||!Array.isArray(v.nights)||v.nights.length>LAST_NIGHT)return null;
  const ok=v.nights.every((n,i)=>n?.day===i+1&&levelOk(n.level)&&Array.isArray(n.events)&&n.events.length<=1000&&
    n.out&&typeof n.out.flags==='object'&&typeof n.out.past==='object');
  const run=!v.run||(v.run.day===v.nights.length+1&&v.run.day<=LAST_NIGHT&&levelOk(v.run.level)&&Array.isArray(v.run.events)&&v.run.events.length<=1000);
  // Freeze the transcript rule for nights already started under the original v1 rules.
  const revisedFrom=v.revisedFrom??(v.run?.day??v.nights.length)+1;
  if(!Number.isInteger(revisedFrom)||revisedFrom<1||revisedFrom>LAST_NIGHT+1)return null;
  if(v.pending&&(v.run||v.pending!==v.nights.length||v.pending>=LAST_NIGHT))return null;
  return ok&&run?{...v,revisedFrom,endings:Array.isArray(v.endings)?v.endings:[]}:null;
}
