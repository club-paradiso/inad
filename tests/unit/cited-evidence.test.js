import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectionTrace, markFinding } from '../../src/js/engines/comparison-ledger.js';

test('only acquired comparisons can be cited, and an open question never counts as proof', () => {
  const c = { id: 'demo', docs: [] };
  const st = {
    countryId: 'KR',
    logs: [1,2,3,4,5,6].map(i => ({ type: 'alien', text: 'private ' + i })),
    comparisonResults: ['consistent', 'conflict', 'consistent', 'discrepancy','unrelated'].map((status,i) => ({
      caseId: c.id, status,
      source: { type: 'statement', logIndex: 0 },
      target: { type: 'statement', logIndex: i+1 }
    }))
  };
  const snapshot = JSON.stringify(st);
  const mark = (id, role) => markFinding(c, st, id, role);
  const [a,b,d,e,f] = inspectionTrace(c,st).pairs.map(p => p.ref);
  assert.equal(mark(0, 'cite'), false);
  assert.equal(mark(e, 'cite'), false);
  assert.equal(mark(e, 'open'), true);
  assert.equal(mark(f, 'open'), false);
  assert.equal(mark(a, 'cite'), true);
  assert.equal(mark(b, 'cite'), true);
  assert.equal(mark(d, 'cite'), false);
  assert.equal(mark(a, 'open'), true);
  assert.equal(mark(d, 'cite'), true);
  const trace = inspectionTrace(c,st);
  assert.deepEqual(trace.pairs.map(p => p.role), ['open','cite','cite','open','']);
  assert.doesNotMatch(JSON.stringify(trace), /private/);
  assert.equal(snapshot, JSON.stringify(st));
  st.ended = true;
  assert.equal(mark(d, ''), false);
  st.ended = false;
  st.comparisonResults = structuredClone(st.comparisonResults);
  assert.equal(mark(a,'cite'),false);
  assert.ok(inspectionTrace(c,st).pairs.every(p => !p.role));
});
