// First-Duty Coach (수습 심사관 현장 코치):
// Non-intrusive in-context coaching for new players on their first case.
// Provides gentle guidance on asking the first question, using Statement Lock on discrepancies,
// and making procedural decisions. Automatically marks completed after case 1 and is dismissible anytime.

import { byId, esc } from './dom.js';
import { state } from '../state.js';
import { inspectionStep } from '../engines/inspection-workflow.js';
import { getLocale } from '../services/i18n.js';
import { storeGet, storeSet } from '../services/storage.js';

const COACH_KEY = 'inad-coach-v10-done';

export function isCoachActive() {
  if (storeGet(COACH_KEY) === '1') return false;
  if (state.guidance === 'expert') return false;
  return true;
}

export function dismissCoach() {
  storeSet(COACH_KEY, '1');
  if (typeof document !== 'undefined') {
    const el = byId('coachBanner');
    if (el) el.hidden = true;
  }
}

export function currentCoachStep() {
  if (!isCoachActive()) return null;
  if (state.caseIndex > 0 || state.ended) {
    if (state.ended && state.caseIndex === 0) storeSet(COACH_KEY, '1');
    return null;
  }

  const en = getLocale() === 'en';
  const step = inspectionStep(state);
  if (step === 'question') {
    const attempted = !state.language?.interpreterActive && (state.logs || []).some((l) => l.type === 'officer');
    return { step: 1, target: 'first_question', text: attempted
      ? (en ? 'No reply recorded. Try a shorter question or an interpreter.' : '답변이 기록되지 않았어요. 짧게 묻거나 통역을 이용하세요.')
      : (en ? 'Ask about one detail. Reading costs no time.' : '궁금한 점 하나부터 물어보세요. 읽는 시간은 세지 않아요.') };
  }
  if (step === 'evidence') return { step: 2, target: 'statement_lock', text: en
    ? 'Compare a reply with a document. A match counts too.'
    : '답변 옆 ‘대조’로 서류를 짚어 보세요. 일치하는 내용도 근거예요.' };
  if (step === 'assessment') return { step: 3, target: 'decision', text: en
    ? 'Review your evidence before deciding what still needs checking.'
    : '판단 화면에서 근거를 읽고 더 확인할 점을 골라 보세요.' };

  return null;
}

// Do not pass the scoring engine's missing steps to the player. Branch only
// on what the passenger has already said and what the examiner has checked.
export function guardLead(st, en) {
  const opening = st.logs.find(l => l.type === 'alien')?.text || '';
  if (/호텔|숙소/.test(opening) && /친구.*예약/.test(opening) && !st.asked.has('bookingName') && !st.looked.has('contact')) {
    return en
      ? ['Who is staying at the accommodation?', 'Compare the account of the booking with the guest list.']
      : ['숙소에 실제로 머물 사람은 누구일까요?', '예약에 관한 답변을 숙소의 투숙객 명단과 대조해 보세요.'];
  }
  if (st.asked.has('bookingName') && !st.looked.has('pnr')) return en
    ? ['Who is travelling together?', 'Compare the account of the trip with the flight booking.']
    : ['누구와 함께 이동할까요?', '동행인에 대한 설명을 항공 예약과 대조해 보세요.'];
  if (st.asked.has('bookingName') && st.asked.has('friend') && st.looked.has('pnr') && !st.performed?.includes('SECONDARY')) return en
    ? ['Is the record ready for handover?', 'Review what the booking and the interview establish. Use secondary inspection for further checks.']
    : ['다음 담당자가 기록을 보고 상황을 알 수 있을까요?', '예약과 진술에서 확인한 범위를 정리해 보세요. 추가 확인은 입국재심에서 이어갈 수 있어요.'];
  if (!st.asked.size) return en
    ? ['What brings the passenger here?', 'Listen to the opening statement. Ask about one detail of the visit.']
    : ['어떤 일로 찾아온 승객일까요?', '첫 진술에서 방문 이유를 짚고 구체적인 계획을 물어보세요.'];
  return en
    ? ['Which part of the story needs another source?', 'Compare a reply with a document or a lookup for the same person and time.']
    : ['승객의 설명 중 다른 자료로 확인할 부분은 무엇인가요?', '같은 사람과 시점에 관한 답변과 서류 또는 조회 결과를 대조해 보세요.'];
}

export function renderCoachBanner() {
  const container = byId('coachBanner');
  if (!container) return;

  const hint = currentCoachStep();
  if (!hint) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  container.hidden = false;
  container.className = `coach-banner coach-step-${hint.step}`;
  container.innerHTML = `
    <span class="coach-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></span>
    <span class="coach-text">${esc(hint.text)}</span>
    <button type="button" class="coach-dismiss-btn" id="coachDismissBtn" title="안내 닫기" aria-label="수습 심사관 안내 닫기">✕</button>
  `;

  byId('coachDismissBtn').onclick = dismissCoach;
}
