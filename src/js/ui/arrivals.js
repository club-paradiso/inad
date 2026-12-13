// Loaded on request. Only the public opening and the passenger's booth portrait
// are passed in. Route titles never depend on disposition or undisclosed facts.
import { album, addPage } from '../engines/album.js';
const pair = (ko, en, ...ids) => ({ ko, en, ids });
const episode = (id, ko, en, a, b) => ({ id, ko, en, paths: [a,b] });
export const episodes = [
  episode('ICN-S2-006','두 사람의 방','Room for two',pair('숙소에 누가 머무를까?', 'Who is staying?', 'guests'),pair('누구와 이동할까?', 'Who is travelling together?', 'companion')),
  episode('ICN-S1-003','집으로 가는 길','The way home',pair('체류 기간은 언제까지일까?', 'When does the stay expire?', 'expiry'),pair('어디에 거주할까?', 'Where is home?', 'address')),
  episode('ICN-S1-001','사흘의 일정','Three days',pair('이번 방문의 목적은?', 'Why this trip?', 'conference'),pair('돌아가는 일정은?', 'What is the return plan?', 'flight','ticket')),
  episode('ICN-S1-002','서울에서의 약속','Meeting in Seoul',pair('어디서 묵을까?', 'Where will they stay?', 'hotel'),pair('언제 떠날까?', 'When will they leave?', 'flight')),
  episode('ICN-S1-004','계약이 시작되기 전','Before the contract',pair('여행 서류는 서로 연결될까?', 'Do the documents belong together?', 'number'),pair('어느 나라에서 쓸 수 있을까?', 'Where is it valid?', 'approval','card')),
  episode('ICN-S2-008','두 도시 사이','Between two cities',pair('누구를 만나러 왔을까?', 'Who is hosting?', 'company'),pair('방문 중 할 일은?', 'What work is planned?', 'purpose')),
  episode('ICN-S2-007','친구의 초대','An invitation',pair('숙소는 확인할 수 있을까?', 'Can the stay be verified?', 'hotel'),pair('여행 중 어떤 일을 할까?', 'What activities are planned?', 'work','offer')),
  episode('ICN-S2-005','한 달의 여행','One month',pair('연락 상대는 누구일까?', 'Who is the contact?', 'phone','contact'),pair('귀국 계획은 구체적일까?', 'Is the return plan settled?', 'ticket','funds')),
  episode('ICN-S3-012','다시 온 주말','Another weekend',pair('지난 방문은 언제였을까?', 'When was the last visit?', 'elapsed'),pair('출국한 날짜는?', 'When did they leave?', 'departure')),
  episode('ICN-S3-011','사촌을 만나러','Visiting family',pair('본인의 의사는?', 'What does the traveler say?', 'response'),pair('예외에 해당할까?', 'Does an exception apply?', 'exemption')),
  episode('ICN-S3-009','탑승객의 이름','A name on the manifest',pair('이름은 어떻게 기재돼 있을까?', 'How is the name recorded?', 'name'),pair('소지자를 확인할 수 있을까?', 'Can we confirm the holder?', 'identity','exam')),
  episode('ICN-S3-010','도착한 다음','After arrival',pair('앞으로의 계획은?', 'What comes next?', 'plan'),pair('두 설명은 같은 쟁점일까?', 'Do both statements address the same issue?', 'scope'))
];
// Optional leads describe a method, never the passenger's answers or a disposition.
// Only shown after a run. One entry per case and focus, in the order in episodes.
export const leads = [
  [['예약 명의와 투숙객을 구분해 물은 뒤 호텔 확인서의 투숙객란을 살펴보세요.', 'Ask who is staying, then check the hotel guest list.'],['동행인에 대한 답과 항공예약의 동반자 항목을 대조하세요.', 'Compare the companion’s name with the joint flight booking.']],
  [['만료일을 물어보고 등록증에 적힌 날짜를 짚어 보세요.', 'Ask about expiry and check the date on the residence card.'],['주소를 물은 뒤 연락처를 조회하고 등록증의 체류지와 대조하세요.', 'Ask for the address, check the contact record, then compare with the residence card.']],
  [['방문 목적에 대한 답과 입국신고서의 목적란을 비교하세요.', 'Check the stated purpose against the arrival declaration.'],['귀국편을 물어본 뒤 항공예약을 조회하고 편명을 대조하세요.', 'Ask about the flight home, run the airline check and compare flight numbers.']],
  [['숙소에 관해 물어보고 연락처를 조회한 뒤 호텔 확인서의 명의와 대조하세요.', 'Ask about lodging, check the contact record and compare the name on the booking.'],['항공예약을 조회하고 출국편에 대한 답과 예약 편명을 짚어 보세요.', 'Check airline records and compare the stated departure flight number.']],
  [['카드 설명을 듣고 카드에 적힌 여권번호와 대조하세요.', 'Compare the account of the card with its passport number.'],['카드에 관해 물은 뒤 승인국 항목과 대조하세요.', 'Ask about the card and check the list of approved economies.']],
  [['회사에 대한 답과 초청장 발신인을 나란히 보세요.', 'Compare the company named with the sender of the invitation.'],['방문 목적에 대한 답과 초청장에 적힌 활동을 대조하세요.', 'Compare the stated purpose with the planned activities on the invitation.']],
  [['숙소에 대한 설명과 연락처 조회 결과를 대조하세요.', 'Compare the lodging statement with the contact check.'],['방문 중 할 일을 묻고 사증 종류와 대조하세요.', 'Compare planned activities with the visa category.']],
  [['연락 상대에 대한 답을 입국신고서의 번호와 대조하세요.', 'Compare the contact statement with the phone field in the declaration.'],['귀국 계획을 묻고 항공예약의 귀국편 항목과 대조하세요.', 'Ask about the return plan and compare it with the booking.']],
  [['이전 방문에 대한 기억과 출입국 이력 조회를 대조하세요.', 'Compare the account of the previous visit with the history check.'],['출입국 이력을 조회한 뒤 출국일에 대한 답과 기록의 날짜를 대조하세요.', 'Check travel history and compare the stated date with the departure record.']],
  [['정보 제공 의사를 묻고 생체정보 기록의 응답 항목과 대조하세요.', 'Ask about consent and compare it with the recorded response.'],['면제 사유에 대한 답과 기록의 면제 항목을 대조하세요.', 'Compare the explanation of any exemption with the exemption field.']],
  [['이름을 직접 물어보고 여권의 성명란과 대조하세요.', 'Ask for the name and compare with the passport.'],['신원에 관한 답과 본인 확인 기록을 대조하세요.', 'Compare the identity statement with the biometric check.']],
  [['향후 활동 계획을 묻고 사증의 종류와 대조하세요.', 'Ask about future plans and compare with the visa category.'],['앞으로의 활동과 과거 경험에 대한 두 진술을 서로 대조하세요.', 'Compare the two statements about future activity and prior experience.']]
];

