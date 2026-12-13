import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { CASES } from '../../src/data/cases.js';
import { state } from '../../src/js/state.js';
import { isCoachActive, currentCoachStep, dismissCoach, guardLead } from '../../src/js/ui/coach.js';

test('coach: active by default in guided mode', () => {
  localStorage.clear();
  state.guidance = 'guided';
  assert.equal(isCoachActive(), true);

  dismissCoach();
  assert.equal(isCoachActive(), false);
});

test('coach: returns step 1 when no questions asked', () => {
  localStorage.clear();
  state.guidance = 'guided';
  state.caseIndex = 0;
  state.ended = false;
  state.logs = [];
  state.discoveredClues = new Set();
  state.looked = new Set();
  state.stage = 'PRIMARY';

  const hint = currentCoachStep();
  assert.ok(hint);
  assert.equal(hint.step, 1);
  assert.equal(hint.target, 'first_question');
});

test('coach: returns step 2 when alien has answered but no clues discovered', () => {
  localStorage.clear();
  state.guidance = 'guided';
  state.caseIndex = 0;
  state.ended = false;
  state.logs = [
    { type: 'officer', text: '방문 목적이 무엇입니까?' },
    { type: 'alien', text: '친구를 만나러 왔습니다.' }
  ];
  state.discoveredClues = new Set();
  state.looked = new Set();
  state.stage = 'PRIMARY';
  // v13: nothing recorded yet (not understood / no specific answer) keeps the coach on a first recorded answer
  state.asked = new Set();
  assert.equal(currentCoachStep().step, 1);
  assert.match(currentCoachStep().text, /통역/);
  state.asked = new Set(['purpose']);

  const hint = currentCoachStep();
  assert.ok(hint);
  assert.equal(hint.step, 2);
  assert.equal(hint.target, 'statement_lock');
  assert.match(hint.text, /일치하는 내용도/);
  assert.doesNotMatch(hint.text, /밝혀내/);
});

test('coach: offers assessment after a record check without requiring a clue', () => {
  localStorage.clear();
  state.guidance = 'guided';
  state.caseIndex = 0;
  state.ended = false;
  state.logs = [
    { type: 'officer', text: '방문 목적이 무엇입니까?' },
    { type: 'alien', text: '친구를 만나러 왔습니다.' }
  ];
  state.discoveredClues = new Set();
  state.looked = new Set(['visa']);
  state.asked = new Set(['purpose']);
  state.stage = 'PRIMARY';

  const hint = currentCoachStep();
  assert.ok(hint);
  assert.equal(hint.step, 3);
  assert.equal(hint.target, 'decision');
});

test('the guard only reads public evidence and advances one lead at a time', () => {
  const publicState = {
    logs: [{ type: 'alien', text: '호텔은 친구가 예약했습니다.' }],
    asked: new Set(), looked: new Set(),
    get required() { throw new Error('solution accessed'); },
    get resolution() { throw new Error('outcome accessed'); },
    get discoveredClues() { throw new Error('clues accessed'); }
  };
  const lead = () => guardLead(publicState, false);
  assert.match(lead()[0], /숙소/);
  assert.doesNotMatch(lead().join(' '), /항공|재심|허가|PNR/);
  publicState.asked.add('bookingName');
  assert.match(lead()[1], /항공 예약/);
  publicState.looked.add('pnr');
  assert.doesNotMatch(lead().join(' '), /항공 예약|숙소/);
  publicState.asked.clear();
  publicState.logs = [{ type: 'officer', text: '호텔 예약' }, { type: 'alien', text: '집에 돌아왔어요.' }];
  assert.doesNotMatch(lead().join(' '), /숙소|투숙객|항공/);
  assert.doesNotMatch(guardLead(publicState,true).join(' '), /[가-힣]/);
});
