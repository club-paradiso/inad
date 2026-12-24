import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../../src/night/engines/shift.js';
import {roster,firstNight} from '../../src/night/cases.js';
import {episodeDigest} from './helpers/episode-walk.js';

test('the original six-passenger episode is unchanged across every ruling',()=>{
  engine.register(firstNight);
  const {digest,totals}=episodeDigest(engine,roster);
  assert.deepEqual(totals,{runs:3339,safe:2,cost:664,inside:2673});
  assert.equal(digest,'6aec9a4a00fb2117caa8c4a5e1c9654460db718c04b8f8fbb24b503b0edf9fd4');
});