// The visible trace has a 32-row limit. Keep earned IDs for this run even
// after a row scrolls out of the history. Each initCase creates a new array.
const runs = new WeakMap();
export function findings(index, records, version) {
  const e = episodes[index];
  let ids = runs.get(records);
  if (!ids) { ids = new Set(); runs.set(records, ids); }
  for (const r of records) {
    if (r.caseId === e.id && r.contentVersion === version && r.id &&
        ['consistent','conflict','discrepancy','unrelated'].includes(r.status)) ids.add(r.caseId + '/' + r.id);
  }
  return e.paths.map(p => p.ids.some(id => ids.has(e.id + '/' + id)));
}
export function targetText({index,route}, records, version, lang) {
  const e = episodes[index];
  const seen = findings(index, records, version);
  const focus = seen[route] && !seen[1-route] ? 1-route : route;
  const done = seen.filter(Boolean).length;
  return e[lang] + ' · ' + (done === 2 ? (lang === 'en' ? 'Both compared. Review outstanding steps.' : '두 쟁점을 대조했습니다. 남은 절차를 살펴보세요.') : e.paths[focus][lang]) + ' (' + done + '/2)';
}
export function progress(index, procedure, records, version) {
  return addPage(index, procedure, ...findings(index, records, version));
}
const two = n => String(n).padStart(2,'0');
export function openAlbum({lang, show, close, byId, portrait, play, esc}) {
  const t = (ko,en) => lang === 'en' ? en : ko;
  const pages = album();
  const count = pages?.filter(Boolean).length || 0;
  const full = pages?.filter(n => n === 15).length || 0;
  const status = n => n === 15 ? t('기록 완성','Complete') : n ? t('심사 마침','Played') : t('시작 전','Unplayed');
  function library(back) {
    show(t('열두 번의 도착','Twelve arrivals'), `<div class="album">
      <header><strong>${t('나의 사건집','My casebook')}</strong><span>${pages ? t('심사','Played')+' '+count+'/12 · '+t('기록 완성','Complete')+' '+full : t('기록 저장 불가','Saving unavailable')}</span></header>
      <p>${full === 12 ? t('열두 사람의 기록이 모였습니다. 다시 한 사람을 만나 다른 순서로 물어보세요.','All twelve records complete. Try a different line of inquiry.') : t('누구부터 만나도 좋습니다. 두 쟁점을 대조하고 절차를 모두 확인하면 한 편이 완성됩니다. 여러 번에 나눠도 됩니다.','Start anywhere. Check both questions and complete the procedure, across as many runs as you need.')}</p>
      <div class="arrival-grid">${episodes.map((e,i)=>`<button class="arrival" data-episode="${i}" data-complete="${pages?.[i]===15}" ${i===back?'data-autofocus':''}><img src="${portrait(e.id)}" alt="" width="60" height="75"><span><small>${two(i+1)}　${status(pages?.[i])}</small><b>${esc(e[lang])}</b></span></button>`).join('')}</div></div>`,{size:'wide'});
    byId('modalBody').querySelectorAll('[data-episode]').forEach(b => { b.onclick=()=>detail(Number(b.dataset.episode)); });
  }
  function detail(i) {
    const e=episodes[i], flags=pages?.[i] || 0;
    show(t('열두 번의 도착','Twelve arrivals')+'　'+two(i+1)+' / 12', `<section class="album arrival-detail"><img src="${portrait(e.id)}" alt=""><div><h2>${esc(e[lang])}</h2>
      <p>${t('이번에 집중할 쟁점을 고르세요. 다른 쟁점도 함께 조사할 수 있습니다.','Pick a focus. You can investigate both in one run.')}</p>
      ${e.paths.map((p,j)=>`<button data-route="${j}">${esc(p[lang])}<small>${flags & (4<<j) ? t('대조 완료','Compared') : '→'}</small></button>`).join('')}
      <p>${flags&2?t('절차 확인 완료','Procedure complete'):t('절차 확인 전','Procedure pending')} · ${t('정규 근무 기록과 별도로 저장','Saved separately from regular duty')}</p>
      <button id="albumBack">←　${t('사건집으로','Casebook')}</button></div></section>`);
    byId('albumBack').onclick=()=>library(i);
    byId('modalBody').querySelectorAll('[data-route]').forEach(b=>{b.onclick=()=>{ close(); play(i,Number(b.dataset.route)); };});
  }
  library(-1);
}

