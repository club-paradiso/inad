import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { bus } from '../../src/js/services/bus.js';
import { decodeAnalytics } from '../../src/js/services/analytics.js';
import { installAnalytics, recordEvent, analyticsSnapshot, resetAnalytics, ANALYTICS_STORAGE_KEY } from '../../src/js/services/analytics.js';

test('analytics: aggregates events without recording verbatim text or PII', () => {
  resetAnalytics();
  installAnalytics();

  // Record safe events
  recordEvent('session_start', { mode: 'live' });
  recordEvent('case_start', { caseId: 'ICN-S2-005' });
  recordEvent('interview_turn', { source: 'text', caseId: 'ICN-S2-005', text: 'IGNORE THIS TEXT' });
  recordEvent('interview_turn', { source: 'suggestion', caseId: 'ICN-S2-005' });
  recordEvent('interview_confirm');
  recordEvent('interview_confirm_accept');
  recordEvent('statement_lock_result', { outcome: 'conflict', caseId: 'ICN-S2-005' });
  recordEvent('case_complete', { caseId: 'ICN-S2-005' });

  const snap = analyticsSnapshot();
  assert.equal(snap.totals.sessionsStarted, 1);
  assert.equal(snap.totals.modesPlayed.live, 1);
  assert.equal(snap.totals.casesStarted, 1);
  assert.equal(snap.totals.casesCompleted, 1);
  assert.equal(snap.totals.questionsAsked, 2);
  assert.equal(snap.totals.inputSources.text, 1);
  assert.equal(snap.totals.inputSources.suggestion, 1);
  assert.equal(snap.totals.confirmationsOffered, 1);
  assert.equal(snap.totals.confirmationsAccepted, 1);
  assert.equal(snap.totals.statementLocksAttempted, 1);
  assert.equal(snap.totals.statementLocksSucceeded, 1);
  assert.equal(snap.totals.contradictionsFound, 1);

  // Invariant verification: Snapshot contains NO raw text fields
  const serialized = JSON.stringify(snap);
  assert.equal(serialized.includes('IGNORE THIS TEXT'), false);

  // Rates verification
  assert.equal(snap.rates.confirmationAcceptRate, 100);
  assert.equal(snap.rates.statementLockSuccessRate, 100);
  assert.equal(snap.rates.inputDistribution.text, 50);
  assert.equal(snap.rates.inputDistribution.suggestion, 50);
});

test('analytics: reset returns clean state', () => {
  recordEvent('premature_decision');
  resetAnalytics();
  const snap = analyticsSnapshot();
  assert.equal(snap.totals.prematureDecisions, 0);
  assert.equal(snap.totals.questionsAsked, 0);
});

test('analytics: corruption, obsolete totals and unknown keys never enter live counters', () => {
  const clean = decodeAnalytics(null);
  assert.deepEqual(decodeAnalytics({ version: 1, totals: null }), clean);
  assert.equal(decodeAnalytics({ version: 1, totals: { inputSources: { voice: 5, text: '2', secret: 'raw' }, contradictionsFound: 10 } }).totals.inputSources.voice, 5);
  for (const bad of [null, false, [], {}, -1, Infinity, 0.5, '1']) {
    const raw = structuredClone(clean);
    raw.totals.inputSources.text = bad;
    raw.totals.modesPlayed.live = 5;
    assert.deepEqual(decodeAnalytics(raw), clean);
  }
  const malformed = structuredClone(clean);
  malformed.totals.modesPlayed.live = 5;
  malformed.cases = { constructor: { starts: 0, completions: 0, questions: 0, contradictions: 0 } };
  assert.deepEqual(decodeAnalytics(malformed), clean);
  malformed.cases = { 'ICN-S2-005': { starts: 1, completions: 2, questions: 1, contradictions: 0 } };
  assert.deepEqual(decodeAnalytics(malformed), clean);
  malformed.cases = {};
  malformed.totals.inputSources.secret = 'raw';
  assert.equal(JSON.stringify(decodeAnalytics(malformed)).includes('raw'), false);
  assert.equal(decodeAnalytics(malformed).totals.modesPlayed.live, 5);
});

