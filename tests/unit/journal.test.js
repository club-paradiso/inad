import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../../src/data/cases.js';
import { fieldNote } from '../../src/data/field-notes.js';
import { resolveLogQuestionId } from '../../src/js/engines/statement-lock-engine.js';

function excerpt(c, st, lang = 'ko') {
  return fieldNote(c.id, lang).recall(c, st, resolveLogQuestionId);
}

function encounter(c, clue) {
  const q = c.questions.find(item => 'QUESTION_' + item.id === clue.trigger);
  return { ended: true, asked: new Set([q.id]), performed: [clue.trigger], discoveredClues: new Set([clue.id]),
    logs: [{ type: 'alien', text: c.initial }, { type: 'alien', text: q.a, questionId: q.id }] };
}

test('every authored journal has a distinct first line and at least one earned canonical memory in both languages', () => {
  const unique = new Set();
  for (const c of CASES) {
    const start = { ended: true, logs: [{ type: 'alien', text: c.initial }], discoveredClues: new Set() };
    const first = excerpt(c, start);
    assert.ok(c.initial.includes(first.quote));
    unique.add(first.thought);
    let changed = 0;
    for (const clue of c.clues.filter(cl => cl.trigger.startsWith('QUESTION_'))) {
      const st = encounter(c, clue);
      const line = excerpt(c, st);
      const en = excerpt(c, st, 'en');
      assert.doesNotMatch(en.quote + en.caption + en.thought, /[가-힣]/);
      if (line.quote === first.quote) continue;
      assert.ok(st.logs[1].text.includes(line.quote));
      assert.notEqual(en.quote, excerpt(c, start, 'en').quote);
      unique.add(line.thought);
      changed++;
      for (const missing of [{ asked: new Set() }, { performed: [] }, { discoveredClues: new Set() },
        { logs: [st.logs[0], { ...st.logs[1], offRecord: true }] },
        { logs: [st.logs[0], { ...st.logs[1], text: 'Unverified.' }] }]) {
        assert.deepEqual(excerpt(c, { ...st, ...missing }), first);
      }
    }
    assert.ok(changed > 0, c.id);
  }
  assert.equal(unique.size, 27);
});

test('notes cannot project an unfinished, different or absent interview', () => {
  const c = CASES[0], note = fieldNote(c.id);
  const st = encounter(c, c.clues.find(cl => cl.trigger === 'QUESTION_agenda'));
  assert.equal(excerpt(c, { ...st, ended: false }), null);
  assert.equal(excerpt(c, { ...st, logs: [] }), null);
  assert.equal(note.recall(CASES[1], st, resolveLogQuestionId), null);
  assert.equal(fieldNote('NORMAL-123'), null);
});
