// The inspection desk: nobody has to be questioned, and nothing is made up for those who were not.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nights} from './helpers/nights.js';
import {register,investigate,compareAll,stamp,outcomes,best,endgame,playWeek,playNight,options,rng} from './helpers/players.js';
import {act,initial,current,rows,seats,evidence,questions,availableFiles,permitted,replay,registered,added,words,volunteered,
  passport,sourceOf,citable,ending} from '../../src/night/engines/shift.js';
import {fresh,openNight,closeNight,nextDay,carryInto,finale,adopt,readable} from '../../src/night/engines/campaign.js';

const scan=s=>register(act(s,'scan'));
const enter=(night,id,ruler=best,level=0)=>{
  let save=fresh(level);while(nextDay(save)<night)[save]=playNight(save,ruler);
  let s=openNight(save);while(current(s).id!==id){s=ruler(s);s=act(s,'next');}
  return s;
};
const body=(s,id)=>evidence(s).find(e=>e.id===id)?.body[0]||'';
// Every officer below plays by looking only. `quiet` never says a word.
const quiet=(s,opts={})=>investigate(s,{ask:false,...opts});
const silentOutcomes=s=>outcomes(s,undefined,false).map(o=>o.s);
const clean=r=>!r.breach&&!r.harm&&!r.move&&!r.loose.length;

