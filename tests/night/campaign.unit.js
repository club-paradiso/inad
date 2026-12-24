import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {nights} from './helpers/nights.js';
import archive from '../../src/night/cases/archive.js';
import {playWeek,playNight,best,outcomes,investigate,compareAll,stamp,options,rng,endgame} from './helpers/players.js';
import {act,current,rows,words,replay,initial,nightOf,exchange,evidence,practice,rulings,flagValue,questions} from '../../src/night/engines/shift.js';
import {fresh,finale,openNight,closeNight,hold,resume,rewind,recall,readable,adopt,coda,carryInto,nextDay} from '../../src/night/engines/campaign.js';
import {tokens} from '../../src/night/engines/conditions.js';

const wrong=x=>{const o=outcomes(x).filter(y=>y.s.result.harm&&!y.s.result.breach);return (o[0]||outcomes(x)[0]).s;};
const breach=x=>{const o=outcomes(x).filter(y=>y.s.result.breach);return (o[0]||outcomes(x)[0]).s;};

test('careful play clears every night without harm on all three levels, and ends in the relief',()=>{
  for(const level of [0,1,2]){
    const {end,s,save}=playWeek(endgame('split'),level);
    const past=carryInto(save,8).past;
    assert.deepEqual(Object.entries(past).filter(([,r])=>r.harm||r.breach).map(([id])=>id),[],'level '+level);
    assert.equal(Object.keys(past).length,48);
    assert.equal(end.id,'shift');
    assert.equal(s.history.length,8);
  }
});
test('all six endings can be reached on the easiest level',()=>{
  const reach=(rule)=>playWeek(rule,0).end.id;
  assert.equal(reach(endgame('copy')),'second');
  assert.equal(reach(endgame('deny')),'booth');
  assert.equal(reach(endgame('split')),'shift');
  let n=0;
  assert.equal(reach(x=>current(x).id==='self'?endgame('split')(x):n++<7?wrong(x):best(x)),'baggage');
  assert.equal(reach(x=>current(x).id==='self'?endgame('split')(x):x.day<4?breach(x):best(x)),'inside');
  assert.equal(reach(x=>current(x).id==='seo'?stamp(compareAll(investigate(x)),'hold'):endgame('split')(x)),'first');
});
test('no single habit reaches a good ending',()=>{
  for(const mode of ['admit','deny','hold'])for(const level of [0,1,2]){
    const {end}=playWeek(x=>{
      const y=compareAll(investigate(x)), z=stamp(y,mode);
      if(z.phase==='after')return z;
      const back=stamp(y,'deny');
      return back.phase==='after'?back:stamp(y,'admit');
    },level);
    assert.ok(['second','booth'].includes(end.id),`${mode} at level ${level}: ${end.id}`);
  }
});
test('300 careless weeks never get stuck, and every line shown exists in both languages',()=>{
  const r=rng(20081116), ends=new Set();
  const good=(v,where)=>{
    assert.ok(Array.isArray(v)&&v.length===2,where);
    for(const x of v){assert.equal(typeof x,'string',where);assert.ok(x.trim(),where);assert.doesNotMatch(x,/undefined|NaN|\[object/,where);}
  };
  for(let i=0;i<300;i++){
    const {end,s}=playWeek(x=>{
      const before=x;
      let y=investigate(x,{ask:r()<.7,look:r()<.7,deed:()=>r()<.5,call:c=>r()<.2?null:c.choices[Math.floor(r()*c.choices.length)]});
      y=compareAll(y);
      for(const e of evidence(y)){good(e.title,'title');good(e.body,`${y.day}.${current(y).id}.${e.id}`);}
      for(const k of y.links)good(exchange(y,...k.split('+')),k);
      for(const q of questions(y))good(q.title,q.id);
      const list=options(y);
      for(let tries=0;;tries++){
        if(tries>40)return stamp(y,'admit');
        const z=stamp(y,...list[Math.floor(r()*list.length)]);
        if(z.phase!=='after')continue;
        const c=current(z);
        if(z.day>1)good(words(c.after,z,z.result),c.id+'.after');
        good(words(typeof c.truth==='function'?c.truth(z.result):c.truth,z,z.result),c.id+'.truth');
        assert.notEqual(z,before);
        return z;
      }
    },i%3,done=>{
      const n=nightOf(done);
      for(const k of ['open','openMore'])good(words(n[k],openNight({...fresh(),nights:[]},done.day)),k);
      if(!n.final){good(words(n.close,done,done.history.at(-1)),'close');good(words(n.closeMore,done),'closeMore');}
      for(const c of done.calls)good(c.body,c.id);
    });
    ends.add(end.id);good(end.title,'end');coda(s).forEach(x=>good(x,'coda'));
  }
  assert.ok(ends.size>=3,[...ends].join());
});
test('a refresh at any command returns to exactly the same moment',()=>{
  let save=fresh(1);
  for(let day=1;day<=7;day++){
    let done;
    const start=openNight(save,day);
    [,done]=playNight(save,x=>best(x));
    let s=start;
    for(const e of done.events){
      s=act(s,e.type,{...e});
      const back=resume(JSON.parse(JSON.stringify(hold(save,s))));
      assert.deepEqual(JSON.parse(JSON.stringify(back)),JSON.parse(JSON.stringify(s)));
    }
    assert.ok(done.events.length<1000);
    save=closeNight(save,done);
    assert.equal(closeNight(save,done),save,'a night cannot be filed twice');
  }
  assert.ok(readable(JSON.parse(JSON.stringify(save))));
  assert.ok(JSON.stringify(save).length<400000,'save size '+JSON.stringify(save).length);
});
test('a stamp counts once, a night can be redone, practice changes nothing',()=>{
  const {save}=playWeek(endgame('split'),1);
  const again=rewind(save,3);
  assert.equal(nextDay(again),3);
  assert.deepEqual(again.nights,save.nights.slice(0,2));
  const s=recall(save,5);
  assert.equal(s.history.length,7);
  const p=practice(s,4);
  assert.equal(p.trial,true);assert.equal(p.history.length,4);
  let x=stamp(compareAll(investigate(p)),'admit');
  assert.equal(act(x,'stamp',{mode:'deny'}),x);
  x=act(x,'next');
  assert.equal(x.phase,'end');
  assert.equal(hold(save,x),save);assert.equal(closeNight(save,x),save);
});
test('damaged, foreign and future campaign records are refused',()=>{
  const {save}=playWeek(best,0);
  for(const bad of [null,{},{...save,version:2},{...save,content:99},{...save,nights:save.nights.slice(1)},{...save,level:7},
    {...save,run:{day:3,level:1,events:[]}},{...save,nights:save.nights.map(n=>({...n,out:null}))}])assert.equal(readable(bad),null);
});
test('the short episode becomes night 1 only when its record replays to the end',()=>{
  let s=initial();
  while(s.phase!=='end'){s=best(s);s=act(s,'next');}
  const save=adopt(s.events,1);
  assert.equal(nextDay(save),2);
  assert.equal(save.nights[0].out.past.red.mode,'split');
  assert.equal(save.nights[0].out.flags.momHome,true);
  const next=openNight(save);
  assert.match(words(current(next).questions.find(q=>q.id==='mother').body,next)[0],/첫 정류장까지 같이 걸었어요/);
  assert.equal(adopt(s.events.slice(0,-3),1),null);
  assert.equal(adopt([{type:'stamp',index:0,mode:'admit'}],1),null);
  assert.ok(readable(JSON.parse(JSON.stringify(save))));
});
test('difficulty changes from the next inspection and never rewrites a ruling',()=>{
  let s=openNight(fresh(0));
  s=stamp(compareAll(investigate(s)),'admit');
  const ruling=s.result;
  s=act(s,'next',{level:2});
  assert.equal(s.level,2);assert.deepEqual(s.history[0],ruling);
  s=act(s,'scan');
  assert.equal(act(s,'next',{level:0}),s);
  assert.deepEqual(replay(s.events,s.start).level,2);
});
test('expert citations need two sources that do not lean on each other',()=>{
  let save=fresh(2);[save]=playNight(save,best);
  let s=openNight(save);
  s=act(s,'scan');s=act(s,'talk',{id:'what'});s=act(s,'look',{id:'shelf'});s=act(s,'do',{id:'grip06'});
  s=act(s,'pair',{id:'what',b:'grip06'});
  assert.equal(act(s,'stamp',{mode:'deny',proof:'grip06+what'}),s,'a statement is not a second source');
  s=act(s,'look',{id:'claim'});s=act(s,'look',{id:'shelf'});s=act(s,'pair',{id:'claim',b:'shelf'});
  assert.equal(act(s,'stamp',{mode:'deny',proof:'claim+shelf'}),s,'an unrelated pair is never a citation');
  s=act(s,'look',{id:'reprint'});s=act(s,'pair',{id:'claim',b:'reprint'});
  assert.equal(act(s,'stamp',{mode:'deny',proof:'claim+reprint'}).phase,'after');
});
test('choices travel: at least eight reach another night and three skip two nights or more',()=>{
  const set=new Map(), used=new Map();
  const scan=(v,day,where)=>{
    if(!v||typeof v!=='object')return;
    if(Array.isArray(v)){v.forEach(x=>scan(x,day,where));return;}
    if(v.flag&&!set.has(v.flag))set.set(v.flag,day);
    for(const k of ['if','needs','handover','freed'])for(const t of tokens(v[k]||'')){
      const m=/^@([\w]+)/.exec(t);if(m)(used.get(m[1])||used.set(m[1],new Set()).get(m[1])).add(day);
    }
    for(const [k,x] of Object.entries(v))if(typeof x==='object')scan(x,day,where);
  };
  for(const n of nights)scan(n,n.day);
  const spans=[...set].map(([f,day])=>[f,Math.max(0,...[...(used.get(f)||[])].map(d=>d-day))]).filter(([,d])=>d>0);
  assert.ok(spans.length>=8,JSON.stringify(spans));
  assert.ok(spans.filter(([,d])=>d>=2).length>=3,JSON.stringify(spans));
});
test('a 27B signature left standing returns behind the couple on night 6',()=>{
  const lazy=x=>current(x).id==='witness'?stamp(compareAll(investigate(x)),'admit'):best(x);
  let save=fresh(1);while(nextDay(save)<6)[save]=playNight(save,lazy);
  let s=openNight(save);
  while(current(s).id!=='couple'){s=best(s);s=act(s,'next');}
  assert.equal(flagValue(s,'proxy27'),true);
  s=compareAll(investigate(s));
  assert.deepEqual(rows(s).map(r=>r.seat),['10A','10B','27B']);
  const all=stamp(s,'admit').result, right=stamp(s,'split','27B').result;
  assert.equal(all.breach,true);assert.equal(all.exits,3);
  assert.deepEqual([right.breach,right.harm,right.left],[false,false,['10A','10B']]);
});
test('the last inspection quotes only what was really asked, and the copy gives itself away once',()=>{
  const r=rng(7);
  for(let i=0;i<40;i++){
    let save=fresh(i%3);
    while(nextDay(save)<7)[save]=playNight(save,x=>{
      let y=compareAll(investigate(x,{ask:r()<.5}));
      const o=options(y);
      for(;;){const z=stamp(y,...o[Math.floor(r()*o.length)]);if(z.phase==='after')return z;if(!y.links.length)return stamp(y,'admit');}
    });
    let s=openNight(save);
    while(current(s).id!=='self'){s=stamp(compareAll(investigate(s)),'admit');s=act(s,'next');}
    s=investigate(s);
    const past=carryInto(save,7).past, real=rows(s).find(x=>x.role==='self').seat, body=id=>evidence(s).find(e=>e.id===id).body[0];
    const say={'06-A':body('a'),'06-B':body('b')};
    const lines=v=>v.split('\n').slice(1);
    const journal=body('journal7');
    assert.ok(lines(say[real]).length>=3);
    let slips=0;
    for(const [seat,v] of Object.entries(say))for(const l of lines(v)){
      const [who,what]=l.split(' | ');
      const rec=Object.values(past).find(p=>who.endsWith(p.name[0])&&who.startsWith(p.day+'일차'));
      assert.ok(rec,who);
      assert.ok(what.startsWith(rulings[rec.mode][0]),what);
      const honest=rec.asked.length?rec.asked.some(q=>what.includes('“'+q[0]+'”')):what.endsWith('아무것도 묻지 않음');
      if(!honest){slips++;assert.notEqual(seat,real);assert.ok(!journal.split('\n').some(j=>j.startsWith(who)&&j.includes(what.split(' · ')[1])));}
    }
    assert.equal(slips,1);
  }
});

test('the record room names the same endings as night seven, and only real cases',()=>{
  const ends=nights[6].endings;
  assert.deepEqual(archive.endings.map(e=>e.id).sort(),ends.map(e=>e.id).sort());
  for(const e of archive.endings)assert.deepEqual(e.title,ends.find(x=>x.id===e.id).title);
  const ids=new Set(nights.flatMap(n=>n.roster.map(c=>c.id)));
  assert.equal(archive.beings.length,12);
  for(const b of archive.beings){assert.ok(b.cases.length);for(const id of b.cases)assert.ok(ids.has(id),b.name[0]+' '+id);}
});

test('the written case table is the one the game would produce',()=>{
  execFileSync(process.execPath,['scripts/night-cases.js','--check'],{stdio:'pipe'});
});
