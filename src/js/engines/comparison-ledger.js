import { RELATIONS } from './comparison-rules.js';

// Visible-record comparison helpers. Only already displayed passenger replies and executed
// lookup results may be offered; never consult hidden case answers, resolution or required actions.
// The notes are examiner-entered training annotations, not verified facts or legal verdict inputs.

const LOOKUP_LABELS = {
  history: ['출입국기록', 'Entry history'],
  visa: ['사증·입국자격', 'Visa / entry status'],
  pnr: ['항공 예약', 'Flight reservation'],
  contact: ['국내관계', 'Local contact'],
  party: ['동행인', 'Travel party'],
  public: ['공개정보', 'Public record'],
  forensic: ['문서감식', 'Document examination']
};

export function availableCompareSources(st) {
  const statements = (st?.logs || []).flatMap((line, i) => line?.type === 'alien' && typeof line.text === 'string' && line.text.trim()
    ? [{ id: 'statement:' + i, type: 'statement', index: i, ko: '승객 진술 ' + (i + 1), en: 'Traveler statement ' + (i + 1), text: line.text }]
    : []);
  const seen = new Set();
  const lookups = (st?.queries || []).flatMap((q) => {
    if (!q?.kind || seen.has(q.kind) || typeof q.text !== 'string') return [];
    seen.add(q.kind);
    const label = LOOKUP_LABELS[q.kind] || [q.kind, q.kind];
    return [{ id: 'lookup:' + q.kind, type: 'lookup', ko: '전산 조회 · ' + label[0], en: 'Lookup · ' + label[1], text: q.text, tone: q.t }];
  });
  return [...statements, ...lookups];
}

export function comparisonSummary(st) {
  const rows = Object.values(st?.comparisonNotes || {}).filter((row) => row && (row.status === 'checked' || row.status === 'followup'));
  return { total: rows.length, checked: rows.filter((row) => row.status === 'checked').length, followup: rows.filter((row) => row.status === 'followup').length };
}

export function safeComparisonNote(text) {
  return String(text ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 240);
}

// A reference belongs to one comparison result. Rechecking a changed pair
// creates a fresh finding, and retries never inherit earlier choices.
const marks = new WeakMap();
let serial = 0;
function markFor(record) {
  if (!marks.has(record)) marks.set(record, { ref: ++serial, role: '' });
  return marks.get(record);
}

export function markFinding(c, st, ref, role) {
  if (!c || st.ended || st.countryId !== 'KR') return false;
  const pairs = inspectionTrace(c, st).pairs;
  const pair = pairs.find(p => p.ref === ref);
  if (!pair || !['', 'cite', 'open'].includes(role) ||
      (role === 'cite' && (!pair.canCite || pairs.filter(p => p.role === role && p !== pair).length >= 2)) ||
      (role === 'open' && (pair.explainedBy || pair.status === 'unrelated'))) return false;
  const record = st.comparisonResults.find(r => marks.get(r)?.ref === ref);
  marks.get(record).role = role;
  return true;
}

// A view of this encounter only. Never copy player prose or raw utterances into a saved report.
// Source labels are resolved after matching IDs; human annotations stay separate from findings.
export function inspectionTrace(c, st) {
  const sources = availableCompareSources(st);
  const label = (ref) => {
    if (ref?.type === 'doc') {
      const doc = c.docs.find((d) => d.k === ref.key);
      return doc?.k === ref.key ? [doc.t, ref.fieldName].join(' · ') : '';
    }
    const item = sources.find((s) => s.id === (ref?.type === 'lookup' ? 'lookup:' + ref.kind : 'statement:' + ref?.logIndex));
    return item?.ko || '';
  };
  // Preserve each observation. A named confirming pair or an explicit answer
  // corroborated by a lookup can resolve a prompt. Never award credit here.
  const checked = kind => kind && st.looked?.has(kind) ? label({ type: 'lookup', kind }) : undefined;
  const records = (st.comparisonResults || []).filter((r) => r.caseId === c.id && r.status !== 'invalid'
    && label(r.source) && label(r.target));
  const explanations = new Map();
  for (const r of records) {
    if (r.status !== 'consistent' || !r.id) continue;
    const rule = RELATIONS[c.id]?.find(item => item.id === r.id);
    if (rule?.explains) explanations.set(rule.explains, label(r.target));
  }
  const pairs = records.map((r) => {
    // A validity check can establish current status, never an explanation for the two dates.
    const rule = RELATIONS[c.id]?.find(item => item.id === r.id);
    const lookup = r.status === 'conflict' && rule?.validityLookup;
    const route = rule?.explainWith;
    const corroborated = route && st.asked?.has(route.questionId) ? checked(route.lookup) : undefined;
    return {
      ...markFor(r), from: label(r.source), to: label(r.target), status: r.status,
      canCite: r.status === 'consistent' || r.status === 'conflict',
      ready: checked(r.requiredLookup),
      validity: lookup ? (checked(lookup) ? 'verified' : 'pending') : undefined,
      explainedBy: r.status === 'discrepancy' ? explanations.get(r.id) || corroborated : undefined, detail: r.description
    };
  });
  const notes = Object.values(st.comparisonNotes || {}).flatMap((n) => {
    const doc = c.docs[n.docIndex], source = sources.find((s) => s.id === n.sourceId);
    return doc && source ? [{ from: source.ko, to: doc.t, status: n.status }] : [];
  });
  const flagged = c.docs.filter((_, i) => st.documentReviews?.[i] === 'followup').map((d) => d.t);
  return { pairs, notes, flagged };
}
