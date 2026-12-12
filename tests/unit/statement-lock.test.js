// The legacy tests fabricated question IDs, text and unseen records. Exercise
// the actual interview + submission path, including the original counterexample.
import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { state, session } from '../../src/js/state.js';
import { bus } from '../../src/js/services/bus.js';
import { buildSession, current } from '../../src/js/engines/queue-engine.js';
import { initCase, lookup, selectDocument } from '../../src/js/engines/case-engine.js';
import { submitUtterance } from '../../src/js/engines/interview-engine.js';
import { requestInterpreter } from '../../src/js/engines/language-engine.js';
import { questionUnlocked } from '../../src/js/engines/clue-engine.js';
import { questionMenu } from '../../src/js/engines/npc-context.js';
import { missingRequirements } from '../../src/js/engines/legal-engine.js';
import { evaluateStatementLock as run, comparisonSelection as select, previewStatementLock as preview, resolveLogQuestionId } from '../../src/js/engines/statement-lock-engine.js';

buildSession(271828);
function open(id = 'ICN-S2-005') {
  state.caseIndex = session.queue.findIndex(q => q.caseId === id);
  initCase(true); requestInterpreter();
  return current();
}
function ask(questionId) {
  const r = submitUtterance({ source: 'list', questionId });
  assert.equal(r.kind, 'answer', questionId);
  return select({ type: 'statement', logIndex: state.logs.findLastIndex(l => l.type === 'alien') });
}
function doc(key, fieldName, read = true) {
  const i = current().docs.findIndex(d => d.k === key);
  if (read) selectDocument(i);
  const fieldValue = current().docs[i].fields.find(r => r[0] === fieldName)[1];
  return select({ type: 'doc', key, fieldName, fieldValue });
}
const record = kind => select({ type: 'lookup', kind });
const snapshot = () => JSON.stringify([state.performed, [...state.discoveredClues], state.caseWorkSeconds, state.score,
  state.logs, state.behavior, state.comparisonResults, [...state.asked], [...state.looked]]);

test('271828 occupation concerns a different scope, even with a valid and opened tourist visa', () => {
  const c = open(); ask('purpose');
  const work = ask('occupation');
  assert.match(work.text, /최근 일을 그만뒀습니다/);
  const visa = doc('VISA', '체류자격');
  assert.equal(visa.fieldValue, 'C-3-9');
  const before = snapshot();
  assert.deepEqual(preview(work, visa), preview(work, visa));
  assert.equal(snapshot(), before);
  const result = run(work, visa);
  assert.equal(result.status, 'unrelated');
  assert.doesNotMatch(result.description, /공장|인정|취업 의도/);
  assert.deepEqual(state.looked, new Set());
  assert.deepEqual([...state.asked], ['purpose', 'occupation']);
  assert.ok(!state.discoveredClues.has('tm6'));
  assert.ok(!state.performed.some(t => t.startsWith('UNLOCK_') || t.startsWith('LOCK_')));
  const q = c.questions.find(q => q.id === 'jobOffer');
  const forged = [...state.performed, 'UNLOCK_Q_jobOffer'];
  assert.equal(questionUnlocked(q, forged), false);
  assert.ok(!questionMenu(c, { performed: forged }).some(x => x.id === 'jobOffer'));
  assert.equal(submitUtterance({ source: 'list', questionId: q.id }).kind, 'withheld');
  assert.equal(select({ type: 'statement', logIndex: state.logs.findLastIndex(l => l.type === 'alien') }), null);
  lookup('contact');
  const actual = ask('jobOffer');
  assert.ok(state.discoveredClues.has('tm6'));
  const checked = run(actual, visa);
  assert.equal(checked.status, 'discrepancy');
  assert.match(checked.description, /약속했다는 진술은 없습니다/);
  assert.deepEqual(checked.unlockedQuestions, []);
});

