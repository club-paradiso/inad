// Reuses the existing four zones. Only one country's content is mounted at a time;
// parked Korean DOM nodes retain their listeners, drafts and document view state.
import { state } from '../state.js';
import { countryPack, COUNTRY_IDS } from '../../data/country-packs.js';
import { atlasScenarios, loadAtlasLibrary, loadAtlasLibraries } from '../../data/atlas-scenarios.js';
import * as atlas from '../engines/atlas-engine.js';
import { atlasText as text, getLocale, setLocale } from '../services/i18n.js';
import { bus } from '../services/bus.js';
import { $, $$, byId, esc, focusKey, restoreFocus } from './dom.js';
import { showModal, closeModal, syncBackgroundInert } from './modals.js';
import { showTask } from './task-nav.js';
import { hideStartOverlay } from './start-screen.js';
import { announceA11y } from './toast.js';
import { makeBundle, collectPayload } from '../engines/save-engine.js';
import { downloadBlob } from '../services/diagnostics.js';
import { exportSave, ensureImportInput } from './views/system-center.js';
import { storeGetRaw } from '../services/storage.js';
import { voiceAvailable, voiceListening, toggleVoice, stopVoice, recognitionLang, showVoiceSettings, voiceSettingLabel, readAloud, readAloudOn, readAloudAvailable, setReadAloud, stopReading } from './atlas-voice.js';
import { stopLiveListening } from './live-interview.js';
import { syncAtlasPortrait, actAtlasLine, stopAtlasActing, disposeAtlasPortrait } from './atlas-passenger-stage.js';