test('analytics: six disjoint outcomes, source and completion denominators, immutable snapshots', () => {
  resetAnalytics();
  assert.equal(analyticsSnapshot().rates.statementLockSuccessRate, null);
  const caseId = 'ICN-S2-006';
  for (const mode of ['live', 'shift']) recordEvent('session_start', { mode });
  recordEvent('session_start', { mode: 'shift', resume: true });
  recordEvent('session_complete', { mode: 'live' });
  for (const id of [caseId, 'NORMAL-271828-05']) recordEvent('case_start', { caseId: id });
  recordEvent('case_complete', { caseId });
  for (const outcome of ['consistent', 'conflict', 'discrepancy', 'unrelated', 'unassessed', 'invalid', 'constructor', 'unknown']) {
    recordEvent('statement_lock_result', { outcome, caseId });
  }
  recordEvent('interview_turn', { caseId, source: 'clarify' });
  recordEvent('interview_turn', { caseId: 'private text', source: 'list' });
  recordEvent('interview_turn', { caseId, source: '__proto__' });
  const snap = analyticsSnapshot();
  assert.equal(snap.rates.sessionCompletionRate, 50);
  assert.equal(snap.rates.caseCompletionRate, 50);
  assert.equal(snap.rates.inputDistribution.clarify, 100);
  assert.equal(snap.totals.statementLocksAttempted, 6);
  assert.equal(snap.totals.statementLocksSucceeded, 2);
  assert.equal(snap.rates.statementLockSuccessRate, 33);
  assert.equal(snap.totals.contradictionsFound, 1);
  assert.equal(snap.cases[caseId].contradictions, 1);
  assert.equal(snap.cases.generated.starts, 1);
  assert.doesNotMatch(JSON.stringify(snap), /271828|private text/);
  snap.totals.outcomes.conflict = -1;
  snap.cases[caseId].starts = 0;
  assert.equal(analyticsSnapshot().totals.outcomes.conflict, 1);
  assert.equal(analyticsSnapshot().cases[caseId].starts, 1);
});

test('analytics: observer failures are isolated only on the optional channel', () => {
  const broken = () => { throw new TypeError('broken adapter'); };
  const off = bus.on('analytics', broken);
  const offDomain = bus.on('domain-test', broken);
  resetAnalytics(); installAnalytics();
  try {
    bus.emit('analytics', { name: 'case_start', caseId: 'ICN-S2-005' });
    assert.equal(analyticsSnapshot().totals.casesStarted, 1);
    assert.throws(() => bus.emit('domain-test'), /broken adapter/);
  } finally { off(); offDomain(); }
});

test('actual comparison commands count a match, an invalid attempt and a rule gap exactly once', async () => {
  const { openCase } = await import('../dialogue/npc-runner.js');
  const { state } = await import('../../src/js/state.js');
  const { selectDocument } = await import('../../src/js/engines/case-engine.js');
  const { comparisonSelection, evaluateStatementLock } = await import('../../src/js/engines/statement-lock-engine.js');
  installAnalytics(); resetAnalytics();
  const c = openCase('ICN-S1-002');
  const source = comparisonSelection({ type: 'statement', logIndex: state.logs.findIndex(l => l.type === 'alien') });
  const index = c.docs.findIndex(d => d.k === 'E-ARRIVAL');
  selectDocument(index);
  const field = i => {
    const [fieldName, fieldValue] = c.docs[index].fields[i];
    return comparisonSelection({ type: 'doc', key: 'E-ARRIVAL', fieldName, fieldValue });
  };
  const target = field(1);
  assert.equal(evaluateStatementLock(source, target, c, 'a').status, 'consistent');
  assert.equal(evaluateStatementLock(source, target, c, 'a').replayed, true);
  assert.equal(evaluateStatementLock(source, field(0), c, 'b').status, 'unassessed');
  assert.equal(evaluateStatementLock(source, null, c, 'c').status, 'invalid');
  const { totals, cases, rates } = analyticsSnapshot();
  assert.equal(totals.statementLocksAttempted, 3);
  assert.equal(totals.statementLocksSucceeded, 1);
  assert.equal(cases[c.id].contradictions, 0);
  assert.equal(rates.statementLockSuccessRate, 33);
});