test('contact history can justify asking about the host but cannot replace an occupation question', () => {
  const c = open();
  const source = ask('contact');
  assert.equal(record('contact'), null);
  const phone = doc('E-ARRIVAL', '연락처');
  assert.doesNotMatch(run(source, phone).description, /알선/);
  assert.ok(!state.discoveredClues.has('tm4'));
  lookup('contact');
  const result = run(source, record('contact'));
  assert.equal(result.status, 'discrepancy');
  assert.match(result.description, /과거 알선 사건/);
  assert.deepEqual(result.unlockedQuestions, ['addressOwner']);
  assert.ok(state.performed.includes('UNLOCK_Q_addressOwner'));
  assert.ok(!questionUnlocked(c.questions.find(q => q.id === 'jobOffer')));
  const host = ask('addressOwner');
  assert.equal(run(host, doc('E-ARRIVAL', '체류지')).status, 'discrepancy');
  assert.ok(state.discoveredClues.has('tm5'));
});

test('unknown relationship is distinct from unrelated, invalid and confirmed', () => {
  open();
  const source = ask('purpose');
  assert.equal(run(source, doc('PASSPORT', '여권번호')).status, 'unrelated');
  assert.equal(run(source, doc('VISA', '입국횟수')).status, 'unassessed');
  assert.equal(run(source, source).status, 'invalid');
  assert.equal(run(source, null).status, 'invalid');
  assert.equal(resolveLogQuestionId({ text: '관광' }), null);
  assert.equal(resolveLogQuestionId({ questionId: 'occupation', text: source.text }), null);
  assert.equal(resolveLogQuestionId({ text: '…잠시만요. ' + current().questions[0].a }), current().questions[0].id);
});

test('reject unseen, stale, noncanonical, wrong-country, reused and replaced evidence', () => {
  const c = open();
  const source = ask('contact');
  assert.equal(doc('VISA', '체류자격', false), null);
  assert.equal(select({ ...source, questionId: 'occupation' }), null);
  assert.equal(select({ ...source, caseId: 'ICN-S1-001' }), null);
  assert.equal(select({ ...source, contentVersion: Infinity }), null);
  assert.equal(select({ ...source, logIndex: NaN }), null);
  assert.equal(select({ ...source, type: 'unrecognized' }), null);
  state.looked.add('contact'); state.performed.push('LOOKUP_contact');
  assert.equal(record('contact'), null, 'tokens alone are not lookup results');
  const previous = doc('VISA', '체류자격');
  const visa = c.docs[1];
  try {
    c.docs[1] = structuredClone(visa);
    assert.equal(run(source, previous).status, 'invalid');
    c.docs.splice(1, 1);
    assert.equal(run(source, previous).status, 'invalid');
  } finally { if (c.docs[1]?.k === 'VISA') c.docs[1] = visa; else c.docs.splice(1, 0, visa); }
  const cycle = {}; cycle.source = cycle;
  assert.equal(run(cycle, previous).status, 'invalid');
  assert.equal(run(source, structuredClone(previous)).status, 'invalid');
  state.countryId = 'CA';
  assert.equal(run(source, previous).status, 'invalid');
  state.countryId = 'KR';
  open(); const second = ask('contact');
  const fresh = doc('VISA', '체류자격');
  assert.equal(run(source, fresh).status, 'invalid');
  assert.equal(run(second, previous).status, 'invalid');
  open('ICN-S2-007');
  assert.equal(run(second, fresh, c).status, 'invalid');
});

