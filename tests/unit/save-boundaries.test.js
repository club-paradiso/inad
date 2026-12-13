import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetStorage } from './setup.js';
import { state, session, resetSessionState } from '../../src/js/state.js';
import * as save from '../../src/js/engines/save-engine.js';
import { persistCompletedSession } from '../../src/js/engines/case-engine.js';
import { atlasScenario } from '../../src/js/engines/atlas-library.js';
import { emptyAtlasCase, atlasCaseValid } from '../../src/js/engines/atlas-engine.js';

const checkpoint = JSON.stringify({ version: 1, seed: 91, nextIndex: 4 });
beforeEach(() => {
  resetStorage();
  resetSessionState(); session.seed = 91;
  Object.assign(state, { countryId: 'KR', sessionMode: 'shift', started: true });
  save.trackSavedSlots();
  save.resetData('all');
});

test('a quick-shift award never consumes an unrelated regular checkpoint', () => {
  localStorage.setItem(save.PROGRESS_KEY, checkpoint);
  save.trackSavedSlots();
  state.sessionMode = 'quick';
  persistCompletedSession('B', { mode: 'quick' });
  assert.equal(localStorage.getItem(save.PROGRESS_KEY), checkpoint);
  assert.equal(save.loadMeta().sessions[0].mode, 'quick');
});

test('checkpoint damaged before launch stays exportable and read only', () => {
  for (const raw of ['{broken', 'null', '{"version":1}', '{"version":1,"seed":1,"nextIndex":2,"contentVersion":"future"}']) {
    localStorage.setItem(save.PROGRESS_KEY, raw);
    save.trackSavedSlots();
    assert.equal(save.loadProgressSave(), null);
    assert.equal(save.clearProgressSave(), false);
    assert.equal(save.saveProgressSnapshot(2), false);
    assert.equal(save.makeBundle().payload[save.PROGRESS_KEY], raw);
  }
});

test('an unreadable save, cyclic input and deep nesting fail without a stack overflow', () => {
  const p = JSON.parse(checkpoint); p.extra = p;
  assert.equal(save.migrateProgress(p), null);
  const nested = JSON.parse('['.repeat(5000) + '0' + ']'.repeat(5000));
  assert.equal(save.migrateProgress({ ...JSON.parse(checkpoint), nested }), null);
});

test('existing evidence in another tab wins over stale saves, deletes and imports', () => {
  localStorage.setItem(save.PROGRESS_KEY, checkpoint);
  save.trackSavedSlots();
  const old = save.makeBundle();
  const next = JSON.stringify({ version: 1, seed: 91, nextIndex: 5 });
  localStorage.setItem(save.PROGRESS_KEY, next);
  assert.equal(save.loadProgressSave().nextIndex, 5);
  assert.equal(save.saveProgressSnapshot(1), false);
  assert.equal(save.clearProgressSave(), false);
  assert.equal(save.applyBundle(old).ok, false);
  assert.equal(localStorage.getItem(save.PROGRESS_KEY), next);
  save.trackSavedSlots();
  assert.equal(save.saveProgressSnapshot(6), true);
  assert.equal(save.saveProgressSnapshot(7), true);
});

test('unsupported Atlas cases are rejected even if a content library is missing', () => {
  const c = atlasScenario('CA', 'SIM-CA-01');
  const v = emptyAtlasCase(c);
  assert.equal(atlasCaseValid(v, null), false);
});

test('Atlas comparison history must describe the actual pair and acquired facts', () => {
  const c = atlasScenario('CA', 'SIM-CA-01');
  const v = emptyAtlasCase(c);
  const x = c.comparisons.find((item) => item.findingId === 'CA01_TICKET_MATCHES_STMT');
  v.graph.history.push({ time: 1, factA: x.facts[0], factB: x.facts[1], findingId: x.findingId, type: x.type });
  v.graph.discoveries.push(x.findingId);
  assert.equal(atlasCaseValid(v, c), false, 'statement never obtained');
  v.asked.push('clarify');
  assert.equal(atlasCaseValid(v, c), true);
  v.graph.history[0].type = 'CONFLICT';
  assert.equal(atlasCaseValid(v, c), false);
});

test('removal denied after completion cannot award the same checkpoint twice', () => {
  assert.equal(save.saveProgressSnapshot(36), true);
  const remove = localStorage.removeItem;
  localStorage.removeItem = () => { throw Error('read only'); };
  try {
    const result = persistCompletedSession('A');
    assert.equal(state.sessionSaved, true);
    assert.equal(result.checkpointAt, JSON.parse(localStorage.getItem(save.PROGRESS_KEY)).savedAt);
    assert.equal(save.loadProgressSave(), null);
    assert.equal(persistCompletedSession('A'), null);
    assert.equal(save.loadMeta().sessions.length, 1);
  } finally { localStorage.removeItem = remove; }
});

