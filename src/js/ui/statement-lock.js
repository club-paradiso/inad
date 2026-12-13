// A pinned interview record is a transient reference. The engine owns verification,
// disclosure and idempotency. The desk keeps the same pair visible until cancelled.
import { $, $$, byId, esc } from './dom.js';
import { state } from '../state.js';
import { current } from '../engines/queue-engine.js';
import { comparisonSelection, evaluateStatementLock, resolveLogQuestionId, statementDocumentCandidates } from '../engines/statement-lock-engine.js';
import { cues } from '../services/audio.js';
import { bus } from '../services/bus.js';
import { getLocale } from '../services/i18n.js';
import { closeModal } from './modals.js';
import { showTask, isPhone } from './task-nav.js';

const t = (ko, en) => getLocale() === 'en' ? en : ko;
const statuses = {
  consistent: ['일치 확인', 'Agreement'], conflict: ['진술과 자료 상충', 'Conflict'],
  discrepancy: ['추가 자료 필요', 'More evidence needed'], unrelated: ['관련 없는 항목', 'Unrelated'],
  unassessed: ['자동 대조 범위 밖', 'No automatic check'], invalid: ['선택한 자료 확인 불가', 'Invalid selection']
};
let activeLock = null, lastResult = null, selectionLog = null;
let picker = null, renderedKey = null;
export const isStatementLockActive = () => !!activeLock;
export const currentLockedStatement = () => activeLock;
function available(log, i) {
  return log?.type === 'alien' && !log.offRecord && resolveLogQuestionId(log) && !byId('log')?.children[i]?.classList.contains('pending');
}
function statement(i) { return comparisonSelection({ type: 'statement', logIndex: i }); }

export function selectStatementForLock(logIndex) {
  if (state.ended || !available(state.logs[logIndex], logIndex)) return;
  activeLock = statement(logIndex);
  if (!activeLock) return;
  selectionLog = state.logs;
  lastResult = null;
  closePicker();
  $$('.doc-lock-feedback').forEach((node) => node.remove());
  renderStatementLockDock();
  refreshStatementLockCandidates();
  cues.lockPin();
}

export function clearStatementLock() {
  activeLock = lastResult = selectionLog = null;
  closePicker();
  $$('.doc-lock-feedback').forEach((node) => node.remove());
  renderStatementLockDock();
  refreshStatementLockCandidates();
}

function displayTarget(target) {
  if (target?.type === 'doc') {
    const doc = current()?.docs.find((d) => d.k === target.key);
    return [doc?.t, target.fieldName, target.fieldValue].filter(Boolean).join(' · ');
  }
  if (target?.type === 'lookup') {
    const q = state.queries.find((row) => row.kind === target.kind);
    return [t('전산 조회', 'Record'), q?.text].join(' · ');
  }
  return target ? t('진술', 'Statement') + ' · ' + (target.logIndex + 1) + ' · ' + target.text : '';
}

function evaluate(target) {
  if (!activeLock || state.ended) return;
  $$('.doc-lock-feedback').forEach((node) => node.remove());
  const result = evaluateStatementLock(activeLock, target, current());
  lastResult = { ...result, other: result.status === 'invalid' ? '' : displayTarget(target) };
  if (result.isFirstDiscovery && result.status === 'consistent') cues.lockConsistent();
  else if (result.isFirstDiscovery && result.status === 'conflict') cues.lockConflict();
  else cues.click();
  renderStatementLockDock();
  return result;
}
export function compareWithTarget(raw) { return evaluate(raw ? comparisonSelection(raw) : null); }

function resultHTML() {
  const { status, title, description, other } = lastResult;
  const label = t(...(statuses[status] || statuses.invalid));
  const next = current()?.questions.find((q) => lastResult.unlockedQuestions?.includes(q.id) && !state.asked.has(q.id));
  return `<div class="lock-result-head"><strong class="lock-tag">${label}</strong>
    <button type="button" class="lock-close-btn" aria-label="${t('결과 닫기', 'Close result')}">✕</button></div>
    <b class="lock-result-title">${esc(title)}</b>
    <p class="lock-result-body">${esc(description)}</p>
    ${next ? `<button type="button" class="lock-follow" data-follow="${esc(next.id)}">${t('후속 질문 보기', 'Review question')} · ${esc(next.q)}</button>` : ''}
    ${other ? `<details class="lock-pair"><summary>${t('두 자료 다시 읽기', 'Read both sources')}</summary>
      <div><blockquote><b>${t('진술', 'Statement')} · ${activeLock.logIndex + 1}</b>${esc(activeLock.text)}</blockquote><blockquote><b>${t('대조 자료', 'Compared source')}</b>${esc(other)}</blockquote></div></details>` : ''}`;
}

