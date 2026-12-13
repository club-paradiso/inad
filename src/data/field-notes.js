// Field notes (v12). Shown only in the debrief, after the case has ended.
// Each note says what the case turns on ("lead") and the misjudgement it is built to tempt ("trap").
// They explain reasoning under the public statute text already cited by the case (출입국관리법 제7조·제11조·
// 제12조·제12조의2, 난민법 제6조, 형사소송법 제200조의3; verified against law.go.kr text on 2026-11-11).
// They add no case fact, describe no internal screening standard and are never read by a verdict or a score.
export const FIELD_NOTES = {
  'ICN-S1-001': {
    lead: { ko: '무사증 단기방문에서 가릴 것은 하나입니다. 회의에 참석하는 것인지, 국내에서 보수를 받고 일하는 것인지. 일정과 비용을 누가 부담하는지가 맞으면 목적 확인은 끝납니다.', en: 'A visa-free short visit turns on one thing: attending a meeting, or working for pay in Korea. Once the schedule and who pays for the trip line up, the purpose is established.' },
    trap: { ko: '확인이 끝난 사람을 계속 붙잡는 것도 오판입니다. 질문 하나가 늘 때마다 뒤에 선 줄 전체가 기다립니다.', en: 'Holding someone after the checks are done is also a misjudgement. Every extra question is paid for by the whole queue.' }
  },
  'ICN-S1-002': {
    lead: { ko: '단기 관광은 숙소, 귀국편, 동행자 진술이 서로 맞는지만 보면 됩니다. 셋이 맞으면 보냅니다.', en: 'For a short holiday, check that lodging, return flight and the companion account agree. If they do, admit.' },
    trap: { ko: '국내에 아는 사람이 있다는 말에 반응하지 마십시오. 지인을 만나는 것과 지인에게 숙식·생계를 기대는 것은 다른 사실입니다.', en: 'Do not react to "I know someone here." Meeting a friend and depending on one for lodging or income are different facts.' }
  },
  'ICN-S1-003': {
    lead: { ko: '등록외국인의 재입국은 국적이 아니라 등록 상태와 체류기간이 기준입니다(제7조제2항제1호). 등록증이 유효하고 기간 안이면 사증을 다시 볼 이유가 없습니다.', en: 'A registered resident re-entering is judged on registration and period of stay, not nationality (Art. 7(2)1). With a valid card inside its period there is no visa to look for.' },
    trap: { ko: 'K-ETA가 없다고 멈추지 마십시오. 사전여행허가는 사증 없이 들어오는 사람을 위한 제도이고, 등록외국인의 재입국과는 축이 다릅니다.', en: 'Do not stop on a missing K-ETA. Travel authorisation is for visa-free arrivals; a resident re-entry runs on a different axis.' }
  },
  'ICN-S1-004': {
    lead: { ko: '국적만 보면 사증이 필요해 보이지만, 입국 근거는 사람마다 다릅니다. 이 사건은 카드의 KOR 승인과 여권번호 일치, 두 가지로 근거가 섭니다.', en: 'Nationality alone suggests a visa, but the basis of entry is individual. Here it rests on two things: the KOR endorsement and the passport number on the card.' },
    trap: { ko: '샘플을 들고 왔다는 것은 취업의 근거가 아닙니다. 상용과 취업을 가르는 것은 물건이 아니라 보수를 누가 주는가입니다.', en: 'Carrying samples is not evidence of employment. What separates business from work is who pays, not what is in the bag.' }
  },
  'ICN-S2-005': {
    lead: { ko: '사증이 유효한 것과 입국목적이 체류자격에 맞는 것은 별개의 요건입니다(제12조제3항제1호·제2호). 귀국편, 체재비, 숙소를 내준 사람 — 관광객이면 막힘없이 답하는 세 가지가 모두 비어 있습니다.', en: 'A valid visa and a purpose that fits the status are separate requirements (Art. 12(3)1 and 2). Return flight, funds, who provides the lodging — three things a tourist answers without thinking are all empty here.' },
    trap: { ko: '휴대전화 제시 거부나 연락처 조회 한 줄로 결론 내리지 마십시오. 요건을 갖추었음을 증명하는 것은 입국하려는 사람의 몫이지만(제12조제4항), 불허의 근거는 조회 한 줄이 아니라 확인된 사실 전체에서 나와야 합니다.', en: 'Do not conclude from a refused phone or one database line. The traveller must prove the requirements (Art. 12(4)), but the ground for refusal has to rest on the whole of what was established, not on one line.' }
  },
  'ICN-S2-006': {
    lead: { ko: '남이 예약해 준 숙소는 확인할 이유이지 결론이 아닙니다. 예약자와의 관계, 투숙객 명단, 같은 예약번호의 귀국편 — 확인 가능한 사실로 바꾸면 끝나는 사건입니다.', en: 'Lodging booked by someone else is a reason to check, not a conclusion. Relationship to the booker, the guest list, a return flight on the same booking — turn it into checkable facts and the case closes.' },
    trap: { ko: '재심은 불허로 가는 대기실이 아닙니다. 소명된 사람을 재심에서 허가하는 것이 재심의 정상적인 결과입니다.', en: 'Secondary is not a waiting room for refusal. Admitting someone whose account checks out is the normal outcome of secondary.' }
  },
  'ICN-S2-007': {
    lead: { ko: '왕복표와 유효한 사증이 있어도, 관광으로 들어와 보수를 받는 일을 하겠다는 진술이 나오면 목적이 체류자격과 맞지 않습니다(제12조제3항제2호). 결정적인 것은 조회 결과가 아니라 본인의 말입니다.', en: 'Even with a return ticket and a valid visa, a statement about doing paid work on a tourist entry means the purpose does not fit the status (Art. 12(3)2). What decides it is the traveller\'s own words, not a lookup.' },
    trap: { ko: '숙소 이름을 못 댄다는 것만으로는 부족합니다. 친구가 예약한 여행자도 이름을 모릅니다. 006번 사건과 갈리는 지점은 그다음 확인에서 무엇이 나오느냐입니다.', en: 'Not knowing the hotel name is not enough. A traveller whose friend booked does not know it either. What separates this case from 006 is what the next check returns.' }
  },
  'ICN-S2-008': {
    lead: { ko: '단기상용의 경계는 활동의 성격입니다. 회의·검수·상담은 범위 안이고, 국내 업체에서 임금을 받는 근로는 범위 밖입니다. 초청사가 실재하고 보수 관계가 없으면 허가합니다.', en: 'Short-term business is bounded by the nature of the activity. Meetings, inspection and consultation are inside; waged work for a Korean firm is outside. A real host and no pay from it means admit.' },
    trap: { ko: '측정 장비를 들고 있다는 사실에 끌려가지 마십시오. 장비는 검수하러 온 사람도 들고 옵니다.', en: 'Do not be led by the measuring equipment. Someone who came to inspect brings it too.' }
  },
  'ICN-S3-009': {
    lead: { ko: '절차는 한 계단씩입니다. 판독 이상은 재심 사유이고, 감식 결과가 나와야 범죄혐의가 되며, 긴급체포는 형사소송법 제200조의3의 세 요건을 하나씩 확인한 뒤의 일입니다.', en: 'One step at a time. A reader anomaly is a reason for secondary; forensics makes it a criminal suspicion; an emergency arrest comes only after each of the three elements of Criminal Procedure Act Art. 200-3 is confirmed.' },
    trap: { ko: '위조가 의심된다고 곧바로 불허하거나 체포로 건너뛰는 것이 가장 흔한 실수입니다. 국어가 통하지 않으면 신문 전에 통역부터 확보합니다(제48조제6항).', en: 'Jumping from suspected forgery straight to refusal or arrest is the most common error. If the suspect does not understand Korean, secure an interpreter before questioning (Art. 48(6)).' }
  },
  'ICN-S3-010': {
    lead: { ko: '난민신청 의사가 나오는 순간 입국심사는 멈추고 난민법 제6조 절차가 먼저입니다. 회부 여부를 정한 뒤에야 다시 출입국관리법상 입국심사로 돌아옵니다.', en: 'The moment an asylum claim is voiced, entry inspection pauses and Refugee Act Art. 6 comes first. Only after the referral decision does entry inspection resume.' },
    trap: { ko: '불회부와 입국불허는 근거 법률이 다른 두 개의 결정입니다. 하나의 결정으로 묶어 처리하지 마십시오.', en: 'Non-referral and refusal of entry are two decisions under two statutes. Do not merge them into one.' }
  },
  'ICN-S3-011': {
    lead: { ko: '쟁점은 하나, 생체정보 제공 의무입니다(제12조의2). 면제 사유 — 17세 미만, 외국정부·국제기구 업무, 대통령령이 정한 사람 — 를 먼저 지우고, 절차와 결과를 다시 알린 뒤에도 거부하면 그때 불허를 검토합니다.', en: 'One issue: the duty to provide biometrics (Art. 12-2). Rule out the exemptions first — under 17, foreign government or international organisation business, persons set by decree — and consider refusal only if the traveller still declines after being told the procedure and its consequence.' },
    trap: { ko: '사증도 왕복표도 정상이라는 점이 판단을 흐립니다. 다른 요건이 다 맞아도 이 의무는 따로 섭니다. 반대로, 거부 의사 한마디에 면제 사유 확인도 안내도 없이 불허하면 판단의 근거가 비게 됩니다.', en: 'A valid visa and return ticket cloud the judgement. This duty stands apart from every other requirement. Equally, refusing on the first "no" without checking exemptions or explaining leaves the decision without a basis.' }
  },
  'ICN-S3-012': {
    lead: { ko: '국적에 따른 무사증 허용과 개인에 대한 입국금지는 서로 다른 축입니다(제11조제1항제6호). 판단의 근거는 본인의 기억이 아니라 공식 기록의 처분 종류와 출국일입니다.', en: 'Visa-free access by nationality and an individual entry ban are separate axes (Art. 11(1)6). The basis is the type of order and the departure date in the official record, not the traveller\'s recollection.' },
    trap: { ko: '출국명령과 강제퇴거명령을 같은 것으로 읽지 마십시오. 처분의 종류를 확인하지 않고 "과거에 문제가 있었다"만으로 불허하면 사유를 특정할 수 없습니다.', en: 'Do not read a departure order and a deportation order as the same thing. Refusing on "there was a problem before" without confirming the type of order leaves the ground unspecified.' }
  }
};

