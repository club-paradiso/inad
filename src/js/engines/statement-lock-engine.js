// Ephemeral selections are issued by this engine. A log array identifies a single
// play of a case, even when the same passenger is retried with the same seed.
// A cloned/serialized reference is deliberately not a usable capability.
import { visaHolderRows, passportPrintedRows } from './document-evidence-model.js';
import { getTraveler } from './traveler-engine.js';
import { state } from '../state.js';
import { current } from './queue-engine.js';
import { questionUnlocked } from './clue-engine.js';
import { bus } from '../services/bus.js';
import { LOCK_RESULTS, CONTENT_VERSION, RELATIONS, compareEvidence, invalid } from './comparison-rules.js';
export { LOCK_RESULTS, compareEvidence };

const selections = new WeakMap();
const commands = new WeakMap();
const prefixes = ['', '네. ', '…잠시만요. ', '…네. ', '네, 알겠습니다. ', '앞서 말씀드린 내용과 같습니다. ', '네, 다시 말씀드리면 '];

export function resolveLogQuestionId(line, c = current()) {
  if (!c || !line || line.offRecord || line.pending || (line.type && line.type !== 'alien') || !line.text) return null;
  if (line.text === c.initial) return '__initial';
  const id = line.questionId || line.matched;
  const answers = c.questions.filter(q => (!id || id === q.id) && q.a && prefixes.some(p => p + q.a === line.text));
  return answers.length === 1 ? answers[0].id : null;
}

function acquiredLookup(c, kind) {
  if (!state.looked.has(kind) || !state.performed.includes('LOOKUP_' + kind)) return;
  const record = state.queries.find(row => row.kind === kind);
  if (!record || !record.text) return;
  const data = c.lookups?.[kind];
  if (kind === 'party' ? state.party : data && record.t === data[0] && record.text === data[1]) return record;
}

/**
 * @typedef {{type:'statement',logIndex:number,questionId?:string,text?:string} |
 * {type:'doc',key:string,fieldName:string,fieldValue:string} | {type:'lookup',kind:string}} SelectionInput
 * @param {SelectionInput} raw
 */
export function comparisonSelection(raw) {
  const c = current();
  if (!c || state.countryId !== 'KR' || state.ended || !raw || (raw.caseId !== undefined && raw.caseId !== c.id) ||
      (raw.contentVersion !== undefined && raw.contentVersion !== CONTENT_VERSION)) return null;
  const { type, logIndex, kind, key, fieldName, fieldValue } = raw;
  let record, parent, data;
  if (type === 'statement' && Number.isSafeInteger(logIndex) && logIndex >= 0) {
    record = state.logs[logIndex];
    const questionId = resolveLogQuestionId(record, c);
    if (record?.type !== 'alien' || !questionId || (raw.questionId !== undefined && raw.questionId !== questionId) ||
        (raw.text !== undefined && raw.text !== record.text)) return null;
    if (questionId === '__initial') {
      if (state.logs.findIndex(l => l.type === 'alien') !== logIndex) return null;
    } else if (!state.asked.has(questionId) || !state.performed.includes('QUESTION_' + questionId)) return null;
    data = { id: 'statement:' + logIndex, logIndex, text: record.text, questionId };
  } else if (type === 'lookup' && typeof kind === 'string') {
    record = acquiredLookup(c, kind);
    if (!record) return null;
    data = { id: 'lookup:' + kind, kind, text: record.text };
  } else if (type === 'doc' && typeof key === 'string' && typeof fieldValue === 'string') {
    const docIndex = c.docs.findIndex(d => d.k === key);
    if (docIndex < 0 || (docIndex !== 0 && !state.performed.includes('DOC_READ_' + docIndex))) return null;
    parent = c.docs[docIndex];
    const selected = ([name, value]) => name === fieldName && String(value) === fieldValue;
    let index = parent.fields.findIndex(selected);
    record = parent.fields[index];
    // Printed holder rows share a passport source. They cannot serve as a
    // second independent record or inherit the visa's own comparison rules.
    if (!record && (key === 'VISA' || key === 'PASSPORT')) {
      const rows = key === 'VISA' ? visaHolderRows(parent, c) :
        passportPrintedRows(parent, getTraveler(c.passportPortraitId || c.travelerId), c);
      const printed = rows.findIndex(selected);
      if (printed >= 0) {
        index = -1 - printed;
        record = c.docs.find(d => d.k === 'PASSPORT');
      }
    }
    if (!record) return null;
    data = { id: 'field:' + key + ':' + index, key, index, fieldName, fieldValue };
  } else return null;
  if (raw.id !== undefined && (raw.id !== data.id || selections.get(raw)?.logs !== state.logs)) return null;
  const selection = Object.freeze({ type, ...data, caseId: c.id, contentVersion: CONTENT_VERSION });
  selections.set(selection, { c, logs: state.logs, record, parent });
  return selection;
}

