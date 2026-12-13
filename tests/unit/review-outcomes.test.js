import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { CASES } from '../../src/data/cases.js';
import { state, session } from '../../src/js/state.js';
import { buildSession, current } from '../../src/js/engines/queue-engine.js';
import { initCase, lookup, ask, selectDocument } from '../../src/js/engines/case-engine.js';
import { requestInterpreter } from '../../src/js/engines/language-engine.js';
import { comparisonSelection, evaluateStatementLock } from '../../src/js/engines/statement-lock-engine.js';
import { inspectionTrace, markFinding } from '../../src/js/engines/comparison-ledger.js';
import { knownEvidence } from '../../src/js/engines/disclosure.js';
import { decisionBasis } from '../../src/js/engines/decision-model.js';
import { validateClear } from '../../src/js/engines/legal-engine.js';
import { buildDebrief } from '../../src/js/engines/debrief-engine.js';

const passenger = id => CASES.find(c => c.id === id);
const reviewed = (c, performed) => {
  const ids = prefix => new Set(performed.filter(t => t.startsWith(prefix)).map(t => t.slice(prefix.length)));
  const st = { asked: ids('QUESTION_'), looked: ids('LOOKUP_'), stage: 'ADMITTED', performed };
  const evidence = knownEvidence(c, st);
  return { evidence, nodes: decisionBasis(c, st, { live: true, evidence }), report: buildDebrief(c, st) };
};

test('the final disposition does not imply that a secondary review ever took place', () => {
  const c = passenger('ICN-S1-001');
  for (const stage of ['ADMITTED', 'ENTRY_REFUSED', 'ARRESTED']) {
    const summary = performed => decisionBasis(c, { stage, performed }).find(n => n.domain === 'ADDITIONAL_VERIFICATION').summary;
    assert.match(summary([]), /일반심사/);
    assert.match(summary(['SECONDARY']), /입국재심/);
  }
});

test('a verified guest list and a contact lookup independently support lodging, never a flight', () => {
  const c = passenger('ICN-S2-006');
  const alt = [...c.required.filter(x => x !== 'LOOKUP_contact'), 'LOCK_guests'];
  for (const performed of [c.required, alt]) {
    assert.deepEqual(validateClear(c, performed), { ok: true });
    const { evidence, nodes, report } = reviewed(c, performed);
    for (const key of ['입국목적', '국내관계', '여행계획']) assert.equal(evidence[key][0], 'ok', key);
    assert.match(evidence['국내관계'][2], performed === alt ? /바우처/ : /명단/);
    assert.ok(nodes.filter(n => ['PURPOSE_COMPATIBILITY', 'ADDITIONAL_VERIFICATION'].includes(n.domain)).every(n => n.status === 'PASS'));
    assert.deepEqual(report.procedure.missing, []);
    const partial = performed.filter(t => t !== 'LOOKUP_pnr');
    assert.deepEqual(validateClear(c, partial).missing, ['LOOKUP_pnr']);
    const lodging = reviewed(c, partial).evidence;
    assert.equal(lodging['국내관계'][0], 'ok');
    assert.equal(lodging['여행계획'], undefined);
    assert.equal(lodging['입국목적'][0], 'warn');
  }
  const flight = reviewed(c, alt.filter(t => t !== 'LOCK_guests')).evidence;
  assert.equal(flight['국내관계'][0], 'warn');
  assert.equal(flight['여행계획'][0], 'ok');
});

test('alternatives for a ticket or a card establish exactly their own row', () => {
  for (const [id, replaced, substitutes, row] of [
    ['ICN-S1-001', 'QUESTION_return', ['LOCK_ticket', 'LOOKUP_pnr'], '여행계획'],
    ['ICN-S1-004', 'QUESTION_kor', ['LOCK_card'], '입국자격']
  ]) {
    const c = passenger(id);
    const path = [...c.required.filter(t => t !== replaced), ...substitutes];
    assert.deepEqual(validateClear(c, path), { ok: true });
    assert.equal(reviewed(c, path).evidence[row][0], 'ok');
    assert.equal(reviewed(c, path).evidence['국내관계'], undefined);
    assert.deepEqual(validateClear(c, path.filter(t => !t.startsWith('LOCK_'))).missing, [replaced]);
  }
});