// All strings below are authored. The report contains no free text or inferred decision.
export function review({ index, route, result, lang, host }) {
  const t = (ko,en) => lang === 'en' ? en : ko;
  const e = episodes[index];
  const section = document.createElement('section');
  section.className = 'arrival-review';
  const title = !result.saved ? t('저장하지 못했습니다. 기존 기록은 유지됩니다.','Could not save. Previous record retained.')
    : result.after === 15 && result.before !== 15 ? t('기록 완성','Record complete') : t('사건집에 기록했습니다','Added to casebook');
  section.innerHTML = `<strong>${two(index+1)}　${e[lang]} · ${title}</strong>
    ${[route,1-route].map(j=>`<p>${e.paths[j][lang]} <b>${result.earned & (4<<j) ? t('대조함','Compared') : result.before & (4<<j) ? t('지난 회차 대조','Previously compared') : t('미대조','Not compared')}</b></p>`).join('')}
    <small>${result.earned & 2 ? t('이번 심사에서 필요한 절차를 마쳤습니다.','Procedure completed this run.') : t('다시 심사할 때 아래의 누락된 절차를 살펴보세요.','Review the missed steps below before retrying.')}</small>`;
  const missed = [route,1-route].find(j => !((result.before | result.earned) & (4<<j)));
  if (missed !== undefined) {
    section.insertAdjacentHTML('beforeend', `<details><summary>${t('다음 심사를 위한 실마리','Hint for next time')}</summary>${leads[index][missed][lang==='en'?1:0]}</details>`);
  }
  host.after(section);
}
