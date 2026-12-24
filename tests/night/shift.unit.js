import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register,initial,act,replay,current,evidence,questions,availableFiles,practice,permitted,ending,seats,exchange} from '../../src/night/engines/shift.js';
import {roster,firstNight} from '../../src/night/cases.js';

// The browser now loads the episode on entry. Set up that same roster for isolated engine tests.
register(firstNight);

const ask=(s,id)=>act(s,'talk',{id});
const look=(s,id)=>act(s,'look',{id});
const pair=(s,id,b)=>act(s,'pair',{id,b});
const stamp=(s,mode,target,proof)=>act(s,'stamp',{mode,target,proof});
const finish=(s,mode)=>act(stamp(s,mode),'next');
function opened(s) {
  const scanned=act(s,'scan');
  return ask(scanned,questions(scanned)[0].id);
}
const red=()=>opened(finish(opened(finish(opened(initial()),'admit')),'admit'));
const decideSplit=(s,target)=>stamp(pair(look(look(s,'sales'),'live2'),'sales','live2'),'split',target,'live2+sales');

test('IDs, translations, clue routes and their reactions are actually reachable',()=>{
 let s=initial();
 for(const c of roster){
   assert.equal(c,current(s));
   s=act(s,'scan');
   for(const f of availableFiles(s))s=look(s,f.id);
   s=ask(s,questions(s)[0].id);
   for(const f of availableFiles(s))s=look(s,f.id);
   for(const q of questions(s))s=ask(s,q.id);
   const notes=evidence(s);
   assert.equal(notes.length,new Set(notes.map(n=>n.id)).size);
   for(const n of notes)for(const v of [n.body,n.title])assert.ok(v.length===2&&v.every(x=>x.length>0));
   for(const p of c.links){
     assert.equal(exchange(s,p.b,p.a),p.body);
     assert.notEqual(pair(s,p.a,p.b),s);
   }
   assert.equal(s.answers.length,c.questions.length);
   s=finish(s,c.kind==='host'?'deny':'admit');
 }
});
test('27B appears once. Viewing and asking again do not rewrite historical sources',()=>{
 const s=finish(opened(finish(opened(initial()),'admit')),'admit');
 const start=look(act(s,'scan'),'live');
 assert.equal(look(start,'live2'),start);
 assert.equal(ask(start,'call'),start);
 const changed=look(ask(start,'seat'),'live2');
 assert.deepEqual(seats(changed),['27A','27B']);
 assert.equal(ask(changed,'seat'),changed);
 assert.equal(look(changed,'live2'),changed);
 assert.doesNotMatch(evidence(changed).find(n=>n.id==='paper').body.join(''),/27B/);
 assert.doesNotMatch(changed.files[0].body[0],/27B/);
 assert.match(changed.files[1].body[0],/27B/);
 assert.equal(pair(changed,'paper','sales'),changed);
 assert.equal(stamp(changed,'split','27B','paper+sales'),changed);
 assert.equal(stamp(changed,'admit').result.exits,2);
 assert.equal(decideSplit(changed,'27B').result.exits,1);
 assert.equal(decideSplit(changed,'27A').result.harm,true);
 assert.equal(decideSplit(changed,'27A').result.breach,true);
});
test('denied transfer and room exhaustion still allow safe escort',()=>{
 let s=opened(act(stamp(red(),'hold'),'next'));
 assert.ok(!permitted(s,'hold'));
 const checked=ask(look(s,'civil'),'old');
 assert.ok(permitted(checked,'hold'));
 const transferred=stamp(checked,'hold');
 assert.equal(transferred.result.transfer,true);
 assert.equal(transferred.result.cell,false);
 assert.equal(transferred.result.harm,false);
 s=opened(finish(opened(finish(red(),'deny')),'hold'));
 assert.deepEqual(seats(s),['18F','27B']);
 assert.equal(stamp(s,'deny').result.escaped,true);
 assert.equal(decideSplit(s,'27B').result.breach,false);
 assert.equal(stamp(s,'admit').result.exits,2);
});
test('replay verifies the action stream and isolates practice',()=>{
 let s=decideSplit(red(),'27B');
 assert.equal(stamp(s,'admit'),s);
 assert.deepEqual(replay(JSON.parse(JSON.stringify(s.events))),s);
 s=act(s,'next');const origin=JSON.stringify(s);
 const run=finish(opened(practice(s,2)),'admit');
 assert.equal(run.phase,'end');
 assert.equal(run.history[2].exits,2);
 assert.equal(JSON.stringify(s),origin);
 for(const broken of [null,[null],[{}],[{type:'stamp',index:0,mode:'admit'}],[...s.events,{type:'next',index:2}],Array(1001).fill({})])
   assert.equal(replay(broken),null);
});
test('prior admissions affect testimony and the archive, even when a question was skipped',()=>{
 const run=(father,third,fifth)=>{
   let s=finish(ask(act(initial(),'scan'),'why'),father);
   s=finish(opened(s),'admit');s=finish(opened(s),third);
   s=finish(opened(s),'hold');
   const atFive=look(opened(s),'familyFile');
   const atSix=look(look(opened(finish(atFive,fifth)),'archive'),'cam');
   return [atFive,atSix];
 };
 const [yes,six]=run('admit','admit','admit'),[no,other]=run('deny','deny','deny');
 assert.notDeepEqual(evidence(yes)[0],evidence(no)[0]);
 assert.match(no.files[0].body[0],/미통과/);
 assert.match(no.files[0].body[0],/보관증/);
 assert.notDeepEqual(evidence(six)[0],evidence(other)[0]);
 assert.notDeepEqual(six.files[0],other.files[0]);
 assert.notDeepEqual(six.files[1],other.files[1]);
});
test('all reachable dispositions, including each wrong row, have a continuation and exactly one ending',t=>{
 const totals={inside:0,cost:0,safe:0};
 function walk(s){
   if(s.phase==='end'){
     assert.equal(s.history.length,6);
     assert.ok(s.history.filter(r=>r.cell).length<=1);
     const expected=s.history.some(r=>r.breach)?'inside':s.history.some(r=>r.harm)?'cost':'safe';
     assert.equal(ending(s),expected);totals[expected]++;return;
   }
   let a=opened(s);
   if(current(a).kind==='return')a=ask(look(a,'civil'),'old');
   a=pair(a,'first','paper');
   const outcomes=['admit','deny','hold'].filter(m=>permitted(a,m)).map(m=>stamp(a,m));
   for(const seat of seats(a))outcomes.push(stamp(a,'split',seat,'first+paper'));
   assert.ok(outcomes.length>=3);
   for(const result of outcomes){
     assert.equal(result.phase,'after');
     assert.ok(result.result.exits>=0&&result.result.exits<=2);
     walk(act(result,'next'));
   }
 }
 walk(initial());assert.ok(Object.values(totals).every(n=>n>0));t.diagnostic(JSON.stringify(totals));
});
test('blanket admit and deny cannot earn a safe ending',()=>{
 for(const mode of ['admit','deny']){
   let s=initial();for(const c of roster)s=finish(opened(s),mode);
   assert.notEqual(ending(s),'safe');
 }
});

test('the impostor recalls an empty gate on a wrong separation, not two beeps',()=>{
  let s=act(decideSplit(red(),'27A'),'next');
  assert.equal(s.history[2].exits,1);
  s=finish(opened(s),'hold');
  s=finish(opened(s),'admit');
  const words=evidence(s)[0].body;
  assert.match(words[0],/아무도/);
  assert.match(words[1],/nobody/);
  assert.doesNotMatch(words[0],/두 번/);
});
