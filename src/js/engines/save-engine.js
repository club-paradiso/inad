// Persistence: career meta, in-shift checkpoint, campaign save, preference keys and the
// portable save bundle (INAD_SAVE_BUNDLE schema 1). Storage keys are unchanged since v6.1 so
// existing browser data keeps working; `migrate*` functions are the single place that
// back-fills older shapes.
import { RELEASE, SAVE_KEYS } from '../../data/legal-baseline.js';
import { airportById } from '../../data/airports.js';
import { readSlot, jsonGet, storeGetRaw, storeRemove, storeSet, parseJSON } from '../services/storage.js';
import { fnv1a } from './rng.js';
import { careerFromSessions, careerTemplate, syncDailyMeta, DAILY_MISSION_DEFS, CHALLENGES } from './achievement-engine.js';
import { DIFFICULTY_CONFIG, FIELD_EVENT_TYPES, SCENARIOS } from '../../data/operations.js';
import { CAMPAIGNS } from '../../data/campaigns.js';
import { session, state, preferences } from '../state.js';
import { bus } from '../services/bus.js';
import { ATLAS_KEY, COUNTRY_KEY, validateAtlasSave } from './atlas-engine.js';
import { countryPack } from '../../data/country-packs.js';

import { ALBUM_KEY, validAlbum } from './album.js';
export const META_KEY = 'inad-meta-v54';
export const PROGRESS_KEY = 'inad-progress-v54';
export const CAMPAIGN_KEY = 'inad-campaign-v58';
export const PROGRESS_VERSION = 1;
export const META_VERSION = 2;
export const CAMPAIGN_VERSION = 1;
export const SHIFT_LENGTH = 36;         // 24 seeded normal passengers + 12 core cases (queue-engine)
// Preferences added after v6.1. SAVE_KEYS stays byte-identical for bundle compatibility; these extra
// keys travel in the bundle as well and are covered by the 'all' reset.
export const PREFERENCE_EXTRA_KEYS = ['inad-airport', 'inad-locale', 'inad-audio', 'inad-shortcuts', 'inad-assist', 'inad-voice', 'inad-tts', 'inad-first-case'];
export const BUNDLE_KEYS = [...SAVE_KEYS, ...PREFERENCE_EXTRA_KEYS, ALBUM_KEY, ATLAS_KEY, COUNTRY_KEY];
const MAX_BUNDLE_CHARS = 4_500_000;     // below the ~5M-char localStorage quota of current browsers
export { SAVE_KEYS, RELEASE };

// ---- shape helpers ---------------------------------------------------------------------------
// Every load path validates structure, not just `version`: a save written by a future build, edited
// by hand or imported from a damaged file must never throw later in boot, resume or shift completion.
export const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const finite = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const known = (registry, id, d) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(registry, id) ? id : d);
const plainList = (v) => (Array.isArray(v) ? v.filter(isPlainObject) : []);
function storedVersion(key) { const raw = parseJSON(storeGetRaw(key)); return isPlainObject(raw) ? Number(raw.version) : NaN; }
// A save written by a newer build is never overwritten by this one (read-only fallback instead).
export function isFutureSave(key, supported) { const v = storedVersion(key); return Number.isFinite(v) && v > supported; }

