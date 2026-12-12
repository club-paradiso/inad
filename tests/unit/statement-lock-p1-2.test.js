import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { CASES } from '../../src/data/cases.js';
import { state, session } from '../../src/js/state.js';
import { buildSession, current } from '../../src/js/engines/queue-engine.js';
import { initCase, lookup, ask, selectDocument } from '../../src/js/engines/case-engine.js';
import { requestInterpreter } from '../../src/js/engines/language-engine.js';
import { comparisonSelection, evaluateStatementLock, statementDocumentCandidates, compareEvidence } from '../../src/js/engines/statement-lock-engine.js';
import { CONTENT_VERSION, RELATIONS } from '../../src/js/engines/comparison-rules.js';

buildSession(271828);
function start(id) {
  state.caseIndex = session.queue.findIndex(q => (q.caseId || q.normalId) === id);
  initCase(true); requestInterpreter();
}
function answer(id) {
  const c = current();
  if (id === '__initial') return comparisonSelection({ type: 'statement', logIndex: state.logs.findIndex(l => l.type === 'alien') });
  const q = c.questions.find(x => x.id === id);
  for (const t of q.requires || []) {
    if (state.performed.includes(t)) continue;
    if (t.startsWith('QUESTION_')) answer(t.slice(9));
    else if (t.startsWith('LOOKUP_')) lookup(t.slice(7));
  }
  assert.ok(ask(q).ok);
  return comparisonSelection({ type: 'statement', logIndex: state.logs.findLastIndex(l => l.type === 'alien') });
}
const query = kind => { lookup(kind); return comparisonSelection({ type: 'lookup', kind }); };
function field(t) {
  const c = current();
  const i = c.docs.findIndex(d => d.k === t.key);
  const [fieldName, fieldValue] = c.docs[i].fields[t.index];
  assert.equal(fieldValue, t.value);
  selectDocument(i);
  return comparisonSelection({ type: 'doc', key: t.key, fieldName, fieldValue });
}

test('all authored cases have document relations, unique local IDs and valid references', () => {
  for (const c of CASES) {
    const rules = RELATIONS[c.id];
    assert.ok(rules.some(r => r.target.type === 'doc'), c.id);
    assert.equal(new Set(rules.map(r => r.id)).size, rules.length);
    for (const r of rules) {
      const known = x => x === '__initial' || c.questions.some(q => q.id === x);
      assert.ok(known(r.questionId) && (!r.followUp || known(r.followUp)), c.id + r.id);
      if (r.target.type === 'statement') assert.ok(known(r.target.questionId));
      if (r.requiresLookup) assert.ok(c.lookups[r.requiresLookup]);
    }
  }
});

// All earlier 12 positive checks remain covered, now with real acquisition.
// Also exercise every reviewed negative and partial case, and replay each command.
for (const [caseId, rules] of Object.entries(RELATIONS)) for (const r of rules) {
  test(caseId + '/' + r.id + ' → ' + r.status + ' only after obtaining the selected record', () => {
    start(caseId);
    const c = current(), source = answer(r.questionId), t = r.target;
    const target = t.type === 'doc' ? field(t) : t.type === 'lookup' ? query(t.kind) : answer(t.questionId);
    assert.ok(source && target);
    if (r.requiresLookup) {
      assert.ok(!statementDocumentCandidates(c, r.questionId).some(x => x.key === t.key));
      const blocked = evaluateStatementLock(source, target);
      assert.equal(blocked.status, 'discrepancy');
      assert.ok(!state.performed.includes('LOCK_' + r.id));
      assert.deepEqual(blocked.unlockedQuestions, []);
      query(r.requiresLookup);
    }
    if (t.type === 'doc') {
      const hints = statementDocumentCandidates(c, r.questionId);
      assert.equal(hints.some(x => x.key === t.key && x.fieldPattern.test(target.fieldName)), r.status !== 'unrelated');
    }
    const { stress, rapport } = state.behavior;
    const clues = [...state.discoveredClues], score = state.score, work = state.caseWorkSeconds;
    const result = evaluateStatementLock(source, target);
    assert.equal(result.status, r.status);
    assert.equal(result.id, r.id);
    assert.equal(result.isFirstDiscovery, true);
    for (const id of result.unlockedQuestions) {
      assert.equal(id, r.followUp);
      assert.ok(state.performed.includes('UNLOCK_Q_' + id));
      assert.ok((c.questions.find(q => q.id === id).requires || []).every(dep => state.performed.includes(dep)));
    }
    assert.equal(evaluateStatementLock(source, target).isFirstDiscovery, false);
    assert.deepEqual([...state.discoveredClues], clues, 'no clues synthesized by comparison');
    assert.equal(state.score, score);
    assert.equal(state.caseWorkSeconds, work);
    assert.equal(state.behavior.stress, stress);
    assert.equal(state.behavior.rapport, rapport);
    assert.equal(state.comparisonResults.length, 1);
  });
}

const context = { caseId: 'NORMAL-TEST', looked: new Set() };
const record = { caseId: context.caseId, contentVersion: CONTENT_VERSION };
for (const [questionId, key, fieldName, fieldValue, text, expected] of [
  ['return', 'PNR', '귀국편', '미발권', '왕복 항공권을 발권했습니다.', 'GENERIC_PNR_RETURN'],
  ['stay', 'E-ARRIVAL', '체류지', '친구 집', '호텔에서 머물겠습니다.', 'GENERIC_STAY'],
  ['funds', 'E-ARRIVAL', '체재비', '150,000원', '100만원 현금이 있습니다.', 'GENERIC_FUNDS'],
  ['detail', 'VISA', '체류자격', 'C-3-9', '현금으로 사례비를 받기로 했습니다.', 'GENERIC_VISA_PURPOSE']
]) {
  test('procedural comparison ' + expected + ' cannot decide a verdict', () => {
    const source = { ...record, type: 'statement', id: 's', questionId, text };
    const target = { ...record, type: 'doc', id: 'd', key, fieldName, fieldValue };
    const result = compareEvidence(source, target, context);
    assert.equal(result.status, 'discrepancy');
    assert.equal(result.id, expected);
    assert.equal(compareEvidence({ ...source, text: '관광 후 돌아갑니다.' }, target, context).status, 'unassessed');
  });
}

test('seeded review stories resolve their own question only via the executed record', () => {
  const covered = new Set();
  for (const seed of [271828, 314159, 12, 18, 19, 20, 35]) {
    buildSession(seed);
    for (const c of session.normalCases.filter(c => c.anomaly && c.anomaly !== 'stayExpiry')) {
      start(c.id);
      const source = answer('detail');
      const kind = ['pnrAgency', 'ticketName'].includes(c.anomaly) ? 'pnr' : 'contact';
      assert.equal(comparisonSelection({ type: 'lookup', kind }), null);
      assert.equal(evaluateStatementLock(source, query(kind)).status, 'consistent', c.id);
      covered.add(c.anomaly);
    }
  }
  assert.equal(covered.size, 5);
});
