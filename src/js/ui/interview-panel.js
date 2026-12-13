// Interview column · the official interview record, the suggestion tab and the full question catalogue.
// v10: lines carry how they were asked (the examiner's own words → "기록 질문" = the canonical question that was
// recorded) and how they were delivered (lead-in, off-record). A passenger reply can be held back for the
// reaction time the stage is acting out; the record itself is already complete in state.logs.
import { $, $$, byId, esc, withFocus, markOverflow } from './dom.js';
import { state, assistLevel } from '../state.js';
import { current } from '../engines/queue-engine.js';
import { PERSONAS } from '../../data/personas.js';
import { getTraveler } from '../engines/traveler-engine.js';
import { suggestQuestions } from '../engines/suggestion-engine.js';
import { communicationReady } from '../engines/language-engine.js';
import { liveRecord } from '../engines/interview-engine.js';
import { currentLockedStatement } from './statement-lock.js';
import { showTask, followsRecord, scrollToReply } from './task-nav.js';
import { inspectionStep } from '../engines/inspection-workflow.js';
import { getLocale } from '../services/i18n.js';
import { resolveLogQuestionId } from '../engines/statement-lock-engine.js';
import { currentCoachStep } from './coach.js';

const SUGGEST = '__suggest';
const WHO = { officer: '심사관', alien: '피심사인', interpreter: '통역 지원', alert: '경고', system: '시스템' };
// #log is a live region: only statements that were not rendered yet are appended, so a screen reader hears
// each new line once instead of the whole transcript on every render. A new case (new array) starts over.
const shownLog = { list: null, n: 0, pending: new Set() };
const hold = { from: Infinity, until: 0 };
const isHeld = (i, x) => x.type === 'alien' && i >= hold.from && performance.now() < hold.until;

// Hold passenger replies from `fromIndex` on for `ms` (reaction time); releaseReplies() shows them.
export function holdReplies(fromIndex, ms) { hold.from = fromIndex; hold.until = performance.now() + Math.max(0, ms); }
export function releaseReplies() { hold.until = 0; hold.from = Infinity; renderLog(); }

