// The decision column and debrief read one projection. No case resolution or clue data here.
import { esc } from './dom.js';
import { getLocale } from '../services/i18n.js';

const labels = {
  consistent: ['일치', 'Agreement'], conflict: ['상충', 'Conflict'],
  discrepancy: ['추가 확인', 'Open question'], unrelated: ['관련 없음', 'Unrelated'],
  unassessed: ['직접 검토', 'Manual review'], checked: ['내 메모 · 검토함', 'Note · reviewed'],
  followup: ['내 메모 · 보류', 'Note · pending']
};

export function traceHTML(trace, live = false) {
  if (!trace) return '';
  const en = getLocale() === 'en';
  const rows = [...trace.pairs].reverse().concat(trace.notes);
  if (!rows.length && !trace.flagged.length) return '';
  const body = rows.map((row) => {
    if (row.explainedBy) {
      return `<li><strong>${en ? 'Difference explained' : '차이 해소'}</strong> ${esc(row.from)} ↔ ${esc(row.to)}<p>${en ? 'Confirmed with' : '확인한 자료'} · ${esc(row.explainedBy)}</p></li>`;
    }
    const title = labels[row.status]?.[en ? 1 : 0];
    if (!title) return '';
    return `<li><strong>${title}</strong> ${esc(row.from)} ↔ ${esc(row.to)}${row.detail ? `<p>${esc(row.detail)}</p>` : ''}</li>`;
  }).join('');
  const heading = en ? 'Evidence reviewed' : '대조한 근거';
  const flagged = trace.flagged.length ? `<p>${en ? 'Marked for follow-up' : '추가 확인 표시'} · ${esc(trace.flagged.join(' · '))}</p>` : '';
  const scope = en ? 'Results apply only to the paired items. Notes are your own.' : '대조 결과는 표시된 두 항목에만 적용됩니다. 메모는 직접 남긴 의견입니다.';
  const content = `<ol>${body}</ol>${flagged}<small>${scope}</small>`;
  return live ? `<details class="case-trace"><summary>${heading} · ${rows.length}${trace.flagged.length ? (en ? ' / flagged ' : ' · 보류 ') + trace.flagged.length : ''}</summary>${content}</details>`
    : `<div class="case-trace"><h3>${heading}</h3>${content}</div>`;
}
