// Live interview controller (v10): the question box, push-to-talk, clarification choices, interview settings,
// and the choreography between the engine result and the passenger stage. Engine calls only — the dispatcher
// (engines/interview-engine.js) is the single path to the case.
import { getLocale } from '../services/i18n.js';
import { bus } from '../services/bus.js';
import { $, byId, esc } from './dom.js';
import { state, preferences, assistLevel } from '../state.js';
import { current } from '../engines/queue-engine.js';
import { submitUtterance, interviewMemory, refineTurnActing, turnActing } from '../engines/interview-engine.js';
import { resolveUtterance } from '../engines/intent-engine.js';
import { checkModel, modelReady, classifyRemote, npcRequest } from '../services/npc-client.js';
import { actingKind, actingTiming } from '../engines/npc-acting.js';
import { memoryView } from '../engines/npc-context.js';
import { questionUnlocked } from '../engines/clue-engine.js';
import { saveInterviewPreferences } from '../engines/save-engine.js';
import { holdReplies, releaseReplies, promptText } from './interview-panel.js';
import { setStageState, reactionDelay, actLine, stopActing, resetStage } from './passenger-stage.js';
import { showModal, closeModal } from './modals.js';
import { toast } from './toast.js';
import { sttSupport, createRecognizer, onDeviceStatus, installOnDevice, speakLine, stopSpeaking, ttsSupport } from '../services/speech.js';

let pendingTimer = 0, recognizer = null, onRender = () => {}, turnGen = 0, starting = false, micGen = 0;
// In-flight model requests of the current turn; aborted by a newer turn, a new case, a retry or a reset.
let inflight = null, classifying = null, pendingAnswer = null;
function cancelInflight() {
  classifying = null;
  byId('askForm')?.removeAttribute('aria-busy');
  if (inflight) { inflight.abort(); inflight = null; }
}
const GESTURE_STATE = { 'glance-down': 'thinking', 'glance-aside': 'hesitant', 'head-tilt': 'confused', 'check-document': 'document', nod: 'listening' };
const label = (ko, en) => getLocale() === 'en' ? en : ko;
const openIds = (c) => c.questions.filter((q) => questionUnlocked(q)).map((q) => q.id);
const DEGRADED_NOTE = '자동 해석을 지금 사용할 수 없어 기본 해석으로 진행했습니다.';
const reduced = () => document.body.classList.contains('pref-reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const ASSIST_TEXT = { guided: '안내', standard: '표준', professional: '전문', immersive: '몰입' };

function setStatus(html) {
  const el = byId('askStatus');
  if (!el) return;
  el.innerHTML = html;
  if (el.querySelector('button')) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'dismiss-offer';
    close.textContent = label('닫기', 'Close');
    close.onclick = () => { setStatus(''); byId('askSend').focus({ preventScroll: true }); };
    el.appendChild(close);
  }
}
function flush() { pendingAnswer = null; if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = 0; releaseReplies(); } }

