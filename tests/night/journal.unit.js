import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/nights.js';
import {endgame,playWeek,outcomes,compareAll,investigate,proofs} from './helpers/players.js';
import {current,act,practice,words,deeds,replay,seats} from '../../src/night/engines/shift.js';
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