// A legacy slot is Korean only. Missing country means KR only for the legacy shape;
// overseas markers must never be silently migrated into a Korean roster or career.
export function legacyCountryValid(value, depth = 0) {
  // JSON cannot contain cycles. Bound the walk before coercing nested values or
  // attempting a clone, including callers that pass a JS object directly.
  if (depth > 40 || typeof value === 'bigint' || (typeof value === 'number' && !Number.isFinite(value))) return false;
  if (Array.isArray(value)) return value.every((item) => legacyCountryValid(item, depth + 1));
  if (!isPlainObject(value)) return true;
  if (Object.hasOwn(value, 'toString') || Object.hasOwn(value, '__proto__')) return false;
  if (!Object.values(value).every((v) => legacyCountryValid(v, depth + 1))) return false;
  if (value.countryId !== undefined && value.countryId !== 'KR') return false;
  if (value.sessionMode === 'simulation' || String(value.rulesetVersion || '').startsWith('atlas-')) return false;
  if (['scenarioId', 'caseId', 'travelerId'].some((k) => /^SIM-/.test(value[k] || ''))) return false;
  if (value.airportId && /^(ca|gb|nz)-/.test(value.airportId)) return false;
  return true;
}
// Pin the boot snapshot, not the last render. Reading the start screen or an
// export after an external change must not grant this tab permission to write.
// As with Atlas this is optimistic detection, not atomic cross-tab locking.
const slots = [META_KEY, PROGRESS_KEY, CAMPAIGN_KEY];
let observed;
const failedWrites = new Set();
export function trackSavedSlots() {
  failedWrites.clear();
  observed = new Map(slots.map((k) => [k, readSlot(k)]));
}
function changedElsewhere() {
  return observed && slots.some((k) => observed.get(k) !== readSlot(k));
}
function slotProblem(key) {
  const raw = readSlot(key);
  if (raw === undefined) return 'write-failed';
  if (raw === null) return null;
  const data = parseJSON(raw);
  if (typeof data?.version === 'number' && data.version > (key === META_KEY ? META_VERSION : 1)) return 'future-save';
  const valid = key === META_KEY ? metaShapeOk(data) : key === PROGRESS_KEY ? migrateProgress(data) : migrateCampaign(data);
  return valid ? null : 'invalid-save';
}
export function noteSaveChange(key) {
  if ((key === null || slots.includes(key)) && changedElsewhere()) failure('conflict');
}
export function saveWarning(includeWrites = true) {
  if (changedElsewhere()) return 'conflict';
  if (includeWrites && failedWrites.size) return 'write-failed';
  return slots.map(slotProblem).find(Boolean);
}
function failure(reason) {
  bus.emit('persistence', { ok: false, reason });
  return false;
}
function writeSlot(key, data) {
  const reason = changedElsewhere() ? 'conflict' : slotProblem(key);
  if (reason) return failure(reason);
  const raw = data === null ? null : JSON.stringify(data);
  if (!(raw === null ? storeRemove(key) : storeSet(key, raw))) {
    failedWrites.add(key);
    return failure('write-failed');
  }
  failedWrites.delete(key);
  observed?.set(key, raw);
  return true;
}
export function loadCampaignSave() { return migrateCampaign(jsonGet(CAMPAIGN_KEY, null)); }
export function writeCampaignSave(c) { return !!migrateCampaign(c) && writeSlot(CAMPAIGN_KEY, c); }
export function removeCampaignSave() { return writeSlot(CAMPAIGN_KEY, null); }

function cleanReports(items) {
  return plainList(items).map((source) => {
    const r = { ...source };
    if (r.actions !== undefined) r.actions = Array.isArray(r.actions) ? r.actions.filter((x) => typeof x === 'string') : [];
    if (r.mistakes !== undefined) r.mistakes = plainList(r.mistakes);
    return r;
  });
}