// One turn. When the optional model is available and the deterministic matcher could not place a typed/spoken
// question, the model is asked which existing question it was (ids only); its answer is handled like a click.
export function submitTurn(opts = {}) {
  const { text = '', questionId = null, source = 'text' } = opts;
  const c = current(); if (!c || state.ended || state.countryId !== 'KR') return null;
  if (classifying && classifying === text.trim() && !questionId) return { kind: 'pending' };
  if (pendingAnswer && (questionId ? pendingAnswer.questionId === questionId : text && pendingAnswer.text === text.trim())) return { kind: 'pending' };
  const gen = ++turnGen; // a newer turn, a new case or a retry makes any pending classification stale
  cancelInflight();
  if (!questionId && (source === 'text' || source === 'voice') && modelReady('classify')) {
    const mem = interviewMemory();
    const local = resolveUtterance(text, c, { lastTopic: mem?.lastAnswered || null });
    if (!local.unavailable && (local.kind === 'unknown' || local.kind === 'ambiguous')) {
      const ctrl = new AbortController(); inflight = ctrl;
      classifying = text.trim();
      byId('askForm')?.setAttribute('aria-busy', 'true');
      flush(); setStageState('thinking'); setStatus('질문을 확인하는 중…');
      const allowed = openIds(c);
      classifyRemote(c.id, text, { allowed, signal: ctrl.signal }).then((m) => {
        if (gen !== turnGen || ctrl.signal.aborted) return;
        if (inflight === ctrl) inflight = null;
        classifying = null;
        byId('askForm')?.removeAttribute('aria-busy');
        setStatus(''); if (current() !== c || state.ended) { setStageState('idle'); return; }
        // Remote classification can only suggest an open canonical question. Never submit a guessed ID
        // silently: it could put a question the officer did not ask into the official record.
        if (m?.questionId && allowed.includes(m.questionId) && c.questions.some((q) => q.id === m.questionId && questionUnlocked(q))) {
          setStageState('listening');
          offerConfirm(m.questionId, text, source);
        } else runTurn({ text, source, degraded: !m || !!m.reason && !['model-null', 'cancelled'].includes(m.reason) });
      }, () => {
        if (gen !== turnGen || ctrl.signal.aborted) return;
        cancelInflight();
        if (current() === c && !state.ended) runTurn({ text, source, degraded: true });
      });
      return { kind: 'pending' };
    }
  }
  return runTurn(opts);
}

// Optional model acting for the turn just recorded: requested in parallel with the passenger's reaction delay and
// applied only if it arrives in time and still belongs to this turn (engine re-validates). Never delays the line.
function requestActing(c, r, gen) {
  const kind = actingKind(r); if (!kind || !r.seq || !modelReady('act') || reduced()) return;
  const ctrl = new AbortController(); inflight = ctrl;
  const mem = interviewMemory();
  const body = { task: 'act', caseId: c.id, allowed: openIds(c), turn: { kind, questionId: r.questionId || null, repeatCount: r.repeat ? 1 : 0 }, memory: memoryView(mem) };
  npcRequest(body, { signal: ctrl.signal, timeoutMs: Math.max(350, reactionDelay(r.mood || 'plain') - 40) }).then((res) => {
    if (gen !== turnGen || ctrl.signal.aborted || !res.ok || !res.data?.acting) return;
    if (current() === c) refineTurnActing(r.seq, res.data.acting);
  }).finally(() => { if (inflight === ctrl) inflight = null; });
}