function updateTargets() {
  if (!activeLock && !document.body.classList.contains('statement-lock-mode')) return;
  document.body.classList.toggle('statement-lock-mode', !!activeLock);
  $$('#log .msg-lock-btn').forEach((button) => {
    const on = Number(button.dataset.lockI) === activeLock?.logIndex;
    if (button.getAttribute('aria-pressed') !== String(on)) {
      button.setAttribute('aria-pressed', String(on));
      button.classList.toggle('active', on);
      button.closest('.msg').classList.toggle('lock-selected', on);
    }
  });
  $$('#terminal .line[data-lookup-kind]').forEach((line) => {
    const interactive = activeLock && !line.querySelector('.doc-lock-feedback');
    line.tabIndex = interactive ? 0 : -1;
    if (interactive) line.setAttribute('role', 'button');
    else line.removeAttribute('role');
  });
}

export function renderStatementLockDock() {
  const dock = byId('statementLockDock');
  if (!dock) return;
  if (activeLock && (selectionLog !== state.logs || state.ended)) { clearStatementLock(); return; }
  updateTargets();
  // Keep the exact words available without switching away from the document.
  const pin = byId('pinnedReply');
  pin.hidden = !activeLock || !!lastResult;
  if (pin.hidden) pin.open = false;
  else {
    pin.querySelector('summary').textContent = t('선택한 진술', 'Statement') + ' ' + (activeLock.logIndex + 1) + ' · ' + activeLock.text;
    const lead = state.logs[activeLock.logIndex]?.lead;
    pin.querySelector('blockquote').textContent = (lead ? lead + ' ' : '') + activeLock.text;
    const cancel = pin.querySelector('button');
    cancel.textContent = t('대조 취소', 'Cancel comparison');
    cancel.onclick = () => { clearStatementLock(); $('.wb-tab.on')?.focus(); };
  }
  if (lastResult) $$('.doc-lock-feedback [data-follow]').forEach((btn) => {
    if (state.asked.has(btn.dataset.follow)) btn.remove();
  });
  if (!activeLock) {
    if (!dock.hidden) {
      dock.hidden = true;
      dock.replaceChildren();
      delete dock.dataset.status;
      renderedKey = null;
    }
    return;
  }
  dock.hidden = false;
  const status = lastResult?.status || 'selected';
  // Do not destroy a focused button or opened source pair on unrelated renders.
  const key = [activeLock.logIndex, status, lastResult?.other, lastResult?.title, lastResult?.description, state.asked.size, getLocale()].join('|');
  if (renderedKey === key && dock.childElementCount) return;
  renderedKey = key;
  dock.dataset.status = status;
  dock.className = 'statement-lock-dock ' + (!lastResult ? 'lock-active' : lastResult.ok ? 'lock-matched' : 'lock-unmatched');
  dock.innerHTML = lastResult ? `<div class="lock-result-card">${resultHTML()}</div>` :
    `<div class="lock-active-card">
      <div class="lock-result-head"><b class="lock-badge">${t('대조 선택 진술', 'Selected statement')}</b>
        <button type="button" class="lock-jump">${t('자료로', 'Evidence')}</button>
        <button type="button" class="lock-cancel-btn" id="lockCancelBtn">${t('취소', 'Cancel')}</button></div>
      <blockquote class="lock-quote">${esc(activeLock.text)}</blockquote>
      <div class="lock-active-guide"><span>${t('서류 항목, 조회 결과 또는 다른 진술을 선택하세요.', 'Choose a field, record or another statement.')}</span></div></div>`;
  const close = dock.querySelector('.lock-close-btn, .lock-cancel-btn');
  if (lastResult) close.id = 'lockDismissBtn';
  close.onclick = () => {
    const button = $(`[data-lock-i="${activeLock.logIndex}"]`);
    clearStatementLock();
    button?.focus();
  };
  const jump = dock.querySelector('.lock-jump');
  if (jump) jump.onclick = () => showTask('evidence', { focus: true });
  dock.scrollTop = 0;
}

// Subtle hints are intentionally limited to guided mode and to submitted documents.
// Never highlight a lookup-dependent field until that lookup was actually performed.
export function refreshStatementLockCandidates() {
  const c = current(), qid = activeLock?.questionId;
  const guided = Boolean(activeLock && c && state.guidance === 'guided');
  const candidates = guided ? statementDocumentCandidates(c, qid) : [];
  const matches = (key, fieldName) => candidates.some((item) =>
    item.key === key && (!item.fieldPattern || item.fieldPattern.test(fieldName || '')));
  document.querySelectorAll('.doc-field[data-doc-key]').forEach((field) => {
    field.classList.toggle('lock-candidate', guided && matches(field.dataset.docKey, field.dataset.fieldName));
  });
  document.querySelectorAll('#doclist .docitem, #docTabs .tab').forEach((tab) => {
    const idx = Number(tab.dataset.i);
    const key = Number.isInteger(idx) && idx >= 0 ? c?.docs?.[idx]?.k : tab.dataset.docKey;
    tab.classList.toggle('lock-candidate', guided && candidates.some((item) => item.key === key));
  });
  // A question can be asked while a field is waiting for its counterpart.
  // Keep the picker attached across document re-renders without renewing the target.
  if (picker && !picker.panel.isConnected) {
    const field = picker.view.isConnected && findField(picker.view, picker.raw);
    if (field) field.insertAdjacentElement('afterend', picker.panel);
    else closePicker();
  }
}