// ---- Career meta (schema v2) ---------------------------------------------------------------
export function migrateMeta(m) {
  if (!legacyCountryValid(m) || (m?.version !== undefined && ![1, META_VERSION].includes(m.version))) return emptyMeta();
  if (!isPlainObject(m) || !Array.isArray(m.sessions)) m = { version: META_VERSION, sessions: [], best: { training: null, standard: null, realistic: null } };
  m.sessions = plainList(m.sessions).slice(0, 12);
  for (const item of m.sessions) {
    item.reports = cleanReports(item.reports);
    item.mistakes = plainList(item.mistakes);
    item.overall = finite(item.overall);
    if (isPlainObject(item.stats)) item.stats.processed = finite(item.stats.processed);
  }
  const best = isPlainObject(m.best) ? m.best : {};
  m.best = Object.fromEntries(['training', 'standard', 'realistic'].map((d) => [d, isPlainObject(best[d]) && typeof best[d].grade === 'string' ? best[d] : null]));
  if (!isPlainObject(m.career)) { try { m.career = careerFromSessions(m.sessions); } catch (e) { m.career = careerTemplate(); } }
  const tpl = careerTemplate();
  for (const [k, v] of Object.entries(tpl)) {
    if (typeof v === 'number') m.career[k] = finite(m.career[k], 0);
    else if (isPlainObject(v)) m.career[k] = isPlainObject(m.career[k]) ? m.career[k] : JSON.parse(JSON.stringify(v));
    else if (m.career[k] === undefined) m.career[k] = v;
  }
  if (typeof m.career.lastDailyCompleteDate !== 'string') m.career.lastDailyCompleteDate = null;
  m.campaignHistory = plainList(m.campaignHistory).slice(0, 8);
  // daily missions are rebuilt when they reference unknown missions or have the wrong shape
  const d = m.daily;
  if (d !== undefined && !(isPlainObject(d) && typeof d.date === 'string' && Array.isArray(d.ids) && d.ids.length === 3 && new Set(d.ids).size === 3 && d.ids.every((id) => typeof id === 'string' && Object.hasOwn(DAILY_MISSION_DEFS, id)) && isPlainObject(d.progress) && isPlainObject(d.rewarded))) delete m.daily;
  m.version = META_VERSION;
  syncDailyMeta(m);
  return m;
}
export function emptyMeta() { return migrateMeta({ version: META_VERSION, sessions: [], best: { training: null, standard: null, realistic: null }, career: careerTemplate() }); }
export function loadMeta() { return migrateMeta(jsonGet(META_KEY, null)); }
export function saveMeta(m) {
  if (state.countryId !== 'KR') return false;
  const ok = metaShapeOk(m) ? writeSlot(META_KEY, migrateMeta(m)) : failure('invalid-save');
  careerWriteFailed = !ok;
  return ok;
}