// Engine first (state is final at once), then the passenger thinks, answers and is captioned.
function runTurn({ text = '', questionId = null, source = 'text', via = null, degraded = false } = {}) {
  const c = current(); if (!c || state.ended || state.countryId !== 'KR') return null;
  const gen = turnGen;
  flush(); stopSpeaking(); stopActing(); setStatus('');
  const from = state.logs.length;
  holdReplies(from, reduced() ? 0 : 1500);
  if (!reduced()) setStageState('thinking');
  const r = submitUtterance({ text, questionId, source, via });
  // Preserve misunderstood/uncertain questions for correction. Clear only once a request
  // was actually accepted, and never erase text the user typed during an async request.
  if (['answer', 'meta', 'document', 'public'].includes(r?.kind) && text) {
    const input = byId('askInput');
    if (input?.value.trim() === text.trim()) { input.value = ''; delete input.dataset.source; }
  }
  if (!r || r.kind === 'empty' || r.kind === 'ended' || r.kind === 'none') { releaseReplies(); setStageState('idle'); return r; }
  if (r.kind === 'confirm') { releaseReplies(); setStageState('listening'); offerConfirm(r.candidates[0], r.text, source, r.prerequisite); return r; }
  const draft = byId('askInput')?.value;
  const delay = reduced() || r.clarification ? 0 : reactionDelay(r.mood || 'plain');
  holdReplies(from, delay); // the engine's own 'changed' already rendered the record with the reply held
  requestActing(c, r, gen);
  const finish = () => {
    pendingTimer = 0; pendingAnswer = null; cancelInflight(); releaseReplies();
    if (gen !== turnGen || current() !== c || state.ended || state.countryId !== 'KR') return;
    const line = state.logs.slice(from).filter((x) => x.type === 'alien').pop();
    // delivery: the turn's acting (authored rules, or a validated model choice that arrived in time)
    const acting = turnActing(r.seq) || r.acting || null; const { pauseMs, rate } = actingTiming(acting, { reducedMotion: reduced() });
    const speak = () => {
      pendingTimer = 0;
      if (gen !== turnGen || current() !== c || state.ended || state.countryId !== 'KR') return;
      actLine(line.text, { mood: line.mood || r.mood, lead: line.lead || '' });
      if (preferences.tts && ttsSupport()) speakLine(`${line.lead ? line.lead + ' ' : ''}${line.text}`, { lang: 'ko-KR', rate });
    };
    if (line && pauseMs) { setStageState(GESTURE_STATE[acting.gesture] || 'thinking'); pendingTimer = setTimeout(speak, pauseMs); }
    else if (line) speak();
    else setStageState('idle');
    // Don't replace a new draft with choices from the previous question.
    if (byId('askInput')?.value !== draft) return;
    if (r.kind === 'ambiguous' || r.kind === 'unknown') offerCandidates(r.candidates || []);
    if (r.kind === 'multi') offerCandidates(r.candidates || [], label('먼저 물어볼 질문을 고르세요.', 'Which one do you want to ask first?'));
    if (r.kind === 'repeatCheck') offerRepeat(r.candidates[0]);
    if (r.kind === 'language') {
      setStatus(`<button type="button" data-retry-interpreter>${label('통역 연결 후 같은 질문하기', 'Call interpreter and ask again')}</button>`);
      byId('askStatus').querySelector('[data-retry-interpreter]').onclick = () => {
        if (gen !== turnGen || state.ended || current() !== c) return;
        if (!state.language?.interpreterActive) byId('langInterp')?.click();
        if (state.language?.interpreterActive) submitTurn({ questionId: r.questionId, text, source });
      };
    }
    if (degraded) { const el = byId('askStatus'); if (el) el.insertAdjacentHTML('afterbegin', `<span class="ask-note">${esc(DEGRADED_NOTE)}</span>`); }
  };
  if (delay) {
    pendingAnswer = { questionId: r.questionId || questionId, text: text.trim() };
    pendingTimer = setTimeout(finish, delay);
  } else finish();
  return r;
}

// "혹시 이 질문입니까?" — only questions that are already open are offered (a locked question's text stays hidden).
function offerCandidates(ids, intro = label('어떤 질문을 보낼까요?', 'Which question did you mean?')) {
  const c = current(); if (!c) return;
  if (assistLevel() === 'immersive') ids = [];
  const qs = ids.map((id) => c.questions.find((q) => q.id === id)).filter((q) => q && questionUnlocked(q) && !state.asked.has(q.id)).slice(0, 2);
  if (!qs.length) { setStatus(label('다른 말로 다시 질문하거나 목록에서 고르세요.', 'Try rephrasing or pick a question.')); return; }
  setStatus(`<span>${esc(intro)}</span>${qs.map((q) => `<button type="button" data-cand="${esc(q.id)}">${esc(promptText(q))}</button>`).join('')}`);
  byId('askStatus').querySelectorAll('[data-cand]').forEach((b) => {
    b.onclick = () => askChoice(b.dataset.cand);
  });
}

// Low-confidence interpretation: show what would be recorded; the examiner's words stay in the box to edit.
function offerConfirm(id, text, source, prerequisite = false) {
  const q = current()?.questions.find((x) => x.id === id); if (!q) return;
  const input = byId('askInput'); if (input && !input.value) { input.value = text; if (source === 'voice') input.dataset.source = 'voice'; }
  bus.emit('analytics', { name: 'interview_confirm' });
  const intro = prerequisite ? label('먼저 물어볼까요? 원래 질문은 남겨둡니다.', 'Ask this first? Your draft will stay.') : '이렇게 기록할까요?';
  setStatus(`<span>${intro}</span><button type="button" data-confirm="${esc(q.id)}" data-for="${esc(String(text || '').trim())}">${esc(promptText(q))}</button><span>${label('Enter로 보내거나 문장을 고치세요.', 'Press Enter to ask or edit the draft.')}</span>`);
  byId('askStatus').querySelector('[data-confirm]').onclick = () => {
    bus.emit('analytics', { name: 'interview_confirm_accept' });
    submitTurn({ questionId: q.id, text: prerequisite ? '' : text, source });
    if (prerequisite && pendingAnswer) pendingAnswer.text = text.trim();
    input?.focus();
  };
}

