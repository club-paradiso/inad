// Case debrief (v10, pure). Built only after a case has ended (finishCase), from the deterministic record:
// the case data, what the examiner performed, which clues were found, and the decision. It explains why the
// decision followed from the evidence and what an examiner could have looked at; it never changes a score.
import { refusalReason, caseLawRef, missingRequirements, describeAction } from './legal-engine.js';

export { describeAction };

export function decisiveBasis(c) {
  const r = c.resolution || {};
  if (r.type === 'REFUSE' && r.reason) { const rr = refusalReason(r.reason); if (rr) return { code: rr[0], label: rr[1], law: rr[2] }; }
  if (r.type === 'CLEAR') return { code: null, label: `입국요건 확인 · ${c.basis || ''}`.trim(), law: '출입국관리법 제12조제3항' };
  return { code: null, label: r.type || '-', law: caseLawRef(c) };
}

// record: { performed, discoveredClues:Set|Array, asked:Set|Array, mistakes:[{msg}], label, interview }
export function buildDebrief(c, record) {
  const performed = record.performed || []; const done = new Set(performed);
  const found = new Set(record.discoveredClues || []); const asked = new Set(record.asked || []);
  const clues = c.clues || [];
  const evidenceFound = clues.filter((x) => found.has(x.id)).map((x) => ({ title: x.title, text: x.text, kind: x.kind, key: !!x.key, via: describeAction(x.trigger, c) }));
  const evidenceMissed = clues.filter((x) => x.key && !found.has(x.id)).map((x) => ({ title: x.title, text: x.text, kind: x.kind, via: describeAction(x.trigger, c) }));
  const required = c.required || [];
  const outstanding = new Set(missingRequirements(c, performed));
  const keyTriggers = new Set(clues.filter((x) => x.key).map((x) => x.trigger));
  const meaningful = (c.questions || []).filter((q) => asked.has(q.id) && (required.includes('QUESTION_' + q.id) || keyTriggers.has('QUESTION_' + q.id))).map((q) => q.q);
  const missedQuestions = (c.questions || []).filter((q) => !asked.has(q.id) && outstanding.has('QUESTION_' + q.id)).map((q) => ({ q: q.q, gated: (q.requires || []).filter((r) => !done.has(r)).map((r) => describeAction(r, c)) }));
  const steps = required.filter((x) => !x.startsWith('QUESTION_'));
  const procedure = { done: steps.filter((x) => done.has(x)).map((x) => describeAction(x, c)), missing: steps.filter((x) => outstanding.has(x)).map((x) => describeAction(x, c)) };
  const mistakes = record.mistakes || [];
  const offTrack = mistakes.map((m) => m.msg || String(m));
  // A case only ends on a decision the engine accepted, so earlier rejected attempts (a wrong refusal
  // ground, a premature clearance) are history, not the verdict. Thin-review advisories describe the
  // final decision itself. Older records carry no kind: classify them by their advisory wording.
  const isThin = (m) => (m && m.kind === 'thin') || /^확인이 부족한 상태에서/.test(m?.msg || String(m));
  const thinNotes = mistakes.filter(isThin).map((m) => m.msg || String(m));
  const attempts = mistakes.filter((m) => !isThin(m)).map((m) => m.msg || String(m));
  const basis = decisiveBasis(c);
  const validity = record.trace?.pairs?.find(p => p.validity)?.validity;
  const keyTotal = clues.filter((x) => x.key).length, keyFound = clues.filter((x) => x.key && found.has(x.id)).length;
  // Core summary (P2-2): the few lines a player reads first — the decision, its basis, the key
  // evidence balance and the single most important miss. Everything else stays in the detail
  // sections below; the core never introduces facts the detail does not contain.
  const core = {
    decision: record.label || '-', basisLabel: basis.label, basisLaw: basis.law,
    keyFound, keyTotal,
    missedKey: evidenceMissed.slice(0, 2).map((x) => x.title),
    procedureMissing: procedure.missing.length,
    mistakes: offTrack.length,
    attempts: attempts.length,
    headline: thinNotes.length ? thinNotes[0]
      : attempts.length ? `최종 판단은 확인된 사실과 맞습니다. 다만 결정 전에 받아들여지지 않은 시도가 ${attempts.length}회 있었습니다: ${attempts[0]}`
      : missedQuestions.length ? `다음에는 이 질문도 검토하세요. “${missedQuestions[0].q}”`
      : procedure.missing.length ? `판단은 근거와 맞지만 확인 절차 ${procedure.missing.length}건이 남았습니다.`
      : validity === 'verified' ? '조회로 현재 유효한 등록 상태를 확인했습니다. 진술과 등록증의 만료일이 왜 다른지는 알 수 없습니다.'
      : validity === 'pending' ? '진술과 등록증의 만료일이 다릅니다. 입국자격을 조회하면 현재 유효한지 확인할 수 있습니다.'
      : done.has('LOCK_guests') && done.has('QUESTION_friend') && done.has('LOOKUP_pnr') && c.id === 'ICN-S2-006' ? '바우처의 투숙객 두 이름이 승객의 설명과 맞았습니다. 함께 오가는 일정은 항공 예약에서 따로 확인했습니다.'
      : evidenceMissed.length ? '판단에 필요한 확인을 마쳤습니다. 추가로 살펴볼 자료는 아래에 정리했습니다.'
      : '확인된 사실과 법적 근거에 맞는 판단입니다.'
  };
  return {
    core, trace: record.trace,
    decision: record.label || '-', basis,
    evidence: { found: evidenceFound, missed: evidenceMissed },
    questions: { meaningful, missed: missedQuestions, total: asked.size },
    procedure, offTrack, attempts,
    lesson: c.note || '',
    interview: record.interview || null
  };
}
