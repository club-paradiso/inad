import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../../src/data/cases.js';
import { buildSession } from '../../src/js/engines/queue-engine.js';
import { compareFacts } from '../../src/js/engines/atlas-graph-engine.js';
import { inspectionTrace } from '../../src/js/engines/comparison-ledger.js';

function unique(list, location) {
  assert.ok(list.every(x => typeof x === 'string' && x.trim()), location);
  assert.equal(new Set(list).size, list.length, location);
}

function audit(c) {
  const { questions, docs, lookups, clues = [] } = c;
  unique(questions.map(q => q.id), c.id + ' question');
  unique(docs.map(d => d.k), c.id + ' document');
  unique(clues.map(clue => clue.id), c.id + ' clue');
  const graph = new Map(questions.map(q => ['QUESTION_' + q.id, q.requires || []]));
  const seen = new Set(['INIT', 'INVESTIGATION', 'LOOKUP_party', ...docs.map(d => 'DOC_' + d.k),
    ...Object.keys(lookups).map(k => 'LOOKUP_' + k)]);
  const pending = new Set();
  function visit(id) {
    if (seen.has(id)) return;
    assert.ok(graph.has(id), c.id + ' unknown ' + id);
    assert.ok(!pending.has(id), c.id + ' cycle ' + id);
    pending.add(id);
    graph.get(id).forEach(visit);
    pending.delete(id); seen.add(id);
  }
  for (const q of questions) {
    assert.ok(q.q?.trim() && q.a?.trim(), c.id + '/' + q.id);
    visit('QUESTION_' + q.id);
    if (q.observedPrompt) {
      const { doc, text } = q.observedPrompt;
      assert.ok(docs.some(d => d.k === doc) && text && q.q !== text);
      assert.doesNotMatch(q.q, /한 글자 다릅니다|체류 기간보다 짧|명의가 본인이 아닌|만료일이 얼마/);
    }
  }
  for (const clue of clues) visit(clue.trigger);
  for (const id of c.required || []) if (/^(QUESTION_|LOOKUP_)/.test(id)) visit(id);
  if (c.sessionVariant === 'generated-refuse-purposeMismatch') assert.doesNotMatch(lookups.contact[1], /진술/);
}

test('authored and generated KR evidence has reachable prerequisites and neutral pre-observation prompts', () => {
  for (const seed of [1, 2, 3, 4, 271828, 20261213, 4294967295]) {
    const session = buildSession(seed);
    const cases = [...CASES, ...session.normalCases];
    unique(cases.map(c => c.id), 'case IDs');
    cases.forEach(audit);
    assert.deepEqual(buildSession(seed).normalCases, cases.slice(CASES.length));
  }
  const cyclic = structuredClone(CASES[0]);
  cyclic.questions[0].requires = ['QUESTION_' + cyclic.questions[0].id];
  assert.throws(() => audit(cyclic), /cycle/);
});

test('all international pairs distinguish authored uncertainty, no assessment and invalid references', async () => {
  const ids = new Set();
  for (const cc of ['ca', 'gb', 'nz']) {
    const { CASES: cases } = await import('../../src/data/atlas/' + cc + '.js');
    for (const c of cases) {
      assert.ok(!ids.has(c.id)); ids.add(c.id);
      for (const a of c.facts) {
        assert.equal(compareFacts(c, a.id, 'absent').status, 'invalid');
        for (const b of c.facts) {
          const r = compareFacts(c, a.id, b.id);
          if (a === b) assert.equal(r.status, 'invalid');
          else if (!r.found) assert.equal(r.status, 'unassessed');
          else {
            assert.ok(['consistent','conflict','discrepancy'].includes(r.status));
            assert.ok(r.comparison.explanation.ko && r.comparison.explanation.en);
            assert.equal(compareFacts(c, b.id, a.id).status, r.status);
          }
        }
      }
    }
  }
  assert.equal(ids.size, 36);
});

test('review does not persist personal notes, discarded refs or unverified hypotheses as findings', () => {
  const trace = inspectionTrace(CASES[0], { logs: [{type:'alien',text:'private utterance'}],
    comparisonResults: [{caseId:'foreign',status:'consistent'}],
    comparisonNotes: [{docIndex:0,sourceId:'statement:0',note:'private memo',status:'followup'}] });
  assert.deepEqual(trace.pairs, []);
  assert.equal(trace.notes[0].status, 'followup');
  assert.doesNotMatch(JSON.stringify(trace), /private/);
});