// A selected question is the player's correction, not a transcript of the ambiguous draft.
function askChoice(questionId) {
  const input = byId('askInput');
  if (input) { input.value = ''; delete input.dataset.source; }
  submitTurn({ questionId, source: 'clarify' });
  input?.focus();
}

function offerRepeat(id) {
  const q = current()?.questions.find((x) => x.id === id); if (!q) return;
  setStatus(`<span>이미 답을 들은 질문입니다.</span><button type="button" data-repeat="${esc(q.id)}">다시 묻기 · ${esc(promptText(q))}</button>`);
  byId('askStatus').querySelector('[data-repeat]').onclick = () => askChoice(q.id);
}

// ---- voice ---------------------------------------------------------------------------------------------
// Speech recognition follows the examiner's question language, never the UI locale.
function sttLang() { const l = state.language; return l?.mode === 'en' && !l.interpreterActive ? 'en-US' : 'ko-KR'; }
function setMic(on) {
  const b = byId('micBtn');
  if (!b) return;
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('recording', !!on);
  b.textContent = on ? '듣는 중' : '말하기';
}
function stopListening() { recognizer?.stop(); }
async function startListening() {
  if (starting || recognizer?.active) return;
  const mine = ++micGen; starting = true;
  try { await beginListening(mine); } finally { if (mine === micGen) starting = false; }
}
async function beginListening(mine) {
  // A country/case transition during an on-device language-pack download must not
  // bring the old microphone back after the user has left the interview.
  const currentMic = () => mine === micGen && state.countryId === 'KR' && state.started && !state.ended;
  if (!currentMic()) return;
  const support = sttSupport(preferences.voice);
  if (!support.available) {
    if (support.reason === 'no-on-device') { showVoiceConsent('no-on-device'); return; }
    toast(support.reason === 'insecure' ? '음성 질문은 보안 연결(https)에서만 사용할 수 있습니다.' : '이 브라우저는 음성 인식을 지원하지 않습니다. 직접 입력이나 질문 목록을 사용하십시오.');
    return;
  }
  const lang = sttLang();
  if (preferences.voice === 'local') {
    const st = await onDeviceStatus(lang);
    if (!currentMic()) return;
    if (st === 'downloadable') { setStatus('기기 내 음성 인식 언어 데이터를 내려받는 중입니다…'); const ok = await installOnDevice(lang); if (!currentMic()) return; if (!ok) { setStatus(''); showVoiceConsent('no-on-device'); return; } setStatus(''); }
    else if (st === 'unavailable') { showVoiceConsent('no-on-device'); return; }
  }
  const input = byId('askInput');
  recognizer = createRecognizer({
    lang, mode: preferences.voice,
    onInterim: (t) => { if (currentMic()) input.value = t; },
    onFinal: (t) => { if (currentMic()) input.value = t; },
    onError: (code) => { if (!currentMic() || code === 'aborted') return; setMic(false); setStatus(code === 'not-allowed' || code === 'service-not-allowed' ? '마이크 권한이 없어 음성 질문을 사용할 수 없습니다. 직접 입력은 계속 사용할 수 있습니다.' : code === 'no-speech' ? '음성이 들리지 않았습니다. 다시 말하거나 직접 입력하십시오.' : '음성 인식이 중단되었습니다. 직접 입력은 계속 사용할 수 있습니다.'); setStageState('idle'); },
    onEnd: () => { if (!currentMic()) return; setMic(false); recognizer = null; if (input.value.trim()) { setStatus('인식된 문장을 확인·수정한 뒤 [질문]을 누르십시오.'); input.focus(); input.dataset.source = 'voice'; } setStageState('idle'); }
  });
  if (!currentMic()) return;
  if (!recognizer && preferences.voice === 'local') { showVoiceConsent('no-on-device'); return; }
  if (!recognizer || !recognizer.start()) { recognizer = null; setMic(false); toast('음성 인식을 시작하지 못했습니다. 직접 입력을 사용하십시오.'); return; }
  setMic(true); setStageState('listening'); setStatus('말씀하십시오. 다시 누르면 멈춥니다.'); // #askStatus is the one live announcement
}
function showVoiceConsent(reason = '') {
  const noLocal = reason === 'no-on-device' || !sttSupport('local').available;
  showModal('음성 질문 사용', `<div class="voice-consent"><p>${noLocal ? '이 브라우저에서는 기기 안에서만 처리하는 음성 인식을 사용할 수 없습니다.' : '말한 질문을 브라우저 음성 인식으로 글자로 바꿉니다. 인식된 문장은 질문란에 먼저 표시되고, 확인·수정한 뒤 직접 보내야 합니다.'}</p>
  <ul class="voice-consent-list"><li><b>기기 내 처리만</b> — 음성이 이 기기를 떠나지 않습니다(지원 브라우저에서만).</li><li><b>브라우저 음성 인식 허용</b> — 브라우저 제공업체(예: Google, Apple)의 서버에서 음성이 처리될 수 있습니다.</li></ul>
  <p class="modal-note">INAD는 음성을 녹음·저장·전송하지 않습니다. 음성 사용 여부는 점수와 판정에 영향을 주지 않으며, 직접 입력과 질문 목록은 언제나 사용할 수 있습니다.</p>
  <div class="voice-actions"><button type="button" class="act primary" id="voiceLocal"${noLocal ? ' disabled' : ''}>기기 내 처리만 사용</button><button type="button" class="act" id="voiceBrowser">브라우저 음성 인식 허용</button><button type="button" class="act" id="voiceOff">사용 안 함</button></div></div>`);
  byId('voiceLocal').onclick = () => { preferences.voice = 'local'; saveInterviewPreferences(); closeModal(); startListening(); };
  byId('voiceBrowser').onclick = () => { preferences.voice = 'browser'; saveInterviewPreferences(); closeModal(); startListening(); };
  byId('voiceOff').onclick = () => { preferences.voice = 'off'; saveInterviewPreferences(); closeModal(); };
}

