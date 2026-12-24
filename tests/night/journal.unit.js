import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/nights.js';
import {endgame,playWeek,outcomes,compareAll,investigate,proofs,stamp} from './helpers/players.js';
import {current,act,practice,words,deeds,replay,seats,evidence,availableFiles,exchange} from '../../src/night/engines/shift.js';
import {recall} from '../../src/night/engines/campaign.js';
globalThis.Image=class{};
globalThis.matchMedia=()=>({matches:false});
const {app}=await import('../../src/night/ui/app.js');
const {consequence,report}=await import('../../src/night/ui/screens.js');

test('KO/EN receipt is identical immediately, after next, on reload and in practice',()=>{
  for(const level of [0,1,2]){
    const expected=new Map();
    const week=playWeek(s=>{
      const y=endgame('split')(s), c=current(y);
      const echo=c.after?words(c.after,y,y.result):consequence(y,y.result);
      expected.set(c.id,echo);
      return y;
    },level);
    assert.equal(expected.size,48);
    for(let d=1;d<=7;d++){
      const book=recall(JSON.parse(JSON.stringify(week.save)),d);
      for(const lang of [0,1]){
        Object.assign(app,{lang,book,s:book,blocked:()=>false});
        const page=report();
        book.history.forEach((r,i)=>{
          const pair=expected.get(r.id);
          assert.deepEqual(consequence(book,r),pair,r.id);
          assert.ok(page.includes(pair[lang]),r.id);
          const x=practice(book,i), y=endgame('split')(x);
          const trial=act(y,'next');
          assert.deepEqual(consequence(trial,y.result),consequence(y,y.result));
        });
      }
    }
  }
});
test('alternative actions and wrong stamps cannot borrow the next case’s evidence',()=>{
  let checked=0;
  playWeek(s=>{
    for(const o of outcomes(s)){
      const r=o.s.result, echo=consequence(o.s,r);
      assert.deepEqual(consequence(act(o.s,'next'),r),echo,current(s).id);
      checked++;
    }
    return endgame('split')(s);
  });
  assert.ok(checked>=260);
});

test('row selection is explicit, mistakes are retryable and v1 records remain readable',()=>{
  const reviewed=[];
  playWeek(s=>{
    const c=current(s), x=compareAll(investigate(s));
    for(const d of deeds(x).filter(d=>d.review)){
      const {answer,items}=d.review(x), id=d.id;
      const wrong=items.find(([key])=>key!==answer)[0];
      assert.equal(act(x,'do',{id}),x);
      assert.equal(act(x,'do',{id,b:wrong}),x);
      const done=act(x,'do',{id,b:answer});
      assert.equal(done.files.at(-1).chosen,answer);
      const legacy=done.events.map(e=>e.type==='do'?{...e,b:undefined}:e);
      assert.deepEqual(replay(legacy,x.start).flags,done.flags);
      reviewed.push(id);
    }
    if(c.id==='self'){
      assert.ok(x.files.find(f=>f.id==='audit7').body[0].includes('감사본만 정정'));
      const {answer,items}=c.review(x), wrong=items.find(([key])=>key!==answer)[0];
      const args={mode:'split',target:seats(x)[0],proof:c.expertPair};
      assert.deepEqual(proofs(x),[c.expertPair]);
      assert.equal(act(x,'stamp',args),x);
      assert.equal(act(x,'stamp',{...args,b:wrong}),x);
      assert.equal(act(x,'stamp',{...args,b:answer,proof:c.oldProof}),x);
      const done=act(x,'stamp',{...args,b:answer});
      assert.equal(done.result.review,answer);
      const legacy=[...x.events,{...done.events.at(-1),proof:c.oldProof,b:undefined}];
      assert.equal(replay(legacy,x.start).result.proof,c.oldProof);
    }
    return endgame('split')(s);
  },2);
  assert.deepEqual(reviewed,['open06','correct','recount']);
});
test('a corrected manifest does not deliver nineteen people after denial',()=>{
  let count=0;
  playWeek(s=>{
    if(current(s).id==='nineteen'){
      const picks=outcomes(s).filter(o=>o.chosen.includes('recount'));
      for(const {mode,s:y} of picks){
        if(mode==='hold')assert.ok(y.result.flags.nineteenDone);
        if(mode==='deny'){
          assert.equal(y.result.flags.nineteenDone,undefined);
          assert.match(y.result.story[0],/인계는 이뤄지지 않았다/);
          count++;
        }
      }
    }
    return endgame('split')(s);
  });
  assert.ok(count);
});

// Deliberately mix helpful actions with the wrong disposition, including routes
// outside the no-harm week used for the generated case guide.
function at(id,overrides={}){
  let found;
  playWeek(s=>{
    const key=current(s).id;
    if(key===id)found=s;
    return overrides[key]?.(s)??endgame('split')(s);
  });
  assert.ok(found,id);
  return found;
}
const rule=(mode,...actions)=>s=>stamp(compareAll(investigate(s,{deed:a=>actions.includes(a.id)})),mode);

