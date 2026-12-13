// The decision column and debrief read one projection. No case resolution or clue data here.
import { esc } from './dom.js';
import { getLocale } from '../services/i18n.js';
import { current } from '../engines/queue-engine.js';
import { state } from '../state.js';
import { inspectionTrace, markFinding } from '../engines/comparison-ledger.js';

const labels = {
  consistent: ['일치', 'Agreement'], conflict: ['상충', 'Conflict'],
  discrepancy: ['추가 확인', 'Open question'], unrelated: ['관련 없음', 'Unrelated'],
  unassessed: ['직접 검토', 'Manual review'], checked: ['내 메모 · 검토함', 'Note · reviewed'],
  followup: ['내 메모 · 보류', 'Note · pending']
};

function choose(e) {
  const btn = e.target.closest('[data-pin]');
  if (!btn) return;
  const role = btn.getAttribute('aria-pressed') === 'true' ? '' : btn.dataset.pin;
  if (!markFinding(current(), state, +btn.dataset.ref, role)) return;
  refreshTrace(btn.id);
}

function refreshTrace(id) {
  const host = document.getElementById('decisionTrace');
  if (!host?.firstElementChild || state.countryId !== 'KR' || !current()) return;
  const open = host.firstElementChild.open;
  host._rendered = traceHTML(inspectionTrace(current(), state), true);
  host.innerHTML = host._rendered;
  if (!host.firstElementChild) return;
  host.firstElementChild.open = open;
  if (id) (host.querySelector('#' + id) || host.querySelector('summary')).focus({ preventScroll: true });
}

if (typeof document !== 'undefined') {
  document.addEventListener('inad:localechange', () => refreshTrace());
}

export function traceHTML(trace, live = false) {
  if (!trace) return '';
  const en = getLocale() === 'en';
  const t = (ko, english) => en ? english : ko;
  const rows = [...trace.pairs].reverse().concat(trace.notes);
  if (!rows.length && !trace.flagged.length) return '';
  const count = rows.filter(r => r.role === 'cite').length;
  const open = rows.filter(r => r.role === 'open' && !r.explainedBy).length + trace.flagged.length;
  if (live && typeof document !== 'undefined') {
    const host = document.getElementById('decisionTrace');
    if (host) host.onclick = choose;
  }
  if (!live) rows.sort((a, b) => Number(!!b.role) - Number(!!a.role));
  const body = rows.map((row) => {
    const title = row.explainedBy ? t('차이 해소', 'Difference explained')
      : row.validity === 'verified' ? t('만료일 상충 · 현재 유효 확인', 'Dates conflict · currently valid')
      : row.validity === 'pending' ? t('만료일 상충 · 유효 여부 미조회', 'Dates conflict · validity unchecked')
      : labels[row.status]?.[en ? 1 : 0];
    if (!title) return '';
    const detail = row.explainedBy ? t('확인한 자료', 'Confirmed with') + ' · ' + row.explainedBy
      : row.ready ? row.ready + t(' · 조회 완료 · 재대조 전', ' · Lookup complete · not compared again') : row.detail;
    const { role, ref } = row;
    const button = (id, label) => {
      const on = role === id;
      return `<button type="button" id="pin-${id}-${ref}" data-pin="${id}" data-ref="${ref}" aria-pressed="${on}"${id === 'cite' && !on && count >= 2 ? ' disabled' : ''}>${on ? '✓ ' : ''}${label}</button>`;
    };
    let annotation = '';
    if (live && ref && row.status !== 'unrelated' && (!row.explainedBy || role)) {
      annotation = `<div class="trace-pins" role="group" aria-label="${esc(row.from)} ↔ ${esc(row.to)}">${row.canCite ? button('cite',t('판단 근거', 'Cite')) : ''}${button('open',row.explainedBy ? t('보류 해소', 'Resolved') : t('보류', 'Keep open'))}</div>`;
    } else if (role) {
      const note = role === 'cite'
        ? row.status === 'conflict' ? t('내 근거 · 차이의 원인은 별도 확인이 필요합니다.', 'My grounds · The cause of the conflict needs its own check.')
          : t('내 근거 · 이 항목이 일치한 범위까지만 판단할 수 있습니다.', 'My grounds · Only these details agree.')
        : row.explainedBy ? t('내가 보류한 의문을 해소했습니다.', 'You resolved this open question.')
          : t('보류한 쟁점 · 인계 시 두 자료를 함께 제시하세요.', 'Left open · Include both sources in the handover.');
      annotation = `<b>${note}</b>`;
    }
    return `<li class="${esc(row.explainedBy ? '' : role)}"><strong>${title}</strong> ${esc(row.from)} ↔ ${esc(row.to)}${detail ? `<p>${esc(detail)}</p>` : ''}${annotation}</li>`;
  }).join('');
  const heading = t('대조한 근거', 'Evidence reviewed');
  const flagged = trace.flagged.length ? `<p>${t('추가 확인 표시', 'Marked for follow-up')} · ${esc(trace.flagged.join(' · '))}</p>` : '';
  const scope = t('대조 결과는 표시된 두 항목에만 적용됩니다. 메모는 직접 남긴 의견입니다.', 'Results apply only to the paired items. Notes are your own.');
  const guide = live && rows.some(r => r.canCite) ? `<p>${count === 2
    ? t('선택한 근거를 다시 누르면 바꿀 수 있어요.', 'Unselect a citation to replace it.')
    : t('판단 근거를 두 개까지 고르면 회고에서 다시 볼 수 있어요.', 'Cite up to two findings for review.')}</p>` : '';
  const content = `${guide}<ol>${body}</ol>${flagged}<small>${scope}</small>`;
  return live ? `<details class="case-trace"><summary>${heading} · ${rows.length}${count ? t(' · 선택 ', ' · cited ') + count : ''}${open ? t(' · 보류 ', ' · open ') + open : ''}</summary>${content}</details>`
    : `<div class="case-trace"><h3>${heading}</h3>${content}</div>`;
}
