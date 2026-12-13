// Local counters only. No utterance, audio, model payload, seed or individual identifier.
import { bus } from './bus.js';
import { jsonGet, jsonSet } from './storage.js';

export const ANALYTICS_STORAGE_KEY = 'inad-analytics-v11';
export const ANALYTICS_VERSION = 2;

function empty() {
  return {
    version: ANALYTICS_VERSION,
    openShift: false,
    totals: {
      sessionsCompleted: 0, confirmationsOffered: 0, confirmationsAccepted: 0,
      clarificationsTriggered: 0, prematureDecisions: 0,
      inputSources: { suggestion: 0, list: 0, text: 0, voice: 0, clarify: 0 },
      modesPlayed: { live: 0, quick: 0, daily: 0, shift: 0 },
      outcomes: { consistent: 0, conflict: 0, discrepancy: 0, unrelated: 0, unassessed: 0, invalid: 0 }
    },
    cases: {}
  };
}
const caseCounters = () => ({ starts: 0, completions: 0, questions: 0, contradictions: 0 });
const sum = (obj, field) => Object.values(obj).reduce((n, v) => n + (field ? v[field] : v), 0);
const rate = (n, d) => d ? Math.round(100 * n / d) : null;
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const known = (bins, key) => typeof key === 'string' && Object.hasOwn(bins, key);
const count = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e12;
function bucket(id) {
  if (typeof id !== 'string') return null;
  if (/^ICN-S[1-3]-\d{3}$/.test(id)) return id;
  return /^(NORMAL-\d{1,10}-\d\d|generated)$/.test(id) ? 'generated' : null;
}

// Decode only the expected shape. Unknown properties (even inside a valid branch) never survive.
function readCounters(target, raw) {
  if (!object(raw)) return false;
  for (const [key, v] of Object.entries(target)) {
    if (object(v)) { if (!readCounters(v, raw[key])) return false; }
    else if (count(raw[key])) target[key] = raw[key];
    else return false;
  }
  return true;
}
export function decodeAnalytics(raw) {
  const store = empty();
  if (!object(raw) || !object(raw.totals)) return store;
  if (raw.version === 1) {
    // v1 counted only successful comparisons and never emitted case starts. Their rates
    // cannot be reconstructed. Retain recorded input counts, never invent missing events.
    for (const k of Object.keys(store.totals.inputSources)) {
      const n = raw.totals.inputSources?.[k];
      if (count(n)) store.totals.inputSources[k] = n;
    }
    return store;
  }
  if (raw.version !== store.version || !object(raw.cases) || typeof raw.openShift !== 'boolean'
    || !readCounters(store.totals, raw.totals)) return empty();
  const t = store.totals;
  store.openShift = raw.openShift;
  if (t.confirmationsAccepted > t.confirmationsOffered || t.sessionsCompleted + Number(store.openShift) > sum(t.modesPlayed)
    || (store.openShift && !t.modesPlayed.shift)) return empty();
  for (const [id, counters] of Object.entries(raw.cases)) {
    const c = caseCounters();
    if (bucket(id) !== id || !readCounters(c, counters) || c.completions > c.starts) return empty();
    store.cases[id] = c;
  }
  if (sum(store.cases, 'contradictions') !== t.outcomes.conflict || sum(store.cases, 'questions') > sum(t.inputSources)) return empty();
  return store;
}

let memory, timer, unsubscribe, started = Date.now(), future = false;
function load() {
  if (!memory) {
    const raw = jsonGet(ANALYTICS_STORAGE_KEY, null);
    future = raw?.version > ANALYTICS_VERSION;
    memory = decodeAnalytics(raw);
  }
  return memory;
}
function flush() {
  clearTimeout(timer);
  timer = null;
  if (memory && !future) return jsonSet(ANALYTICS_STORAGE_KEY, memory);
}
export function installAnalytics() {
  unsubscribe?.();
  started = Date.now();
  load();
  unsubscribe = bus.on('analytics', (e) => recordEvent(e?.name, e));
  globalThis.addEventListener?.('pagehide', flush);
}

export function recordEvent(name, data = {}) {
  if (!object(data)) return;
  const store = load(), t = store.totals;
  const id = bucket(data?.caseId);
  const row = () => store.cases[id] ??= caseCounters();
  switch (name) {
    case 'session_start':
      if (!known(t.modesPlayed, data.mode)) return;
      if (data.mode === 'shift') {
        if (data.resume && store.openShift) return;
        store.openShift = true;
      }
      t.modesPlayed[data.mode]++;
      break;
    case 'session_complete':
      if (!known(t.modesPlayed, data.mode) || t.sessionsCompleted >= sum(t.modesPlayed)) return;
      if (data.mode === 'shift') {
        if (!store.openShift) return;
        store.openShift = false;
      }
      t.sessionsCompleted++;
      break;
    case 'case_start':
      if (!id) return;
      row().starts++;
      break;
    case 'case_complete':
      if (!id || !store.cases[id] || row().completions >= row().starts) return;
      row().completions++;
      break;
    case 'interview_turn':
      if (!id || !known(t.inputSources, data.source)) return;
      t.inputSources[data.source]++;
      row().questions++;
      break;
    case 'interview_confirm': t.confirmationsOffered++; break;
    case 'interview_confirm_accept':
      if (t.confirmationsAccepted >= t.confirmationsOffered) return;
      t.confirmationsAccepted++;
      break;
    case 'interview_clarification': t.clarificationsTriggered++; break;
    case 'statement_lock_result':
      // One terminal event per command. Attempts are the sum of six disjoint bins.
      if (!id || !known(t.outcomes, data.outcome)) return;
      t.outcomes[data.outcome]++;
      if (data.outcome === 'conflict') row().contradictions++;
      break;
    case 'premature_decision': t.prematureDecisions++; break;
    default: return;
  }
  timer ??= setTimeout(flush, 750);
  timer?.unref?.();
}

export function analyticsSnapshot() {
  const { version, totals: t, cases } = JSON.parse(JSON.stringify(load()));
  t.sessionsStarted = sum(t.modesPlayed);
  t.casesStarted = sum(cases, 'starts');
  t.casesCompleted = sum(cases, 'completions');
  t.questionsAsked = sum(t.inputSources);
  t.statementLocksAttempted = sum(t.outcomes);
  t.statementLocksSucceeded = t.outcomes.consistent + t.outcomes.conflict;
  t.contradictionsFound = t.outcomes.conflict;
  const distribution = (obj) => Object.fromEntries(Object.entries(obj).map(([k, n]) => [k, rate(n, sum(obj))]));
  return {
    version, uptimeSeconds: Math.floor((Date.now() - started) / 1000), totals: t, cases,
    rates: {
      confirmationAcceptRate: rate(t.confirmationsAccepted, t.confirmationsOffered),
      statementLockSuccessRate: rate(t.statementLocksSucceeded, t.statementLocksAttempted),
      sessionCompletionRate: rate(t.sessionsCompleted, t.sessionsStarted),
      caseCompletionRate: rate(t.casesCompleted, t.casesStarted),
      inputDistribution: distribution(t.inputSources),
      comparisonDistribution: distribution(t.outcomes)
    }
  };
}

export function resetAnalytics() {
  memory = empty();
  future = false;
  return flush();
}