export function fieldNote(caseId, locale = 'ko') {
  const n = FIELD_NOTES[caseId]; if (!n) return null;
  const pick = (x) => x[locale] || x.ko;
  return { lead: pick(n.lead), trap: pick(n.trap), recall: (c, st, identify) => recall(caseId, locale, c, st, identify) };
}

// The examiner's notebook. Each passage recalls a verbatim excerpt of speech
// already heard. English is a hand translation. The last sentence is the
// examiner's private reflection, never new testimony or a post-arrival claim.
// Order expresses editorial priority. Null points only to the opening line.
const JOURNAL = {
  'ICN-S1-001': [
    ['rv3', '첫날은 컨퍼런스, 둘째 날 오전에 두 업체와 미팅이 있습니다.', 'The conference is on day one. I meet two companies the next morning.',
      '사흘짜리 출장에서 내가 들여다본 건 둘째 날 오전이었다. 내일 내 달력엔 뭐가 적혀 있었더라.', 'Out of three days I zoomed in on one morning. What was on my own calendar for tomorrow?'],
    [null, '호텔과 귀국편은 확정되어 있습니다.', 'My hotel and return flight are confirmed.',
      '여기선 사흘치 일정을 한 호흡에 말하는 사람이 많다. 다들 몇 번씩 연습해 온 걸까.', 'People here can fit three days into one breath. I wonder how often they rehearse it.']
  ],
  'ICN-S1-002': [
    ['mt6', '다음 주부터 일본에서 수업이 시작해서 돌아가야 합니다.', 'Classes start back in Japan next week. I have to be there.',
      '내게 개강은 늘 새 학기의 시작이었다. 오늘은 누군가의 여행이 끝나는 날로 들렸다.', 'The first day of term always felt like a beginning. Today it sounded like the end of a holiday.'],
    [null, '홍대와 성수에 갈 예정입니다.', 'We plan to visit Hongdae and Seongsu.',
      '나도 친구와 저 두 동네를 하루에 다 돌겠다고 나선 적이 있다. 그날 발이 얼마나 아팠던지.', 'A friend and I once tried to do both in a day. I can still feel it in my feet.']
  ],
  'ICN-S1-003': [
    ['jp2', '체류기간은 2027년 6월까지입니다.', 'My stay runs through June 2027.',
      '6월 옆에 물음표를 하나 그렸다. 가족을 보고 서울 집에 돌아온다는 첫마디도 기억해 둔다.', 'I pencilled a question mark next to June. I still remember the first words about coming home to Seoul after seeing family.'],
    [null, '서울 집으로 돌아가는 길입니다.', 'I’m on my way home to Seoul.',
      '입국장에 오래 앉아 있으면 ‘왔습니다’와 ‘돌아왔습니다’ 사이가 꽤 멀게 느껴진다.', 'A long shift in arrivals gives me time to hear the distance between “I’m here” and “I’m back.”']
  ],
  'ICN-S1-004': [
    ['nl5', '작은 전자부품 샘플 몇 개가 있습니다.', 'I have a few small electronic parts as samples.',
      '손바닥에 올라갈 만한 부품 몇 개. 무엇에 쓰느냐고 묻고서야 계약 미팅 장면이 그려졌다.', 'A handful of tiny parts. Asking what they were for helped me picture the contract meeting.'],
    [null, '한국 거래처와 신규 공급계약 미팅을 위해 왔습니다.', 'I’m meeting a Korean customer about a new supply contract.',
      '새 계약을 앞둔 사람의 첫 문장. 내 쪽에서도 새 장을 한 장 넘긴다.', 'A new contract in the opening sentence. On my side of the glass I turn to a fresh page.']
  ],
  'ICN-S2-005': [
    ['tm6', '온라인에서 공장 일이 있다는 글을 본 적은 있지만 일을 하기로 정한 것은 아닙니다.', 'I saw a factory job advertised online, but I never agreed to take it.',
      '‘봤다’에서 펜을 멈췄다. 짧게 적겠다고 뒤의 말을 잘라내면 전혀 다른 이야기가 된다.', 'My pen paused at “saw.” Leaving out the second half to save a line would change the whole story.'],
    ['tm7', '한국에 있는 동안 돈이 생기면 살 생각도 했습니다.', 'I thought I might buy one if I came into some money in Korea.',
      '귀국편 칸을 읽다가 ‘생기면’에 밑줄을 그었다. 그 한마디에 달린 계획은 어디까지일까.', 'I underlined “if” in the answer about the return ticket. How much of the trip hung on that one word?'],
    [null, '관광하러 왔습니다.', 'I’m here on holiday.',
      '이 창구에서 가장 자주 듣는 말이다. 그다음 한마디까지 같은 경우는 드물다.', 'The most familiar opening I hear at this desk. The next sentence is rarely the same.']
  ],
  'ICN-S2-006': [
    ['sr6', '제 카드와 현금이 따로 있습니다.', 'I have my own card and cash.',
      '친구와 함께 떠난 첫 여행이 생각난다. 돈을 따로 챙기면 돌아와서 정산할 일이 줄어들 줄 알았다.', 'I remember my first trip with a friend. We thought keeping separate wallets would spare us the maths when we got home.'],
    ['sr2', '저도 동반 투숙객으로 등록돼 있습니다.', 'I’m listed as a guest too.',
      '나는 노트에 두 이름을 나란히 썼다. 한 사람이 두 사람 몫을 예약한 저녁을 잠깐 상상했다.', 'I wrote the two names side by side and pictured the evening one friend booked for both of them.'],
    ['sr5', '서울 3박 뒤 KTX로 부산에 가서 3박하고 인천에서 출국합니다.', 'Three nights in Seoul, the KTX to Busan for three more, then out through Incheon.',
      '서울에서 부산까지 창밖을 보고만 가도 좋겠다. 한동안 기차를 탈 일이 없었다.', 'I could spend the whole ride to Busan looking out the window. It’s been a while since I took a train.'],
    [null, '호텔은 친구가 대신 예약해 줬습니다.', 'My friend booked the hotel for me.',
      '문득 내 여행도 늘 친구 한 명이 예약을 도맡았다는 생각이 들었다.', 'It struck me that on our trips the same friend always did all the booking.']
  ],
  'ICN-S2-007': [
    ['ms5', '돈은 상황을 봐서 받을 수 있습니다.', 'I might get paid. It depends.',
      '마지막 몇 글자를 그대로 옮겼다. 가능성을 약속으로 바꿔 적지 않으려고.', 'I kept the word “might” on the page. It would be easy to turn a possibility into a promise.'],
    [null, '친구와 관광하러 왔고 강남 호텔에 묵습니다.', 'I’m here on holiday with a friend. We’re staying at a hotel in Gangnam.',
      '나도 길을 알려 주며 강남이라고만 했다가 이런 말을 들은 적이 있다. 강남 어디요?', 'I once gave directions with just the word Gangnam. The reply came straight back. Where in Gangnam?']
  ],
  'ICN-S2-008': [
    ['lw3', '생산라인을 관찰하고 시험성적서와 샘플을 확인합니다.', 'I observe the line and check test reports and samples.',
      '검수라는 두 글자 옆에 ‘본다’, ‘확인한다’를 적었다. 그제야 공장 안의 하루가 조금 보였다.', 'Beside “inspection” I wrote “observe” and “check.” Now I could picture a day on the factory floor.'],
    [null, '인천과 화성의 거래처에서 제품 검수와 회의를 합니다.', 'I’ll inspect products and attend meetings in Incheon and Hwaseong.',
      '인천에서 화성까지. 출근길에 보던 이정표가 오늘은 출장 경로가 됐다.', 'Incheon to Hwaseong. The signs on my commute traced someone else’s business trip today.']
  ],
  'ICN-S3-009': [
    ['er4', '독일 관청에 직접 간 것은 아닙니다.', 'I didn’t go to the German authorities myself.',
      '여권이 이 창구까지 온 길을 거꾸로 짚었다. 중개인 앞에서 한 번, 종이를 넘기기 전에 또 한 번 멈췄다.', 'I traced the passport’s journey backwards. I paused at the intermediary, then again before turning the page.'],
    [null, '여권에 문제가 있다는 말을 이해할 수 없습니다.', 'I don’t understand what’s wrong with my passport.',
      '유리창 너머에서 들린 물음이 한동안 귓가에 남았다. 다음 안내 방송이 끝날 때까지.', 'The question through the glass stayed with me until the next announcement ended.']
  ],
  'ICN-S3-010': [
    ['aa4', '공장이나 식당에서 일해서 돈을 보내고 싶었습니다.', 'I wanted to work in a factory or restaurant and send money home.',
      '심사 기록을 다 쓰고도 ‘보내고’라는 말이 남았다. 그 말의 반대편에는 누가 있을까.', 'After I finished writing, “send” stayed with me. I wondered who was at the other end.'],
    [null, '돈은 많지 않고 숙소도 아직 확정하지 않았습니다.', 'I don’t have much money and I haven’t settled on a place to stay yet.',
      '첫 문장을 다시 읽었다. ‘아직’이라는 말에 시선이 오래 머물렀다.', 'I read the first sentence again. My eyes lingered on “yet.”']
  ],
  'ICN-S3-011': [
    ['bt1', '여권이 있으니 지문을 왜 제공해야 하는지 모르겠습니다.', 'I have my passport. Why do you need my fingerprints?',
      '매일 같은 설명을 하다 보면 말이 빨라진다. 다음에는 첫 문장 뒤에 숨을 한 번 쉬기로 했다.', 'Repeating an explanation every day makes me say it faster. Next time I’ll pause after the first sentence.'],
    [null, '한국에 사는 사촌을 만나러 왔습니다.', 'I came to see my cousin in Korea.',
      '기록의 끝에서 첫마디까지 거슬러 올라갔다. 거기엔 사촌이 있었다.', 'I went back from the end of the record to the opening line. There was the cousin.']
  ],
  'ICN-S3-012': [
    ['km5', '당시 서류를 받았지만 두 절차의 차이는 잘 몰랐습니다.', 'I got the papers then. I didn’t understand the difference between the two procedures.',
      '기록에는 서로 다른 두 이름이 붙어 있다. 그날 서류를 받던 사람에게는 얼마나 비슷하게 들렸을까.', 'Two procedures with distinct names on my screen. I wonder how alike they sounded across the desk that day.'],
    [null, '예전 한국 체류 문제는 이미 끝난 것으로 알고 있습니다.', 'I thought the issue with my earlier stay in Korea was settled.',
      '‘이미’라고 생각한 날이 언제였을까. 창구 위의 달력을 올려다봤다.', 'When had it started to feel settled? I glanced up at the calendar.']
  ]
};

function recall(id, locale, c, st, identify) {
  if (!st?.ended || c?.id !== id || !Array.isArray(st.logs)) return null;
  const heard = new Set(st.logs.filter(l => l?.type === 'alien').map(l => identify(l, c)));
  if (!heard.has('__initial')) return null;
  const en = locale === 'en';
  for (const [clueId, ko, english, thought, translation] of JOURNAL[id] || []) {
    const trigger = c.clues.find(d => d.id === clueId)?.trigger;
    if (clueId && !trigger?.startsWith('QUESTION_')) continue;
    const qid = clueId ? trigger.slice(9) : '__initial';
    if (clueId && (!trigger || !st.discoveredClues.has(clueId) || !st.performed.includes(trigger))) continue;
    if (qid !== '__initial' && !st.asked.has(qid)) continue;
    const line = qid === '__initial' ? c.initial : c.questions.find(q => q.id === qid)?.a;
    if (!heard.has(qid) || !line?.includes(ko)) continue;
    return {
      caption: en ? 'Desk journal' : '창구 일지',
      quote: en ? english : ko,
      thought: en ? translation : thought
    };
  }
  return null;
}
