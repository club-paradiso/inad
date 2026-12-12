// 결정 desk · final decision controls. Buttons are enabled/disabled by stage only.
// Touch safety: on coarse-pointer devices the first tap arms a legally meaningful control and the second
// tap executes it, so a stray tap on a phone never commits a verdict or moves a procedure forward.
// The same guard covers the decision desk, the special-procedure button, procedure-screen actions and the
// refusal-reason dialog. Mouse/keyboard flows are unchanged (one activation = one action).
import { byId } from './dom.js';
import { state } from '../state.js';
import { current } from '../engines/queue-engine.js';
import { notify } from '../services/bus.js';

export const ARM_MS = 4000;
const ARM_HINT = '다시 눌러 확정';
let armed = null, armTimer = 0;
// PointerEvent.click identifies this activation. Older Safari can send a MouseEvent
// after pen/touch, so remember its matching down target for that click only.
// A keyboard/assistive click (detail 0) must never inherit a prior pointer.
let pendingTap = null;
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    pendingTap = ['touch', 'pen'].includes(e.pointerType) ? e.target.closest?.('button') : null;
  }, true);
  for (const type of ['pointercancel', 'keydown']) document.addEventListener(type, () => { pendingTap = null; }, true);
}
function needsTap(btn, event) {
  const match = pendingTap === btn;
  pendingTap = null;
  if (['touch', 'pen'].includes(event?.pointerType)) return true;
  if (event?.detail === 0) return false;
  return match || !!window.matchMedia?.('(pointer: coarse)').matches;
}

export function isArmed(btn) { return !!btn && armed === btn; }
export function disarm() {
  clearTimeout(armTimer); armTimer = 0;
  const b = armed; armed = null;
  if (!b) return;
  b.classList.remove('armed'); b.removeAttribute('aria-pressed');
  b.querySelector(':scope > .arm-hint')?.remove();
}
// Returns true when the activation may proceed; false when it only armed the control.
// A control that was re-rendered in between (new element) has to be armed again — the safe direction.
export function confirmTouch(btn, event) {
  if (!btn || !needsTap(btn, event)) { disarm(); return true; }
  if (armed === btn && btn.isConnected) { disarm(); return true; }
  disarm(); armed = btn; btn.classList.add('armed'); btn.setAttribute('aria-pressed', 'true');
  const hint = document.createElement('span'); hint.className = 'arm-hint'; hint.textContent = ARM_HINT; btn.appendChild(hint);
  const label = (btn.querySelector('strong, b')?.textContent || '').trim();
  notify.a11y(label ? `${label} · ${ARM_HINT}` : ARM_HINT);
  armTimer = setTimeout(disarm, ARM_MS);
  return false;
}
export function guardDecision(fn) { return function (e) { if (!confirmTouch(e?.currentTarget, e)) return; fn(e); }; }

// The special button is the way back into a procedure screen. Only the refugee path changes legal state
// (PRIMARY → 입국재심, 난민신청 접수) and is touch-armed; the others reopen a screen and are navigation.
export function specialAction(c, st = state) {
  if (c.special === 'refugee' && st.asked.has('refugee') && !st.ended && st.refugeeStep < 4) return { kind: 'refugee', legal: true, title: st.refugeeStep === 0 ? '난민신청·회부심사 전용화면' : '난민 회부심사 계속', sub: '난민법 제6조 · 시행령 제5조' };
  if (c.special === 'forgery' && !st.ended && ['SECONDARY', 'INVESTIGATION', 'ARREST_REVIEW'].includes(st.stage)) return { kind: 'sjp', legal: false, title: '출입국사범 조사 전용화면', sub: '감식 · 조사 · 긴급체포 요건' };
  // a refusal is recorded but its repatriation steps are not: closing the screen must never strand the case
  if (st.stage === 'ENTRY_REFUSED' && st.ended) return { kind: 'repatriation', legal: false, title: '송환 절차 계속', sub: '송환지시 · 출국대기실 · 사건 종결' };
  if (st.stage === 'SECONDARY' && !st.ended) return { kind: 'secondary', legal: false, title: '입국재심 화면 다시 열기', sub: '재심 인계 사유 · 진술 비교 · 추가 확인' };
  return null;
}
export function renderActions({ onRefugee, onSjp, onReopen }) {
  const c = current();
  byId('clearBtn').disabled = state.ended; byId('refuseBtn').disabled = state.ended || state.stage === 'REFUGEE'; byId('secondaryBtn').disabled = state.ended || state.stage !== 'PRIMARY'; byId('sjpBtn').disabled = state.ended;
  // The criminal-procedure entry belongs to what follows a secondary referral. At the primary desk the choices are
  // admit, refer or refuse; the engine's own precondition (legal-engine validateSjpEntry) is unchanged.
  byId('sjpBtn').hidden = state.stage === 'PRIMARY';
  const sp = byId('specialBtn'), a = specialAction(c);
  const run = !a ? null : a.kind === 'refugee' ? onRefugee : a.kind === 'sjp' ? onSjp : () => onReopen && onReopen(a.kind);
  if (a) { byId('specialTitle').textContent = a.title; byId('specialSub').textContent = a.sub; }
  sp.hidden = !a; sp.dataset.kind = a?.kind || ''; sp.onclick = !run ? null : a.legal ? guardDecision(run) : run;
  // Disabled decisions say why (visible hint + aria-describedby), instead of only dimming.
  // The hint covers only what this desk controls — decision availability and the next action.
  // The current stage is displayed once, in the case bar (stepper / stage chip); restating it
  // here made the panel header a second stage display.
  const hint = byId('actionHint');
  hint.textContent = state.stage === 'ENTRY_REFUSED' && state.ended ? '불허 결정 기록됨 · 송환 절차 계속에서 후속 처리 또는 다음 승객 호출' : state.ended ? '결정 기록됨 · 후속 절차 또는 다음 승객' : state.stage === 'PRIMARY' ? '' : state.stage === 'REFUGEE' ? '난민 회부 여부 결정 후 입국 판단' : state.stage === 'SECONDARY' ? '입국재심 인계 완료 · 재심 화면에서 확인한 뒤 결정하십시오' : '전용 절차 진행 중 · 해당 절차를 마친 뒤 결정하십시오';
  ['clearBtn', 'secondaryBtn', 'refuseBtn', 'sjpBtn'].forEach((id) => { const b = byId(id); if (b.disabled) b.setAttribute('aria-describedby', 'actionHint'); else b.removeAttribute('aria-describedby'); });
  if (armed && (armed.disabled || armed.hidden || !armed.isConnected)) disarm();
}
