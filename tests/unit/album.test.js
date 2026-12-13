import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetStorage } from './setup.js';
import { album, ALBUM_KEY, validAlbum } from '../../src/js/engines/album.js';
import { CONTENT_VERSION, RELATIONS } from '../../src/js/engines/comparison-rules.js';
import { coreCaseMap } from '../../src/js/engines/queue-engine.js';
import { episodes, leads, findings, progress } from '../../src/js/ui/arrivals.js';
import { makeBundle, applyBundle, validateBundle } from '../../src/js/engines/save-engine.js';

beforeEach(resetStorage);
const record = (caseId,id) => ({ caseId,id,contentVersion:CONTENT_VERSION,status:RELATIONS[caseId].find(r=>r.id===id).status });
test('12 casebook entries and 24 independent goals map to authored comparisons; every goal has a translated lead', () => {
  assert.deepEqual(new Set(episodes.map(e=>e.id)),new Set(coreCaseMap.keys()));
  assert.equal(episodes.length,12);
  episodes.forEach((e,i)=>{
    assert.equal(e.paths.length,2);
    e.paths.forEach((p,j)=>{
      assert.ok(p.ko && p.en && leads[i][j][0] && leads[i][j][1] && p.ids.length);
      for (const id of p.ids) assert.deepEqual(findings(i,[record(e.id,id)],CONTENT_VERSION),[j===0,j===1]);
    });
  });
});
test('only completed runs earn marks, and a retry has independent focus even when history fills', () => {
  const id=episodes[0].id;
  const rows=[record(id,'guests')];
  assert.deepEqual(findings(0,rows,CONTENT_VERSION),[true,false]);
  assert.equal(album()[0],0);
  rows.shift();
  assert.equal(progress(0,17,rows,CONTENT_VERSION).after,5);
  const retry=[record(id,'companion'),record('ICN-S1-002','hotel'),{...record(id,'guests'),contentVersion:0},{...record(id,'guests'),status:'invalid'}];
  assert.equal(progress(0,100,retry,CONTENT_VERSION).earned,11);
  assert.equal(album()[0],15);
  assert.equal(progress(0,100,retry,CONTENT_VERSION).after,15);
  assert.equal(album()[1],0);
});
test('backup round trip, legacy absence, corrupted and future casebooks preserve existing progress', () => {
  progress(2,100,[],CONTENT_VERSION);
  const backup=makeBundle();
  assert.equal(validateBundle(backup).ok,true);
  resetStorage();
  assert.equal(applyBundle(backup).ok,true);
  assert.equal(album()[2],3);
  assert.equal(applyBundle(makeBundle({'inad-font':'normal'})).ok,true);
  assert.equal(album()[2],3);
  assert.equal(validAlbum({version:1,pages:Array(12)}),false);
  for (const n of [2,4,16,-1,1.3,'3',null,NaN,Infinity]) {
    assert.equal(validAlbum({version:1,pages:Array(12).fill(n)}),false);
  }
  for (const raw of ['{',JSON.stringify({version:2,pages:album()})]) {
    localStorage.setItem(ALBUM_KEY,raw);
    assert.equal(validateBundle(makeBundle()).ok,false);
    assert.equal(applyBundle(backup).ok,false);
    assert.equal(progress(0,100,[],CONTENT_VERSION).saved,false);
    assert.equal(localStorage.getItem(ALBUM_KEY),raw);
  }
});
