// Country isolation and deterministic procedure practice. Never calls the Korean legal engine.
import { state } from '../state.js';
import { countryPack, countryAirport, SIMULATION_RULESET } from '../../data/country-packs.js';
import { atlasScenario, atlasScenarios } from './atlas-library.js';
import { readSlot, storeGetRaw, storeSet, parseJSON } from '../services/storage.js';
import { bus } from '../services/bus.js';
import { createEmptyGraph, validateGraphState, compareFacts, evaluateDebrief } from './atlas-graph-engine.js';
import { validEncounter, callEncounter, finishEncounter } from './atlas-encounter.js';
import { resolveAtlasUtterance, MAX_UTTERANCE } from './atlas-intent.js';

export const ATLAS_KEY = 'inad-atlas-v1';
export const COUNTRY_KEY = 'inad-country';
// v2 (v11): case libraries grew past three per country and cases may gain documents.
// v1 saves are migrated explicitly and non-destructively (see migrateAtlasSave).
export const ATLAS_VERSION = 2;
export const OUTCOMES = ['complete', 'evidence', 'review'];
const facts = (c) => c.facts || [];
const allQuestions = (c) => [...c.questions, ...(c.investigativeQuestions || [])];
const subset = (list, ids) => list.every((x) => ids.includes(x));
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const bounded = (s, n) => typeof s === 'string' && s.length <= n;
const list = (v, ids) => Array.isArray(v) && v.length <= ids.length && new Set(v).size === v.length && v.every((x) => ids.includes(x));
const CONTEXT = ['airportId', 'sessionMode', 'scenarioId', 'rulesetVersion', 'interviewLanguage', 'started', 'difficulty'];
export function activeAtlasSession() { return state.atlas.sessions[state.countryId] || null; }
export function activeAtlasCase() {
  const s = activeAtlasSession();
  const c = s?.cases[s.activeId];
  if (c && !c.graph) c.graph = createEmptyGraph();
  return c || null;
}
export function currentAtlasScenario() { return atlasScenario(state.countryId, activeAtlasSession()?.activeId); }
export function emptyAtlasCase(c) {
  return { countryId: c.countryId, scenarioId: c.id, rulesetVersion: SIMULATION_RULESET, asked: [], reviewed: [], tasks: [], selectedDoc: c.documents[0].id, pages: Object.fromEntries(c.documents.map((d) => [d.id, 0])), zoom: 100, search: '', searched: false, selectedRecord: null, revealedRecords: [], notes: '', outcome: null, completed: false, rationale: '', graph: createEmptyGraph() };
}
export function atlasCaseValid(v, c) {
  if (!c) return false;
  const allowedQuestions = [...c.questions, ...(c.investigativeQuestions || [])].map((q) => q.id);
  return plain(v) && v.countryId === c.countryId && v.scenarioId === c.id && v.rulesetVersion === SIMULATION_RULESET &&
    list(v.asked, allowedQuestions) && list(v.reviewed, c.documents.map((d) => d.id)) && list(v.tasks, c.tasks.map((t) => t.id)) &&
    c.documents.some((d) => d.id === v.selectedDoc) && plain(v.pages) && Object.keys(v.pages).length === c.documents.length && c.documents.every((d) => Number.isInteger(v.pages[d.id]) && v.pages[d.id] >= 0 && v.pages[d.id] < d.pages.length) &&
    [100, 125, 150].includes(v.zoom) && bounded(v.search, 120) && typeof v.searched === 'boolean' && (v.selectedRecord === null || c.records.some((r) => r.id === v.selectedRecord)) && (v.revealedRecords === undefined || list(v.revealedRecords, c.records.map((r) => r.id))) && bounded(v.notes, 4000) && bounded(v.rationale, 4000) &&
    (v.outcome === null || OUTCOMES.includes(v.outcome)) && typeof v.completed === 'boolean' && (v.legacyDocuments === undefined || (v.legacyDocuments === 2 && v.completed)) &&
    // Completion validity (UX simplification P0): a completed case needs its chosen outcome — nothing
    // else. How much was reviewed/asked/noted is scored by the debrief, never a validity condition,
    // so a thin-but-honest attempt can never corrupt or lock a save. Older completed saves (which met
    // the stricter checklist) still validate, and graph/encounter integrity below is unchanged.
    (!v.completed || v.outcome !== null) &&
    (v.graph === undefined || (validateGraphState(v.graph) && graphConsistent(v, c))) &&
    (v.encounter === undefined || (validEncounter(v.encounter) && (v.encounter.phase === 'completed') === v.completed));
}
// Saved discoveries must belong to this case and be justified by its own comparisons, so
// evidence cannot move between cases or appear without the action that produces it.
function graphConsistent(v, c) {
  const g = v.graph, found = (c.comparisons || []).filter((x) => g.discoveries.includes(x.findingId));
  const unlockedQ = found.flatMap((x) => x.unlocks?.questions || []), unlockedR = found.flatMap((x) => x.unlocks?.evidenceRequests || []);
  const findingIds = (c.comparisons || []).map((x) => x.findingId);
  const pair = (h, x) => [h.factA, h.factB].sort().join('|') === [...x.facts].sort().join('|');
  // Builds before revealedRecords only retained the last search. A previous record
  // search cannot be reconstructed, but statement/request gates must still hold.
  const acquired = (id) => {
    const f = facts(c).find((x) => x.id === id);
    return (f?.sourceType === 'record' && v.revealedRecords === undefined) || atlasFactVisible(c, v, f);
  };
  const justified = found.every((x) => x.facts.every(acquired) && (g.history === undefined || g.history.some((h) => h.findingId === x.findingId && pair(h, x))));
  return justified && g.selectedFacts.every((id) => atlasFactVisible(c, v, facts(c).find((f) => f.id === id))) && subset(g.discoveries, findingIds) && subset(g.unlockedQuestions, unlockedQ) && subset(g.evidenceRequests, unlockedR) &&
    v.asked.every((q) => !(c.investigativeQuestions || []).some((x) => x.id === q) || g.unlockedQuestions.includes(q)) &&
    (g.history || []).every((h) => {
      const { comparison } = compareFacts(c, h.factA, h.factB);
      return comparison && h.findingId === comparison.findingId && h.type === comparison.type &&
        (h.findingId === null || g.discoveries.includes(h.findingId)) && acquired(h.factA) && acquired(h.factB);
    });
}
// Reject unsupported content rather than normalising it into another country or losing future fields.
// v1 → v2: documents added to an existing case start on page 1. Nothing else changes;
// unknown versions are never migrated (they stay protected).
export function migrateAtlasSave(raw) {
  return releaseStaleRecordSelections(upgradeV1(raw));
}
// Recovery for saves written by the PR #27 build: a record fact could stay selected after a
// search that no longer lists it, which made the whole overseas save "protected". Only that
// transient selection is released, and only for record facts of the case's own library;
// evidence (discoveries, history, unlocks, requests) is never changed, and every other
// check in validateAtlasSave still applies to the result. Input is never mutated.
function releaseStaleRecordSelections(v) {
  if (!plain(v) || v.version !== ATLAS_VERSION || !plain(v.sessions)) return v;
  let next = v;
  for (const [id, s] of Object.entries(v.sessions)) {
    if (!plain(s) || !plain(s.cases)) continue;
    for (const [cid, cs] of Object.entries(s.cases)) {
      const c = atlasScenario(id, cid);
      const sel = plain(cs) && plain(cs.graph) ? cs.graph.selectedFacts : null;
      // Only a well-formed selection is eligible; malformed data stays for validation to reject.
      if (!c || !Array.isArray(sel) || sel.length > 2 || new Set(sel).size !== sel.length || !sel.every((x) => typeof x === 'string') || typeof cs.search !== 'string' || typeof cs.searched !== 'boolean' || !(cs.selectedRecord === null || typeof cs.selectedRecord === 'string')) continue;
      const stale = cs.graph.selectedFacts.filter((fid) => { const f = facts(c).find((x) => x.id === fid); return f?.sourceType === 'record' && !atlasFactVisible(c, cs, f); });
      if (!stale.length) continue;
      if (next === v) next = structuredClone(v);
      const g = next.sessions[id].cases[cid].graph;
      g.selectedFacts = g.selectedFacts.filter((fid) => !stale.includes(fid));
    }
  }
  return next;
}
function upgradeV1(v) {
  if (!plain(v) || v.version !== 1 || !plain(v.sessions)) return v;
  const next = structuredClone(v); next.version = 2;
  for (const [id, s] of Object.entries(next.sessions)) {
    if (!plain(s) || !plain(s.cases)) continue;
    for (const [cid, cs] of Object.entries(s.cases)) {
      const c = atlasScenario(id, cid);
      if (c && plain(cs) && plain(cs.pages)) for (const d of c.documents) if (!Object.hasOwn(cs.pages, d.id)) cs.pages[d.id] = 0;
      // A case completed under v1 had two documents; v11 may add more. Its completion stays
      // as saved (marked, never re-opened or re-scored as new work).
      if (c && plain(cs) && cs.completed === true && c.documents.length > 2) cs.legacyDocuments = 2;
    }
  }
  return next;
}
export function validateAtlasSave(raw) {
  const v = migrateAtlasSave(raw);
  if (!plain(v) || v.version !== ATLAS_VERSION || !plain(v.sessions) || !['counter', 'system'].includes(v.view)) return false;
  return Object.entries(v.sessions).every(([id, s]) => {
    const p = countryPack(id);
    return id !== 'KR' && !!p && plain(s) && s.countryId === id && s.sessionMode === 'simulation' && s.rulesetVersion === SIMULATION_RULESET && countryAirport(id, s.airportId) && ['guided', 'independent'].includes(s.difficulty) && ['ko', 'en'].includes(s.interviewLanguage) && plain(s.cases) && Object.keys(s.cases).length <= atlasScenarios(id).length && typeof s.activeId === 'string' && Object.hasOwn(s.cases, s.activeId) && Object.entries(s.cases).every(([cid, v]) => atlasCaseValid(v, atlasScenario(id, cid)));
  });
}
export function atlasSnapshot() { return JSON.parse(JSON.stringify({ version: ATLAS_VERSION, view: state.atlas.view, sessions: state.atlas.sessions })); }
export function loadAtlas() {
  const raw = readSlot(ATLAS_KEY);
  // A tab may save newer evidence after this tab loads. Keep our observed bytes
  // so this tab cannot silently replace that newer save with an older snapshot.
  state.atlas.persistedRaw = raw;
  if (raw !== null) {
    const parsed = migrateAtlasSave(parseJSON(raw));
    if (!validateAtlasSave(parsed)) { state.atlas.storageBlocked = true; state.atlas.saveStatus = 'protected'; }
    else { state.atlas.sessions = parsed.sessions; state.atlas.view = parsed.view; state.atlas.saveStatus = 'saved'; }
  }
  return storeGetRaw(COUNTRY_KEY) || 'KR';
}
export function persistAtlas() {
  const raw = readSlot(ATLAS_KEY);
  if (state.atlas.storageBlocked) return false;
  if (raw !== null && !validateAtlasSave(parseJSON(raw))) {
    state.atlas.storageBlocked = true; state.atlas.saveStatus = 'protected'; return false;
  }
  // In tests/direct engine use loadAtlas may not run; first write observes the
  // initial storage value. Normal boot always establishes the baseline in loadAtlas.
  if (!Object.hasOwn(state.atlas, 'persistedRaw')) state.atlas.persistedRaw = raw;
  if (raw !== state.atlas.persistedRaw) {
    state.atlas.storageBlocked = true; state.atlas.saveStatus = 'conflict'; return false;
  }
  // Never write what the next load would reject: that would lock every country's progress.
  // The in-memory draft is kept and can still be exported; the valid save on disk is untouched.
  const snapshot = atlasSnapshot();
  // Strict: a snapshot that would need load-time repair is just as unwritable as an invalid one.
  if (migrateAtlasSave(snapshot) !== snapshot || !validateAtlasSave(snapshot)) { state.atlas.saveStatus = 'failed'; return false; }
  const written = JSON.stringify(snapshot);
  const ok = storeSet(ATLAS_KEY, written);
  if (ok) state.atlas.persistedRaw = written;
  state.atlas.saveStatus = ok ? 'saved' : 'failed';
  return ok;
}
// Notification is best-effort; the write-time comparison is the primary guard.
// localStorage has no atomic compare-and-swap, so simultaneous writes cannot be
// completely serialized across tabs without a different storage architecture.
export function noteAtlasExternalWrite(raw) {
  if (!Object.hasOwn(state.atlas, 'persistedRaw') || raw === state.atlas.persistedRaw) return false;
  state.atlas.storageBlocked = true;
  state.atlas.saveStatus = 'conflict';
  bus.emit('atlas:changed');
  return true;
}
// The three review checks are derived from what the player has done: the linked document reviewed
// (opening a document records the review — there is no separate "mark reviewed" step), plus for
// "evidence" a question asked or a comparison made. Notes are the player's own working memo and
// never gate a check or a completion (UX simplification P0/P1: no required free-text input).
// The saved `tasks` list keeps its meaning and is kept in step for unfinished cases; a completed
// case keeps exactly what it saved.
export function atlasTaskState(c, v) {
  return c.tasks.map((t) => {
    const missing = !v.reviewed.includes(t.documentId) ? 'document'
      : t.id === 'evidence' && !v.asked.length && !v.graph?.discoveries?.length ? 'interview'
      : null;
    return { id: t.id, documentId: t.documentId, done: v.completed ? v.tasks.includes(t.id) : !missing, missing: v.completed ? null : missing };
  });
}
function syncTasks() {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (v && c && !v.completed) v.tasks = atlasTaskState(c, v).filter((t) => t.done).map((t) => t.id);
}
function changed() { syncTasks(); persistAtlas(); bus.emit('atlas:changed'); }
export function selectCountry(id, options = {}) {
  const p = countryPack(id);
  if (!p) return { ok: false, reason: 'unknown-country' };
  if (id !== 'KR' && options.airportId && !countryAirport(id, options.airportId)) return { ok: false, reason: 'wrong-airport' };
  if (state.countryId === 'KR' && id !== 'KR') state.atlas.krContext = Object.fromEntries(CONTEXT.map((k) => [k, state[k]]));
  if (id !== 'KR' && !state.atlas.sessions[id] && !atlasScenarios(id).length) return { ok: false, reason: 'library-unavailable' };
  state.countryId = id;
  if (id === 'KR') {
    if (state.atlas.krContext) Object.assign(state, state.atlas.krContext);
  } else {
    let s = state.atlas.sessions[id];
    if (!s) { const c = atlasScenarios(id)[0]; s = { countryId: id, sessionMode: 'simulation', rulesetVersion: SIMULATION_RULESET, airportId: p.airports[0].id, difficulty: 'guided', interviewLanguage: 'en', activeId: c.id, cases: { [c.id]: emptyAtlasCase(c) } }; state.atlas.sessions[id] = s; }
    if (options.airportId) s.airportId = options.airportId;
    if (['guided', 'independent'].includes(options.difficulty)) s.difficulty = options.difficulty;
    if (['ko', 'en'].includes(options.interviewLanguage)) s.interviewLanguage = options.interviewLanguage;
    Object.assign(state, { airportId: s.airportId, sessionMode: s.sessionMode, scenarioId: s.activeId, rulesetVersion: s.rulesetVersion, interviewLanguage: s.interviewLanguage, started: true });
    persistAtlas();
  }
  if (!storeSet(COUNTRY_KEY, id)) state.atlas.saveStatus = 'failed';
  return { ok: true };
}
export function selectAtlasCase(id) {
  const c = atlasScenario(state.countryId, id), s = activeAtlasSession();
  if (!c || !s) return false;
  s.cases[id] ||= emptyAtlasCase(c); s.activeId = id; state.scenarioId = id; changed(); return true;
}
export function setAtlasView(view) { if (!['counter', 'system'].includes(view)) return; state.atlas.view = view; if (state.countryId !== 'KR') changed(); else bus.emit('atlas:changed'); }
// A fact is usable only once the player has done what reveals it: documents are on the
// desk, records need a search, statements need the question, request results need the request.
export function atlasFactVisible(c, v, f) {
  if (!f) return false;
  // A record stays revealed once any search listed it (or it was opened), like asked
  // statements and issued requests; saves without revealedRecords use the current search.
  if (f.sourceType === 'record') { const r = c.records.find((x) => x.id === f.sourceId); return !!r && (v.selectedRecord === r.id || (Array.isArray(v.revealedRecords) && v.revealedRecords.includes(r.id)) || (v.searched && atlasRecordMatches(c, r, v.search))); }
  if (f.sourceType === 'statement') return !f.questionIds || f.questionIds.some((q) => v.asked.includes(q));
  if (f.sourceType === 'request') return !!v.graph?.evidenceRequests.includes(f.requestId);
  return true;
}
// The record search (shared by the engine and the UI) matches id, person, title and detail.
export function atlasRecordMatches(c, r, query) {
  const q = String(query || '').toLowerCase();
  return `${r.id} ${c.name} ${r.title.ko} ${r.title.en} ${r.detail.ko} ${r.detail.en}`.toLowerCase().includes(q);
}
// A save from before revealedRecords: first carry over what its saved search and opened
// record already revealed, so the next keystroke cannot drop an existing selection.
function seedRevealed(c, v) {
  if (Array.isArray(v.revealedRecords)) return;
  v.revealedRecords = c.records.filter((r) => v.selectedRecord === r.id || (v.searched && atlasRecordMatches(c, r, v.search))).map((r) => r.id);
}
function revealRecords(c, v, ids) {
  seedRevealed(c, v);
  for (const id of ids) if (!v.revealedRecords.includes(id)) v.revealedRecords.push(id);
}
function releaseHiddenSelections(c, v) {
  v.graph.selectedFacts = v.graph.selectedFacts.filter((id) => atlasFactVisible(c, v, facts(c).find((f) => f.id === id)));
}
export function atlasQuestionAvailable(c, v, id) {
  if (!allQuestions(c).some((q) => q.id === id)) return false;
  return !(c.investigativeQuestions || []).some((q) => q.id === id) || !!v.graph?.unlockedQuestions.includes(id);
}
export function atlasAvailableQuestions(c, v) { return allQuestions(c).filter((q) => atlasQuestionAvailable(c, v, q.id)); }
// Every way of asking (typed text, a clarification choice, the question list) goes through here. Only the
// case's canonical answer is ever recorded, so how a question was asked never changes evidence or score.
// Free text is interpreted, never stored.
export function submitAtlasUtterance({ text = '', questionId = null } = {}) {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (!v || !c) return { kind: 'no-case' };
  if (v.completed) return { kind: 'closed' };
  if (v.encounter?.phase !== 'called') return { kind: 'not-called' };
  const res = questionId !== null ? { kind: 'question', questionId }
    : typeof text === 'string' && text.length <= MAX_UTTERANCE * 4 ? resolveAtlasUtterance(text, atlasAvailableQuestions(c, v)) : { kind: 'unknown' };
  if (res.kind !== 'question') return res;
  // Free access, gated disclosure (same rule as the Korean desk): an investigative question whose
  // unlocking comparison has not happened yet may still be PUT — the passenger stays with what is
  // on record. Nothing is recorded as asked, so save/graph integrity is untouched, and free text
  // still never resolves to a locked question (the resolver only sees available questions above).
  if (questionId !== null && !atlasQuestionAvailable(c, v, res.questionId)) {
    return allQuestions(c).some((q) => q.id === res.questionId) ? { kind: 'withheld', questionId: res.questionId } : { kind: 'unknown' };
  }
  const repeated = v.asked.includes(res.questionId);
  if (!atlasAction('ask', res.questionId)) return { kind: 'unknown' };
  return { ...res, repeated };
}
export function atlasAction(action, value) {
  const v = activeAtlasCase(), c = currentAtlasScenario(); if (!v || !c) return false;
  const d = c.documents.find((x) => x.id === v.selectedDoc);
  // Opening a document records its review automatically (P1 auto-record): the workstation renders
  // the document in full on open, so a separate "mark reviewed" click would be pure repetition.
  // The explicit 'review' action below stays for compatibility with existing callers/tests.
  if (action === 'document' && c.documents.some((x) => x.id === value)) { v.selectedDoc = value; if (!v.completed && !v.reviewed.includes(value)) v.reviewed.push(value); }
  else if (action === 'page' && Number.isInteger(value) && value >= 0 && value < d.pages.length) v.pages[d.id] = value;
  else if (action === 'zoom' && [100, 125, 150].includes(value)) v.zoom = value;
  // Records a search lists stay revealed, so typing or refining a query never drops a
  // selection. The release only applies to saves from before revealedRecords existed.
  else if (action === 'search' && bounded(value, 120)) { seedRevealed(c, v); v.search = value; v.searched = true; revealRecords(c, v, c.records.filter((r) => atlasRecordMatches(c, r, value)).map((r) => r.id)); releaseHiddenSelections(c, v); }
  else if (action === 'record' && c.records.some((r) => r.id === value)) { seedRevealed(c, v); v.selectedRecord = value; v.selectedDoc = c.records.find((r) => r.id === value).documentId; if (!v.completed && !v.reviewed.includes(v.selectedDoc)) v.reviewed.push(v.selectedDoc); revealRecords(c, v, [value]); releaseHiddenSelections(c, v); }
  else if (v.completed) return false;
  else if (action === 'ask') {
    // Every case: the person must be at the counter before any question is put.
    if (v.encounter?.phase !== 'called' || !atlasQuestionAvailable(c, v, value)) return false;
    if (!v.asked.includes(value)) v.asked.push(value);
    if (v.graph.investigationPath === null && v.graph.discoveries.length === 0) v.graph.investigationPath = 'interview_first';
  }
  else if (action === 'review' && value === d.id) { if (!v.reviewed.includes(value)) v.reviewed.push(value); }
  else if (action === 'notes' && bounded(value, 4000)) { v.notes = value; syncTasks(); persistAtlas(); return true; }
  else if (action === 'selectFact' && typeof value === 'string') {
    const factObj = facts(c).find((f) => f.id === value);
    if (!atlasFactVisible(c, v, factObj)) return false;
    const idx = v.graph.selectedFacts.indexOf(value);
    if (idx >= 0) v.graph.selectedFacts.splice(idx, 1);
    else {
      if (v.graph.selectedFacts.length >= 2) v.graph.selectedFacts.shift();
      v.graph.selectedFacts.push(value);
    }
  }
  else if (action === 'clearFacts') v.graph.selectedFacts = [];
  else if (action === 'compare') return atlasCompare().ok;
  else if (action === 'requestEvidence' && typeof value === 'string') return atlasRequestEvidence(value);
  // Kept for compatibility: checks are derived now, so this only reports whether one is satisfied.
  else if (action === 'task' && c.tasks.some((t) => t.id === value)) return atlasTaskState(c, v).find((t) => t.id === value).done;
  else return false;
  changed(); return true;
}
export function atlasCompare() {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (!v || !c || v.completed || !v.graph || v.graph.selectedFacts.length !== 2) return { ok: false, reason: 'need-two-facts' };
  if (!v.graph.selectedFacts.every((id) => atlasFactVisible(c, v, facts(c).find((f) => f.id === id)))) return { ok: false, reason: 'not-visible' };
  const res = compareFacts(c, v.graph.selectedFacts[0], v.graph.selectedFacts[1]);
  if (!res.ok) return res;
  const last = v.graph.history?.at(-1);
  if (last && v.graph.selectedFacts.includes(last.factA) && v.graph.selectedFacts.includes(last.factB)) {
    return { ...res, replayed: true };
  }
  if (v.graph.investigationPath === null) {
    v.graph.investigationPath = v.asked.length === 0 ? 'records_first' : 'interview_first';
  }
  if (res.comparison.findingId && !v.graph.discoveries.includes(res.comparison.findingId)) {
    v.graph.discoveries.push(res.comparison.findingId);
  }
  if (res.comparison.unlocks?.questions) {
    for (const qid of res.comparison.unlocks.questions) {
      if (!v.graph.unlockedQuestions.includes(qid)) v.graph.unlockedQuestions.push(qid);
    }
  }
  // One entry per distinct pair (moved to the end when repeated): bounded by the case's
  // pair count, and every discovery keeps the entry that justifies it.
  const key = [...v.graph.selectedFacts].sort().join('|');
  // Legacy graphs never stored a timestamped timeline. Keep them in that
  // format rather than making up timestamps or a partial, invalid history.
  if (!v.graph.history) { changed(); return res; }
  const repeat = v.graph.history.findIndex((h) => [h.factA, h.factB].sort().join('|') === key);
  if (repeat >= 0) v.graph.history.splice(repeat, 1);
  v.graph.history.push({
    time: Date.now(),
    factA: v.graph.selectedFacts[0],
    factB: v.graph.selectedFacts[1],
    type: res.comparison.type,
    findingId: res.comparison.findingId
  });
  changed();
  return res;
}
export function atlasRequestEvidence(requestId) {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (!v || !c || v.completed || typeof requestId !== 'string' || !requestId) return false;
  const cmp = (c.comparisons || []).find((x) => x.unlocks?.evidenceRequests?.includes(requestId) && v.graph.discoveries.includes(x.findingId));
  if (!cmp) return false;
  if (!v.graph.evidenceRequests.includes(requestId)) {
    v.graph.evidenceRequests.push(requestId);
    changed();
  }
  return true;
}
export function atlasDebrief() {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  return evaluateDebrief(c, v);
}
// Every case starts with the call. Legacy saves without an encounter are not rewritten on
// load; the player calls the person before continuing (completed legacy cases stay as saved).
export function callAtlasPassenger() {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (!v || !c || v.completed) return false;
  const encounter = callEncounter(v.encounter);
  if (!encounter) return false;
  v.encounter = encounter; changed(); return true;
}
// What still BLOCKS a simulated outcome: only the passenger call — the one step that is the
// encounter itself. Everything else (documents unreviewed, no question asked, no record opened,
// short or empty notes) is feedback the debrief scores, never a gate (UX simplification P0).
export function atlasMissing() {
  const v = activeAtlasCase(), c = currentAtlasScenario(); if (!v || !c) return ['case'];
  return [
    ...(v.encounter?.phase !== 'called' && !v.completed ? ['encounter'] : [])
  ];
}
export function completeAtlas(outcome, rationale) {
  const v = activeAtlasCase(), c = currentAtlasScenario();
  if (!v || !c || v.completed || atlasMissing().length || !OUTCOMES.includes(outcome) || !bounded(rationale, 4000)) return false;
  const next = finishEncounter(v.encounter); if (!next) return false;
  syncTasks(); // a case loaded from an older save may not have synced its checks yet
  v.encounter = next; v.outcome = outcome; v.rationale = rationale.trim(); v.completed = true; changed(); return true;
}
// Queue and progression are derived from saved cases; nothing is stored twice.
export function atlasCaseResult(countryId, id) {
  const c = atlasScenario(countryId, id), v = state.atlas.sessions[countryId]?.cases[id];
  if (!c || !v) return { status: 'new' };
  if (!v.completed) return { status: 'active' };
  const d = evaluateDebrief(c, v);
  return { status: 'completed', score: d.score, rating: d.rating, outcomeCorrect: d.outcomeCorrect };
}
export function atlasProgress(countryId = state.countryId) {
  const cases = atlasScenarios(countryId), results = cases.map((c) => atlasCaseResult(countryId, c.id));
  const done = results.filter((r) => r.status === 'completed');
  return {
    total: cases.length, completed: done.length, started: results.filter((r) => r.status === 'active').length,
    correct: done.filter((r) => r.outcomeCorrect).length,
    averageScore: done.length ? Math.round(done.reduce((n, r) => n + r.score, 0) / done.length) : null
  };
}
export function nextAtlasCaseId(countryId = state.countryId) {
  const cases = atlasScenarios(countryId), active = state.atlas.sessions[countryId]?.activeId;
  const from = Math.max(0, cases.findIndex((c) => c.id === active));
  const ordered = [...cases.slice(from + 1), ...cases.slice(0, from + 1)];
  return ordered.find((c) => atlasCaseResult(countryId, c.id).status !== 'completed')?.id || null;
}
export function startNextAtlasCase() { const id = nextAtlasCaseId(); return id ? selectAtlasCase(id) : false; }
// Replay discards only this case's attempt; other cases and countries are untouched.
export function restartAtlasCase(id) {
  const c = atlasScenario(state.countryId, id), s = activeAtlasSession();
  if (!c || !s || !s.cases[id]) return false;
  s.cases[id] = emptyAtlasCase(c); s.activeId = id; state.scenarioId = id; changed(); return true;
}
