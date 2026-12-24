import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../../src/night/engines/shift.js';
import {nights} from './helpers/nights.js';
const {shortRoster:roster}=nights[0];
import {episodeDigest} from './helpers/episode-walk.js';

// 3,339 ways through the first night. What each stamp leads to was recorded before questions became
// optional, and must stay the same whether or not anyone is asked anything.
for(const silent of [false,true])test('the original six inspections end the same way, '+(silent?'asking nothing':'asking first'),()=>{
  const {digest,rulings,totals}=episodeDigest(engine,roster,silent);
  assert.deepEqual(totals,{runs:3339,safe:2,cost:664,inside:2673});
  assert.equal(rulings,'38dd80d2a7dbd90bc70c2b579bdee146e86d2e7436407dcd9a69a611d60e6138');
  assert.equal(digest,silent?'5793dab2f3d6419cb7df73b87a2cc3285e7821f5600f675c164750655284a5df':
    'b3b65c51cbb3732f1edf921070af06f39b4fa295d4f8ccc4676ea9b0a6a1e436');
});
