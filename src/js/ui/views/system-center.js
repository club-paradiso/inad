// System & data management: release/legal baseline, save export/import, reset, diagnostics.
import { byId, esc } from '../dom.js';
import { amendmentStatus } from '../../engines/legal-baseline-status.js';
import { showModal, closeModal } from '../modals.js';
import { session } from '../../state.js';
import { RELEASE, makeBundle, validateBundle, bundleSummary, applyBundle, resetData, META_KEY, loadProgressSave, saveWarning } from '../../engines/save-engine.js';
// Overseas progress in a bundle is validated against its case library (loaded on demand).
import { loadAtlasLibraries } from '../../../data/atlas-scenarios.js';
import { parseJSON, storageWritable, storeGetRaw } from '../../services/storage.js';
import { runDiagnostics, diagnosticText, downloadBlob } from '../../services/diagnostics.js';
import { analyticsSnapshot, resetAnalytics } from '../../services/analytics.js';
import { toast } from '../toast.js';

export function showAnalyticsModal() {
  const snap = analyticsSnapshot();
  const t = snap.totals, r = snap.rates;
  const en = document.documentElement.lang === 'en';
  const tr = (ko, english) => en ? english : ko;
  const percent = (value) => value == null ? '—' : value + '%';
  const fact = (label, value) => `<div class="sys-fact"><span>${label}</span><b>${value}</b></div>`;
  showModal(tr('이 기기의 플레이 통계', 'Play statistics on this device'), `
    <div class="sys-shell">
      <div class="sys-card">
        <h3>${tr('세션 및 사건 처리 통계', 'Sessions and cases')}</h3>
        <div class="sys-facts">
          ${fact(tr('근무 완료 / 시작', 'Sessions completed / started'), t.sessionsCompleted + ' / ' + t.sessionsStarted)}
          ${fact(tr('사건 완료 / 시작', 'Cases completed / started'), t.casesCompleted + ' / ' + t.casesStarted)}
          ${fact(tr('대화 횟수', 'Interview turns'), t.questionsAsked)}
          ${fact(tr('대조한 횟수', 'Comparisons'), t.statementLocksAttempted)}
        </div>
      </div>
      <div class="sys-card">
        <h3>${tr('진술 대조 결과', 'Comparison outcomes')}</h3>
        <div class="sys-facts">
          ${fact(tr('일치', 'Consistent'), t.outcomes.consistent)}
          ${fact(tr('충돌', 'Conflict'), t.outcomes.conflict)}
          ${fact(tr('추가 확인 필요', 'More evidence needed'), t.outcomes.discrepancy)}
          ${fact(tr('관련 없음', 'Unrelated'), t.outcomes.unrelated)}
          ${fact(tr('평가 규칙 없음', 'No rule'), t.outcomes.unassessed)}
          ${fact(tr('유효하지 않은 선택', 'Invalid selection'), t.outcomes.invalid)}
        </div>
      </div>
      <div class="sys-card">
        <h3>${tr('질문 입력 방식 분포', 'Interview input distribution')}</h3>
        <div class="sys-facts">
          ${fact(tr('추천 질문', 'Suggestion'), percent(r.inputDistribution.suggestion))}
          ${fact(tr('목록 선택', 'List'), percent(r.inputDistribution.list))}
          ${fact(tr('직접 입력', 'Typed'), percent(r.inputDistribution.text))}
          ${fact(tr('음성 입력', 'Voice'), percent(r.inputDistribution.voice))}
          ${fact(tr('후보 선택', 'Clarification'), percent(r.inputDistribution.clarify))}
        </div>
      </div>
      <div class="sys-card">
        <p class="modal-note">${tr('한국 모드에서 집계한 횟수만 이 브라우저에 저장합니다. 입력 문장과 음성은 통계에 남기지 않습니다.', 'Only counts from Korea mode are stored in this browser. Statistics exclude utterances and audio.')}</p>
        <div class="sys-inline-actions">
          <button type="button" id="sysResetAnalytics" class="danger">${tr('통계 초기화', 'Reset statistics')}</button>
        </div>
      </div>
    </div>
  `, { size: 'wide' });
  byId('sysResetAnalytics').onclick = () => { toast(resetAnalytics() ? tr('플레이 통계를 초기화했습니다.', 'Statistics reset.') : tr('이 기기에 초기화를 저장하지 못했습니다.', 'Could not save the reset on this device.')); closeModal(); };
}