test('a passport and two readings are enough to admit or deny, with no question asked',()=>{
  for(const mode of ['admit','deny']){
    let s=act(initial(),'scan');
    assert.equal(permitted(s,mode),false,'not before the readings');
    s=act(s,'enroll',{id:'finger'});assert.equal(permitted(s,mode),false);
    s=act(s,'enroll',{id:'shot'});assert.equal(registered(s),true);
    const r=act(s,'stamp',{mode}).result;
    assert.equal(r.mode,mode);assert.deepEqual(r.asked,[]);
  }
});
test('a companion can be separated with proof, and nobody was questioned',()=>{
  let s=initial();
  for(let i=0;i<2;i++)s=act(act(scan(s),'stamp',{mode:'admit'}),'next');
  s=scan(s);
  for(const id of ['sales','live2'])s=act(s,'look',{id});
  s=act(s,'pair',{id:'sales',b:'live2'});
  const r=act(s,'stamp',{mode:'split',target:'27B',proof:'live2+sales'}).result;
  assert.deepEqual([r.left,r.breach,r.harm,r.asked],[['27A'],false,false,[]]);
});
test('27B joins the list when the photograph is taken, never earlier and never unseen',()=>{
  let s=initial();
  for(let i=0;i<2;i++)s=act(act(scan(s),'stamp',{mode:'admit'}),'next');
  s=act(s,'scan');assert.deepEqual(seats(s),['27A']);
  s=act(s,'look',{id:'live'});
  s=act(s,'enroll',{id:'finger'});assert.deepEqual(seats(s),['27A']);
  s=act(s,'enroll',{id:'shot'});assert.deepEqual(seats(s),['27A','27B']);
  assert.ok(availableFiles(s).some(f=>f.id==='live2'));
  // The slip printed at the start and the list as it stands now are two separate records.
  s=act(s,'look',{id:'live2'});
  assert.doesNotMatch(body(s,'paper'),/27B/);assert.doesNotMatch(body(s,'live'),/27B/);assert.match(body(s,'live2'),/27B/);
  assert.match(body(s,'shot'),/뒤쪽/);
});
test('every inspection of the week can end as well without a word as with every question',()=>{
  for(const level of [0,1,2]){
    let save=fresh(level);
    while(nextDay(save)<=7)[save]=playNight(save,s=>{
      const id=current(s).id, spoken=outcomes(s), silent=silentOutcomes(s);
      assert.equal(spoken.some(o=>clean(o.s.result)),true,id);
      assert.equal(silent.some(y=>clean(y.result)),true,`${id} at level ${level} needs a question`);
      assert.ok(silent.every(y=>!y.result.asked.length));
      return endgame('split')(s);
    });
  }
});
test('a whole week in silence reaches the relief, and the journal says that nothing was asked',()=>{
  for(const level of [0,1,2]){
    const {save,end}=playWeek(s=>{
      const all=silentOutcomes(s).filter(y=>clean(y.result));
      return current(s).id==='self'?all.find(y=>y.result.mode==='split'):all[0];
    },level);
    assert.equal(end.id,'shift','level '+level);
    const past=carryInto(save,8).past;
    assert.ok(Object.values(past).every(r=>!r.asked.length&&!r.harm&&!r.breach));
  }
});
test('threats show themselves to an officer who only looks',()=>{
  // For each of them some reading or record differs from what an ordinary passenger leaves behind.
  const seen={red:/뒤쪽/,choir:/같은 한 벌/,molt:/귀 모양 다름/,seal:/인영과 같음/,greeter2:/선이 하나도 없음/,mirror:/유리 \| 얼굴 1개/,manifest:/인원 \| 0명/,copy:/오명수/};
  const night={red:1,copy:1,choir:3,mirror:4,manifest:4,molt:5,greeter2:5,seal:6};
  for(const [id,mark] of Object.entries(seen)){
    const s=scan(enter(night[id],id));
    assert.match(body(s,'finger')+'\n'+body(s,'shot'),mark,id);
  }
});
test('a strange reading is never proof by itself: honest people have them, too',()=>{
  const states={};
  nights.forEach(n=>n.roster.forEach(c=>{
    const s0=enterFast(n.day,c.id), s=scan(s0), human=rows(s).every(r=>!['threat','cling'].includes(r.role));
    for(const r of s.reads)if(r.state!=='ok')((states[r.state]||={human:[],other:[]})[human?'human':'other']).push(c.id);
  }));
  for(const [state,who] of Object.entries(states)){
    assert.ok(who.human.length,state+' only ever happens to threats: '+who.other);
    assert.ok(who.other.length,state+' only ever happens to people: '+who.human);
  }
});
test('each kind of strange reading happens to somebody ordinary, and to somebody who is not',()=>{
  const kinds={'no print':/^finger:blank|finger:.*\/none/,'someone behind':/^shot:.*\/(back|glass)/,'a print seen before':/^finger:(prior|differ)/,
    'nobody in the picture':/^shot:.*\/(empty|low)/,'the wrong moment':/^shot:.*\/(clock|later)/,'the face of an officer':/^shot:.*\/officer/,
    'a hand that stays':/^finger:.*\/held/,'looking elsewhere':/^shot:.*\/(down|aside|glass|low)/};
  for(const level of [0,1,2])for(const [kind,sign] of Object.entries(kinds)){
    const who={plain:[],strange:[]};
    for(const n of nights)for(const c of n.roster){
      const s=scan(enterFast(n.day,c.id,level));
      if(!s.reads.some(r=>sign.test(`${r.device}:${r.state}/${r.focus||''}`)))continue;
      who[(current(s).hazards||[]).length||rows(s).some(r=>!['human','staff'].includes(r.role))?'strange':'plain'].push(c.id);
    }
    assert.ok(who.plain.length&&who.strange.length,`level ${level}, ${kind}: ${JSON.stringify(who)}`);
  }
});
const weekOf=new Map();
function enterFast(day,id,level=0){
  if(!weekOf.has(level))weekOf.set(level,playWeek(endgame('split'),level).save);
  const save=weekOf.get(level), n=save.nights[day-1], at=nights[day-1].roster.findIndex(c=>c.id===id);
  return replay(n.events.filter(e=>e.index<at),{day,level:n.level,carry:carryInto(save,day)});
}
test('what was not said is nowhere in the record',()=>{
  nights.forEach(n=>n.roster.forEach(c=>{
    const s=scan(enterFast(n.day,c.id)), first=evidence(s)[0];
    if(volunteered(s))assert.equal(first.title[0],'첫 진술');
    else{assert.equal(first.title[0],'관찰');assert.notEqual(sourceOf(s,'first'),'said');}
    // Silence is described, never printed as a line of dots.
    assert.doesNotMatch(first.body[0],/^[\s.…]*$/,c.id);
    for(const q of c.questions)assert.equal(evidence(s).some(e=>e.id===q.id),false);
    const r=act(s,'stamp',{mode:'admit'}).result;
    if(r)assert.ok(r.notes.every(e=>!c.questions.some(q=>q.id===e.id)));
  }));
});
test('16A repeats only what was really said at this booth tonight',()=>{
  const night=ask=>{
    let s=initial();
    while(current(s).id!=='copy'){s=scan(s);s=ask(s);s=act(act(s,'stamp',{mode:'admit'}),'next');}
    return s;
  };
  const all=s=>{s=investigate(s);return evidence(s).map(e=>e.body.join('\n')).join('\n')+current(s).links.map(l=>words(l.body,s).join('\n')).join('\n');};
  const silent=all(night(s=>s)), spoken=all(night(s=>investigate(s,{look:true})));
  const quotes=[/달걀 두 개/,/졸업장 든 통/,/한 발 더 와요/,/온도계 달러/,/아버지 생신/];
  for(const quote of quotes){assert.doesNotMatch(silent,quote);assert.match(spoken,quote);}
  assert.match(silent,/질문 안 하시네요|두 번 울렸죠/);
  // With nobody questioned there is still a case against 16A: a print, a timeline, a tape of breaths.
  assert.match(silent,/11C 오명수/);assert.match(silent,/숨소리/);assert.doesNotMatch(silent,/말소리가/);
});
test('one question is one question: only that answer is written down',()=>{
  let s=act(scan(initial()),'talk',{id:'lodging'});
  assert.deepEqual(s.answers,['lodging']);
  assert.deepEqual(act(s,'stamp',{mode:'admit'}).result.asked.map(x=>x[0]),['어디에서 머무시나요?']);
  assert.equal(act(s,'talk',{id:'lodging'}),s);
});
test('questions still open doors: an answer brings a new question, a new record or a new way out',()=>{
  let gained=0;
  nights.forEach(n=>n.roster.forEach(c=>{
    const s=quiet(enterFast(n.day,c.id)), before=questions(s).length+c.links.filter(l=>exchangeable(s,l)).length;
    const t=investigate(s), after=questions(t).length+c.links.filter(l=>exchangeable(t,l)).length;
    if(after>before)gained++;
  }));
  assert.ok(gained>=40,'questions add something in only '+gained+' cases');
});
const exchangeable=(s,l)=>[l.a,l.b].every(id=>evidence(s).some(e=>e.id===id));
test('three everyday questions open every inspection, answered in a sentence or two',()=>{
  nights.forEach(n=>n.roster.forEach(c=>{
    const s=scan(enterFast(n.day,c.id)), basic=questions(s).filter(q=>q.basic);
    if(c.id!=='self')assert.equal(basic.length,3,c.id);
    for(const q of basic){
      const [ko,en]=words(q.body,s);
      if(c.id==='self')continue;
      assert.ok(ko.length<=40,`${c.id}.${q.id}: ${ko}`);assert.ok(en.length<=80,`${c.id}.${q.id}: ${en}`);
    }
    const said=volunteered(s);
    if(said&&!['interp','choir','self'].includes(c.id))assert.ok(said[0].length<=34,`${c.id} says too much: ${said[0]}`);
  }));
});
test('the mix of the week: about half need nothing asked, one in twenty is the story itself',()=>{
  const mix={A:0,B:0,C:0,D:0}, spirits={A:0,other:0};
  nights.forEach(n=>n.roster.forEach(c=>{mix[c.pace]++;
    const strange=rows(scan(enterFast(n.day,c.id))).some(r=>['threat','cling'].includes(r.role));
    if(strange)spirits[c.pace==='A'?'A':'other']++;}));
  assert.equal(Object.values(mix).reduce((a,b)=>a+b),48);
  assert.ok(mix.A>=22&&mix.A<=26,JSON.stringify(mix));assert.ok(mix.B>=12&&mix.B<=16,JSON.stringify(mix));
  assert.ok(mix.C>=6&&mix.C<=9,JSON.stringify(mix));assert.ok(mix.D>=2&&mix.D<=4,JSON.stringify(mix));
  // Being quick to pass is not the same as being human, and long talk is not a warning.
  assert.ok(spirits.A>=2&&spirits.other>=2,JSON.stringify(spirits));
});
test('a print can be taken again, a face photographed again, once each, beside the first reading',()=>{
  let s=scan(enterFast(2,'proxy'));
  assert.match(body(s,'finger'),/다시 등록 필요/);
  s=act(s,'retake',{id:'finger'});
  assert.match(body(s,'finger'),/다시 등록 필요/);assert.match(body(s,'finger2'),/등록 완료/);
  assert.equal(act(s,'retake',{id:'finger'}),s);
  s=scan(enterFast(5,'child'));
  assert.match(body(s,'shot'),/0명/);
  s=act(s,'retake',{id:'shot'});assert.match(body(s,'shot2'),/1명/);assert.equal(act(s,'retake',{id:'shot'}),s);
  for(const id of ['pass','paper','finger2','x',undefined])assert.equal(act(s,'retake',{id}),s);
});
test('a device that never reads anyone still leaves the desk working, with another way to check',()=>{
  let s=scan(enterFast(3,'interp'));
  s=act(s,'retake',{id:'finger'});
  assert.match(body(s,'finger2'),/판독 불가/);assert.match(body(s,'finger2'),/대신 확인/);
  for(const m of ['admit','deny','hold'])assert.ok(permitted(s,m));
  for(const n of nights)for(const c of n.roster)assert.ok(permitted(scan(enterFast(n.day,c.id)),'admit'),c.id);
});
test('opening the ink can change the count, and the stamp waits until that has been seen',()=>{
  const lazy=x=>current(x).id==='witness'?stamp(compareAll(investigate(x)),'admit'):best(x);
  let s=scan(enter(6,'couple',lazy,1));
  assert.deepEqual(seats(s),['10A','10B']);
  assert.equal(act(s,'stamp',{mode:'admit'}),s,'nobody is added at the moment of stamping');
  s=act(s,'ink');assert.deepEqual(seats(s),['10A','10B','27B']);assert.equal(added(s),true);
  assert.equal(act(s,'ink'),s);
  assert.equal(act(s,'stamp',{mode:'admit'}).result.exits,3);
  // On an ordinary night the pad opens and nothing happens, and nothing is written.
  const plain=scan(enterFast(6,'couple'));
  assert.equal(act(plain,'ink'),plain);
});
test('repeated and stray commands change nothing',()=>{
  let s=act(initial(),'scan');
  assert.equal(act(s,'scan'),s);
  s=act(s,'enroll',{id:'finger'});assert.equal(act(s,'enroll',{id:'finger'}),s);
  assert.equal(act(s,'retake',{id:'shot'}),s,'nothing to retake yet');
  for(const id of ['','pass','finger2',undefined,'__proto__'])assert.equal(act(s,'enroll',{id}),s);
  s=act(s,'enroll',{id:'shot'});
  const done=act(s,'stamp',{mode:'admit'});
  for(const [t,p] of [['stamp',{mode:'deny'}],['stamp',{mode:'admit'}],['ink',{}],['enroll',{id:'finger'}],['retake',{id:'finger'}],['talk',{id:'why'}]])
    assert.equal(act(done,t,p),done);
  assert.equal(done.events.filter(e=>e.type==='enroll').length,2);
});
test('coming back in the middle of a registration resumes it exactly',()=>{
  for(const upTo of [['scan'],['scan','finger'],['scan','finger','shot']]){
    let s=initial();
    for(const k of upTo)s=k==='scan'?act(s,'scan'):act(s,'enroll',{id:k});
    const back=replay(JSON.parse(JSON.stringify(s.events)));
    assert.deepEqual(back,s);
    assert.equal(act(register(back),'stamp',{mode:'admit'}).phase,'after');
  }
});
test('no ruling is forced: nobody can be charged without a record that says so',()=>{
  // Above the first difficulty a denial has to rest on a comparison. Silence offers one in every case.
  for(const level of [1,2])for(const n of nights)for(const c of n.roster){
    const s=compareAll(quiet(enterFast(n.day,c.id,level)));
    assert.ok(s.links.some(k=>citable(s,k)),`${c.id} at level ${level} has nothing to cite`);
    assert.equal(act(s,'stamp',{mode:'deny'}),s);
  }
});
test('difficulty may trouble a device but never a person',()=>{
  for(const n of nights)for(const c of n.roster){
    const roles=[0,1,2].map(level=>rows(scan(enterFast(n.day,c.id,level))).map(r=>r.role).join());
    if(!['self','seo'].includes(c.id))assert.equal(new Set(roles).size,1,c.id);
  }
});
test('records made before questions were optional replay to the same rulings',()=>{
  const old=JSON.parse(readFileSync(new URL('./fixtures/before-optional-questions.json',import.meta.url)));
  const pick=r=>[r.id,r.mode,r.target,r.cell,r.transfer,r.extra,r.breach,r.harm];
  for(const x of old.shorts){
    const s=replay(x.events);
    assert.deepEqual(s.history.map(pick),x.out);
    assert.equal(nextDay(adopt(x.events,1)),2);
    // Cut anywhere, a night in progress can be carried on to its end.
    for(const at of [3,11,Math.floor(x.events.length/2)]){
      let y=replay(x.events.slice(0,at));assert.ok(y);
      while(y.phase!=='end')y=y.phase==='after'?act(y,'next'):best(y);
    }
  }
  for(const {save,outs} of old.weeks){
    assert.ok(readable(JSON.parse(JSON.stringify(save))));
    save.nights.forEach((n,i)=>{
      const s=replay(n.events,{day:n.day,level:n.level,carry:carryInto({...save,nights:save.nights.slice(0,i)},n.day)});
      assert.deepEqual(s.history.map(pick),outs[i],'night '+n.day);
    });
  }
});
test('all three endings of the short episode are open to an officer who never asks',()=>{
  const play=rule=>{let s=initial();while(s.phase!=='end')s=act(rule(s),'next');return ending(s);};
  assert.equal(play(s=>silentOutcomes(s).filter(y=>clean(y.result)).sort((a,b)=>a.result.cell-b.result.cell)[0]),'safe');
  assert.equal(play(s=>stamp(compareAll(quiet(s)),'admit')),'inside');
  let n=0;
  assert.equal(play(s=>n++?silentOutcomes(s).filter(y=>clean(y.result)).sort((a,b)=>a.result.cell-b.result.cell)[0]:stamp(compareAll(quiet(s)),'deny')),'cost');
});
test('seven ways to work a week, and none of them gets stuck',()=>{
  const admit=y=>{for(const m of ['admit']){const z=stamp(y,m);if(z.phase==='after')return z;}};
  const odd=s=>s.reads.some(r=>r.state!=='ok')||added(s);
  const styles={
    'never asks':s=>{const y=compareAll(quiet(s));return odd(y)?[stamp(y,'deny'),admit(y)].find(z=>z?.phase==='after'):admit(y);},
    'one or two everyday questions':s=>{let k=0;const y=compareAll(investigate(s,{ask:q=>q.basic&&k++<2,look:false}));return admit(y);},
    'asks everything':s=>best(s),
    'records and CCTV':s=>silentOutcomes(s).find(y=>clean(y.result))||admit(quiet(s)),
    'approves at once':s=>admit(scan(s)),
    'denies when unsure':s=>{const y=compareAll(quiet(s));return odd(y)||y.files.some(f=>f.id==='cam2')?[stamp(y,'deny'),admit(y)].find(z=>z?.phase==='after'):admit(y);}
  };
  for(const [name,rule] of Object.entries(styles))for(const level of [0,1,2]){
    const {save,end}=playWeek(rule,level);
    assert.equal(Object.keys(carryInto(save,8).past).length,48,name);assert.ok(end.id,name);
  }
  // Approving everyone without looking lets them in. Looking without asking is enough not to.
  assert.equal(playWeek(styles['approves at once'],1).end.id,'second');
});
test('a second reading never tidies up what the first one found',()=>{
  // Only a case that has something else to show changes its mind. A trait of the hand or the face stays.
  for(const [day,id,device] of [[1,'copy','finger'],[1,'returnee','finger'],[2,'grip','finger'],[3,'choir','finger'],[4,'mirror','shot'],
    [5,'greeter2','finger'],[5,'molt','shot'],[7,'operator','finger'],[7,'seo','finger']]){
    const s=act(scan(enterFast(day,id)),'retake',{id:device}), [one,two]=[device,device+'2'].map(k=>s.reads.find(r=>r.id===k));
    assert.deepEqual([two.state,two.focus],[one.state,one.focus],id);assert.match(two.body[0],/\n./,id);
  }
});
test('a print or a photograph can be laid beside another record and cited, on every difficulty',()=>{
  const seen=[];
  for(const level of [0,1,2])for(const n of nights)for(const c of n.roster){
    const s=quiet(enterFast(n.day,c.id,level));
    for(const l of current(s).links){
      const reads=[l.a,l.b].filter(k=>/^(finger|shot)2?$/.test(k));
      if(!reads.length||![l.a,l.b].every(k=>evidence(s).some(e=>e.id===k)))continue;
      const y=act(s,'pair',{id:l.a,b:l.b});
      assert.equal(y.links.length,s.links.length+1,c.id);assert.ok(y.speaking.includes('+'),c.id+' says nothing');
      if(level)assert.ok(citable(y,y.links.at(-1)),`${c.id} ${l.a}+${l.b} at level ${level}`);
      if(level===2)seen.push(c.id);
    }
  }
  assert.ok(new Set(seen).size>=20,String(seen));
});
test('a letter can be handed back without a word, and it matters the night after',()=>{
  let s=quiet(enterFast(6,'quitting'));
  assert.ok(!s.files.some(f=>f.id==='giveback'));
  s=act(s,'do',{id:'giveback'});assert.ok(s.files.some(f=>f.id==='giveback'));
  const r=stamp(compareAll(s),'admit').result;
  assert.deepEqual(r.asked,[]);assert.equal(r.flags.doyunComes,true);
  assert.notEqual(stamp(compareAll(quiet(enterFast(6,'quitting'))),'admit').result.flags.doyunComes,true);
});
test('the thing that learned 11C knows about the eggs only if 11C spoke of them',()=>{
  // Both nights let 16A in. Only on one of them was 11C ever asked where he would be staying.
  const lines=[false,true].map(asked=>{
    let save=fresh(1);
    while(nextDay(save)<7)[save]=playNight(save,s=>{
      const id=current(s).id, s0=quiet(s,asked&&id==='father'?{ask:q=>q.id==='where'}:{});
      return id==='copy'?stamp(compareAll(s0),'admit'):silentOutcomes(s).find(y=>clean(y.result))&&id!=='father'?silentOutcomes(s).find(y=>clean(y.result)):stamp(compareAll(s0),'admit');
    });
    let s=openNight(save);while(current(s).id!=='eggs')s=act(best(s),'next');
    s=act(scan(s),'talk',{id:'why'});
    return s.answers.length?body(s,'why'):'';
  });
  assert.doesNotMatch(lines[0],/사놓기로 했어요/);assert.match(lines[0],/보관증/);
  assert.match(lines[1],/사놓기로 했어요/);
});
test('the passport reader prints details for everyone, and the same ones every time',()=>{
  nights.forEach(n=>n.roster.forEach(c=>{
    const s=scan(enterFast(n.day,c.id)), a=passport(s);
    assert.deepEqual(a,passport(s));assert.ok(a.length>=4);
    for(const [k,v] of a)for(const x of [...k,...v])assert.ok(typeof x==='string'&&x&&!/NaN|undefined/.test(x),c.id);
  }));
});