test('true date conflict, one event per command, no duplicate side effects or player-state inferences', () => {
  const c = open('ICN-S1-003');
  const status = ask('residence');
  assert.equal(run(status, doc('RESIDENCE CARD', '체류자격')).status, 'consistent');
  assert.ok(!state.discoveredClues.has('jp2'), 'a status match is not an expiry answer');
  const expiry = ask('expiry');
  const date = doc('RESIDENCE CARD', '체류기간');
  const observed = [];
  bus.on('analytics', e => { if (e.name === 'statement_lock_result') observed.push(e); });
  const { stress, rapport } = state.behavior;
  const result = run(expiry, date, c, 'cmd-1');
  assert.equal(result.status, 'conflict');
  assert.match(result.description, /6월.*4월/);
  assert.equal(state.behavior.stress, stress);
  assert.equal(state.behavior.rapport, rapport);
  assert.ok([stress, rapport].every(Number.isFinite));
  const before = snapshot();
  assert.equal(run(expiry, date, c, 'cmd-1').isFirstDiscovery, false);
  assert.equal(run(status, date, c, 'cmd-1').status, 'invalid');
  assert.equal(snapshot(), before);
  assert.deepEqual(observed, [{ name: 'statement_lock_result', caseId: c.id, outcome: 'conflict' }]);
});

test('S2-006 booking is explained but the flight, itinerary, and referral still matter', () => {
  const c = open('ICN-S2-006');
  const hotel = ask('hotel');
  assert.equal(run(hotel, doc('HOTEL', '예약자')).status, 'discrepancy');
  const name = ask('bookingName');
  const guests = doc('HOTEL', '투숙객');
  assert.equal(run(name, guests).status, 'consistent');
  assert.ok(missingRequirements(c, state.performed).includes('LOOKUP_contact'));
  ask('friend');
  assert.deepEqual(missingRequirements(c, state.performed), ['SECONDARY', 'LOOKUP_pnr', 'QUESTION_itinerary']);
  assert.equal(state.looked.size, 0);
});

test('contradiction by association is not a fact in other reviewed cases', () => {
  open('ICN-S2-007');
  assert.equal(run(ask('work'), doc('VISA', '체류자격')).status, 'discrepancy');
  assert.ok(!state.discoveredClues.has('ms5'));
  assert.equal(run(ask('massage'), doc('VISA', '체류자격')).status, 'unassessed');
  open('ICN-S3-009');
  assert.equal(run(ask('identity'), doc('PASSPORT', '성명')).status, 'consistent');
  assert.ok(!state.discoveredClues.has('er3'));
  assert.equal(submitUtterance({ source: 'list', questionId: 'trueName' }).kind, 'withheld');
  lookup('forensic'); ask('trueName');
  assert.equal(run(ask('purchase'), doc('PASSPORT', '성명')).status, 'unassessed');
  open('ICN-S3-010'); ask('funds');
  const work = ask('workPlan');
  assert.equal(run(work, doc('VISA', '체류자격')).status, 'discrepancy');
  assert.ok(!state.discoveredClues.has('aa1'));
  const claim = ask('refugee'), p = ask('persecution');
  assert.equal(run(work, p).status, 'unrelated');
  assert.equal(run(p, work).status, 'unrelated');
  assert.equal(run(work, claim).status, 'unassessed');
  open('ICN-S3-011');
  assert.equal(run(ask('exempt'), doc('PASSPORT', '국적')).status, 'unassessed');
  open('ICN-S3-012'); ask('history');
  const when = ask('date'), departure = doc('WATCHLIST', '출국일');
  assert.equal(run(when, departure).status, 'discrepancy');
  assert.ok(!state.discoveredClues.has('km4'));
  lookup('history');
  assert.equal(run(when, departure).status, 'consistent');
});

test('printed holder information is selectable, but is no independent evidence of activity', () => {
  const c = open(); ask('purpose');
  const work = ask('occupation');
  selectDocument(1);
  const holder = select({ type: 'doc', key: 'VISA', fieldName: '성명', fieldValue: c.docs[0].fields[0][1] });
  assert.equal(holder.index, -1);
  assert.equal(run(work, holder).status, 'unrelated');
  const birth = select({ type: 'doc', key: 'PASSPORT', fieldName: '생년월일', fieldValue: c.dob });
  assert.equal(run(work, birth).status, 'unassessed');
  assert.equal(select({ type: 'doc', key: 'VISA', fieldName: '성명', fieldValue: 'invented' }), null);
});