// ---- In-shift checkpoint (schema v1) ----------------------------------------------------------
// A checkpoint must identify a roster (positive integer seed) and a queue position (integer 0..36);
// everything else is coerced to safe values so a damaged field cannot crash resume.
export function migrateProgress(p) {
  if (!isPlainObject(p) || !legacyCountryValid(p) || p.version !== PROGRESS_VERSION || (p.contentVersion !== undefined && p.contentVersion !== RELEASE.dataVersion)) return null;
  const seed = Number(p.seed), next = Number(p.nextIndex);
  if (![p.seed, p.nextIndex].every((v) => typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v))) || !Number.isSafeInteger(seed) || seed <= 0 || !Number.isInteger(next) || next < 0 || next > SHIFT_LENGTH) return null;
  const out = { ...p, countryId: 'KR', seed, nextIndex: next };
  out.difficulty = known(DIFFICULTY_CONFIG, p.difficulty, 'standard');
  out.scenarioId = known(SCENARIOS, p.scenarioId, 'normal');
  out.challengeId = known(CHALLENGES, p.challengeId, 'none');
  out.campaignId = p.campaignId === undefined ? undefined : (p.campaignId !== 'none' && known(CAMPAIGNS, p.campaignId, null)) || 'none';
  out.guidance = p.guidance === 'guided' ? 'guided' : 'expert';
  for (const k of ['score', 'efficiency', 'proportionality', 'strikes', 'totalCaseSeconds', 'simSeconds', 'overSecondary', 'repeatedLookups', 'repeatedQuestions', 'rushed', 'pressurePeak', 'fatigue', 'peakFatigue', 'breaksTaken', 'eventsSeen', 'backlogOffset', 'campaignDay', 'campaignCarryBacklog', 'campaignCarryFatigue']) if (p[k] !== undefined) out[k] = finite(p[k], 0);
  out.stats = Object.fromEntries(Object.entries(isPlainObject(p.stats) ? p.stats : {}).map(([k, v]) => [k, finite(v, 0)]));
  out.reports = cleanReports(p.reports); out.mistakes = plainList(p.mistakes);
  out.partyArchive = Array.isArray(p.partyArchive) ? p.partyArchive.filter((e) => Array.isArray(e) && e.length === 2 && typeof e[0] === 'string' && isPlainObject(e[1])) : [];
  out.eventSchedule = Array.isArray(p.eventSchedule) ? plainList(p.eventSchedule) : null;
  out.eventHistory = plainList(p.eventHistory);
  const event = FIELD_EVENT_TYPES.find((e) => e.id === p.activeEvent?.id);
  out.activeEvent = event && Number.isInteger(p.activeEvent.remaining) && p.activeEvent.remaining > 0 && p.activeEvent.remaining <= event.duration
    ? { ...event, remaining: p.activeEvent.remaining, at: finite(p.activeEvent.at) } : null;
  out.liveOps = isPlainObject(p.liveOps) ? p.liveOps : null;
  return out;
}
export function loadProgressSave() {
  const p = migrateProgress(jsonGet(PROGRESS_KEY, null));
  // A failed remove after the award must never issue a second award on reload.
  if (p?.savedAt) {
    const sessions = jsonGet(META_KEY, null)?.sessions;
    if (Array.isArray(sessions) && sessions.some((s) => s?.seed === p.seed && s.checkpointAt === p.savedAt)) return null;
  }
  return p;
}
// Invariant: the checkpoint is the only record of an unfinished or just-finished shift until the career
// record is written. If that write failed, the checkpoint is kept (and the UI warns) instead of being deleted.
let careerWriteFailed = false;
export function careerWritePending() { return careerWriteFailed; }
export function clearProgressSave() {
  if (careerWriteFailed) return failure('career-write-failed');
  if (!writeSlot(PROGRESS_KEY, null)) return false;
  bus.emit('persistence', { ok: true });
  return true;
}
export function discardProgressSave() {
  if (!resetData('progress')) return failure('write-failed');
  bus.emit('persistence', { ok: true });
  return true;
}
export function progressSnapshot(nextIndex = state.caseIndex) {
  return { version: PROGRESS_VERSION, contentVersion: RELEASE.dataVersion, countryId: 'KR', savedAt: Date.now(), seed: session.seed, airportId: state.airportId, liveOps: state.liveOps, difficulty: state.difficulty, challengeId: state.challengeId, challengeApplied: state.challengeApplied, scenarioId: state.scenarioId, scenarioApplied: state.scenarioApplied, guidance: state.guidance, nextIndex, score: state.score, efficiency: state.efficiency, proportionality: state.proportionality, strikes: state.strikes, totalCaseSeconds: state.totalCaseSeconds, simSeconds: state.simSeconds, overSecondary: state.overSecondary, repeatedLookups: state.repeatedLookups, repeatedQuestions: state.repeatedQuestions, rushed: state.rushed, pressurePeak: state.pressurePeak, fatigue: state.fatigue, peakFatigue: state.peakFatigue, breaksTaken: state.breaksTaken, eventsSeen: state.eventsSeen, activeEvent: state.activeEvent, eventSchedule: state.eventSchedule, eventHistory: state.eventHistory, backlogOffset: state.backlogOffset, stats: state.stats, reports: state.reports, mistakes: state.mistakes, partyArchive: [...session.partyArchive.entries()],
    campaignId: state.campaignId, campaignDay: state.campaignDay, campaignApplied: state.campaignApplied, campaignCarryBacklog: state.campaignCarryBacklog, campaignCarryFatigue: state.campaignCarryFatigue };
}
export function saveProgressSnapshot(nextIndex = state.caseIndex) {
  if (state.countryId !== 'KR' || !state.started || state.sessionMode !== 'shift') return false;
  const p = progressSnapshot(nextIndex);
  if (!migrateProgress(p)) return failure('invalid-save');
  if (!writeSlot(PROGRESS_KEY, p)) return false;
  bus.emit('persistence', { ok: true });
  return true;
}
// Applies a checkpoint to `state` (the caller regenerates the roster for p.seed first).
export function applyProgressToState(p) {
  p = migrateProgress(p); if (!p || state.countryId !== 'KR' || session.seed !== p.seed || p.nextIndex > session.queue.length) return false;
  const savedAirport = p.airportId ? airportById(p.airportId) : null;
  if (savedAirport && savedAirport.id === p.airportId) { state.airportId = p.airportId; storeSet('inad-airport', p.airportId); }
  if (p.liveOps && typeof p.liveOps === 'object' && !Array.isArray(p.liveOps)) state.liveOps = { ...state.liveOps, ...p.liveOps };
  state.difficulty = p.difficulty || 'standard'; state.challengeId = p.challengeId || 'none'; state.challengeApplied = !!p.challengeApplied; state.scenarioId = p.scenarioId || 'normal'; state.scenarioApplied = !!p.scenarioApplied; state.guidance = p.guidance || 'expert';
  state.caseIndex = Math.min(Number(p.nextIndex) || 0, session.queue.length);
  for (const k of ['score', 'efficiency', 'proportionality', 'strikes', 'totalCaseSeconds', 'simSeconds', 'overSecondary', 'repeatedLookups', 'repeatedQuestions', 'rushed', 'pressurePeak', 'fatigue', 'peakFatigue', 'breaksTaken', 'eventsSeen', 'backlogOffset']) if (p[k] !== undefined) state[k] = p[k];
  state.activeEvent = p.activeEvent || null; state.eventSchedule = Array.isArray(p.eventSchedule) ? p.eventSchedule : null; state.eventHistory = Array.isArray(p.eventHistory) ? p.eventHistory : [];
  state.stats = { processed: 0, admitted: 0, secondary: 0, refused: 0, refugee: 0, investigation: 0, interpreter: 0, ...(p.stats || {}) }; state.reports = Array.isArray(p.reports) ? p.reports : []; state.mistakes = Array.isArray(p.mistakes) ? p.mistakes : [];
  // Archives belong to already processed members of this exact regenerated roster.
  const processed = new Set(session.queue.slice(0, p.nextIndex).map((q) => q.travelerId));
  session.partyArchive = new Map(p.partyArchive.filter(([id, a]) =>
    id === a.travelerId && processed.has(id) && session.partyByTraveler.get(id)?.sharedPNR === a.pnr && session.partyByTraveler.has(id)));
  if (p.campaignId) { state.campaignId = p.campaignId; state.campaignDay = Number(p.campaignDay) || 0; state.campaignApplied = !!p.campaignApplied; state.campaignCarryBacklog = Number(p.campaignCarryBacklog) || 0; state.campaignCarryFatigue = Number(p.campaignCarryFatigue) || 0; }
  state.started = true; state.tutorialPrimaryShown = true; state.sessionSaved = false;
}