// ---- interview settings ---------------------------------------------------------------------------------
export function showInterviewSettings() {
  const lvl = preferences.assist || '';
  const opt = (v, label, desc) => `<button type="button" class="assist-opt ${lvl === v ? 'on' : ''}" data-assist="${v}" aria-pressed="${lvl === v}"><b>${label}</b><span>${desc}</span></button>`;
  showModal('인터뷰 설정', `<div class="settings-grid"><section class="settings-section"><h3>질문 도움</h3><p>제안 질문의 양만 바뀝니다. 규칙·점수·정답은 같습니다.</p><div class="assist-grid">
    ${opt('', '안내 모드 따름', `지금: ${ASSIST_TEXT[assistLevel()]}`)}${opt('guided', '안내', '이어서 확인할 질문까지 4개')}${opt('standard', '표준', '열린 질문 3개')}${opt('professional', '전문', '2개만')}${opt('immersive', '몰입', '제안 없음 · 직접 질문')}</div></section>
    <section class="settings-section"><h3>음성</h3><p>음성 사용은 선택입니다. 점수와 판정에 영향을 주지 않습니다.</p>
    <div class="setting-row"><div class="setting-copy"><b>음성 질문</b><span>${preferences.voice === 'off' ? '사용 안 함' : preferences.voice === 'local' ? '기기 내 처리만' : '브라우저 음성 인식 허용'}</span></div><button type="button" class="act" id="voiceSettings">변경</button></div>
    <div class="setting-row"><div class="setting-copy"><b id="pref-tts-label">음성으로 답변 듣기</b><span id="pref-tts-desc">${ttsSupport() ? '승객의 답변을 기기 음성으로 읽어 줍니다. 자막과 기록은 항상 표시됩니다.' : '이 브라우저는 음성 합성을 지원하지 않습니다.'}</span></div><button class="setting-toggle" type="button" role="switch" id="ttsToggle" aria-checked="${preferences.tts}" aria-labelledby="pref-tts-label" aria-describedby="pref-tts-desc"${ttsSupport() ? '' : ' disabled'}><span aria-hidden="true">${preferences.tts ? '사용 중' : '사용 안 함'}</span></button></div></section></div>`);
  document.querySelectorAll('[data-assist]').forEach((b) => { b.onclick = () => { preferences.assist = b.dataset.assist; saveInterviewPreferences(); syncAssistButton(); onRender(); showInterviewSettings(); }; });
  byId('voiceSettings').onclick = () => showVoiceConsent();
  byId('ttsToggle').onclick = () => { preferences.tts = !preferences.tts; saveInterviewPreferences(); if (!preferences.tts) stopSpeaking(); showInterviewSettings(); };
}
export function syncAssistButton() { const b = byId('assistBtn'); if (b) b.textContent = `질문 도움 · ${ASSIST_TEXT[assistLevel()]}`; }