const msgHTML = (x, t, i, pending = false) => {
  const off = x.offRecord ? ' off-record' : '';
  const avatar = x.type === 'alien' ? `<img class="msgavatar" src="${t?.portrait || ''}" alt="">` : `<span class="msgavatar" aria-hidden="true">${x.type === 'officer' ? '심' : x.type === 'interpreter' ? '통' : 'SYS'}</span>`;
  const isAlien = x.type === 'alien' && !pending && !x.offRecord && resolveLogQuestionId(x);
  const label = `<b>${isAlien ? `<span class="log-no">${i + 1}</span>` : ''}${WHO[x.type] || '시스템'}${x.type === 'alien' && x.behaviorLabel ? `<span class="behavior-event">${esc(x.behaviorLabel)}</span>` : ''}${x.type === 'interpreter' && x.languageLabel ? `<span class="language-event">${esc(x.languageLabel)}</span>` : ''}</b>`;
  const locked = currentLockedStatement()?.logIndex === i;
  const lockBtn = isAlien ? `<button type="button" class="msg-lock-btn ${locked ? 'active' : ''}" data-lock-i="${i}" aria-pressed="${locked}" aria-label="${getLocale() === 'en' ? 'Compare statement' : '진술 대조'} · ${i + 1}">${getLocale() === 'en' ? 'Compare' : '대조'}</button>` : '';
  let body;
  if (pending) body = '답변을 준비하고 있습니다';
  else if (x.type === 'officer' && x.utterance && x.utterance !== x.text && !x.offRecord) body = `${esc(x.utterance)}<span class="heard">기록 질문 · ${esc(x.text)}</span>`;
  else body = `${x.lead ? `<span class="lead">${esc(x.lead)}</span> ` : ''}${esc(x.type === 'officer' && x.offRecord && x.utterance ? x.utterance : x.text)}`;
  return `<div class="msg ${x.type} ${x.type === 'alien' ? (x.behaviorClass || '') : ''}${off}${pending ? ' pending' : ''}${locked ? ' lock-selected' : ''}" data-i="${i}"${pending ? ' aria-hidden="true"' : ''}>${avatar}${label}${lockBtn}<div class="msgtext">${body}</div></div>`;
};
function followReplies(log, count) {
  const jump = document.createElement('button');
  jump.type = 'button';
  jump.id = 'latestReply';
  jump.hidden = true;
  count.before(jump);
  log.tabIndex = 0;
  jump.onclick = () => {
    log.dataset.follow = 'true';
    scrollToReply(log);
    log.focus({ preventScroll: true });
    jump.hidden = true;
  };
  log.addEventListener('scroll', () => {
    if (!log.clientHeight) return;
    const follow = followsRecord(log);
    log.dataset.follow = String(follow);
    if (follow) jump.hidden = true;
  }, { passive: true });
  const settle = () => {
    if (log.clientHeight && log.dataset.follow === 'true') scrollToReply(log);
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(settle).observe(log);
  // A prompt can close and reopen before the next paint. The browser clamps
  // scrollTop when it closes but the final height hasn't changed, so no resize
  // fires. Restore the live edge before that delayed scroll looks like a swipe.
  const prompt = byId('askStatus');
  if (prompt) new MutationObserver(settle).observe(prompt, { childList: true });
  return jump;
}

export function renderLog() {
  const e = byId('log'), logs = state.logs;
  const count = byId('logCount');
  const label = getLocale() === 'en' ? String(logs.length) : `${logs.length}건`;
  if (count.textContent !== label) count.textContent = label;
  const same = shownLog.list === logs && shownLog.n <= logs.length && e.childElementCount === shownLog.n;
  // Both log and changed are emitted for a turn. Don't force layout or touch
  // the live region a second time when the reply is already on screen.
  if (same && shownLog.n === logs.length && !shownLog.pending.size) return;
  const c = current(), t = c ? getTraveler(c.travelerId) : null;
  const jump = byId('latestReply') || followReplies(e, count);
  // Capture the reader's last choice, not a transient gap while the
  // keyboard, a confirmation prompt or a longer reply is being laid out.
  const atBottom = e.dataset.follow !== 'false';
  const oldPending = shownLog.pending.size;
  if (same) {
    // replies that were held back are swapped in place (a text change the live region announces once)
    for (const i of [...shownLog.pending]) {
      if (isHeld(i, logs[i])) continue;
      const el = e.children[i];
      if (el) el.outerHTML = msgHTML(logs[i], t, i);
      shownLog.pending.delete(i);
      const read = $(`#questions [data-reply="${i}"]`);
      if (read) read.disabled = false;
    }
    if (logs.length > shownLog.n) e.insertAdjacentHTML('beforeend', logs.slice(shownLog.n).map((x, k) => { const i = shownLog.n + k, p = isHeld(i, x); if (p) shownLog.pending.add(i); return msgHTML(x, t, i, p); }).join(''));
  } else {
    shownLog.pending = new Set();
    e.innerHTML = logs.map((x, i) => { const p = isHeld(i, x); if (p) shownLog.pending.add(i); return msgHTML(x, t, i, p); }).join('');
  }
  const newReply = same && (oldPending > shownLog.pending.size ||
    (logs.length > shownLog.n && logs.slice(shownLog.n).some((x, k) => x.type === 'alien' && !isHeld(shownLog.n + k, x))));
  shownLog.list = logs; shownLog.n = logs.length;
  e.dataset.follow = String(!same || atBottom);
  if (!same || atBottom) {
    if (e.clientHeight) scrollToReply(e);
    jump.hidden = true;
  } else if (newReply) {
    jump.textContent = getLocale() === 'en' ? 'New reply ↓' : '새 답변 ↓';
    jump.hidden = false;
  }
}

// Beginner wayfinding is presentation only: it never submits a verdict or reveals hidden facts.
// Only already-unlocked suggested questions are offered, and experienced players keep the full desk.
export function promptText(q) {
  const english = getLocale() === 'en' && PERSONAS[current()?.id]?.en?.[q.id];
  if (english) return english;
  const prompt = q.observedPrompt;
  return prompt && current()?.docs.some((doc, i) => doc.k === prompt.doc && state.performed.includes('DOC_READ_' + i)) ? prompt.text : q.q;
}
function renderNextStep(suggestions, onSuggest) {
  const el = byId('liveNextStep');
  const scope = byId('liveInputScope');
  const isLive = state.sessionMode === 'case' || state.sessionMode === 'quick';
  if (scope) scope.hidden = !isLive;
  if (!el) return;
  const guided = state.started && !state.ended && state.guidance === 'guided' && assistLevel() !== 'immersive';
  el.hidden = !guided;
  // One voice of guidance at a time. While the guided step is on screen it already says that other phrasings work,
  // so the scope note stays available to screen readers (it describes #askInput) without taking a visible row.
  if (scope) scope.classList.toggle('sr-only', guided);
  if (!guided) { el.replaceChildren(); return; }

  const t = (ko, en) => getLocale() === 'en' ? en : ko;
  // P1-3: Prefer a question that can be understood at the current language level for the guided next-step CTA
  const communicableNext = suggestions.find((s) => s.q && communicationReady(s.q).ok)?.q;
  const next = communicableNext || suggestions.find((s) => s.q)?.q;
  let step, detail, label, action;
  const phase = inspectionStep(state);
  const hasQuestion = state.asked.size > 0;
  // An unanswered question caused by a language barrier must not be proposed over
  // and over. The existing suggestion engine already exposes the safe next action.
  const needsInterpreter = suggestions.some((entry) => entry.action === 'interpreter');
  if (phase === 'procedure') {
    step = t('진행 중인 절차', 'Current procedure');
    detail = t('인계한 절차에서 추가 확인을 이어가세요.', 'Continue the procedure you opened.');
    label = t('판단 화면으로', 'Open assessment');
    action = () => showTask('assessment', { focus: true });
  } else if (needsInterpreter) {
    step = t('2 · 통역 연결', '2 · Connect interpreter');
    detail = t('질문이 전달되지 않았습니다. 먼저 통역을 연결하고 다시 질문하세요.', 'The traveler did not understand. Connect an interpreter before asking again.');
    label = t('통역 연결', 'Call interpreter');
    action = () => { showTask('interview'); byId('langInterp')?.click(); };
  } else if (!hasQuestion && next) {
    step = t('1 · 첫 질문', '1 · First question'); detail = t('준비된 질문으로 대화를 시작하세요. 다른 표현으로 직접 물어도 됩니다.', 'Start with an available question, or try your own phrasing.');
    label = t('이 질문하기 · ', 'Ask · ') + promptText(next);
    action = () => {
      if (!communicationReady(next).ok && state.language && !state.language.interpreterActive) byId('langInterp')?.click();
      onSuggest(next, false);
    };
  } else if (!state.looked.size) {
    step = t('2 · 자료 확인', '2 · Review evidence'); detail = t('승객의 답변과 제출서류를 함께 확인하세요. 전산 조회도 자료 화면에서 할 수 있어요.', 'Compare the reply with documents; records are available in Evidence.');
    label = t('자료 화면으로', 'Open evidence');
    action = () => { showTask('evidence', { focus: true }); document.querySelector('#wbTabDocs')?.focus(); };
  } else {
    step = t('3 · 판단 검토', '3 · Review assessment');
    detail = t('확인한 사실과 미확인 내용을 살펴보세요. 질문·서류 확인은 더 할 수 있고, 결정은 직접 내립니다.', 'Review established and unconfirmed facts. You can ask more or check documents before deciding.');
    label = t('판단 화면으로', 'Open assessment');
    action = () => showTask('assessment', { focus: true });
  }

  // The first-duty coach banner already explains this step in a sentence; repeating it here pushed the questions
  // below the fold on compact screens. Keep the step name and the action, drop the duplicate paragraph.
  const coachSays = !!currentCoachStep();
  el.innerHTML = `<div class="live-next-copy"><strong>${esc(step)}</strong>${coachSays ? '' : `<p>${esc(detail)}</p>`}</div><button class="live-next-button" type="button" id="liveNextButton">${esc(label)}</button>`;
  byId('liveNextButton').onclick = action;
}

// ---- questions: 제안 (contextual) + one tab per category ----------------------------------------------
let view = SUGGEST, viewCase = null;
export function currentSuggestions() {
  const c = current(); if (!c) return [];
  // Give the record in hand priority among ordinary open questions. Keep the
  // engine's disclosure, assistance limits, interpreter and follow-up ordering.
  const doc = state.performed.includes('DOC_READ_' + state.selectedDoc) && c.docs?.[state.selectedDoc];
  const related = ({ HOTEL: ['hotel', 'lodging'], PNR: ['return', 'route'], INVITATION: ['invite', 'company'],
    'RESIDENCE CARD': ['residence'], BUSINESS: ['business'], ABTC: ['abtc'] })[doc?.k];
  const first = q => related?.includes(q.id) && !q.requires?.length;
  const questions = related ? [...c.questions.filter(first), ...c.questions.filter(q => !first(q))] : c.questions;
  const suggestions = suggestQuestions({ ...c, questions }, { performed: state.performed, asked: state.asked, level: assistLevel(), lastKind: liveRecord()?.lastKind || null, interpreterActive: !!state.language?.interpreterActive, languageMiss: liveRecord()?.languageMiss || 0, ended: state.ended });
  if (related) for (const s of suggestions) {
    if (s.reason === 'open' && first(s.q)) s.docTitle = doc.t;
  }
  return suggestions;
}
const REASON = { followup: '이어서 확인', open: '', later: '지금 물어볼 수 있음' };
// Keep the interpreter action outside the question button: nested controls can accidentally
// intercept ordinary clicks and bypass the language barrier in desktop and mobile E2E flows.
function appendInterviewQuestion(box, questionButton, q, needsInterp, ask) {
  if (!needsInterp) { box.appendChild(questionButton); return; }
  const group = document.createElement('div');
  group.className = 'qbtn-with-interp';
  group.appendChild(questionButton);
  const interpret = document.createElement('button');
  interpret.type = 'button';
  interpret.className = 'qbtn-interp-link';
  interpret.dataset.interpAsk = q.id;
  interpret.textContent = '통역 연결 후 질문';
  interpret.setAttribute('aria-label', `통역 연결 후 질문: ${promptText(q)}`);
  interpret.disabled = state.ended;
  interpret.onclick = () => {
    if (!state.language?.interpreterActive) byId('langInterp')?.click();
    ask();
  };
  group.appendChild(interpret);
  box.appendChild(group);
}

function sizeQuestions(expand) {
  const toggle = byId('expandQuestions');
  toggle.closest('.panel-interview').classList.toggle('catalogue-open', expand);
  toggle.setAttribute('aria-expanded', String(expand));
  toggle.textContent = getLocale() === 'en' ? (expand ? 'Less' : 'More') : (expand ? '접기' : '펼치기');
}

export function renderQuestions(onAsk, { onSuggest = onAsk, onAction = () => {} } = {}) {
  const c = current(); const cats = [...new Set(c.questions.map((q) => q.cat))];
  const toggle = byId('expandQuestions');
  if (!toggle.onclick) {
    const open = () => toggle.getAttribute('aria-expanded') === 'true';
    toggle.onclick = () => sizeQuestions(!open());
    toggle.parentElement.addEventListener('keydown', (e) => {
      if (open() && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sizeQuestions(false); toggle.focus(); }
    });
    byId('questions').addEventListener('click', (e) => {
      if (open() && e.target.closest('button')) sizeQuestions(false);
    }, true);
    byId('askInput').addEventListener('focus', () => sizeQuestions(false));
  }
  sizeQuestions(viewCase === state.logs && toggle.getAttribute('aria-expanded') === 'true');
  if (viewCase !== state.logs) { viewCase = state.logs; view = SUGGEST; }
  if (!cats.includes(state.qcat)) state.qcat = cats[0];
  const level = assistLevel(); const sugg = currentSuggestions();
  renderNextStep(sugg, onSuggest);
  const tabs = [{ key: SUGGEST, label: '제안', extra: level === 'immersive' ? '꺼짐' : String(sugg.filter((x) => x.q).length) }, ...cats.map((x) => { const done = c.questions.filter((q) => q.cat === x && state.asked.has(q.id)).length;
    // Asked count only. A "0/3 · 3 남음" total counted follow-ups that are still gated, so the tab told the
    // examiner how many hidden questions a category holds and when there was nothing left to find.
    return { key: x, label: x, extra: done ? `${done}건` : '' }; })];
  // APG tabs: one Tab stop (the selected tab), arrows/Home/End move and select, #questions is the tab panel.
  byId('qtabs').innerHTML = tabs.map((x, i) => { const on = x.key === SUGGEST ? view === SUGGEST : view !== SUGGEST && x.key === state.qcat; const ci = i - 1; return `<button type="button" class="qtab ${x.key === SUGGEST ? 'qtab-suggest ' : ''}${on ? 'on' : ''}" role="tab" id="qtab-${i}" aria-controls="questions" aria-selected="${on}" tabindex="${on ? 0 : -1}" data-cat="${esc(x.key)}"${x.key === SUGGEST ? '' : ` data-hotkey="${Math.min(6, ci + 1)}"`}>${esc(x.label)} <span class="qtab-count">${esc(x.extra)}</span></button>`; }).join('');
  $$('#qtabs .qtab').forEach((b) => { b.onclick = () => { byId('questions').scrollTop = 0; if (b.dataset.cat === SUGGEST) view = SUGGEST; else { view = 'cat'; state.qcat = b.dataset.cat; } withFocus(() => renderQuestions(onAsk, { onSuggest, onAction })); }; });
  if (!renderQuestions.keys) { renderQuestions.keys = true; byId('qtabs').addEventListener('keydown', (e) => { const all = $$('#qtabs .qtab'), i = all.indexOf(document.activeElement), next = tabKey(e.key, i, all.length); if (i < 0 || next === null) return; e.preventDefault(); all[next].click(); $$('#qtabs .qtab')[next]?.focus(); }); }
  markOverflow(byId('qtabs'));
  const box = byId('questions'); box.innerHTML = '';
  const selIndex = view === SUGGEST ? 0 : cats.indexOf(state.qcat) + 1;
  box.setAttribute('role', 'tabpanel'); box.setAttribute('aria-labelledby', `qtab-${Math.max(0, selIndex)}`);
  if (view === SUGGEST) {
    if (level === 'immersive') { box.innerHTML = '<p class="qs-empty">몰입 모드: 질문 제안을 표시하지 않습니다. 직접 질문하거나 카테고리 탭의 전체 질문 목록을 사용하십시오.</p>'; return; }
    if (!sugg.length) { box.innerHTML = `<p class="qs-empty">${state.ended ? '심사가 끝났습니다.' : '지금 제안할 질문이 없습니다. 자료를 확인하거나 직접 질문하십시오.'}</p>`; return; }
    for (const s of sugg) {
      const b = document.createElement('button'); b.type = 'button'; b.disabled = state.ended;
      if (s.action === 'interpreter') { b.className = 'qbtn suggest action'; b.dataset.action = 'interpreter'; b.innerHTML = `${esc(state.language?.primary || '')} 통역 연결<em>의사소통 · 질문이 충분히 전달되지 않았습니다</em>`; b.onclick = () => onAction('interpreter'); }
      else {
        const q = s.q; const comm = communicationReady(q);
        const needsInterp = !comm.ok && state.language && !state.language.interpreterActive;
        const langBadge = needsInterp ? ` · <span class="qbtn-lang-badge" title="이 답변을 사실확인으로 기록하려면 정확한 이해가 필요합니다">답변 확인에 통역 필요</span>` : '';
        b.className = `qbtn suggest ${s.reason}${needsInterp ? ' needs-interp' : ''}`; b.dataset.qid = q.id;
        b.innerHTML = `${esc(promptText(q))}<em>${esc(q.cat)}${s.docTitle ? ' · ' + esc(s.docTitle) : REASON[s.reason] ? ' · ' + REASON[s.reason] : ''}${langBadge}</em>`;
        b.onclick = () => onSuggest(q, false);
        appendInterviewQuestion(box, b, q, needsInterp, () => onSuggest(q, false));
      }
      if (s.action === 'interpreter') box.appendChild(b);
    }
    return;
  }
  // Every question is askable at any time, in any order. A question whose answer is not yet
  // disclosable simply gets the passenger's on-record response (interview-engine `withheld`);
  // there is no lock, no prerequisite list and no disabled button to work around.
  const qs = c.questions.filter((q) => q.cat === state.qcat);
  // Link to the first disclosed answer, never to an earlier communication failure.
  const replies = new Map();
  for (const [i, line] of state.logs.entries()) {
    const id = resolveLogQuestionId(line, c);
    if (id && !replies.has(id)) replies.set(id, i);
  }
  qs.forEach((q) => {
    const b = document.createElement('button'), wasAsked = state.asked.has(q.id);
    const comm = communicationReady(q);
    const needsInterp = !comm.ok && state.language && !state.language.interpreterActive;
    const langBadge = needsInterp ? ` · <span class="qbtn-lang-badge" title="이 답변을 사실확인으로 기록하려면 정확한 이해가 필요합니다">답변 확인에 통역 필요</span>` : '';
    const unlockedByLock = state.performed.includes(`UNLOCK_Q_${q.id}`);
    b.type = 'button'; b.dataset.qid = q.id; b.className = 'qbtn ' + ((q.requires || []).length ? 'branch ' : '') + (wasAsked ? ' asked' : '') + (needsInterp ? ' needs-interp' : '') + (unlockedByLock ? ' lock-unlocked' : ''); b.disabled = state.ended;
    b.innerHTML = wasAsked
      ? `${esc(promptText(q))}<em>${esc(q.cat)} · 재질문 · 반복 질문은 효율에 반영${langBadge}</em>`
      : `${esc(promptText(q))}<em>${esc(q.cat)}${unlockedByLock ? (getLocale() === 'en' ? ' · Follow-up' : ' · 대조 후속 질문') : (q.requires ? ' · 추가 질문' : '')}${langBadge}</em>`;
    b.onclick = () => onAsk(q, wasAsked);
    const idx = wasAsked ? replies.get(q.id) ?? -1 : -1;
    if (idx < 0 || needsInterp) return appendInterviewQuestion(box, b, q, needsInterp, () => onAsk(q, wasAsked));
    const row = document.createElement('div');
    row.className = 'qbtn-with-interp reviewed';
    const read = document.createElement('button');
    read.type = 'button';
    read.disabled = shownLog.pending.has(idx);
    read.dataset.reply = idx;
    read.textContent = (getLocale() === 'en' ? 'Reply ' : '답변 ') + (idx + 1);
    read.onclick = () => {
      const line = byId('log').children[idx];
      const target = line?.querySelector('.msg-lock-btn');
      if (!target) return;
      target.focus({ preventScroll: true });
      line.scrollIntoView({ block: 'center' });
    };
    row.append(b, read);
    box.append(row);
  });
}
// Number shortcuts pick a *category* (1 = first category); the 제안 tab is reached with the arrows or a click.
export function chooseQuestionCategory(index, announce) { const tabs = $$('#qtabs .qtab:not(.qtab-suggest)'); if (index < 0 || index >= tabs.length) return; const cat = tabs[index].dataset.cat; tabs[index].click(); const tab = $$('#qtabs .qtab').find((x) => x.dataset.cat === cat); tab?.focus(); announce?.(`질문 카테고리 ${(tab || tabs[index]).textContent.trim()}`); }
// Arrow/Home/End target for a horizontal tab list (wraps around); null for any other key.
export function tabKey(key, i, n) { return key === 'ArrowRight' ? (i + 1) % n : key === 'ArrowLeft' ? (i - 1 + n) % n : key === 'Home' ? 0 : key === 'End' ? n - 1 : null; }
