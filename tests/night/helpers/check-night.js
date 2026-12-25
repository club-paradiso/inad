// Proves that a night's definition hangs together before anyone plays it.
import {tokens,linkKey} from '../../../src/night/engines/conditions.js';
import {roles} from '../../../src/night/engines/entity-rules.js';
const bilingual=v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.trim());
import {readings} from '../../../src/night/engines/shift.js';
const built=['paper','first','pass','finger','shot','finger2','shot2','live','live2','cam','cam2'];
const moments=['~ask','~ink','~quiet','~expert'];

export function checkNight(night,world){
  const bad=[], say=(where,what)=>bad.push(`N${night.day} ${where}: ${what}`);
  const text=(where,v,conds=[])=>{
    if(typeof v==='function')return;                       // evaluated by the play-throughs
    if(Array.isArray(v)&&v[0]&&typeof v[0]==='object'){
      if(!v.length)say(where,'no variants');
      for(const x of v){conds.push([where,x.if]);if(!bilingual(x.text))say(where,'variant without KO/EN');}
      return;
    }
    if(!bilingual(v))say(where,'needs KO and EN');
  };
  const cond=(where,value,ids,rows)=>{
    for(const token of tokens(value)){
      if(token[0]==='@'){const f=token.slice(token.startsWith('@@')?2:1).split('>')[0];if(!world.flags.has(f))say(where,`flag ${f} is never set`);}
      else if(token[0]==='^'){
        const [,id,op,arg]=/^\^([\w-]+)([=>?+])?(.*)$/.exec(token)||[];
        const c=world.cases.get(id);
        if(!c){say(where,`past case ${id} does not exist`);continue;}
        if(c.day>night.day)say(where,`${id} has not happened yet`);
        if(op==='>'&&!c.rows.includes(arg))say(where,`${id} has no row ${arg}`);
        if(op==='?'&&!c.ids.includes(arg))say(where,`${id} has no record ${arg}`);
        if(op==='='&&!['admit','deny','hold','split'].includes(arg))say(where,`ruling ${arg}`);
      }
      else if(token[0]==='='){if(!['=admit','=deny','=hold','=split'].includes(token))say(where,`ruling ${token}`);}
      else if(token[0]==='>'){if(!rows.includes(token.slice(1)))say(where,`row ${token}`);}
      else if(token[0]==='~'){if(!moments.includes(token))say(where,`moment ${token}`);}
      else if(['+cell','+transfer','+escaped','+harm','+breach'].includes(token))continue;
      else for(const id of token.split('+'))if(!ids.includes(id))say(where,`record ${id} does not exist`);
    }
  };
  const seenIds=new Set();
  if(!night.date?.match(/^2008\.11\.\d\d$/)||Number(night.date.slice(-2))!==night.day+9)say('date',night.date);
  for(const key of ['title','open','openMore'])text(key,night[key]);
  if(!night.final){text('close',night.close);text('closeMore',night.closeMore);}
  night.fork?.forEach((v,i)=>text('departure '+i,v));
  night.memo.forEach((m,i)=>text('memo '+i,m));
  for(const m of night.moments||[]){
    cond('moment '+m.at,m.if,[],[]);
    if(!(m.at>0&&m.at<night.roster.length)||!['knock','lamp'].includes(m.cue)||![1,2].includes(m.level))say('moment',JSON.stringify(m));
  }
  let clock='00:00';
  night.roster.forEach((c,at)=>{
    const w=c.id;
    if(seenIds.has(c.id))say(w,'duplicate case id');seenIds.add(c.id);
    if(c.time<=clock)say(w,`time ${c.time} is not after ${clock}`);clock=c.time;
    const info=world.cases.get(c.id), rows=info.rows;
    const ids=[...built,...info.ids,...(night.calls||[]).map(k=>k.id)];
    const own=[...c.questions,...c.files,...(c.acts||[])].map(x=>x.id);
    if(new Set(own).size!==own.length)say(w,'duplicate record id '+own.filter((x,i)=>own.indexOf(x)!==i));
    const conds=[];
    for(const key of ['name','look','truth','cam'])text(w+'.'+key,c[key],conds);
    if(c.first)text(w+'.first',c.first,conds);
    if(!'ABCD'.includes(c.pace||'?'))say(w,'pace '+c.pace);
    for(const [device,v] of Object.entries(c.bio||{})){
      if(!['finger','shot'].includes(device))say(w,'device '+device);
      const all=x=>(Array.isArray(x)?x:[x]).flatMap(y=>[y,...(y.again?all(y.again):[])]);
      for(const x of all(v)){
        conds.push([`${w}.${device}`,x.if]);
        if(x.state&&!readings[x.state])say(w,`${device} state ${x.state}`);
        if(x.body)text(`${w}.${device}`,x.body,conds);
        if(x.state&&!x.body)say(w,`${device}: ${x.state} without a record to read`);
      }
      for(const list of [v,...all(v).map(x=>x.again)])if(Array.isArray(list)&&list.at(-1).if)say(w,device+' may read nothing');
    }
    if(night.day>1)text(w+'.after',c.after,conds);
    if(c.slip)text(w+'.slip',c.slip,conds);
    if(c.cam2)text(w+'.cam2',c.cam2,conds);
    if(c.questions.length<2)say(w,'fewer than two questions');
    for(const x of [...c.questions,...c.files,...(c.acts||[])]){
      text(`${w}.${x.id}.title`,x.title);text(`${w}.${x.id}`,x.body,conds);
      conds.push([`${w}.${x.id}`,x.needs]);
      if(x.label&&!bilingual(x.label))say(`${w}.${x.id}`,'label');
      for(const m of x.sets||[])conds.push([`${w}.${x.id}.sets`,m.if]);
      if(x.on&&x.on!=='phone'&&!c.files.some(f=>f.id===x.on))say(`${w}.${x.id}`,`belongs to unknown record ${x.on}`);
    }
    for(const f of c.files){
      if(f.jumpTo){
        if(!c.questions.some(q=>q.id===f.jumpTo))say(w,'link to unknown question '+f.jumpTo);
        text(w+'.jump',f.jump);
      }
      if(f.analysis)text(w+'.analysis',f.analysis);
    }
    if(c.notices)text(w+'.notices',c.notices,conds);
    for(const l of [...c.links,...(c.linksPlus||[])]){
      for(const id of [l.a,l.b])if(!ids.includes(id))say(w,`comparison with unknown record ${id}`);
      text(`${w} ${l.a}+${l.b}`,l.body,conds);
      if(l.a===l.b)say(w,'comparison with itself');
    }
    const pairs=[...c.links,...(c.linksPlus||[])].map(l=>linkKey(l.a,l.b));
    if(new Set(pairs).size!==pairs.length)say(w,'duplicate comparison');
    if(c.handover)conds.push([w+'.handover',c.handover]);
    if(c.view?.if)cond(w+'.view',c.view.if,ids,rows);
    if(c.view?.shadows?.some(i=>!Number.isInteger(i)||i<0||i>=Math.min(c.view.seen??rows.length,3)))say(w,'a shadow without anyone standing there');
    for(const h of c.hazards||[]){conds.push([w+'.hazard',h.if]);conds.push([w+'.hazard',h.clear]);}
    for(const m of c.sets||[])conds.push([w+'.sets',m.if]);
    for(const v of c.variants||[]){conds.push([w+'.variant',v.if]);if(v.name)text(w+'.variant',v.name);}
    if(Array.isArray(c.rows))for(const r of c.rows){conds.push([w+'.row',r.if]);if(r.any&&r.any!==true)conds.push([w+'.row',r.any]);if(!roles[r.role])say(w,'role '+r.role);}
    if(c.role&&!roles[c.role])say(w,'role '+c.role);
    for(const [where,value] of conds){
      cond(where,value,ids,rows);
      // Difficulty may trouble a device. It may never decide who someone is or what a stamp does.
      if(tokens(value).includes('~expert')&&!/\.(finger|shot)$/.test(where))say(where,'difficulty changes the case itself');
    }
    // Unlocks must be reachable: repeat until nothing new opens. Flags and past cases are taken as possible.
    const open=new Set([...built,...(night.calls||[]).map(k=>k.id)]);
    const can=v=>!v||!v.length||(Array.isArray(v)?v.every(can):v.split('|').some(t=>{t=t.trim();
      return t[0]==='!'||'@^=>~'.includes(t[0])||t.split('+').every(id=>open.has(id));}));
    const grow=list=>{for(let grew=true;grew;){grew=false;for(const x of list)if(!open.has(x.id)&&can(x.needs)){open.add(x.id);grew=true;}}};
    // Questions are optional: every record, every deed and the escort must open without one.
    grow([...c.files,...(c.acts||[])]);
    for(const x of [...c.files,...(c.acts||[])])if(!open.has(x.id))say(w,`${x.id} cannot be reached without a question`);
    if(!can(c.handover))say(w,'the escort cannot be arranged without a question');
    grow([...c.questions,...c.files,...(c.acts||[])]);
    for(const x of [...c.questions,...c.files,...(c.acts||[])])if(!open.has(x.id))say(w,`${x.id} can never be opened`);
  });
  for(const k of night.calls||[]){
    const w='call '+k.id, conds=[[ 'call '+k.id,k.if]];
    if(!(k.at>=0&&k.at<night.roster.length))say(w,'never rings');
    text(w+'.title',k.title);text(w,k.body,conds);
    if(!k.choices?.length)say(w,'nothing to say back');
    for(const o of k.choices||[]){text(`${w}.${o.id}`,o.title);text(`${w}.${o.id}.reply`,o.reply,conds);conds.push([`${w}.${o.id}`,o.if]);
      for(const m of o.sets||[])conds.push([`${w}.${o.id}`,m.if]);}
    if(k.choices?.length&&k.choices.every(o=>o.if))say(w,'every answer is conditional');
    for(const [where,value] of conds)cond(where,value,[],[]);
  }
  const lines=[night.open,night.close,night.closeMore,night.openMore].filter(Array.isArray).flat().filter(x=>x?.if!==undefined);
  for(const l of [...lines,...(night.coda||[]),...(night.endings||[])])
    cond('between nights',l.if,[],[]);
  for(const e of night.endings||[]){text('ending '+e.id,e.title);text('ending '+e.id,e.body);}
  if(night.endings&&night.endings.at(-1).if)say('endings','the last ending must be unconditional');
  return bad;
}
// Everything that may be referred to from another case or night.
export function worldOf(nights){
  const flags=new Set(['harms','breachs']), cases=new Map();
  const collect=list=>{for(const m of list||[]){if(m.flag)flags.add(m.flag);if(m.add)flags.add(m.add[0]);}};
  for(const n of nights){
    if(n.fork)flags.add('wait'+n.day);
    for(const c of n.roster){
      const rows=typeof c.rows==='function'?c.rows({carry:{past:{},flags:{}},flags:{}}):c.rows;
      if(cases.has(c.id))cases.set('duplicate:'+c.id,{});
      cases.set(c.id,{day:n.day,rows:(rows||[{seat:c.seat}]).map(r=>r.seat),
        ids:[...c.questions,...c.files,...(c.acts||[])].map(x=>x.id)});
      collect(c.sets);for(const d of c.acts||[])collect(d.sets);
    }
    for(const k of n.calls||[]){collect(k.sets);collect(k.missed);for(const o of k.choices||[])collect(o.sets);}
  }
  return {flags,cases};
}