function currentSelection(item, c) {
  const ref = selections.get(item);
  if (!ref || ref.c !== c || ref.logs !== state.logs) return false;
  const fresh = comparisonSelection(item);
  const snapshot = selections.get(fresh);
  return snapshot && snapshot.record === ref.record && snapshot.parent === ref.parent && item.text === fresh.text;
}

export function statementDocumentCandidates(c, questionId) {
  if (!c || c !== current() || !questionId || (questionId !== '__initial' && !state.asked.has(questionId))) return [];
  const out = [];
  for (const { questionId: id, target, requiresLookup, status } of RELATIONS[c.id] || []) {
    if (id !== questionId || status === LOCK_RESULTS.UNRELATED || target.type !== 'doc' || (requiresLookup && !acquiredLookup(c, requiresLookup))) continue;
    const row = c.docs.find(d => d.k === target.key)?.fields[target.index];
    if (row && row[1] === target.value) out.push({ key: target.key, fieldPattern: { test: name => row[0] === name } });
  }
  if (c.id.startsWith('NORMAL-')) {
    const key = { return: 'PNR', lodging: 'HOTEL', residence: 'RESIDENCE CARD' }[questionId];
    if (key && c.docs.some(d => d.k === key)) out.push({ key, fieldPattern: null });
  }
  return out;
}

// Deterministic query; the only references accepted by the writable command
// below are the original, still-live selections. The pure relation evaluator
// receives just the two selected values and public acquisition metadata.
export function previewStatementLock(source, target, c = current()) {
  if (!c || state.ended || c !== current() || !currentSelection(source, c) || !currentSelection(target, c)) return invalid();
  const looked = new Set([...state.looked].filter(k => acquiredLookup(c, k)));
  return compareEvidence(source, target, { caseId: c.id, looked, anomaly: c.anomaly });
}

function compact({ type, id, logIndex, questionId, kind, key, index, fieldName }) {
  if (type === 'statement') return { type, id, logIndex, questionId };
  if (type === 'lookup') return { type, id, kind };
  return { type, id, key, index, fieldName };
}

// Only a comparison with an explicit same-claim scope can contribute to the
// gameplay review checklist. Never mint a clue, a question answer or a lookup.
export function evaluateStatementLock(source, target, c = current(), commandId) {
  const explicit = commandId !== undefined;
  const validId = !explicit || (typeof commandId === 'string' && commandId.length > 0 && commandId.length <= 96);
  const result = validId ? previewStatementLock(source, target, c) : invalid();
  const valid = result.status !== LOCK_RESULTS.INVALID;
  let seen = commands.get(state.logs);
  if (!seen) { seen = new Map(); commands.set(state.logs, seen); }
  const pair = valid ? source.id + '/' + target.id : 'invalid';
  const key = explicit && validId ? 'cmd:' + commandId : valid ? pair + '/' + result.status : null;
  if (key && seen.has(key)) {
    const prev = seen.get(key);
    if (pair === prev.pair) return { ...prev.response, isFirstDiscovery: false, replayed: true };
    // Reusing a command ID with a different payload must never replay facts.
    return { ...invalid(), ok: false, reason: LOCK_RESULTS.INVALID, severity: LOCK_RESULTS.INVALID, isFirstDiscovery: false, unlockedQuestions: [] };
  }
  const { status, title, description, id, followUp } = result;
  const ok = status === LOCK_RESULTS.CONSISTENT || status === LOCK_RESULTS.CONFLICT;
  const next = valid && followUp && c.questions.find(q => q.id === followUp);
  const unlockedQuestions = next && !state.asked.has(next.id) && questionUnlocked(next) ? [next.id] : [];
  const response = { ok, status, severity: status, reason: status, id: id || null, title, description,
    message: description, unlockedQuestions, isFirstDiscovery: valid && !!id };
  if (key) seen.set(key, { pair, response });
  if (valid) {
    const records = state.comparisonResults ||= [];
    const entry = { caseId: c.id, contentVersion: CONTENT_VERSION, id: id || null, status, title, description, requiredLookup: result.requiredLookup,
      source: compact(source), target: compact(target) };
    const previous = records.findIndex(r => r.source.id === source.id && r.target.id === target.id);
    if (previous >= 0) records.splice(previous, 1);
    records.push(entry);
    if (records.length > 32) records.shift();
    if (ok && id && !state.performed.includes('LOCK_' + id)) state.performed.push('LOCK_' + id);
    for (const qid of unlockedQuestions) {
      if (!state.performed.includes('UNLOCK_Q_' + qid)) state.performed.push('UNLOCK_Q_' + qid);
    }
  }
  bus.emit('analytics', { name: 'statement_lock_result', caseId: current()?.id, outcome: status });
  if (valid) bus.emit('changed');
  return response;
}
