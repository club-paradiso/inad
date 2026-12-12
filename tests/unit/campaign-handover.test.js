import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetStorage } from './setup.js';
import { state, session, resetSessionState } from '../../src/js/state.js';
import { buildSession, current } from '../../src/js/engines/queue-engine.js';
import { initCase, lookup, selectDocument, storyAction } from '../../src/js/engines/case-engine.js';
import { prepareCampaignForStart, CAMPAIGN_ARCS, freshCampaign, saveCampaign, loadCampaign, campaignDaySeed, advanceCampaign, storyDossier, storyStatusInfo, fileStoryReview, finalizeStoryForCase } from '../../src/js/engines/campaign-engine.js';

beforeEach(() => {
  resetStorage();
  resetSessionState();
  buildSession(271828);
  Object.assign(state, { started: true, campaignDay: 0, campaignId: 'holiday' });
});
function start(id = 'holiday') {
  state.campaignId = id;
  assert.ok(saveCampaign(freshCampaign(id)));
  return enter();
}
function enter() {
  const save = loadCampaign();
  state.campaignDay = save.day;
  buildSession(campaignDaySeed(save));
  const anchor = CAMPAIGN_ARCS[save.id].chapters[save.day].anchor;
  state.caseIndex = session.queue.findIndex((q) => q.caseId === anchor);
  assert.notEqual(state.caseIndex, -1);
  initCase(true);
  return current();
}
function advance() {
  const result = { id: 'day-' + state.campaignDay, seed: session.seed, grade: 'A', overall: 90, ops: 90 };
  assert.ok(advanceCampaign(result));
  assert.equal(advanceCampaign(result), null);
  return enter();
}
const read = (kind) => selectDocument(current().docs.findIndex((d) => d.k === kind));

test('three old action IDs, a guessed disposition, and unrelated sources cannot open a campaign record', () => {
  const c = start();
  for (const id of ['source', 'entity', 'relevance', 'archive']) assert.equal(storyAction(id).ok, false);
  assert.equal(fileStoryReview(c, 'same'), false);
  lookup('history'); read('HOTEL');
  assert.equal(storyDossier().record, null);
  assert.doesNotMatch(JSON.stringify(storyDossier()), /HJ-42|SG-17/);
  assert.equal(finalizeStoryForCase(c, '처리').status, 'missed');
});

test('holiday: compare source, revise the hypothesis and resolve a limited claim across three days', () => {
  const c = start();
  const legal = JSON.stringify([c.resolution, c.required, c.evidence, state.score]);
  read('PNR');
  assert.match(storyDossier().record.ko, /HJ-42/);
  assert.equal(storyDossier().reference, null);
  assert.equal(fileStoryReview(c, 'same'), false);
  const before = state.caseWorkSeconds, cost = storyDossier().seconds;
  assert.equal(storyAction('archive').ok, true);
  assert.equal(storyAction('archive').already, true);
  assert.ok(fileStoryReview(c, 'different'));
  assert.equal(storyDossier().reason, null);
  assert.equal(storyStatusInfo()[0], 'partial');
  assert.ok(fileStoryReview(c, 'same'));
  assert.equal(fileStoryReview(c, 'same'), false);
  assert.equal(state.caseWorkSeconds, before + cost);
  assert.equal(JSON.stringify([c.resolution, c.required, c.evidence, state.score]), legal);
  assert.equal(finalizeStoryForCase(c, '처리').status, 'complete');

  const c2 = advance();
  assert.equal(storyDossier(c), null);
  assert.equal(storyDossier().reference, null);
  lookup('pnr');
  assert.match(storyDossier().reference.ko, /HJ-42/);
  assert.equal(storyDossier().inherited, true);
  assert.equal(storyAction('archive').ok, false);
  assert.equal(fileStoryReview(c, 'unknown'), false);
  assert.ok(fileStoryReview(c2, 'unknown'));
  assert.match(storyDossier().reason.ko, /명부가 필요/);
  assert.equal(storyDossier().reply, null);
  finalizeStoryForCase(c2, '처리');

  const c3 = advance();
  assert.ok(!storyDossier().reply);
  read('PNR');
  assert.match(storyDossier().reply.ko, /명부에 없음/);
  assert.ok(fileStoryReview(c3, 'different'));
  assert.match(finalizeStoryForCase(c3, '처리').summary, /명부에 없음/);
});

test('explicit request and missing notes have different handovers, each recoverable independently', () => {
  const c = start();
  read('PNR');
  assert.ok(fileStoryReview(c, 'hold'));
  finalizeStoryForCase(c, '처리');
  const c2 = advance();
  read('PNR');
  assert.equal(storyDossier().pending, true);
  assert.equal(storyDossier().reference, null);
  assert.equal(storyAction('archive').ok, true);
  assert.match(storyDossier().reference.ko, /HJ-42/);
  assert.equal(finalizeStoryForCase(c2, '처리').status, 'partial');
  advance(); read('PNR');
  assert.equal(storyDossier().pending, false);
  assert.equal(storyDossier().reference, null);
  assert.equal(storyAction('archive').ok, true);
  assert.ok(!storyDossier().reply);
});

test('legacy summaries remain history without turning unverified action counts into records', () => {
  start();
  const save = loadCampaign();
  save.story = { version: 1, chapters: { 0: { status: 'complete', summary: 'old record', actions: ['source', 'entity', 'relevance'] } } };
  saveCampaign(save);
  assert.equal(storyStatusInfo()[0], 'pending');
  advance(); read('PNR');
  assert.equal(storyDossier().inherited, false);
  assert.equal(loadCampaign().story.chapters[0].summary, 'old record');
});

test('all chapter sources are reachable in both locales and are tied to current duty and case', () => {
  for (const [id, arc] of Object.entries(CAMPAIGN_ARCS)) {
    resetStorage();
    start(id);
    for (const [day, d] of arc.chapters.entries()) {
      if (day) advance();
      assert.equal(storyDossier().reference, null);
      if (d.gate.doc) read(d.gate.doc);
      else lookup(d.gate.lookup);
      if (!day) assert.ok(storyAction('archive').ok);
      const v = storyDossier();
      for (const lang of ['ko', 'en']) {
        for (const pair of [v.record, v.reference, v.question, v.title, v.hint, d.reason]) assert.ok(pair[lang].length);
      }
      assert.ok(fileStoryReview(current(), d.relation));
      assert.equal(finalizeStoryForCase(current(), '처리').status, 'complete');
      state.ended = true;
      assert.equal(fileStoryReview(current(), 'hold'), false);
    }
  }
});

test('an unavailable campaign slot does not mark ordinary duty as a saved campaign', () => {
  const old = localStorage.setItem;
  try {
    localStorage.setItem = () => { throw new Error('quota'); };
    assert.equal(prepareCampaignForStart(), null);
    assert.equal(state.campaignId, 'none');
    assert.equal(loadCampaign(), null);
  } finally { localStorage.setItem = old; }
});