test('voiding a pickup signature does not admit the traveler',()=>{
  for(const mode of ['deny','hold']){
    const y=rule(mode,'void')(at('greeter'));
    assert.equal(y.result.exits,0);
    assert.match(y.result.story[0],/통과하지 못/);
    assert.match(y.result.story[1],/did not pass/);
  }
});
test('protecting the mother from the PA is independent of the stamp',()=>{
  for(const action of ['closehall','homecall']){
    const y=rule('deny',action)(at('mother'));
    assert.equal(y.result.exits,0);
    assert.match(y.result.story[0],/통과하지 못/);
    assert.match(y.result.story[1],/did not pass/);
  }
});
test('separation cites only rows that actually went through, including a wrong split',()=>{
  const choir=compareAll(investigate(at('choir')));
  for(const target of seats(choir)){
    const {result:r}=stamp(choir,'split',target);
    assert.equal(r.exits,2);
    assert.match(r.echo[0],/두 번/);
    assert.match(r.echo[1],/twice/);
  }
  const room=compareAll(investigate(at('sealed')));
  const wrong=stamp(room,'split','S-19').result;
  assert.deepEqual(wrong.left,['R-1']);
  assert.equal(wrong.visible,false);
  assert.match(wrong.echo[0],/R-1/);
});
test('a late call cannot change what the courier said before answering it',()=>{
  let s=act(at('courier'),'scan');
  s=act(s,'look',{id:'exts'});
  s=act(s,'talk',{id:'phone'});
  const answer=x=>evidence(x).find(n=>n.id==='phone').body;
  const before=answer(s);
  const called=act(s,'pick',{id:'fake'});
  assert.notEqual(s,called);
  assert.deepEqual(answer(called),before);
  assert.deepEqual(answer(replay(called.events,called.start)),before);
});
test('the recovered bag keeps its original witness, comparison, weight and historical breach',()=>{
  const decline=s=>outcomes(s,c=>c.choices.find(o=>o.id==='no')||c.choices[0])[0].s;
  let s=act(at('cart',{grip:rule('admit'),mother:decline,survivor:decline}),'scan');
  s=act(s,'look',{id:'chain'});
  s=act(s,'talk',{id:'count'});
  s=act(s,'pair',{id:'count',b:'chain'});
  const answer=evidence(s).find(n=>n.id==='count').body;
  assert.match(answer[0],/열두/);
  const reply=exchange(s,'count','chain');
  const fixed=act(s,'do',{id:'wedge'});
  assert.equal(fixed.flags.breachs,0);
  assert.equal(s.carry.flags.breachs,1);
  const y=stamp(fixed,'admit');
  assert.deepEqual(y.result.notes.find(n=>n.id==='count').body,answer);
  assert.deepEqual(exchange(fixed,'count','chain'),reply);
  assert.match(y.result.story[0],/KP 26C-06/);
  assert.match(y.result.story[1],/KP 26C-06/);
  assert.deepEqual(replay(y.events,y.start).result,y.result);
});
test('the journal never lists a conditional receipt that could not be opened',()=>{
  const s=at('self',{auditor:rule('admit')});
  assert.ok(!availableFiles(s).some(f=>f.id==='audit7'));
  const y=rule('admit')(s), book=act(y,'next');
  for(const lang of [0,1]){
    Object.assign(app,{lang,book,s:book,blocked:()=>false});
    const html=report();
    assert.ok(!html.includes(lang?'Audit correction receipt':'감사 정정 영수증'));
  }
});

test('the admission, referral, confiscation and filing steps remain independent',()=>{
  const bag=rule('hold','sealbag')(at('grip')).result;
  assert.ok(bag.cell&&bag.harm);
  assert.match(bag.echo[0],/수하물실 무전/);
  assert.match(bag.story[1],/did not pass/);
  const late=rule('admit','basedate')(at('late')).result;
  assert.equal(late.flags.jihoHome,undefined);
  assert.match(late.story[0],/인계 기록은 비어/);
  const molt=rule('admit','voidid')(at('molt')).result;
  assert.ok(molt.breach);
  assert.match(molt.story[1],/still passed/);
  const audit=outcomes(at('auditor')).find(o=>o.mode==='deny'&&o.chosen.includes('correct')).s.result;
  assert.ok(audit.notes.some(n=>n.id==='correct'));
  assert.equal(audit.exits,0);
  assert.match(audit.story[1],/did not pass/);
});

test('dispatch follows only the driver even when R-1 is also on the manifest',()=>{
  const x=compareAll(investigate(at('convoy',{sealed:rule('deny')})));
  assert.deepEqual(seats(x),['S-60','R-1']);
  for(const r of [stamp(x,'admit'),stamp(x,'split','S-60'),stamp(x,'split','R-1')].map(y=>y.result)){
    assert.equal(!!r.flags.moreVans,r.left.includes('S-60'));
    assert.equal(r.echo[0].includes('인계차 +1'),r.left.includes('S-60'));
    assert.equal(r.breach,r.left.includes('R-1'));
  }
});

test('journal prints the row held back and distinguishes one group entry from 19 subjects',()=>{
  const save=playWeek(endgame('split')).save;
  for(const lang of [0,1]){
    for(const day of [1,7]){
      const book=recall(save,day);
      Object.assign(app,{lang,s:book,book,blocked:()=>false});
      const page=report();
      const expected=day===1?['남음 27B · 통과 27A','Stayed 27B · Passed 27A']:
        ['처리 1건 · 대상 19명','One entry · 19 people'];
      assert.ok(page.includes(expected[lang]));
    }
  }
});
