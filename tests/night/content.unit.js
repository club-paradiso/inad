import test from 'node:test';
import assert from 'node:assert/strict';
import {nights} from './helpers/nights.js';
import {checkNight,worldOf} from './helpers/check-night.js';

const world=worldOf(nights);
test('every night definition is complete and refers only to things that exist',()=>{
  const bad=nights.flatMap(n=>checkNight(n,world));
  assert.deepEqual(bad,[]);
  assert.equal([...world.cases.keys()].filter(k=>k.startsWith('duplicate')).length,0);
});
test('one run through the week is 48 inspections in the planned order',()=>{
  assert.deepEqual(nights.map(n=>n.day),[1,2,3,4,5,6,7]);
  assert.deepEqual(nights.map(n=>n.roster.length),[6,6,7,7,7,7,8]);
});
test('the definition checker really notices broken cases',()=>{
  const base=nights[1], first=base.roster[0];
  const broken=(patch,change={})=>checkNight({...base,...change,roster:[{...first,...patch},...base.roster.slice(1)]},world).join('\n');
  assert.match(broken({handover:['nowhere']}),/record nowhere does not exist/);
  assert.match(broken({truth:['한국어만','']}),/needs KO and EN/);
  assert.match(broken({time:'00:00'}),/is not after/);
  assert.match(broken({sets:[{if:'@typo',flag:'x'}]}),/flag typo is never set/);
  assert.match(broken({sets:[{if:'^self=admit',flag:'x'}]}),/has not happened yet/);
  assert.match(broken({links:[...first.links,{a:'claim',b:'ghost',body:['가','a']}]}),/unknown record ghost/);
  assert.match(broken({questions:first.questions.map((q,i)=>i?q:{...q,needs:first.questions[1].id}).map((q,i)=>i===1?{...q,needs:first.questions[0].id}:q)}),/can never be opened/);
  assert.match(broken({id:base.roster[1].id}),/duplicate case id/);
  assert.match(broken({},{calls:[{id:'x',at:99,title:['가','a'],body:['가','a'],choices:[]}]}),/never rings/);
});
