import test from 'node:test';
import assert from 'node:assert/strict';
import overtime,{film} from '../../src/night/cases/overtime.js';
import {initial,current,register,replay,act} from '../../src/night/engines/shift.js';
import {worldOf,checkNight} from './helpers/check-night.js';
import {outcomes} from './helpers/players.js';

test('all 128 overtime reels have a silent, safe path at every difficulty',()=>{
  for(let roll=0;roll<128;roll++){
    const n=register(film(roll));
    assert.deepEqual(checkNight(n,worldOf([n])),[]);
    for(const level of [0,1,2]){
      let s=initial({day:n.day,level});
      for(let i=0;i<7;i++){
        const o=outcomes(s,undefined,false)[0];
        assert.equal(o.bad,0,roll+' '+current(s).id);
        assert.deepEqual(o.s.result.asked,[]);
        assert.ok(o.s.result.echo.every(Boolean));
        assert.ok(o.s.result.story.every(Boolean));
        s=act(o.s,'next');
      }
      assert.equal(s.phase,'end');
      assert.equal(s.history[6].target,roll&64?'06-A':'06-B');
      assert.deepEqual(replay(s.events,s.start).history,s.history);
    }
  }
});
test('overtime keeps the actual ruling even when it was a mistake, and protects a damaged slot',()=>{
  const store={value:null,write(v){this.value=v;}};
  const book=overtime({slot:()=>store,register,replay,initial});
  let s=book.start(1);
  for(let i=0;i<6;i++){
    const all=outcomes(s,undefined,false);
    s=act(i===4?all.find(o=>o.mode==='deny').s:all[0].s,'next');
  }
  book.record(s);
  const next=book.start(0);
  assert.equal(next.level,1);
  const result=outcomes(next,undefined,false)[0].s.result;
  assert.ok(result.notes.find(n=>n.id==='carboncopy').body[1].includes('Deny'));
  assert.deepEqual(result, outcomes(s,undefined,false)[0].s.result);
  book.value.events=[null];
  assert.equal(book.start(1).history.length,0);
  assert.equal(book.blocked,true);
});