function findField(view, raw) {
  return $$('.doc-field', view).find(({ dataset: d }) =>
    d.docKey === raw.key && d.fieldName === raw.fieldName && d.fieldVal === raw.fieldValue);
}

// Rendering a match can replace the document. Re-find its field, keeping the
// result in the dialog if the source was selected in an enlarged document.
function showInline(view, raw, line) {
  if (!lastResult) return;
  const field = line || findField(view, raw);
  if (!field) return;
  const notice = document.createElement('div');
  notice.className = 'doc-lock-feedback';
  notice.dataset.status = lastResult.status;
  notice.tabIndex = -1;
  notice.innerHTML = resultHTML();
  const pair = notice.querySelector('.lock-pair');
  if (pair && !line) pair.open = true;
  notice.querySelector('.lock-close-btn').onclick = () => {
    clearStatementLock();
    (line || field.querySelector('button'))?.focus();
  };
  if (line) {
    line.appendChild(notice);
    updateTargets();
  }
  else field.insertAdjacentElement('afterend', notice);
  notice.focus({ preventScroll: true });
  notice.scrollIntoView({ block: 'nearest' });
}

function closePicker(focus = false) {
  if (!picker) return;
  const { panel, view, raw } = picker;
  picker = null;
  panel.remove();
  if (focus) findField(view, raw)?.querySelector('button')?.focus();
}

function beginDocumentComparison(field) {
  closePicker();
  const view = field.closest('.doc-modal-wrap') || byId('docview');
  const raw = { type: 'doc', key: field.dataset.docKey, fieldName: field.dataset.fieldName, fieldValue: field.dataset.fieldVal };
  const target = comparisonSelection(raw);
  const finish = (i) => {
    if (!activeLock) selectStatementForLock(i);
    if (evaluate(target)) showInline(view, raw);
  };
  if (activeLock) { finish(activeLock.logIndex); return; }
  const statements = state.logs.map((log, i) => ({ log, i })).filter(({ log, i }) => available(log, i)).reverse();
  if (statements.length === 1) { finish(statements[0].i); return; }

  const panel = document.createElement('div');
  picker = { panel, view, raw };
  panel.id = 'docStatementPicker';
  panel.className = 'doc-statement-picker';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', t('대조할 진술 선택', 'Choose a statement'));
  panel.innerHTML = `<div class="lock-result-head"><strong>${statements.length ? esc(raw.fieldName) + ' · ' + esc(raw.fieldValue) : t('먼저 승객에게 질문하세요.', 'Ask the traveler first.')}</strong>
    <button type="button" class="doc-compare-cancel">${t('닫기', 'Close')}</button></div>`;
  panel.querySelector('button').onclick = () => closePicker(true);
  for (const { log, i } of statements) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'doc-compare-statement';
    b.dataset.compareLog = String(i);
    b.textContent = log.text;
    b.onclick = () => finish(i);
    panel.appendChild(b);
  }
  field.insertAdjacentElement('afterend', panel);
  (panel.querySelector('.doc-compare-statement') || panel.querySelector('button')).focus();
}

export function bindStatementLockListeners() {
  document.addEventListener('click', (e) => {
    if (state.countryId !== 'KR' || state.ended) return;
    const follow = e.target.closest('.lock-follow');
    if (follow) {
      const q = current().questions.find((item) => item.id === follow.dataset.follow);
      if (!q || state.asked.has(q.id)) return;
      if (follow.closest('.doc-modal-wrap')) closeModal();
      if (isPhone()) clearStatementLock();
      showTask('interview');
      $$('#qtabs .qtab').find((tab) => tab.dataset.cat === q.cat)?.click();
      const target = $$('#questions [data-qid]').find((b) => b.dataset.qid === q.id);
      target?.focus();
      target?.scrollIntoView({ block: 'nearest' });
      return;
    }
    const button = e.target.closest('.msg-lock-btn');
    if (button) {
      const i = Number(button.dataset.lockI);
      if (activeLock && activeLock.logIndex === i) clearStatementLock();
      else if (activeLock) evaluate(statement(i));
      else selectStatementForLock(i);
      return;
    }
    const field = e.target.closest('.doc-field[data-doc-key]');
    if (field && (activeLock || e.target.closest('.doc-compare-btn'))) {
      beginDocumentComparison(field);
      return;
    }
    if (e.target.closest('.doc-lock-feedback')) return;
    const line = e.target.closest('#terminal .line[data-lookup-kind]');
    if (line && activeLock) {
      const raw = { type: 'lookup', kind: line.dataset.lookupKind };
      if (compareWithTarget(raw)) showInline(null, raw, line);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (state.countryId !== 'KR' || e.isComposing) return;
    if (activeLock && ['Enter', ' '].includes(e.key) && e.target.matches?.('#terminal .line[data-lookup-kind]')) {
      e.preventDefault();
      e.target.click();
    }
    if (e.key !== 'Escape') return;
    if (picker?.panel.isConnected && picker.panel.contains(e.target)) {
      e.preventDefault(); e.stopPropagation(); closePicker(true);
    } else if (activeLock && !document.body.classList.contains('has-modal')) clearStatementLock();
  }, true);
  bus.on('case:init', clearStatementLock);
}
