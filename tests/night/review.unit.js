import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/nights.js';
import {act,current,permitted,replay,rows,linesLeft,citable} from '../../src/night/engines/shift.js';
import {fresh,openNight,readable,carryInto,resume,hold} from '../../src/night/engines/campaign.js';
import {playWeek,outcomes,investigate,options,compareAll,stamp,register} from './helpers/players.js';

const beforeLast=(save,level=2)=>replay(save.nights[6].events.filter(e=>e.index<7),{day:7,level,carry:carryInto(save,7)});
const silent=x=>outcomes(x,undefined,false)[0].s;
test('the journal and both voices compare claims independently, including silence and partial questioning',()=>{
  for(const ask of [false,q=>q.basic,true]){
    const {save}=playWeek(x=>outcomes(x,undefined,ask)[0].s,2);
    const original=beforeLast(save), bins=[0,0,0];
    // Vary the evidence seen earlier without changing a single question.
    for(let k=0;k<24;k++){
      const carry=structuredClone(original.carry);
      Object.values(carry.past).slice(0,k).forEach(p=>p.saw.push('extra'));
      const s={...original,carry}, c=current(s), {answer}=c.review(s);
      bins[Number(answer)-1]++;
      const report=c.recollections(s);
      assert.equal(report.length,3);
      assert.deepEqual(report,c.recollections(s));
      assert.equal(report.flatMap(r=>r.voices).filter(v=>!v.agrees).length,1);
      const liar=rows(s).findIndex(r=>r.role==='threat');
      assert.equal(report[answer-1].voices[liar].agrees,false);
      for(const r of report)for(const v of r.voices)for(const lang of [0,1]){
        assert.equal(r.entry[lang].includes(v.quote[lang]),v.agrees);
      }
    }
    assert.ok(bins.every(n=>n>0),String(bins));
  }
});
test('the desk and automatic officers both reject splitting a lone entry',()=>{
  const s=compareAll(investigate(openNight(fresh(1))));
  assert.equal(rows(s).length,1);
  assert.equal(permitted(s,'split'),false);
  assert.ok(options(s).every(([m])=>m!=='split'));
  assert.equal(stamp(s,'split',rows(s)[0].seat),s);
});
test('old night seven still accepts its original marked row, including a paused ruling',()=>{
  const old=fresh(2);
  delete old.revisedFrom;
  const {save}=playWeek(silent,2);
  const raw={...old,nights:save.nights.slice(0,6),run:{day:7,level:2,events:save.nights[6].events.filter(e=>e.index<7)}};
  const paused=readable(JSON.parse(JSON.stringify(raw)));
  const s=resume(paused);
  assert.equal(current(s).review(s).answer,'1');
  const last=outcomes(s,undefined,false).find(o=>o.mode==='split'&&!o.bad).s;
  const loaded=resume(readable(JSON.parse(JSON.stringify(hold(paused,last)))));
  assert.deepEqual(loaded.result,last.result);
  assert.equal(loaded.result.review,'1');
});
test('expert referrals can run out each night without preventing a single rescue or reading files for you',()=>{
  const used=[], after=[];
  playWeek(s=>{
    const x=register(act(s,'scan')), y=act(x,'consult');
    if(x.day===1||!linesLeft(x))assert.equal(y,x);
    else{
      assert.equal(y.lines,x.lines+1);
      assert.equal(new Set(y.referral).size,2,current(x).id);
      assert.equal(x.files,y.files);
      assert.equal(x.links,y.links);
      assert.equal(act(y,'consult'),y);
      assert.deepEqual(replay(y.events,y.start).referral,y.referral);
    }
    const o=outcomes(y,undefined,false)[0];
    assert.equal(o.bad,0,current(s).id);
    if(!linesLeft(y))after.push(...o.chosen);
    return o.s;
  },2,s=>used.push(s.lines));
  assert.deepEqual(used,[0,3,4,4,3,3,3]);
  assert.ok(after.includes('recount'));
});
test('every control tip points to comparable sources, including security footage',()=>{
  playWeek(s=>{
    if(s.day>1){
      const x=act(register(act(s,'scan')),'consult');
      const key=[...x.referral].sort().join('+');
      const read=compareAll(investigate(x,{ask:false}));
      assert.ok(citable({...read,level:2},key),current(s).id+' '+key);
    }
    return silent(s);
  },1);
});
test('HS 082 is a single group ruling with separate passenger, sensor and visible counts',()=>{
  playWeek(s=>{
    if(current(s).group){
      const x=investigate(s,{ask:false});
      assert.match(x.files.find(f=>f.id==='live').body[0],/19명/);
      const a=stamp(x,'admit').result;
      assert.equal(a.left.length,1);
      assert.equal(a.exits,1);
      assert.deepEqual(a.seen,[]);
      assert.equal(a.breach,true);
      const outcomesHere=outcomes(s,undefined,false).filter(o=>o.mode==='hold');
      assert.equal(outcomesHere.find(o=>!o.chosen.length).s.result.harm,true);
      assert.equal(outcomesHere.find(o=>o.chosen.includes('recount')).s.result.harm,false);
    }
    return silent(s);
  },2);
});