test('failed career writes do not award XP or consume a completed checkpoint', () => {
  assert.equal(save.saveProgressSnapshot(36), true);
  const put = localStorage.setItem;
  localStorage.setItem = () => { throw Error('quota'); };
  try {
    assert.equal(persistCompletedSession('A'), null);
    assert.equal(state.sessionSaved, false);
    assert.equal(save.loadMeta().career.xp, 0);
    assert.equal(save.loadProgressSave().nextIndex, 36);
  } finally { localStorage.setItem = put; }
});

test('an import denied on remove rolls back writes and preserves an unrelated preference', () => {
  localStorage.setItem('inad-font', 'large');
  localStorage.setItem('inad-contrast', '1');
  const payload = save.collectPayload();
  const remove = localStorage.removeItem;
  localStorage.removeItem = function (k) {
    if (k === 'inad-contrast') throw Error('cannot remove');
    remove.call(this, k);
  };
  try {
    assert.equal(save.applyBundle(save.makeBundle({ 'inad-font': 'normal' })).ok, false);
    assert.deepEqual(save.collectPayload(), payload);
  } finally { localStorage.removeItem = remove; }
});

test('roundtrip retains campaign, completed work and settings, never a pending question or comparison', () => {
  state.logs = [{ type: 'officer', text: 'never-persist' }];
  state.interview = { draft: 'never-persist' };
  state.comparisonNotes = { a: 'never-persist' };
  state.comparisonResults = [{ requiredLookup: 'pnr', description: 'never-persist' }];
  localStorage.setItem('inad-font', 'large');
  localStorage.setItem('inad-country', 'KR');
  assert.equal(save.writeCampaignSave({ version: 1, id: 'holiday', day: 1, baseSeed: 99, story: { chapters: { 0: { actions: ['one'] } } } }), true);
  assert.equal(save.saveProgressSnapshot(5), true);
  const bundle = save.makeBundle();
  assert.equal(JSON.stringify(bundle).includes('never-persist'), false);
  assert.equal(save.resetData('all'), true);
  assert.equal(save.applyBundle(bundle).ok, true);
  assert.deepEqual(save.collectPayload(), bundle.payload);
  assert.equal(save.loadProgressSave().nextIndex, 5);
  assert.equal(save.loadCampaignSave().story.chapters[0].actions[0], 'one');
  assert.equal(save.saveWarning(), undefined);
});

test('campaign and career conflicts are preserved across a later read', () => {
  for (const [key, data, read, write] of [
    [save.META_KEY, save.emptyMeta(), save.loadMeta, save.saveMeta],
    [save.CAMPAIGN_KEY, { version: 1, id: 'holiday', day: 0, baseSeed: 4 }, save.loadCampaignSave, save.writeCampaignSave]
  ]) {
    save.trackSavedSlots();
    const raw = JSON.stringify({ ...data, marker: 'later tab' });
    localStorage.setItem(key, raw);
    assert.equal(read().marker, 'later tab');
    assert.equal(write(data), false);
    assert.equal(localStorage.getItem(key), raw);
  }
});

test('denied reads cannot be mistaken for an empty slot even if writes are allowed', () => {
  const get = localStorage.getItem;
  localStorage.setItem(save.PROGRESS_KEY, checkpoint);
  localStorage.getItem = function (key) {
    if (key === save.PROGRESS_KEY) throw Error('read denied');
    return get.call(this, key);
  };
  try {
    save.trackSavedSlots();
    assert.equal(save.saveProgressSnapshot(1), false);
    assert.equal(save.clearProgressSave(), false);
    assert.equal(save.applyBundle(save.makeBundle({})).ok, false);
  } finally { localStorage.getItem = get; }
  assert.equal(localStorage.getItem(save.PROGRESS_KEY), checkpoint);
});

test('checkpoint party references cannot create archives for another roster or future passengers', async () => {
  const { buildSession } = await import('../../src/js/engines/queue-engine.js');
  buildSession(141421);
  const [party] = session.parties;
  const [a, b] = [...party.members].sort((x, y) => x.queueIndex - y.queueIndex);
  const p = save.progressSnapshot(a.queueIndex + 1);
  p.partyArchive = [a.travelerId, b.travelerId, 'deleted'].map((id) => [id, { travelerId: id, pnr: party.sharedPNR }]);
  assert.equal(save.applyProgressToState({ ...p, seed: 123 }), false);
  save.applyProgressToState(p);
  assert.deepEqual([...session.partyArchive.keys()], [a.travelerId]);
  p.partyArchive[0][1].pnr = 'unrelated';
  save.applyProgressToState(p);
  assert.equal(session.partyArchive.size, 0);
});