// ---- Preferences ---------------------------------------------------------------------------
export function saveAudioPreference(on) { storeSet('inad-audio', on ? '1' : '0'); }
// The first interview leaves no career record (it is a single guided passenger), so the start screen's flow needs
// its own mark to know the player has been through it.
export function markFirstCaseDone() { storeSet('inad-first-case', '1'); }
export function firstCaseDone() { return storeGetRaw('inad-first-case') === '1'; }
export function savePreferences() { storeSet('inad-font', preferences.font); storeSet('inad-contrast', preferences.contrast ? '1' : '0'); storeSet('inad-reduce-motion', preferences.reduceMotion ? '1' : '0'); storeSet('inad-shortcut-hints', preferences.shortcutHints ? '1' : '0'); storeSet('inad-shortcuts', preferences.shortcuts ? '1' : '0'); }
export function saveInterviewPreferences() { storeSet('inad-assist', preferences.assist || ''); storeSet('inad-voice', preferences.voice); storeSet('inad-tts', preferences.tts ? '1' : '0'); }
export function saveGuidance(mode) { storeSet('inad-guidance', mode); }
export function saveBestGrade(grade) { storeSet('inadBest', grade); }
export function markTutorialSeen() { storeSet('inad-tutorial-seen', '1'); }

// ---- Portable bundle (v6.1 INAD_SAVE_BUNDLE, schema 1) ----------------------------------------
export function collectPayload() { const p = {}; for (const k of BUNDLE_KEYS) { const v = storeGetRaw(k); if (v !== null) p[k] = v; } return p; }
export function makeBundle(payload = collectPayload()) { return { format: 'INAD_SAVE_BUNDLE', schema: RELEASE.saveSchema, appVersion: RELEASE.version, legalBaseline: RELEASE.legalBaseline, createdAt: new Date().toISOString(), payload, checksum: fnv1a(JSON.stringify(payload)) }; }
// Structural checks shared by load paths and import: a bundle is rejected (not silently repaired) when a
// JSON save area would not survive its loader.
export function metaShapeOk(m) { return isPlainObject(m) && legacyCountryValid(m) && Array.isArray(m.sessions) && m.sessions.every(isPlainObject) && (m.career === undefined || isPlainObject(m.career)) && (m.best === undefined || isPlainObject(m.best)) && (m.version === undefined || [1, META_VERSION].includes(m.version)); }
export function campaignShapeOk(c) { return !!migrateCampaign(c); }
export function validateBundle(b) {
  if (!isPlainObject(b) || (b.countryId !== undefined && b.countryId !== 'KR') || b.format !== 'INAD_SAVE_BUNDLE') return { ok: false, msg: 'INAD 저장파일 형식이 아닙니다.' };
  if (b.schema !== 1) return { ok: false, msg: '지원하지 않는 저장 스키마입니다.' };
  if (!isPlainObject(b.payload)) return { ok: false, msg: '저장 데이터 payload가 올바르지 않습니다.' };
  let total = 0;
  for (const [k, v] of Object.entries(b.payload)) { if (!BUNDLE_KEYS.includes(k)) return { ok: false, msg: `허용되지 않은 저장 키: ${k}` }; if (typeof v !== 'string') return { ok: false, msg: `저장 값 형식이 올바르지 않습니다: ${k}` }; total += k.length + v.length; }
  if (total > MAX_BUNDLE_CHARS) return { ok: false, msg: '저장 데이터가 브라우저 저장소 한도보다 큽니다.' };
  const sum = fnv1a(JSON.stringify(b.payload)); if (b.checksum !== sum) return { ok: false, msg: '체크섬이 일치하지 않습니다. 파일이 손상되었을 수 있습니다.' };
  for (const k of [META_KEY, PROGRESS_KEY, CAMPAIGN_KEY]) if (k in b.payload && !parseJSON(b.payload[k])) return { ok: false, msg: `JSON 저장영역을 해석할 수 없습니다: ${k}` };
  if (META_KEY in b.payload && !metaShapeOk(parseJSON(b.payload[META_KEY]))) return { ok: false, msg: '근무 경력 데이터의 구조가 올바르지 않습니다.' };
  if (PROGRESS_KEY in b.payload && !migrateProgress(parseJSON(b.payload[PROGRESS_KEY]))) return { ok: false, msg: '근무 체크포인트의 구조가 올바르지 않습니다.' };
  if (CAMPAIGN_KEY in b.payload && !campaignShapeOk(parseJSON(b.payload[CAMPAIGN_KEY]))) return { ok: false, msg: '캠페인 데이터의 구조가 올바르지 않습니다.' };
  if (ALBUM_KEY in b.payload && !validAlbum(parseJSON(b.payload[ALBUM_KEY]))) return { ok: false, msg: '사건집 기록의 형식이 올바르지 않습니다.' };
  if (COUNTRY_KEY in b.payload && !countryPack(b.payload[COUNTRY_KEY])) return { ok: false, msg: 'Unsupported country.' };
  if (ATLAS_KEY in b.payload && !validateAtlasSave(parseJSON(b.payload[ATLAS_KEY]))) return { ok: false, msg: 'Invalid or unsupported country session.' };
  return { ok: true, msg: '정상' };
}
// Numbers only: the summary is shown in the import preview before the user confirms anything.
export function bundleSummary(b) {
  const meta = parseJSON(b.payload[META_KEY]), prog = migrateProgress(parseJSON(b.payload[PROGRESS_KEY])), camp = migrateCampaign(parseJSON(b.payload[CAMPAIGN_KEY]));
  const created = Date.parse(b.createdAt);
  return { sessions: Array.isArray(meta?.sessions) ? meta.sessions.length : 0, processed: prog ? prog.nextIndex : 0, campaign: camp ? `${CAMPAIGNS[camp.id].name} · DAY ${camp.day + 1}` : '없음', source: typeof b.appVersion === 'string' ? b.appVersion.slice(0, 16) : '-', date: Number.isFinite(created) ? new Date(created).toLocaleString('ko-KR') : '-' };
}
// Browser storage has no multi-key transaction. Check each prior value and explicitly
// report if write access was lost during rollback.
export function applyBundle(b) {
  const v = validateBundle(b); if (!v.ok) return v;
  const atlas = storeGetRaw(ATLAS_KEY);
  if (saveWarning(false) || (atlas !== null && !validateAtlasSave(parseJSON(atlas))) ||
      (observed && Object.hasOwn(state.atlas, 'persistedRaw') && state.atlas.persistedRaw !== atlas))
    return { ok: false, msg: '기존 저장 데이터가 변경되었거나 호환되지 않습니다. 내보내기로 보관한 후 새로고침하세요.' };
  // An old bundle does not own the overseas slot. Write replacement values
  // before removing any surplus keys. A quota failure cannot erase the old
  // value of the failing key, even if the browser also blocks rollback writes.
  const desired = { [COUNTRY_KEY]: 'KR', ...b.payload };
  if (ALBUM_KEY in desired && readSlot(ALBUM_KEY) !== null && !validAlbum(parseJSON(readSlot(ALBUM_KEY)))) return { ok: false, msg: '기존 사건집을 보존했습니다.' };
  const edits = BUNDLE_KEYS.filter((k) => (k !== ATLAS_KEY && k !== ALBUM_KEY) || k in desired)
    .map((k) => [k, readSlot(k), desired[k] ?? null]).filter(([, a, b]) => a !== b)
    .sort((a, b) => Number(a[2] === null) - Number(b[2] === null));
  if (edits.some(([, old]) => old === undefined)) return { ok: false, msg: '기존 저장소를 읽을 수 없어 불러오지 않았습니다.' };
  const changed = [];
  const update = (k, old, val) => readSlot(k) === old && (val === null ? storeRemove(k) : storeSet(k, val));
  for (const [key, old, val] of edits) {
    if (!update(key, old, val)) {
      let restored = true;
      for (const [k, before, after] of changed.reverse()) if (!update(k, after, before)) restored = false;
      return { ok: false, msg: restored ? '브라우저 저장소에 데이터를 쓸 수 없습니다. 기존 데이터는 그대로 유지했습니다.' : '변경을 모두 되돌릴 수 없습니다. 현재 기록을 내보내고 저장 공간과 다른 탭을 확인하세요.' };
    }
    changed.push([key, old, val]);
  }
  if (observed) trackSavedSlots();
  careerWriteFailed = false;
  return { ok: true, msg: '불러오기 완료' };
}
export function resetData(mode) {
  const keys = { progress: [PROGRESS_KEY], career: [...slots, 'inadBest'], all: BUNDLE_KEYS };
  if (!Object.hasOwn(keys, mode) || changedElsewhere()) return false;
  for (const key of keys[mode]) {
    if (!storeRemove(key)) return false;
    if (slots.includes(key)) { observed?.set(key, null); failedWrites.delete(key); }
  }
  careerWriteFailed = false;
  return true;
}