export function bindLiveInterview({ render } = {}) {
  onRender = render || onRender;
  const form = byId('askForm'), input = byId('askInput');
  // Some IMEs dispatch Enter before compositionend; WebKit may report keyCode 229
  // even when isComposing is already false. Commit the syllable without submitting.
  let composing = false;
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !composing && byId('askStatus').querySelector('button')) {
      event.stopPropagation(); event.preventDefault(); setStatus('');
    }
    if (event.key === 'Enter' && (event.repeat || composing || event.isComposing || event.keyCode === 229)) event.preventDefault();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (composing) return;
    const text = input.value.trim(); if (!text) { input.focus(); return; }
    const source = input.dataset.source === 'voice' ? 'voice' : 'text';
    // Enter on an unchanged question accepts the interpretation on offer (editing the text withdraws the offer).
    const pending = byId('askStatus')?.querySelector('[data-confirm]');
    if (pending && pending.dataset.for === text) { pending.click(); return; }
    submitTurn({ text, source }); input.focus();
  });
  // a corrected transcript is still a spoken question; clearing the box ends that
  input.addEventListener('input', () => {
    if (classifying && classifying !== input.value.trim()) { turnGen++; cancelInflight(); setStatus(''); }
    if (!input.value) delete input.dataset.source;
    // An old proposed interpretation must not survive an edited question.
    if (!recognizer && !classifying) setStatus('');
    setStageState(input.value ? 'listening' : 'idle');
  });
  input.addEventListener('blur', () => { composing = false; if (!input.value) setStageState('idle'); });
  const mic = byId('micBtn');
  if (!sttSupport('browser').available) mic.hidden = true;
  mic.onclick = () => { if (recognizer?.active) { stopListening(); return; } if (preferences.voice === 'off') showVoiceConsent(); else startListening(); };
  byId('assistBtn').onclick = showInterviewSettings; syncAssistButton();
  const suspend = () => {
    if (state.countryId !== 'KR') return;
    const interrupted = !!classifying;
    stopLiveListening();
    if (interrupted && !state.ended) setStatus('질문 확인이 중단되었습니다. 입력한 내용을 확인하고 다시 보내세요.');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', suspend);
  bus.on('changed', () => {
    if (state.countryId === 'KR' && state.ended && (recognizer || starting || pendingTimer || inflight || preferences.tts)) stopLiveListening();
  });
  checkModel();
}
// Stops a Korean push-to-talk session without clearing the question box (e.g. when an overseas desk opens).
export function stopLiveListening() {
  turnGen++; cancelInflight(); flush(); stopSpeaking(); resetStage(); setStatus('');
  micGen++; starting = false;
  const old = recognizer; recognizer = null;
  old?.abort(); setMic(false);
}
export function resetLiveInterview() { stopLiveListening(); const i = byId('askInput'); if (i) { i.value = ''; delete i.dataset.source; } }