const l = (ko, en) => text({ ko, en });
const h = (value) => esc(text(value));
const parkedZones = new Map();
let koreanTask = 'passenger';
let callbacks;
let restored = Promise.resolve();
// Typed question draft and the last interpretation shown under it. UI-only: never saved or scored.
let ask = { caseRef: null, draft: '', result: null, note: '' };
// Stops listening and, because an ended session's own events are ignored, refreshes the mic state itself.
// Text a session wrote while it was still listening is discarded with it; a finished transcript stays for review.
function endVoice() {
  const was = voiceListening(); stopVoice(); stopReading(); stopAtlasActing();
  if (ask.heardLive) { ask.draft = ''; ask.heardLive = false; }
  if (was && state.countryId !== 'KR') { ask.note = ''; renderAtlas(); }
}
// Outcome labels come from the country pack; the three simulation outcomes are shared.
const outcomes = () => Object.fromEntries(Object.entries(countryPack(state.countryId)?.outcomes || { complete: { ko: '검토 완료', en: 'Review complete' }, evidence: { ko: '보완 자료 요청', en: 'Request supporting evidence' }, review: { ko: '추가 검토', en: 'Further review' } }).map(([k, v]) => [k, text(v)]));
const DIFFICULTY = { intro: ['입문', 'Intro'], standard: ['표준', 'Standard'], advanced: ['심화', 'Advanced'] };
const diffText = (d) => l(...(DIFFICULTY[d] || DIFFICULTY.standard));
// A caller-supplied class replaces the default (duplicate attributes are ignored by HTML).
const button = (id, label, attr = '') => `<button type="button" ${/\bclass="/.test(attr) ? '' : 'class="act"'} id="${id}" ${attr}>${esc(label)}</button>`;
const box = (title, content) => `<div class="atlas-section"><h2>${esc(title)}</h2>${content}</div>`;
const factChip = (f, sel) => `<button type="button" class="act fact-chip ${sel ? 'selected' : ''}" data-fact="${f.id}" aria-pressed="${String(sel)}" id="fact-${f.id}"><span class="chip-icon" aria-hidden="true">${sel ? '✓' : '+'}</span><span>${h(f.label)}</span></button>`;
const SAVE_LABELS = {
  saved: ['이 기기에 저장됨', 'Saved on this device'],
  failed: ['저장 실패 · 입력 유지', 'Save failed · input preserved'],
  protected: ['기존 저장 보호 중', 'Existing save protected'],
  conflict: ['다른 탭 최신 저장 감지 · 덮어쓰기 방지', 'Another tab saved newer changes · cannot overwrite'],
  idle: ['시작 전', 'Not started']
};
function saveLabel() { const e = SAVE_LABELS[state.atlas.saveStatus]; return e ? l(e[0], e[1]) : ''; }
const TYPE_MAP = { MATCH: ['일치', 'Match'], CONFLICT: ['상충', 'Conflict'], MISSING: ['누락', 'Missing'], UNVERIFIED: ['미확인', 'Unverified'] };
const relText = (t) => { const e = TYPE_MAP[t]; return e ? l(e[0], e[1]) : t; };
function focusView() {
  document.body.dataset.focus = state.atlas.view;
  $$('[data-atlas-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.atlasView === state.atlas.view)));
}
function mountCountry() {
  endVoice();
  const foreign = state.countryId !== 'KR';
  if (foreign) stopLiveListening();
  else disposeAtlasPortrait();
  document.body.dataset.country = state.countryId;
  if (foreign) document.body.dataset.atlas = '1';
  else delete document.body.dataset.atlas;
  if (foreign && !parkedZones.size) {
    koreanTask = document.body.dataset.task;
    $$('#mainContent > .zone').forEach((zone) => { parkedZones.set(zone, [...zone.childNodes]); zone.replaceChildren(); zone.setAttribute('data-i18n-control', ''); });
  } else if (!foreign && parkedZones.size) {
    for (const [zone, nodes] of parkedZones) { zone.replaceChildren(...nodes); zone.removeAttribute('data-i18n-control'); }
    parkedZones.clear();
    $$('#taskNav button').forEach((b) => { b.textContent = ({ passenger: l('승객', 'Passenger'), interview: l('인터뷰', 'Interview'), evidence: l('자료', 'Evidence'), assessment: l('판단', 'Assessment') })[b.dataset.task]; });
    showTask(koreanTask);
  }
  byId('atlasHeader').hidden = !foreign;
  byId('atlasFooter').hidden = !foreign;
  if (foreign || state.started) hideStartOverlay();
  else { byId('startOverlay').classList.remove('hide'); byId('startOverlay').setAttribute('aria-hidden', 'false'); syncBackgroundInert(); }
  focusView();
}
export function openCountrySelector(error = '', selected = state.countryId) {
  endVoice();
  if (!countryPack(selected)) selected = 'KR';
  showModal(l('국가와 업무 선택', 'Choose country and duty'), `<div class="atlas-setup" data-i18n-control><p>${l('국가별 업무 연습 (합성 자료 · 법률 판정 미제공)', 'Practice duty stations (synthetic cases · no legal determinations)')}</p>${error ? `<p role="alert">${esc(error)}</p>` : ''}<fieldset><legend>${l('국가', 'Country')}</legend><div class="atlas-country-list">${COUNTRY_IDS.map((id) => { const p = countryPack(id); const pr = id === 'KR' ? null : atlas.atlasProgress(id); return `<label><input type="radio" name="atlas-country" value="${id}" ${id === selected ? 'checked' : ''}><span><strong>${h(p.name)}</strong><span>${h(p.title)}</span><small>${h(p.status)}${pr && pr.total ? ` · ${pr.completed}/${pr.total} ${l('완료', 'complete')}` : ''}</small></span></label>`; }).join('')}</div></fieldset><div id="atlasPackDetail"></div><div class="atlas-settings"><label>${l('화면 언어', 'UI language')}<select id="atlasLocale"><option value="ko" ${getLocale() === 'ko' ? 'selected' : ''}>한국어</option><option value="en" ${getLocale() === 'en' ? 'selected' : ''}>English</option></select></label>${button('atlasAccessibility', l('접근성 설정', 'Accessibility settings'))}</div><p>${l('사건은 국가별로 보관됩니다.', 'Cases are kept separately by country.')}</p><div class="modal-actions">${error ? '' : button('atlasCancel', l('취소', 'Cancel'))}<button type="button" class="act primary" id="atlasEnter">${l('선택한 업무로 이동', 'Open selected duty')}</button></div></div>`, { size: 'wide', dismissible: !error });
  const details = (id) => {
    const p = countryPack(id), s = state.atlas.sessions[id];
    byId('atlasPackDetail').innerHTML = `<h3>${h(p.name)} · ${h(p.title)}</h3><p>${h(p.description)}</p><p>${l('디자인 근거', 'Design evidence')}: ${esc(p.authenticity)} · ${p.sources.join(', ')}</p><p>${({ CA: l('IRCC 패턴 참고', 'IRCC patterns'), GB: l('UKVI 과업 패턴 참고', 'UKVI patterns'), NZ: l('INZ 지침 참고', 'INZ patterns'), KR: l('한국 심사 기준 유지', 'Korean baseline') })[id] || ''}</p>${id === 'KR' ? `<p>${l('공항·난이도·인터뷰 언어는 기존 한국 모드에서 설정합니다.', 'Configure airport, difficulty and interview language in the existing Korean mode.')}</p>` : `<div class="atlas-settings"><label>${l('가상 근무지', 'Fictional duty station')}<select id="atlasAirport">${p.airports.map((a) => `<option value="${a.id}" ${a.id === s?.airportId ? 'selected' : ''}>${h(a.name)}</option>`).join('')}</select></label><label>${l('업무 모드', 'Duty mode')}<select id="atlasMode"><option value="simulation">${l('절차·증거 검토 연습', 'Procedure and evidence practice')}</option></select></label><label>${l('안내 수준', 'Guidance')}<select id="atlasDifficulty"><option value="guided">${l('안내 제공', 'Guided')}</option><option value="independent" ${s?.difficulty === 'independent' ? 'selected' : ''}>${l('자율 검토', 'Independent')}</option></select></label><label>${l('인터뷰 언어', 'Interview language')}<select id="atlasInterviewLanguage"><option value="en">English</option><option value="ko" ${s?.interviewLanguage === 'ko' ? 'selected' : ''}>한국어</option></select></label></div><p class="atlas-muted">${l('가상 근무 맥락입니다.', 'Fictional station context.')}</p>`}`;
  };
  details(selected);
  $$('[name="atlas-country"]').forEach((r) => { r.onchange = () => details(r.value); });
  byId('atlasLocale').onchange = (e) => { const selectedCountry = $('[name="atlas-country"]:checked').value; setLocale(e.target.value); closeModal(); openCountrySelector(error, selectedCountry); };
  byId('atlasAccessibility').onclick = callbacks.settings;
  if (byId('atlasCancel')) byId('atlasCancel').onclick = closeModal;
  byId('atlasEnter').onclick = () => {
    const id = $('[name="atlas-country"]:checked').value;
    const options = { airportId: byId('atlasAirport')?.value, difficulty: byId('atlasDifficulty')?.value, interviewLanguage: byId('atlasInterviewLanguage')?.value };
    const go = async () => { await restored; await loadAtlasLibrary(id).catch(() => null); const r = atlas.selectCountry(id, options); if (!r.ok) { if ($('#atlasEnter')) announceA11y(l('사건 자료를 불러오지 못했습니다. 다시 시도하세요.', 'Case content could not be loaded. Try again.')); return; } closeModal(); mountCountry(); if (id !== 'KR') { renderAtlas(); showTask(state.atlas.view === 'counter' ? 'interview' : 'evidence'); byId('atlasCaseHeading')?.focus(); } else { callbacks.renderKorean(); if (state.started) byId('caseName')?.focus(); } };
    if (state.started && id !== state.countryId) {
      showModal(l('국가 변경 확인', 'Confirm country change'), `<div data-i18n-control><p>${l('현재 사건을 보관하고 선택한 국가로 이동합니다. 돌아오면 검토를 이어갈 수 있습니다.', 'Keep the current case and switch countries. Return here to continue the review.')}</p><p>${state.countryId === 'KR' ? l('한국 사건의 현재 화면은 이 탭에서 유지됩니다. 새로고침 시에는 마지막 체크포인트부터 복원됩니다.', 'The current Korean screen stays in this tab. Reloading restores the last checkpoint.') : esc(saveLabel())}</p><div class="modal-actions">${button('atlasStay', l('현재 국가 유지', 'Stay here'), 'data-autofocus')}<button type="button" class="act primary" id="atlasSwitch">${l('국가 변경', 'Switch country')}</button></div></div>`);
      byId('atlasStay').onclick = closeModal; byId('atlasSwitch').onclick = go;
    } else go();
  };
}
function queueHTML(p, c) {
  const pr = atlas.atlasProgress(p.id);
  const status = (id) => { const r = atlas.atlasCaseResult(p.id, id); return r.status === 'completed' ? `${l('완료', 'Complete')} · ${r.score}${r.outcomeCorrect ? '' : ' · ' + l('결론 재검토', 'Outcome revisit')}` : r.status === 'active' ? l('진행 중', 'In progress') : l('대기', 'Queued'); };
  return box(l('사건 대기열', 'Case queue'), `<p class="atlas-progress" role="status">${pr.completed}/${pr.total} ${l('건 완료', 'complete')}${pr.averageScore !== null ? ` · ${l('평균', 'average')} ${pr.averageScore} · ${l('근거 일치', 'supported outcomes')} ${pr.correct}/${pr.completed}` : ''}</p><div class="atlas-case-list">${atlasScenarios(p.id).map((item) => `<button type="button" class="act atlas-case" id="case-${item.id}" data-case="${item.id}" aria-current="${item.id === c.id}"><span class="mono">${item.id}</span><span>${h(item.title)}</span><small>${esc(diffText(item.difficulty))} · ${esc(status(item.id))}</small></button>`).join('')}</div>`);
}
function personHTML(c, v, p) {
  const called = v.encounter?.phase === 'called', closed = v.completed || v.encounter?.phase === 'completed';
  const call = closed ? `<p class="atlas-muted">${l('면담 종료', 'Interview closed')}</p>` : called ? `<p role="status" class="atlas-state">${l('대면 조사 중 · 가상 승객', 'At counter · simulated passenger')}</p>` : button('atlasCallPassenger', l('가상 승객 호출', 'Call simulated passenger'), 'class="act primary"');
  const portraitVisible = called || closed;
  const audio = portraitVisible && !closed ? (readAloudAvailable()
    ? `<div class="atlas-audio-actions">${button('atlasHearToggle', readAloudOn() ? l('답변 음성 끄기', 'Mute passenger voice') : l('답변 음성 켜기', 'Enable passenger voice'), `aria-pressed="${readAloudOn()}"`)}${button('atlasHearAgain', l('승객 말 다시 듣기', 'Replay passenger speech'))}</div>`
    : `<p class="atlas-muted">${l('이 브라우저에서는 음성 재생을 지원하지 않습니다.', 'This browser cannot play speech.')}</p>`) : '';
  const stageHTML = `<div class="atlas-person-stage"><div id="atlasPortraitSlot" class="atlas-portrait-slot"></div>${portraitVisible ? audio : `<p class="atlas-stage-waiting">${l('호출하면 가상 승객의 얼굴이 나타납니다.', 'Call the passenger to reveal the fictional portrait.')}</p>`}<p class="atlas-stage-credit">${l('합성 연출용 인물 이미지 · 신원 증빙 아님', 'Fictional casting artwork · not identity evidence')}</p></div>`;
  const profile = `<dl><dt>${l('대상 식별자', 'Person ID')}</dt><dd class="mono">${c.personId}</dd><dt>${l('현재 사건', 'Current case')}</dt><dd class="mono">${c.id}</dd><dt>${l('난이도', 'Difficulty')}</dt><dd>${esc(diffText(c.difficulty))}</dd>${(c.profile || []).map((row) => `<dt>${h(row.label)}</dt><dd>${h(row.value)}</dd>`).join('')}<dt>${l('가상 근무지', 'Fictional station')}</dt><dd>${h(p.airports.find((a) => a.id === state.airportId)?.name)}</dd></dl>`;
  return box(l('사람과 사건', 'Person and case'), `${call}${stageHTML}<p class="atlas-person">${esc(c.name)}</p>${profile}<p>${h(c.brief)}</p><p class="atlas-muted">${l('합성 자료 · 법률 판정 아님', 'Synthetic data · no legal decisions')}</p>`) + queueHTML(p, c) + (p.id === 'NZ' ? box(l('신청 맥락', 'Application context'), `<p>${l('배정 활동 검토 · 활동 완료가 비자 발급 아님', 'Review assigned activity · completion is not a visa grant')}</p>`) : '');
}
function interviewHTML(c, v) {
  const language = atlas.activeAtlasSession().interviewLanguage;
  const atCounter = v.encounter?.phase === 'called';
  const investigative = c.investigativeQuestions || [];
  const visibleStmtFacts = (c.facts || []).filter((f) => f.sourceType === 'statement' && atlas.atlasFactVisible(c, v, f));
  const stmtFactsHTML = visibleStmtFacts.length ? `<div class="atlas-fact-group"><small><strong>${l('진술 대조 항목', 'Facts from statements')}:</strong></small><div class="atlas-fact-chips">${visibleStmtFacts.map((f) => factChip(f, v.graph?.selectedFacts?.includes(f.id))).join('')}</div></div>` : '';
  const noticeHTML = !atCounter && !v.completed ? `<div class="inline-note warn" role="status"><p>${l('심사대에 가상 승객을 먼저 호출하십시오.', 'Call simulated passenger to counter first.')}</p></div>` : '';
  const opening = atCounter || v.completed ? `<div class="atlas-opening"><b>${l('첫 진술', 'Opening statement')}</b><p lang="${language}">${esc(c.opening?.[language] || '')}</p></div>` : '';
  const ask = (q) => button(`ask-${q.id}`, text(q.q), `data-ask="${q.id}" ${!atCounter || v.completed || v.asked.includes(q.id) ? 'disabled' : ''}`);
  const askHTML = freeTextHTML(c, v, atCounter);
  // Investigative questions are askable like any other (same button, same path): until their
  // comparison has happened the passenger stays with what is on record (a `withheld` result),
  // and the answer becomes available once the evidence supports it. No locked placeholder.
  const questionsHTML = `<div class="atlas-questions" role="group" aria-label="${l('질문 선택', 'Question choices')}">${c.questions.map(ask).join('')}${investigative.map(ask).join('')}</div>`;
  return box(l('인터뷰 기록', 'Interview record'), `<p class="atlas-muted">${l('합성 대화 연습', 'Synthetic dialogue')}</p>${noticeHTML}${opening}<div class="atlas-transcript" aria-label="${l('질문 기록', 'Transcript')}">${v.asked.length ? v.asked.map((id) => { const q = [...c.questions, ...investigative].find((x) => x.id === id); return q ? `<div><b>${esc(q.q[language])}</b><p lang="${language}">${esc(q.answer[language])}</p></div>` : ''; }).join('') : `<p>${l('질문 대기', 'No questions yet')}</p>`}</div>${stmtFactsHTML}${askHTML}${questionsHTML}`);
}
function freeTextHTML(c, v, atCounter) {
  if (ask.caseRef !== v) { stopVoice(); stopReading(); ask = { caseRef: v, draft: '', result: null, note: '' }; }
  const disabled = !atCounter || v.completed ? 'disabled' : '';
  if (disabled && voiceListening()) stopVoice();
  const qText = (id) => text([...c.questions, ...(c.investigativeQuestions || [])].find((q) => q.id === id)?.q || { ko: '', en: '' });
  const r = ask.result;
  let status = '';
  if (!r && ask.note) status = `<p>${esc(ask.note)}</p>`;
  else if (r?.kind === 'document') status = `<p>${l('서류는 자료 영역에서 열어 확인합니다. 질문은 기록되지 않았습니다.', 'Open documents in the evidence area. No question was recorded.')}</p>`;
  else if (r?.kind === 'unknown') status = `<p>${l('질문을 알아듣지 못했습니다. 다르게 물어보거나 아래 목록에서 고르세요.', 'That question was not understood. Rephrase it or choose one below.')}</p>`;
  else if (r?.kind === 'confirm') status = `<p>${l('이 질문을 하려는 건가요?', 'Did you mean this question?')} “${esc(qText(r.questionId))}”</p><div class="atlas-row">${button('atlasAskConfirm', l('이 질문으로 묻기', 'Ask this'), `data-ask-choice="${r.questionId}" ${disabled}`)}${button('atlasAskCancel', l('아니요', 'No'))}</div>`;
  else if (r?.kind === 'ambiguous') status = `<p>${l('어느 질문인가요?', 'Which question did you mean?')}</p><div class="atlas-questions">${r.candidates.map((id) => button(`atlasAskChoice-${id}`, qText(id), `data-ask-choice="${id}" ${disabled}`)).join('')}</div>`;
  else if (r?.kind === 'withheld') status = `<p>${l('아직 구체적으로 답하지 않습니다. 관련 자료를 대조하면 답이 달라질 수 있습니다. 질문은 기록되지 않았습니다.', 'No specific answer yet. Comparing the related evidence may change the answer. Nothing was recorded.')}: “${esc(qText(r.questionId))}”</p>`;
  else if (r?.kind === 'question') status = `<p>${r.repeated ? l('이미 한 질문입니다. 기록된 답변을 확인하세요.', 'Already asked. See the recorded answer.') : l('질문했습니다', 'Asked')}: “${esc(qText(r.questionId))}”</p>`;
  return `<form id="atlasAskForm" class="atlas-ask" novalidate><label for="atlasAskInput">${l('직접 질문', 'Ask in your own words')}</label><div class="atlas-search"><input id="atlasAskInput" maxlength="240" autocomplete="off" value="${esc(ask.draft)}" ${disabled}><button class="act" type="submit" ${disabled}>${l('질문', 'Ask')}</button>${voiceAvailable() ? `<button type="button" class="act" id="atlasAskMic" aria-pressed="${voiceListening()}" ${disabled}>${l('말하기', 'Speak')}</button>` : ''}</div><div id="atlasAskStatus" role="status" aria-live="polite">${status}</div></form>`;
}
function questionText(id) {
  const c = atlas.currentAtlasScenario();
  return text([...c.questions, ...(c.investigativeQuestions || [])].find((q) => q.id === id)?.q || { ko: '', en: '' });
}
// The status region is re-rendered, so the outcome is also announced explicitly, naming the question.
// Reads the recorded canonical answer aloud when the player has turned read-aloud on.
function speakResult(r) {
  if (r.kind !== 'question' || r.repeated) return;
  const c = atlas.currentAtlasScenario(), session = atlas.activeAtlasSession();
  const q = [...c.questions, ...(c.investigativeQuestions || [])].find((x) => x.id === r.questionId);
  if (q) {
    actAtlasLine(q.answer[session.interviewLanguage], session.interviewLanguage);
    readAloud(q.answer[session.interviewLanguage], recognitionLang(state.countryId, session.interviewLanguage));
  }
}
function announceAsk(r) {
  if (r.kind === 'question') announceA11y(`${r.repeated ? l('이미 한 질문입니다', 'Already asked') : l('답변을 기록했습니다', 'Answer recorded')}: ${questionText(r.questionId)}`);
  else if (r.kind === 'confirm') announceA11y(`${l('이 질문을 하려는 건가요?', 'Did you mean this question?')} ${questionText(r.questionId)}`);
  else if (r.kind === 'ambiguous') announceA11y(`${l('어느 질문인가요?', 'Which question did you mean?')} ${r.candidates.map(questionText).join(' / ')}`);
  else if (r.kind === 'document') announceA11y(l('서류는 자료 영역에서 확인합니다.', 'Open documents in the evidence area.'));
  else if (r.kind === 'withheld') announceA11y(l('아직 구체적으로 답하지 않습니다. 관련 자료를 대조하면 답이 달라질 수 있습니다.', 'No specific answer yet. Comparing the related evidence may change the answer.'));
  else if (r.kind === 'unknown') announceA11y(l('질문을 알아듣지 못했습니다.', 'Question not understood.'));
}
function submitAsk(input) {
  stopVoice();
  const r = atlas.submitAtlasUtterance(input);
  ask.result = r.kind === 'empty' ? null : r; ask.note = '';
  speakResult(r);
  if (r.kind === 'question') ask.draft = '';
  announceAsk(r);
  renderAtlas();
  // A choice is pending: put focus on it; otherwise keep typing.
  ($('#atlasAskStatus [data-ask-choice]') || byId('atlasAskInput'))?.focus();
}
// Review checks complete themselves from what the player has done (atlas-engine atlasTaskState).
function refreshTasks() {
  const c = atlas.currentAtlasScenario(), v = atlas.activeAtlasCase();
  if (!c || !v) return;
  const state = atlas.atlasTaskState(c, v);
  for (const t of state) {
    const el = byId(`task-status-${t.id}`), li = el?.closest('li');
    if (!li) continue;
    const now = t.done ? 'done' : 'open', changedState = li.dataset.taskState !== now;
    el.textContent = taskStatus(t); li.dataset.taskState = now;
    // One polite announcement when a check changes, not one per keystroke.
    if (changedState) announceA11y(`${text(c.tasks.find((x) => x.id === t.id).title)}: ${taskStatus(t)}`);
  }
  const n = byId('atlasTaskCount'); if (n) n.textContent = taskCount(c, state);
  for (const [id, on] of phaseState(c, v)) { const li = byId(`phase-${id}`); if (li) { li.dataset.phaseState = on ? 'done' : 'open'; li.lastElementChild.textContent = ` · ${on ? l('완료', 'Complete') : l('진행 전', 'Not yet')}`; } }
}
// NZ activity desk: the three phases of the assigned activities, derived from the same checks (display only).
function phaseState(c, v) {
  const done = Object.fromEntries(atlas.atlasTaskState(c, v).map((t) => [t.id, t.done]));
  // Phases are a sequence: a later phase is done only once the earlier ones are.
  const link = v.reviewed.length > 0, verify = link && !!(done.identity && done.evidence), handover = verify && !!done.handover;
  return [['link', link, l('자료 연결', 'Link evidence')], ['verify', verify, l('확인', 'Verify')], ['handover', handover, l('미확인 사항 인계', 'Hand over unresolved points')]];
}
function phasesHTML(c, v) {
  return `<ol class="atlas-phases" aria-labelledby="atlasPhasesLabel">${phaseState(c, v).map(([id, on, label]) => `<li id="phase-${id}" data-phase-state="${on ? 'done' : 'open'}">${esc(label)}<span> · ${on ? l('완료', 'Complete') : l('진행 전', 'Not yet')}</span></li>`).join('')}</ol>`;
}
// Counted from the derived checks, so the count always matches the rows (even before a button-era save syncs).
function taskCount(c, state) { return `${state.filter((t) => t.done).length}/${c.tasks.length}`; }
function taskStatus(t) {
  return t.done ? l('완료', 'Complete') : { document: l('연결 문서 열기', 'Open the linked document'), interview: l('질문 또는 기록 대조 필요', 'Ask a question or compare a record') }[t.missing] || l('검토 필요', 'Review needed');
}
function taskHTML(c, v, title) {
  const state = atlas.atlasTaskState(c, v);
  return box(title, ` ${atlas.activeAtlasSession().difficulty === 'guided' ? `<p class="atlas-muted">${l('과업은 직접 표시하지 않아도 됩니다. 연결 문서를 열면 검토가 자동 기록되고, 자료 대조는 질문이나 기록 대조로 완료됩니다.', 'Checks complete on their own: opening the linked document records its review, and the evidence check needs a question or a record comparison.')}</p>` : ''}<ol class="atlas-tasks">${c.tasks.map((t, i) => `<li data-task-state="${state[i].done ? 'done' : 'open'}"><div><b>${i + 1}. ${h(t.title)}</b><span id="task-status-${t.id}">${esc(taskStatus(state[i]))}</span></div>${button(`task-link-${t.id}`, l('자료 열기', 'Open evidence'), `data-doc="${t.documentId}"`)}</li>`).join('')}</ol>`);
}
function recordsHTML(c, v) {
  const query = v.search.toLowerCase(), records = v.searched ? c.records.filter((r) => atlas.atlasRecordMatches(c, r, query)) : [];
  return box(l('기록 조회', 'Record search'), `<form id="atlasSearchForm"><label for="atlasSearch">${l('검색어', 'Search')}</label><div class="atlas-search"><input id="atlasSearch" maxlength="120" value="${esc(v.search)}" autocomplete="off"><button class="act" type="submit">${l('조회', 'Search')}</button>${button('atlasResetSearch', l('초기화', 'Reset'))}</div></form><p role="status">${v.searched ? records.length ? `${records.length} ${l('건 조회', 'results')}` : l('일치하는 기록이 없습니다.', 'No synthetic records match.') : l('조회 대기', 'Not searched')}</p>${records.length ? `<table><caption class="sr-only">${l('합성 기록', 'Records')}</caption><thead><tr><th>${l('기록', 'Record')}</th><th>${l('내용', 'Content')}</th><th>${l('상태', 'State')}</th></tr></thead><tbody>${records.map((r) => {
    // Only facts that come from the record itself; document facts live in the document viewer (unique ids).
    const factBtn = (c.facts || []).filter((f) => f.sourceType === 'record' && f.sourceId === r.id).map((f) => factChip(f, v.graph?.selectedFacts?.includes(f.id))).join('');
    return `<tr class="${v.selectedRecord === r.id ? 'selected' : ''}"><th scope="row">${button(`record-${r.id}`, text(r.title), `data-record="${r.id}"`)}<small class="mono">${r.id}</small>${factBtn}</th><td>${h(r.detail)}</td><td>${v.selectedRecord === r.id ? l('선택됨', 'Selected') : l('미선택', 'Not selected')}</td></tr>`;
  }).join('')}</tbody></table>` : ''}`);
}
function documentsHTML(c, v) {
  const d = c.documents.find((d) => d.id === v.selectedDoc), page = v.pages[d.id];
  const docFacts = (c.facts || []).filter((f) => f.sourceId === d.id && (f.page === undefined || f.page === page));
  const factsHTML = docFacts.length ? `
    <div class="atlas-fact-group"><small><strong>${l('이 서류의 대조 항목', 'Facts in this document')}:</strong></small><div class="atlas-fact-chips">
      ${docFacts.map((f) => factChip(f, v.graph?.selectedFacts?.includes(f.id))).join('')}
    </div></div>` : '';
  return box(l('문서 검토', 'Document review'), `<div class="atlas-doc-tabs">${c.documents.map((doc) => button(`doc-${doc.id}`, text(doc.title), `data-doc="${doc.id}" aria-pressed="${doc.id === d.id}"`)).join('')}</div><div class="atlas-doc-tools">${button('atlasPrevPage', l('이전 쪽', 'Previous page'), page === 0 ? 'disabled' : '')}<span>${page + 1} / ${d.pages.length}</span>${button('atlasNextPage', l('다음 쪽', 'Next page'), page === d.pages.length - 1 ? 'disabled' : '')}<label>${l('확대', 'Zoom')}<select id="atlasZoom">${[100, 125, 150].map((z) => `<option ${z === v.zoom ? 'selected' : ''} value="${z}">${z}%</option>`).join('')}</select></label></div><article class="atlas-document" style="font-size:${v.zoom}%" aria-label="${h(d.title)}"><small>${l('가상 문서 대조', 'Synthetic document')}</small><h3>${h(d.title)}</h3><p class="mono">${d.id}</p><p>${h(d.pages[page])}</p></article>${factsHTML}<div class="atlas-row"><span>${v.reviewed.includes(d.id) ? l('검토 기록됨 · 자료를 열면 자동 기록', 'Review recorded · automatic on open') : l('미검토', 'Not reviewed')}</span></div>`);
}
function compareDockHTML(c, v) {
  const g = v.graph || { selectedFacts: [], discoveries: [], evidenceRequests: [], unlockedQuestions: [] };
  const allFacts = c.facts || [];
  const selected = [allFacts.find((f) => f.id === g.selectedFacts[0]), allFacts.find((f) => f.id === g.selectedFacts[1])];
  const lastHistory = g.history?.[g.history.length - 1];

  let resultBanner = '';
  if (lastHistory) {
    const matchedCmp = (c.comparisons || []).find((cmp) => cmp.findingId === lastHistory.findingId);
    const previous = [lastHistory.factA, lastHistory.factB].map(id => allFacts.find(f => f.id === id));
    const pair = previous.every(f => atlas.atlasFactVisible(c, v, f)) ? previous.map(f => text(f.label)).join(' ↔ ') : '';
    const title = matchedCmp ? text(matchedCmp.title) : l('대조 결과', 'Comparison result');
    const explanation = matchedCmp ? text(matchedCmp.explanation) : l('이 조합은 자동 대조 범위 밖입니다. 두 기록을 직접 확인하세요.', 'No automatic check for this pair. Review both records.');
    resultBanner = `<div class="atlas-result-box type-${lastHistory.type.toLowerCase()}" role="status"><div class="result-badge-row"><span class="rel-badge badge-${lastHistory.type.toLowerCase()}">${esc(relText(lastHistory.type))}</span><strong>${esc(title)}</strong></div><small>${esc(pair)}</small><p>${esc(explanation)}</p></div>`;
  }

  const discoveriesHTML = g.discoveries.length ? `
    <div class="atlas-discoveries-summary"><small><strong>${l('확인된 증거 관계', 'Discovered relationships')} (${g.discoveries.length}):</strong></small><ul class="atlas-discovery-tags">
      ${g.discoveries.map((fid) => {
        const found = (c.comparisons || []).find((cmp) => cmp.findingId === fid);
        return found ? `<li><span class="rel-badge badge-${found.type.toLowerCase()}">${esc(relText(found.type))}</span> ${esc(text(found.title))}</li>` : '';
      }).join('')}
    </ul></div>` : '';

  // Requests appear only once a comparison has established why they are needed.
  const unlockedRequests = (c.requests || []).filter((r) => (c.comparisons || []).some((x) => x.unlocks?.evidenceRequests?.includes(r.id) && g.discoveries.includes(x.findingId)));
  const suppliedFacts = allFacts.filter((f) => f.sourceType === 'request' && atlas.atlasFactVisible(c, v, f));
  const reqActionHTML = unlockedRequests.length ? `<div class="atlas-req-panel"><p><strong>${l('보완 요청', 'Evidence requests')}</strong></p>${unlockedRequests.map((r) => { const issued = g.evidenceRequests.includes(r.id); return `<div class="atlas-req">${issued ? `<p role="status">${l('요청 완료', 'Requested')}: ${h(r.title)}</p><p>${h(r.result)}</p>` : button(`request-${r.id}`, `${l('요청', 'Request')}: ${text(r.title)}`, `data-request="${r.id}" ${v.completed ? 'disabled' : ''}`)}</div>`; }).join('')}${suppliedFacts.length ? `<div class="atlas-fact-chips">${suppliedFacts.map((f) => factChip(f, g.selectedFacts.includes(f.id))).join('')}</div>` : ''}</div>` : '';

  return `<section class="atlas-compare-dock" id="atlasCompareDock" aria-label="${l('증거 대조 작업대', 'Evidence comparison dock')}">
    <div class="dock-header"><h3>${l('증거 대조', 'Compare Evidence')}</h3><p class="atlas-muted">${l('대조할 두 항목을 선택하세요.', 'Select two facts to compare.')}</p></div>
    <div class="dock-slots">${selected.map((f, i) => `<div class="dock-slot ${f ? 'has-fact' : 'empty'}" id="compareSlot${i + 1}"><span class="slot-tag">${l(`항목 ${i + 1}`, `Fact ${i + 1}`)}</span><span class="slot-label">${f ? esc(text(f.label)) : l('선택 대기', 'Waiting for fact')}</span>${f ? `<button type="button" class="act-slot-clear" data-fact="${f.id}" aria-label="${l('선택 취소', 'Deselect')}">✕</button>` : ''}</div>`).join('')}</div>
    <div class="dock-controls"><button type="button" class="act primary" id="atlasDoCompare" ${g.selectedFacts.length === 2 ? '' : 'disabled'}>${l('대조하기', 'Compare Facts')}</button><button type="button" class="act" id="atlasClearFacts" ${g.selectedFacts.length ? '' : 'disabled'}>${l('선택 초기화', 'Clear Selection')}</button></div>
    ${resultBanner}${discoveriesHTML}${reqActionHTML}
  </section>`;
}
function assessmentHTML(c, v) {
  const hasCrossCheck = c.questions.some((q) => q.id === 'crosscheck');
  const crossCheckNote = !hasCrossCheck ? '' : v.asked.includes('crosscheck')
    ? l('추가 원문 교차 질문 확인됨', 'Case-specific source cross-check completed')
    : l('선택 과제: 추가 교차 질문 가능', 'Optional task: cross-check question available');
  // Only the passenger call can still be outstanding; everything else is debrief feedback.
  const missing = atlas.atlasMissing(), names = { encounter: l('가상 승객 호출', 'Call simulated passenger') };

  let debriefHTML = '';
  if (v.completed) {
    const d = atlas.atlasDebrief();
    const route = v.graph?.investigationPath === 'records_first' ? l('기록 우선', 'Records-first') : l('인터뷰 우선', 'Interview-first');
    const rating = { thorough: l('철저한 검토', 'Thorough'), competent: l('적절한 검토', 'Competent'), incomplete: l('추가 대조 권장', 'Incomplete') }[d?.rating] || l('검토 완료', 'Complete');
    const fbs = d?.feedback?.length ? `<ul class="atlas-debrief-points">${d.feedback.map((fb) => `<li>${esc(text(fb))}</li>`).join('')}</ul>` : '';
    const next = atlas.nextAtlasCaseId();
    const actions = `<div class="modal-actions">${next ? `<button type="button" class="act primary" id="atlasNextCase">${l('다음 사건', 'Next case')} · ${esc(next)}</button>` : `<p role="status">${l('이 국가의 모든 사건을 마쳤습니다.', 'All cases for this country are complete.')}</p>`}${button('atlasRestartCase', l('이 사건 다시 하기', 'Replay this case'))}</div>`;
    debriefHTML = `<div class="atlas-debrief" tabindex="-1"><div class="debrief-head"><h3>${l('연습 결과', 'Debrief')}: ${esc(outcomes()[v.outcome])}</h3><span class="debrief-rating rating-${d?.rating || 'competent'}">${esc(rating)} · ${d?.score ?? ''}</span></div><p class="debrief-route"><strong>${l('경로', 'Route')}:</strong> ${esc(route)}</p><p><strong>${d?.outcomeCorrect ? l('근거 일치', 'Matches evidence') : l('근거 재확인 필요', 'Check evidence')}</strong>${d?.outcomeFeedback ? ` · ${h(d.outcomeFeedback)}` : ''}</p>${d?.outcomeCorrect ? '' : `<p>${l('근거에 맞는 결론', 'Supported outcome')}: ${esc(outcomes()[c.expectedOutcome])}</p>`}<p>${h(c.debrief)}</p>${fbs}<div class="debrief-rationale"><strong>${l('판단 근거', 'Rationale')}:</strong><p>${esc(v.rationale)}</p></div>${actions}</div>`;
  }

  return box(l('검토 메모', 'Review notes'), `<label for="atlasNotes">${l('확인 사실 · 근거 · 다음 행동', 'Facts · evidence · next action')}</label><textarea id="atlasNotes" maxlength="4000" rows="7" ${v.completed ? 'readonly' : ''}>${esc(v.notes)}</textarea><p id="atlasSaveStatus" role="status">${esc(saveLabel())}</p>${button('atlasSaveRetry', l('저장 재시도', 'Retry save'))}`) + box(l('결과 준비', 'Outcome preparation'), `<p>${v.reviewed.length}/${c.documents.length} ${l('자료 검토', 'documents reviewed')} · <span id="atlasTaskCount">${taskCount(c, atlas.atlasTaskState(c, v))}</span> ${l('과업 완료', 'tasks checked')}</p>${crossCheckNote ? `<p class="atlas-muted">${esc(crossCheckNote)}</p>` : ''}${missing.length ? `<p>${l('먼저 할 일', 'First step')}</p><ul>${missing.map((k) => `<li>${names[k]}</li>`).join('')}</ul>` : `<p>${l('가상 결과를 검토할 수 있습니다. 확인하지 않은 자료는 결과 피드백에 반영됩니다.', 'Ready to review a simulated outcome. Anything left unchecked is reflected in the debrief.')}</p>`}${v.completed ? debriefHTML : `<button type="button" class="act primary" id="atlasPrepare">${l('가상 결과 검토', 'Review simulated outcome')}</button>`}<p class="atlas-muted">${l('가상 규칙 · 실제 처분이 아닙니다.', 'Simulation rule · not an actual disposition.')}</p>`);
}
export function renderAtlas() {
  if (state.countryId === 'KR') { focusView(); return; }
  const c = atlas.currentAtlasScenario(), v = atlas.activeAtlasCase(), p = countryPack(state.countryId); if (!c || !v || !p) return;
  const historyOpen = $('.atlas-history')?.open || false;
  const key = focusKey(), scroll = $$('#mainContent > .zone').map((z) => z.scrollTop);
  byId('atlasHeader').innerHTML = `<div><strong>INAD · ${h(p.name)}</strong><span id="atlasCaseHeading" tabindex="-1">${h(p.title)} · ${c.id} · ${h(c.title)}</span></div><nav aria-label="${l('국가별 작업대 메뉴', 'Country workstation menu')}">${button('atlasCountry', l('국가 선택', 'Country selection'))}${button('atlasSettings', l('설정', 'Settings'))}${button('atlasData', l('저장·내보내기', 'Save and export'))}${button('atlasLanguage', getLocale() === 'ko' ? 'English UI' : '한국어 UI')}</nav><div class="atlas-view-switch" role="group" aria-label="${l('작업 초점', 'Workspace focus')}">${button('atlasCounter', l('대면', 'Counter'), 'data-atlas-view="counter"')}${button('atlasSystem', l('전산', 'System'), 'data-atlas-view="system"')}<span>${l('합성 사건 · 법률 판정 미제공', 'Synthetic cases · legal decisions unavailable')}</span></div>`;
  $('.zone-person').innerHTML = personHTML(c, v, p);
  syncAtlasPortrait(c, v.completed || v.encounter?.phase === 'called');
  $('.zone-interview').innerHTML = interviewHTML(c, v);
  const tasks = taskHTML(c, v, p.id === 'NZ' ? l('배정 활동', 'Assigned activities') : l('담당 과업', 'Assigned tasks'));
  const dock = compareDockHTML(c, v);
  $('.zone-evidence').innerHTML = dock + (p.id === 'CA' ? recordsHTML(c, v) + documentsHTML(c, v) + tasks : p.id === 'GB' ? tasks + documentsHTML(c, v) + `<details class="atlas-history"><summary>${l('사건 이력과 기록', 'Case history and records')}</summary>${recordsHTML(c, v)}</details>` : `<div class="atlas-activity-context"><b id="atlasPhasesLabel">${l('현재 신청의 배정 활동', 'Assigned activities in this application')}</b>${phasesHTML(c, v)}</div>` + tasks + recordsHTML(c, v) + documentsHTML(c, v));
  $('.zone-assessment').innerHTML = assessmentHTML(c, v);
  byId('atlasFooter').textContent = `${p.authenticity} · ${p.sources.join(' / ')} · ${l('가상 규칙', 'SIMULATION_RULE')} · ${esc(saveLabel())}`;
  $$('#taskNav button').forEach((b) => { b.textContent = ({ passenger: l('대상', 'Person'), interview: l('인터뷰', 'Interview'), evidence: p.id === 'CA' ? l('기록', 'Records') : p.id === 'GB' ? l('과업', 'Tasks') : l('활동', 'Activities'), assessment: l('검토', 'Review') })[b.dataset.task]; });
  byId('atlasCountry').onclick = () => openCountrySelector(); byId('atlasSettings').onclick = showAtlasSettings; byId('atlasData').onclick = showAtlasData;
  byId('atlasLanguage').onclick = () => setLocale(getLocale() === 'ko' ? 'en' : 'ko');
  $$('[data-atlas-view]').forEach((b) => { b.onclick = () => { atlas.setAtlasView(b.dataset.atlasView); showTask(b.dataset.atlasView === 'counter' ? 'interview' : 'evidence'); }; });
  const replayPassenger = () => {
    const session = atlas.activeAtlasSession();
    const qid = v.asked[v.asked.length - 1];
    const question = [...c.questions, ...(c.investigativeQuestions || [])].find((q) => q.id === qid);
    const line = question?.answer[session.interviewLanguage] || c.opening?.[session.interviewLanguage];
    actAtlasLine(line, session.interviewLanguage);
    readAloud(line, recognitionLang(state.countryId, session.interviewLanguage));
  };
  if (byId('atlasCallPassenger')) byId('atlasCallPassenger').onclick = () => {
    if (atlas.callAtlasPassenger()) {
      atlas.setAtlasView('counter'); showTask('interview');
      bus.emit('sound', { cue: 'call' });
      const session = atlas.activeAtlasSession();
      actAtlasLine(c.opening?.[session.interviewLanguage], session.interviewLanguage);
      readAloud(c.opening?.[session.interviewLanguage], recognitionLang(state.countryId, session.interviewLanguage));
      announceA11y(l('가상 승객을 호출했습니다.', 'Simulated passenger called.'));
    }
  };
  if (byId('atlasHearToggle')) byId('atlasHearToggle').onclick = () => {
    const on = !readAloudOn();
    setReadAloud(on);
    if (!on) stopAtlasActing();
    renderAtlas();
    if (on) replayPassenger();
    byId('atlasHearToggle')?.focus();
  };
  if (byId('atlasHearAgain')) byId('atlasHearAgain').onclick = () => {
    if (!readAloudOn()) { setReadAloud(true); renderAtlas(); }
    replayPassenger();
    byId('atlasHearAgain')?.focus();
  };
  $$('[data-case]').forEach((b) => { b.onclick = () => { atlas.selectAtlasCase(b.dataset.case); byId('atlasCaseHeading').focus(); }; });
  $$('[data-ask]').forEach((b) => { b.onclick = () => { endVoice(); ask.result = null; const r = atlas.submitAtlasUtterance({ questionId: b.dataset.ask }); announceAsk(r); speakResult(r); }; });
  if (byId('atlasAskForm')) {
    byId('atlasAskForm').onsubmit = (e) => { e.preventDefault(); submitAsk({ text: byId('atlasAskInput').value }); };
    byId('atlasAskInput').oninput = (e) => { ask.draft = e.target.value; ask.heardLive = false; };
    $$('[data-ask-choice]').forEach((b) => { b.onclick = () => { ask.draft = ''; submitAsk({ questionId: b.dataset.askChoice }); }; });
    if (byId('atlasAskMic')) byId('atlasAskMic').onclick = () => {
      const session = atlas.activeAtlasSession();
      ask.result = null; ask.note = '';
      toggleVoice(recognitionLang(state.countryId, session.interviewLanguage), {
        // Interim text goes straight into the box; nothing is submitted on the player's behalf.
        onText: (t) => { ask.draft = t; ask.heardLive = true; const i = byId('atlasAskInput'); if (i) i.value = t; },
        onStarted: () => { ask.note = l('듣는 중입니다. 말하기를 다시 누르면 멈춥니다.', 'Listening. Press Speak again to stop.'); announceA11y(ask.note); renderAtlas(); byId('atlasAskMic')?.focus(); },
        onDone: (t) => {
          ask.note = ''; ask.heardLive = false;
          if (t) { ask.draft = t; ask.note = l('인식된 문장을 확인·수정한 뒤 [질문]을 누르세요.', 'Check or correct the recognised text, then press Ask.'); announceA11y(ask.note); }
          renderAtlas(); byId(t ? 'atlasAskInput' : 'atlasAskMic')?.focus();
        },
        onStatus: (msg) => { ask.note = msg; announceA11y(msg); renderAtlas(); }
      });
    };
    if (byId('atlasAskCancel')) byId('atlasAskCancel').onclick = () => { ask.result = null; renderAtlas(); byId('atlasAskInput')?.focus(); };
  }
  $$('[data-doc]').forEach((b) => { b.onclick = () => { atlas.atlasAction('document', b.dataset.doc); showTask('evidence'); }; });
  $$('[data-record]').forEach((b) => { b.onclick = () => atlas.atlasAction('record', b.dataset.record); });
  $$('[data-fact]').forEach((b) => { b.onclick = () => { atlas.atlasAction('selectFact', b.dataset.fact); announceA11y(l('대조 항목 선택', 'Fact selected')); }; });
  if (byId('atlasDoCompare')) byId('atlasDoCompare').onclick = () => { const res = atlas.atlasCompare(); if (res.ok) announceA11y(l('대조 완료', 'Comparison complete')); };
  if (byId('atlasClearFacts')) byId('atlasClearFacts').onclick = () => { atlas.atlasAction('clearFacts'); announceA11y(l('초기화', 'Cleared')); };
  $$('[data-request]').forEach((b) => { b.onclick = () => { if (atlas.atlasAction('requestEvidence', b.dataset.request)) announceA11y(l('보완 요청을 기록했습니다.', 'Request recorded.')); }; });
  if (byId('atlasNextCase')) byId('atlasNextCase').onclick = () => { if (atlas.startNextAtlasCase()) { showTask('passenger'); byId('atlasCaseHeading')?.focus(); } };
  if (byId('atlasRestartCase')) byId('atlasRestartCase').onclick = confirmRestart;
  byId('atlasSearchForm').onsubmit = (e) => { e.preventDefault(); atlas.atlasAction('search', byId('atlasSearch').value); };
  byId('atlasSearch').oninput = (e) => { const value = e.target.value; atlas.atlasAction('search', value); byId('atlasSearch').focus(); byId('atlasSearch').setSelectionRange(value.length, value.length); };
  byId('atlasResetSearch').onclick = () => atlas.atlasAction('search', '');
  const d = c.documents.find((x) => x.id === v.selectedDoc);
  byId('atlasPrevPage').onclick = () => atlas.atlasAction('page', v.pages[d.id] - 1); byId('atlasNextPage').onclick = () => atlas.atlasAction('page', v.pages[d.id] + 1);
  byId('atlasZoom').onchange = (e) => atlas.atlasAction('zoom', Number(e.target.value));
  byId('atlasNotes').oninput = (e) => { atlas.atlasAction('notes', e.target.value); byId('atlasSaveStatus').textContent = saveLabel(); refreshTasks(); };
  byId('atlasSaveRetry').onclick = () => { atlas.persistAtlas(); renderAtlas(); };
  if (byId('atlasPrepare')) byId('atlasPrepare').onclick = prepareOutcome;
  if ($('.atlas-history')) $('.atlas-history').open = historyOpen;
  focusView(); $$('#mainContent > .zone').forEach((z, i) => { z.scrollTop = scroll[i]; }); restoreFocus(key);
}
function showAtlasSettings() {
  endVoice();
  callbacks.settings();
  $$('.settings-section').slice(1).forEach((section) => section.remove());
  $('[data-pref-toggle="shortcutHints"]')?.closest('.setting-row')?.remove();
  // Voice consent can be changed or withdrawn here as well as in the Korean interview settings.
  const section = $('.settings-section');
  if (section) {
    section.insertAdjacentHTML('beforeend', `<div class="setting-row" data-i18n-control><div class="setting-copy"><b>${l('음성 질문', 'Voice questions')}</b><span id="atlasVoiceSetting">${esc(voiceSettingLabel())}</span></div><button type="button" class="act" id="atlasVoiceSettings">${l('변경', 'Change')}</button></div>`);
    byId('atlasVoiceSettings').onclick = () => showVoiceSettings(() => announceA11y(`${l('음성 질문', 'Voice questions')}: ${voiceSettingLabel()}`));
    // Read-aloud: the same shared preference as the Korean "hear answers aloud" switch.
    const tts = () => `<div class="setting-row" id="atlasTtsRow" data-i18n-control><div class="setting-copy"><b id="atlasTtsLabel">${l('음성으로 답변 듣기', 'Hear answers aloud')}</b><span id="atlasTtsDesc">${readAloudAvailable() ? l('승객의 답변과 첫 진술을 기기 음성으로 읽어 줍니다. 자막과 기록은 항상 표시됩니다.', 'Reads the passenger\'s answers and opening statement with the device voice. Captions and the transcript are always shown.') : l('이 브라우저는 음성 합성을 지원하지 않습니다.', 'This browser does not support speech synthesis.')}</span></div><button class="setting-toggle" type="button" role="switch" id="atlasTtsToggle" aria-checked="${readAloudOn()}" aria-labelledby="atlasTtsLabel" aria-describedby="atlasTtsDesc"${readAloudAvailable() ? '' : ' disabled'}><span aria-hidden="true">${readAloudOn() ? l('사용 중', 'On') : l('사용 안 함', 'Off')}</span></button></div>`;
    section.insertAdjacentHTML('beforeend', tts());
    const bindTts = () => { byId('atlasTtsToggle').onclick = () => { setReadAloud(!readAloudOn()); byId('atlasTtsRow').outerHTML = tts(); bindTts(); byId('atlasTtsToggle').focus(); }; };
    bindTts();
  }
}
function showAtlasData() {
  endVoice();
  const p = countryPack(state.countryId);
  showModal(l('저장 데이터', 'Save data'), `<div data-i18n-control><h3>${h(p.name)} · ${l('절차 연습', 'Procedural practice')}</h3><p>${esc(saveLabel())}</p><p>${l('한국 기록과 국가별 연습을 함께 보관합니다. 해외 결과는 가상 규칙입니다.', 'Korean records and country exercises are stored together. Overseas outcomes are simulation rules.')}</p><div class="modal-actions">${button('atlasExportStored', l('저장된 기록 내보내기', 'Export stored'))}${button('atlasExportDraft', l('현재 입력 사본 내보내기', 'Export draft'))}${button('atlasImport', l('저장 파일 가져오기', 'Import save'))}</div></div>`);
  byId('atlasExportStored').onclick = exportSave;
  byId('atlasExportDraft').onclick = () => {
    const payload = collectPayload(); payload[atlas.ATLAS_KEY] = JSON.stringify(atlas.atlasSnapshot()); payload[atlas.COUNTRY_KEY] = state.countryId;
    downloadBlob('INAD_atlas_current_input.json', JSON.stringify(makeBundle(payload), null, 2));
  };
  byId('atlasImport').onclick = () => { ensureImportInput(); byId('sysImportFile').click(); };
}
function prepareOutcome() {
  endVoice();
  const missing = atlas.atlasMissing();
  if (missing.length) { renderAtlas(); announceA11y(l('먼저 가상 승객을 호출하세요.', 'Call the simulated passenger first.')); return; }
  const c = atlas.currentAtlasScenario(), v = atlas.activeAtlasCase();
  showModal(l('가상 결과 확인', 'Confirm simulated outcome'), `<div data-i18n-control><p>${esc(c.name)} · ${c.id}</p><p>${l('연습 기록을 완료합니다. 실제 법적 처분은 발생하지 않습니다.', 'Complete the exercise record. No legal disposition is made.')}</p><label for="atlasOutcome">${l('가상 결과', 'Simulated outcome')}</label><select id="atlasOutcome"><option value="">${l('결론을 선택하세요', 'Choose an outcome')}</option>${Object.entries(outcomes()).map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')}</select><label for="atlasRationale">${l('판단 근거와 남은 사항', 'Rationale and unresolved points')}</label><textarea id="atlasRationale" rows="5" maxlength="4000">${esc(v.notes)}</textarea><p id="atlasOutcomeError" role="alert"></p><div class="modal-actions">${button('atlasOutcomeCancel', l('취소', 'Cancel'), 'data-autofocus')}<button type="button" class="act primary" id="atlasConfirmOutcome">${l('연습 기록 완료', 'Complete exercise record')}</button></div></div>`);
  byId('atlasOutcomeCancel').onclick = closeModal;
  byId('atlasConfirmOutcome').onclick = () => { if (atlas.completeAtlas(byId('atlasOutcome').value, byId('atlasRationale').value)) { closeModal(); showTask('assessment'); $('.atlas-debrief')?.setAttribute('tabindex', '-1'); $('.atlas-debrief')?.focus(); } else byId('atlasOutcomeError').textContent = l('결론을 고르세요. 근거는 선택 사항이며, 적으면 평가에 반영됩니다.', 'Choose an outcome. A rationale is optional and is reflected in the rating.'); };
}
function confirmRestart() {
  endVoice();
  const c = atlas.currentAtlasScenario();
  showModal(l('사건 다시 하기', 'Replay case'), `<div data-i18n-control><p>${esc(c.id)} · ${h(c.title)}</p><p>${l('이 사건의 이전 시도와 결과를 지우고 처음부터 다시 시작합니다. 다른 사건과 국가는 바뀌지 않습니다.', 'This clears the previous attempt and result for this case only. Other cases and countries are unchanged.')}</p><div class="modal-actions">${button('atlasRestartCancel', l('취소', 'Cancel'), 'data-autofocus')}<button type="button" class="act danger" id="atlasRestartConfirm">${l('지우고 다시 시작', 'Clear and replay')}</button></div></div>`);
  byId('atlasRestartCancel').onclick = closeModal;
  byId('atlasRestartConfirm').onclick = () => { atlas.restartAtlasCase(c.id); closeModal(); showTask('passenger'); byId('atlasCaseHeading')?.focus(); };
}
export function initAtlas(handlers) {
  callbacks = handlers;
  const header = document.createElement('header'); header.id = 'atlasHeader'; header.className = 'atlas-header'; header.hidden = true; header.setAttribute('data-i18n-control', ''); byId('app').prepend(header);
  const foot = document.createElement('footer'); foot.id = 'atlasFooter'; foot.className = 'atlas-footer'; foot.hidden = true; foot.setAttribute('data-i18n-control', ''); byId('app').append(foot);
  const start = document.createElement('button'); start.type = 'button'; start.id = 'atlasStartCountry'; start.className = 'start-settings atlas-country-entry'; start.textContent = l('국가 선택 · 한국 / 캐나다 / 영국 / 뉴질랜드', 'Choose country · South Korea / Canada / UK / New Zealand'); start.onclick = () => openCountrySelector(); byId('startCountryMount').append(start); // the Korean path leads; other countries are one disclosure away
  const menu = document.createElement('button'); menu.type = 'button'; menu.id = 'atlasMenuCountry'; menu.className = 'iconbtn'; menu.setAttribute('role', 'menuitem'); menu.textContent = l('국가 선택 · 대한민국', 'Country selection · South Korea'); menu.onclick = () => openCountrySelector(); byId('moreMenu').append(menu);
  for (const [view, label] of [['counter', l('대면 초점', 'Counter focus')], ['system', l('전산 초점', 'System focus')]]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'iconbtn'; b.setAttribute('role', 'menuitem'); b.dataset.atlasView = view; b.textContent = label; b.onclick = () => { atlas.setAtlasView(view); showTask(view === 'counter' ? 'interview' : 'evidence'); }; byId('moreMenu').append(b); }
  bus.on('atlas:changed', renderAtlas);
  document.addEventListener('visibilitychange', () => { if (document.hidden) endVoice(); });
  // The storage event fires in other same-origin tabs, not in the writing tab.
  // Warn before a stale tab attempts to save; the engine also compares bytes on write.
  window.addEventListener('storage', (event) => {
    if (event.key !== atlas.ATLAS_KEY && event.key !== null) return;
    const changed = atlas.noteAtlasExternalWrite(event.key === null ? null : event.newValue);
    if (changed && state.countryId !== 'KR') announceA11y(l('다른 탭의 최신 저장이 감지되었습니다. 현재 입력을 별도 사본으로 내보내세요.', 'A newer save was detected in another tab. Export your current input separately.'));
  });
  document.addEventListener('inad:localechange', () => { if (state.countryId !== 'KR') renderAtlas(); });
  // Saved overseas progress can only be validated against its case library, so the
  // libraries load (as separate chunks) before the save is read. Korean play is not blocked.
  // A country can only be entered once the saved state has been read (otherwise a quick
  // choice at boot would persist an empty session over the stored one).
  restored = (needsLibraries() ? loadAtlasLibraries() : Promise.resolve()).then(restoreAtlas, restoreAtlas);
}
// A Korean-only player has no overseas save to validate, so no case library is fetched at boot.
function needsLibraries() { const c = storeGetRaw(atlas.COUNTRY_KEY); return storeGetRaw(atlas.ATLAS_KEY) !== null || (c !== null && c !== 'KR'); }
function restoreAtlas() {
  const selected = atlas.loadAtlas();
  if (!countryPack(selected)) { openCountrySelector(l('저장된 국가를 지원하지 않습니다. 기존 데이터를 보존했습니다. 국가를 직접 선택하세요.', 'The saved country is unsupported. Existing data is preserved. Choose a country explicitly.')); return; }
  if (selected !== 'KR') { atlas.selectCountry(selected); mountCountry(); renderAtlas(); showTask('evidence'); }
  else { document.body.dataset.country = 'KR'; delete document.body.dataset.atlas; }
}