test('a declared or confirmed round trip is not a source for a hidden flight number', () => {
  const c = passenger('ICN-S3-012');
  const summary = performed => reviewed(c, performed).nodes.find(n => n.domain === 'PERIOD_OF_STAY').summary;
  assert.doesNotMatch(summary(['QUESTION_purpose', 'QUESTION_hotel']), /NH864/);
  assert.doesNotMatch(summary(['LOOKUP_pnr']), /NH864/);
  assert.match(summary(['DOC_READ_' + c.docs.findIndex(d => d.k === 'PNR')]), /NH864/);
  const guest = passenger('ICN-S2-006');
  const statement = reviewed(guest, ['QUESTION_return']).nodes.find(n => n.domain === 'PERIOD_OF_STAY');
  assert.match(statement.summary, /GA879/);
  assert.doesNotMatch(statement.summary, /CGK/);
});

test('a guest-list lookup resolves the earlier holder question only with the booking answer', () => {
  buildSession(271828);
  state.caseIndex = session.queue.findIndex(q => q.caseId === 'ICN-S2-006');
  initCase(true); requestInterpreter();
  const c = current();
  assert.ok(ask(c.questions.find(q => q.id === 'hotel')).ok);
  const source = comparisonSelection({ type: 'statement', logIndex: state.logs.findLastIndex(l => l.type === 'alien') });
  selectDocument(2);
  const [fieldName, fieldValue] = c.docs[2].fields[0];
  const target = comparisonSelection({ type: 'doc', key: 'HOTEL', fieldName, fieldValue });
  assert.equal(evaluateStatementLock(source, target).status, 'discrepancy');
  const read = () => inspectionTrace(c, state).pairs[0];
  assert.ok(markFinding(c, state, read().ref, 'open'));
  lookup('contact');
  assert.ok(!read().explainedBy);
  assert.ok(ask(c.questions.find(q => q.id === 'bookingName')).ok);
  assert.match(read().explainedBy, /국내관계/);
  assert.equal(read().canCite, false);
  assert.equal(read().role, 'open');
  assert.ok(!state.performed.includes('LOCK_guests'));
  assert.ok(validateClear(c, state.performed).missing.includes('LOOKUP_pnr'));
});

test('a validity check narrows the expiry conflict without inventing an exact date, resolving it, or losing a note', () => {
  buildSession(271828);
  state.caseIndex = session.queue.findIndex(q => q.caseId === 'ICN-S1-003');
  initCase(true); requestInterpreter();
  const c = current();
  for (const id of ['residence', 'expiry']) assert.ok(ask(c.questions.find(q => q.id === id)).ok);
  const source = comparisonSelection({ type: 'statement', logIndex: state.logs.findLastIndex(l => l.type === 'alien') });
  selectDocument(1);
  const [fieldName, fieldValue] = c.docs[1].fields[1];
  const target = comparisonSelection({ type: 'doc', key: 'RESIDENCE CARD', fieldName, fieldValue });
  assert.equal(evaluateStatementLock(source, target).status, 'conflict');
  const read = () => buildDebrief(c, { ...state, trace: inspectionTrace(c, state) });
  const before = read();
  assert.equal(knownEvidence(c, state)['입국자격'][1], '만료일 상충');
  assert.doesNotMatch(before.evidence.found.find(e => e.title === '만료일 진술').text, /유효/);
  assert.equal(before.trace.pairs[0].validity, 'pending');
  assert.match(before.core.headline, /조회/);
  assert.ok(markFinding(c, state, before.trace.pairs[0].ref, 'open'));
  lookup('visa');
  const after = read(), [pair] = after.trace.pairs;
  assert.equal(knownEvidence(c, state)['입국자격'][1], '현재 유효');
  assert.equal(pair.status, 'conflict');
  assert.equal(pair.validity, 'verified');
  assert.equal(pair.role, 'open');
  assert.ok(!pair.explainedBy);
  assert.match(after.core.headline, /현재 유효/);
  assert.match(after.core.headline, /만료일/);
  assert.doesNotMatch(pair.detail, /살펴보세요/);
  assert.deepEqual(validateClear(c, state.performed), { ok: true });
});
