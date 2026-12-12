import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalLine } from '../../scripts/eval-dialogue.js';
import { CASES } from '../../src/data/cases.js';
import { PERSONAS } from '../../src/data/personas.js';
import { auditOutbound, questionMenu } from '../../src/js/engines/npc-context.js';
import { DEC_SINGLE, DEC_DIALOGUES } from '../dialogue/npc-heldout-2026-12.fixture.js';
import { NPC_HELDOUT_SINGLE, NPC_HELDOUT_DIALOGUES } from '../dialogue/npc-heldout-2026-11.fixture.js';
import { NPC_DEV_SINGLE, NPC_DEV_DIALOGUES } from '../dialogue/npc-dev.fixture.js';
import { INTENT_CASES } from '../dialogue/intents.fixture.js';

test('canonical guard accepts exact delivery prefixes and detects changes anywhere in the answer', () => {
  const answer = '같이 예약했습니다.';
  assert.ok(canonicalLine('…잠시만요. ' + answer, answer));
  for (const text of ['...잠시만요. ' + answer, '…잠시만요.' + answer, '임의 문구 ' + answer,
    answer + ' 추가 답변', '따로 예약했습니다.', '']) assert.equal(canonicalLine(text, answer), false);
});

test('question menus expose no local aliases or unobserved discoveries, in either language', () => {
  for (const c of CASES) {
    const menu = questionMenu(c, { performed: c.questions.flatMap(q => q.requires || []) });
    const wire = JSON.stringify(menu);
    for (const q of c.questions) if (q.intentAlias) assert.equal(wire.includes(q.intentAlias), false, q.id);
    for (const text of Object.values(PERSONAS[c.id].intentEn || {})) assert.equal(wire.includes(text), false);
    assert.doesNotMatch(wire, /010-0000-0202|Guro|new name|not booked in your name|massage shop|새 이름으로|마사지샵/);
    for (const q of c.questions.filter(q => q.requires?.length)) {
      assert.equal(auditOutbound(PERSONAS[c.id].en[q.id], c, []).ok, false);
    }
  }
});

test('new holdout prompt texts are unique and labels reference the correct case', () => {
  const texts = new Set([INTENT_CASES, NPC_HELDOUT_SINGLE, NPC_DEV_SINGLE].flatMap(set => Object.values(set).flat())
    .concat([...NPC_DEV_DIALOGUES, ...NPC_HELDOUT_DIALOGUES].flatMap(d => d.turns)).map(([text]) => text.trim().toLowerCase()));
  const rows = Object.entries(DEC_SINGLE).map(([caseId, turns]) => ({ caseId, turns }));
  for (const { caseId, turns } of rows.concat(DEC_DIALOGUES)) {
    const c = CASES.find(c => c.id === caseId);
    for (const [text, expect] of turns) {
      const key = text.trim().toLowerCase();
      assert.ok(!texts.has(key), key);
      texts.add(key);
      if (!/^(unknown$|meta:|doc:)/.test(expect)) for (const id of expect.replace(/^multi:/, '').split('+')) {
        assert.ok(c.questions.some(q => q.id === id), caseId + ':' + id);
      }
    }
  }
});