// ---- Campaign save (schema v1) ----------------------------------------------------------------
// Lives here (not in campaign-engine) so import validation and boot share one validator.
export function migrateCampaign(c) {
  if (!isPlainObject(c) || !legacyCountryValid(c) || c.version !== CAMPAIGN_VERSION || typeof c.id !== 'string' || c.id === 'none' || !Object.prototype.hasOwnProperty.call(CAMPAIGNS, c.id)) return null;
  const days = CAMPAIGNS[c.id].days?.length || 0, day = Number(c.day), baseSeed = Number(c.baseSeed);
  if (c.day == null || c.baseSeed == null || !Number.isInteger(day) || day < 0 || day >= days || !Number.isSafeInteger(baseSeed)) return null;
  const out = { ...c, day, baseSeed, active: c.active !== false, failed: c.failed === true, results: Array.isArray(c.results) ? c.results.map((r) => (isPlainObject(r) ? r : null)).slice(0, days) : [], carryBacklog: finite(c.carryBacklog, 0), carryFatigue: finite(c.carryFatigue, 0) };
  if (c.story !== undefined) out.story = isPlainObject(c.story) && isPlainObject(c.story.chapters) ? { ...c.story, chapters: Object.fromEntries(Object.entries(c.story.chapters).filter(([, ch]) => isPlainObject(ch)).map(([k, ch]) => [k, { ...ch, actions: Array.isArray(ch.actions) ? ch.actions.filter((x) => typeof x === 'string') : [] }])) } : undefined;
  return out;
}