export function exportSave() { const b = makeBundle(); const stamp = new Date().toISOString().replace(/[:.]/g, '-'); downloadBlob(`INAD_save_v${RELEASE.version}_${stamp}.json`, JSON.stringify(b, null, 2)); toast('INAD 저장 데이터를 내보냈습니다.'); }
export function importFile(file) {
  const r = new FileReader(); r.onload = async () => { await loadAtlasLibraries().catch(() => null); let b; try { b = JSON.parse(String(r.result || '')); } catch (e) { showModal('저장 데이터 불러오기', '<p class="modal-note">JSON 파일을 읽을 수 없습니다.</p>'); return; } const v = validateBundle(b); if (!v.ok) { showModal('저장 데이터 불러오기', `<p class="modal-note">${esc(v.msg)}</p>`); return; } const sm = bundleSummary(b);
    showModal('저장 데이터 불러오기', `<div class="sys-import-preview"><p class="modal-note">이 파일의 INAD 기록·진행도·설정을 현재 브라우저 데이터와 <b>교체</b>합니다. 먼저 내보내기로 백업하는 것을 권장합니다.</p><div class="sys-import-kpis"><div><span>원본 버전</span><b>v${esc(sm.source)}</b></div><div><span>완료 근무</span><b>${esc(sm.sessions)}</b></div><div><span>이어할 진행</span><b>${esc(sm.processed)}/36</b></div></div><p class="modal-note">저장일 ${esc(sm.date)} · 캠페인 ${esc(sm.campaign)}</p><div class="sys-inline-actions"><button type="button" id="sysConfirmImport">현재 데이터 교체</button><button type="button" id="sysCancelImport">취소</button></div></div>`);
    byId('sysConfirmImport').onclick = () => { const a = applyBundle(b); if (!a.ok) showModal('불러오기 실패', `<p class="modal-note">${esc(a.msg)}</p>`); else setTimeout(() => location.reload(), 120); }; byId('sysCancelImport').onclick = closeModal; };
  r.readAsText(file);
}
export function ensureImportInput() { if (byId('sysImportFile')) return; const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.id = 'sysImportFile'; f.hidden = true; f.setAttribute('aria-label', '저장 데이터 파일 선택'); f.addEventListener('change', () => { const file = f.files?.[0]; if (file) importFile(file); f.value = ''; }); document.body.appendChild(f); }
export function showDiagnostics() { const c = runDiagnostics(), pass = c.filter((x) => x.status === 'pass').length, warn = c.filter((x) => x.status === 'warn').length, fail = c.filter((x) => x.status === 'fail').length, cls = fail ? 'bad' : warn ? 'warn' : ''; showModal('시스템 진단', `<div class="sys-card"><div class="sys-diag-summary"><div class="sys-diag-score ${cls}">${pass}/${c.length}</div><div><h3>내장 무결성 검사</h3><p>PASS ${pass} · WARN ${warn} · FAIL ${fail}</p></div></div><div class="sys-check-list">${c.map((x) => `<div class="sys-check ${x.status}"><i>${x.status === 'pass' ? '✓' : x.status === 'warn' ? '!' : '×'}</i><b>${esc(x.name)}</b><span>${esc(x.detail)}</span></div>`).join('')}</div><div class="sys-inline-actions"><button type="button" id="sysDiagRefresh">다시 검사</button><button type="button" id="sysDiagExport">진단 보고서 저장</button></div></div>`, { size: 'wide' }); byId('sysDiagRefresh').onclick = showDiagnostics; byId('sysDiagExport').onclick = () => downloadBlob(`INAD_diagnostics_v${RELEASE.version}.txt`, diagnosticText(), 'text/plain;charset=utf-8'); }
function lawRows() { return RELEASE.laws.map((x) => `<div class="sys-law-row"><b>${esc(x.name)}</b><span>시행 ${esc(x.effective)}</span><span>법령ID ${esc(x.lawId)}</span></div>`).join(''); }
export function showSystemCenter() {
  const progress = loadProgressSave(), meta = parseJSON(storeGetRaw(META_KEY));
  showModal('시스템·데이터 관리', `<div class="sys-shell"><div class="sys-release-head"><div class="sys-card"><div class="sys-version">INAD v${RELEASE.version}</div><h3>게임 정보</h3><p>정규 근무는 승객 처리 후 이 브라우저에 저장됩니다. 새로고침하면 진행 중인 심사는 처음부터 다시 시작합니다.</p><div class="sys-release-meta"><span class="sys-meta-chip">법령 기준 ${RELEASE.legalBaseline}</span><span class="sys-meta-chip">DATA v${RELEASE.dataVersion}</span><span class="sys-meta-chip">SAVE SCHEMA v${RELEASE.saveSchema}</span></div></div><div class="sys-card"><h3>현재 데이터</h3><div class="sys-facts"><div class="sys-fact"><span>완료 근무</span><b>${esc(Array.isArray(meta?.sessions) ? meta.sessions.length : 0)}</b></div><div class="sys-fact"><span>체크포인트</span><b>${progress ? `${esc(Math.min(progress.nextIndex || 0, 36))}/36` : '없음'}</b></div><div class="sys-fact"><span>SESSION</span><b>${session.seed || '-'}</b></div><div class="sys-fact"><span>저장소</span><b>${storageWritable() && !saveWarning() ? '정상' : '제한됨'}</b></div></div></div></div><div class="sys-card"><h3>법령·데이터 기준</h3><p>아래는 게임 로직 검증에 사용한 기준입니다. 기준일 이후 실제 법령 또는 공개 입국기준이 바뀔 수 있으므로 현실 업무에 이 게임만 사용해서는 안 됩니다.</p><div class="sys-law-table">${lawRows()}</div>${amendmentStatus().map((x) => `<div class="sys-law-warning"><b>${x.inForce ? '기준일 이후 시행된 개정' : '시행예정 개정'} · ${esc(x.law)} ${esc(x.effective)}</b><br>${esc(x.note)}</div>`).join('')}</div><div class="sys-card"><h3>저장 데이터 관리</h3><p>내보내기 파일에는 근무기록·경력·체크포인트·캠페인·해외 연습 메모와 설정이 포함됩니다. 여행객 이미지와 게임 소스는 포함되지 않습니다.</p><div class="sys-data-actions"><button type="button" id="sysExport">저장 데이터 내보내기</button><button type="button" id="sysImport">저장 데이터 불러오기</button><button type="button" id="sysAnalyticsBtn">플레이 통계 확인</button><button type="button" class="danger" id="sysReset">데이터 초기화</button></div></div><div class="sys-card"><h3>릴리스 진단</h3><p>여행객 데이터, 사건 참조, 외부 에셋, 저장소, DOM, 런타임 오류 등을 현재 브라우저에서 검사합니다.</p><div class="sys-inline-actions"><button type="button" id="sysRunDiag">시스템 진단 실행</button><button type="button" id="sysExportDiag">진단 보고서 바로 저장</button></div></div></div>`, { size: 'wide' });
  byId('sysExport').onclick = exportSave; byId('sysImport').onclick = () => byId('sysImportFile')?.click(); byId('sysAnalyticsBtn').onclick = showAnalyticsModal; byId('sysReset').onclick = showResetOptions; byId('sysRunDiag').onclick = showDiagnostics; byId('sysExportDiag').onclick = () => downloadBlob(`INAD_diagnostics_v${RELEASE.version}.txt`, diagnosticText(), 'text/plain;charset=utf-8');
}
export function showResetOptions() { showModal('데이터 초기화', `<div class="sys-card"><h3>초기화 범위 선택</h3><p>초기화 전 저장 데이터 내보내기를 권장합니다. 선택 후 다시 한 번 확인합니다.</p><div class="sys-data-actions"><button type="button" id="sysResetProgress">현재 근무 체크포인트</button><button type="button" id="sysResetCareer">근무기록·경력·캠페인</button><button type="button" class="danger" id="sysResetAll">INAD 데이터 전체</button></div></div>`); byId('sysResetProgress').onclick = () => confirmReset('progress'); byId('sysResetCareer').onclick = () => confirmReset('career'); byId('sysResetAll').onclick = () => confirmReset('all'); }
export function confirmReset(mode) { const names = { progress: '현재 근무 체크포인트', career: '근무기록·경력·캠페인', all: '모든 INAD 기록·설정' }; showModal('초기화 확인', `<p class="modal-note"><b>${names[mode]}</b>을 삭제합니다. 이 작업은 되돌릴 수 없습니다.</p><button type="button" class="act danger block" id="sysConfirmReset"><strong>삭제하고 새로고침</strong></button>`); byId('sysConfirmReset').onclick = () => { if (!resetData(mode)) return toast('초기화를 완료하지 못했습니다. 저장소와 다른 탭을 확인하세요.'); setTimeout(() => location.reload(), 120); }; }
