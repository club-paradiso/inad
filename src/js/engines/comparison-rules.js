// A rule addresses one claim, one canonical answer and one precise field/record.
// A field index belongs to a versioned record. The expected value is a guard
// against reordered or replaced fields. Neither labels nor languages are IDs.
export const CONTENT_VERSION = 2;
export const LOCK_RESULTS = Object.freeze({
  CONSISTENT: 'consistent', CONFLICT: 'conflict', DISCREPANCY: 'discrepancy',
  UNRELATED: 'unrelated', UNASSESSED: 'unassessed', INVALID: 'invalid'
});
const { CONSISTENT: same, CONFLICT: clash, DISCREPANCY: more, UNRELATED: apart } = LOCK_RESULTS;
const doc = (key, index, value) => ({ type: 'doc', key, index, value });
const lookup = kind => ({ type: 'lookup', kind });
const said = questionId => ({ type: 'statement', questionId });
const visa = doc('VISA', 0, 'C-3-9');
const purpose = doc('E-ARRIVAL', 0, 'TOURISM');
const rule = (id, questionId, target, status, title, description, followUp, requiresLookup) =>
  ({ id, questionId, target, status, title, description, followUp, requiresLookup });
export const RELATIONS = {
  'ICN-S1-001': [
    rule('conference', 'purpose', doc('E-ARRIVAL', 1, 'CONFERENCE / BUSINESS VISIT'), same, '방문 목적', '회의 참석이라는 설명이 신고 목적과 맞습니다. 실제 일정은 별도로 확인하세요.', 'agenda'),
    rule('flight', 'return', doc('PNR', 1, 'KE081'), same, '귀국편', '진술과 항공예약에 모두 KE081편이 나옵니다.', 'funds', 'pnr'),
    rule('ticket', '__initial', doc('PNR', 2, 'TICKETED'), same, '귀국편 발권', '귀국편을 확정했다는 첫 진술을 발권 기록과 항공 조회가 뒷받침합니다.', null, 'pnr')
  ],
  'ICN-S1-002': [
    rule('tour', '__initial', doc('E-ARRIVAL', 1, 'TOURISM'), same, '방문 목적', '서울 여행이라는 설명과 관광 신고가 일치합니다.', 'purpose'),
    rule('hotel', 'hotel', doc('HOTEL', 0, 'MIO TANAKA'), same, '호텔 예약', '예약확인서를 갖고 있다는 설명과 본인 명의 투숙 기록이 맞습니다.', 'budget', 'contact'),
    rule('flight', 'return', doc('PNR', 1, 'OZ102'), same, '출국편', '출국편은 양쪽 모두 OZ102입니다.', 'study', 'pnr')
  ],
  'ICN-S1-003': [
    rule('status', 'residence', doc('RESIDENCE CARD', 0, 'F-2'), same, '체류자격', '양쪽 모두 F-2입니다. 만료일은 별도 항목입니다.', 'expiry'),
    { ...rule('expiry', 'expiry', doc('RESIDENCE CARD', 1, '2027-04-14'), clash, '체류기간 만료일', '진술은 2027년 6월, 등록증은 4월 14일입니다. 입국자격 조회로는 현재 유효한지만 알 수 있습니다.', 'trip'), validityLookup: 'visa' },
    rule('address', 'address', doc('RESIDENCE CARD', 3, 'SEOUL MAPO-GU'), same, '신고 주소', '서울 마포구라는 진술과 등록증의 체류지가 맞습니다.', 'job', 'contact')
  ],
  'ICN-S1-004': [
    rule('number', 'abtc', doc('ABTC', 0, 'C49011823'), same, '여권번호', '제시한 여권과 카드의 번호가 같다는 설명이 맞습니다.', 'kor'),
    rule('approval', 'kor', doc('ABTC', 1, 'KOR'), same, '승인국', '카드에 KOR 승인이 표시돼 있습니다.', 'agenda'),
    rule('card', 'abtc', doc('ABTC', 1, 'KOR'), same, '승인국', '카드의 승인국에 진술한 KOR이 있습니다.', 'business')
  ],
  'ICN-S2-005': [
    rule('occupation', 'occupation', visa, apart, '서로 다른 시점과 장소', '본국에서의 구직 상황은 이번 방문 중 무엇을 할지 설명하지 않습니다.'),
    rule('contact', 'contact', lookup('contact'), more, '연락처의 사용 이력', '과거 알선 사건에 나온 번호입니다. 이번 연락 상대와 승객의 관계는 확인되지 않았습니다.', 'addressOwner'),
    rule('phone', 'contact', doc('E-ARRIVAL', 2, '010-0000-0202'), more, '연락 상대', '신고한 번호와 진술만으로는 누구의 연락처인지 알 수 없습니다. 숙소 제공자를 확인하세요.', 'addressOwner'),
    rule('offer', 'jobOffer', visa, more, '방문 중 활동', '공장 구인 글을 봤다고 했습니다. 취업을 약속했다는 진술은 없습니다.'),
    rule('plan', 'jobOffer', said('purpose'), more, '방문 중 활동', '관광 일정과 구인 글을 본 경위만으로는 실제 활동 계획을 확정할 수 없습니다.'),
    rule('host', 'addressOwner', doc('E-ARRIVAL', 1, '구로구 개인주택'), more, '숙소 제공자', '개인주택 주소만으로는 그곳에 누가 사는지 알 수 없습니다.', 'host'),
    rule('ticket', 'return', doc('PNR', 1, 'NONE'), same, '귀국편 미예약', '나중에 표를 사겠다는 말과 현재 예약이 없다는 기록이 맞습니다. 비용 마련은 별개입니다.', 'funds'),
    rule('funds', 'funds', said('return'), more, '귀국 비용', '현재 소지금과 나중에 표를 사겠다는 계획만으로는 구매 방법을 알 수 없습니다.', 'returnMoney')
  ],
  'ICN-S2-006': [
    { ...rule('holder', 'hotel', doc('HOTEL', 0, 'NADIA PUTRI'), more, '예약자와 투숙객', '다른 사람이 예약한 경우입니다. 실제 투숙객으로 누구를 올렸는지 물어보세요.', 'bookingName'), explainWith: { questionId: 'bookingName', lookup: 'contact' } },
    { ...rule('guests', 'bookingName', doc('HOTEL', 1, 'NADIA PUTRI + SITI RAHMA'), same, '동반 투숙', '예약한 친구와 승객 두 이름이 모두 있습니다. 공동 숙박은 설명되지만 항공 일정은 별개입니다.', 'friend'), explains: 'holder' },
    rule('flight', 'return', doc('PNR', 1, 'GA879'), same, '출국편', '귀국편으로 말한 GA879가 예약에 있습니다.', 'work', 'pnr'),
    rule('companion', 'friend', doc('PNR', 2, 'NADIA PUTRI'), same, '동행인', '함께 왔다고 한 친구의 이름이 동반 예약에 있습니다.', 'itinerary')
  ],
  'ICN-S2-007': [
    rule('work', 'work', visa, more, '활동 범위', '가게에서 도울 수 있다고 했습니다. 어떤 일인지, 보수가 있는지 확인하세요.', 'massage'),
    rule('offer', 'massage', purpose, more, '활동 범위', '신고 목적은 관광입니다. 보수를 받을 수도 있다고 했지만 조건은 확정되지 않았습니다.', 'returnPlan'),
    rule('hotel', 'hotel', lookup('contact'), more, '숙소 확인', '조회한 연락처로는 예약을 확인하지 못했습니다. 예약이 없다고 단정할 수 없습니다.', 'hotelName'),
    rule('plan', 'returnPlan', doc('PNR', 1, 'PR469'), more, '예정과 변경 가능성', '귀국편 예약과 더 머물고 싶다는 조건부 계획은 양립할 수 있습니다.')
  ],
  'ICN-S2-008': [
    rule('company', 'company', doc('INVITATION', 0, 'HANSEONG ROBOTICS'), same, '방문 회사', '말한 회사와 초청사의 이름이 일치합니다. 담당자 확인은 별개입니다.', 'schedule'),
    rule('purpose', 'purpose', doc('INVITATION', 2, 'PRODUCT INSPECTION / MEETING'), same, '방문 목적', '검수와 회의가 초청장에 적혀 있습니다. 수행할 일을 더 구체적으로 물어보세요.', 'inspection')
  ],
  'ICN-S3-009': [
    rule('name', 'identity', doc('PASSPORT', 0, 'ELENA ROSTOVA'), same, '이름 표기', '말한 이름과 여권의 철자가 같습니다. 소지자의 신원까지 확인된 것은 아닙니다.'),
    rule('identity', 'identity', doc('BIOMETRIC', 1, 'MISMATCH'), more, '본인 여부', '칩의 얼굴과 대조 결과가 다릅니다. 이름만으로는 판단할 수 없습니다. 문서 감식이 필요합니다.'),
    rule('exam', 'trueName', lookup('forensic'), more, '여권 소지 경위', '본인 여권이라고 들었다는 진술만으로 감식에서 나온 변조 흔적은 설명되지 않습니다.', 'purchase')
  ],
  'ICN-S3-010': [
    rule('plan', 'workPlan', visa, more, '방문 중 활동', '관광 사증과 일하고 싶다는 진술을 대조했습니다. 실제 활동 계획을 더 확인하세요.'),
    rule('scope', 'workPlan', said('persecution'), apart, '별개의 질문', '일을 희망하는지와 박해를 겪었는지는 따로 확인해야 합니다.')
  ],
  'ICN-S3-011': [
    rule('response', 'bio', doc('BIOMETRIC', 1, 'REFUSED'), same, '제공 의사', '지문을 제공하지 않겠다는 답과 거부 기록이 일치합니다. 면제 여부는 따로 확인하세요.', 'age'),
    rule('exemption', 'exempt', doc('BIOMETRIC', 0, '면제사유 없음'), same, '면제 사유', '본인이 말한 면제 사유가 없다는 점과 기록이 일치합니다.', 'explain')
  ],
  'ICN-S3-012': [
    rule('departure', 'date', doc('WATCHLIST', 1, '2023-08-14'), same, '출국 시점', '2023년 8월 중순이라는 답과 출국일이 맞습니다. 조치의 종류는 별도 항목입니다.', 'order', 'history'),
    rule('elapsed', 'history', lookup('history'), same, '경과 기간', '약 3년 전이라는 설명과 출국 기록이 맞습니다. 현재 상태는 따로 살펴보세요.', 'date')
  ]
};

function generatedRelation(source, target, anomaly) {
  const q = source.questionId, text = source.text;
  if (target.type === 'lookup' && q === 'detail') {
    const check = {
      companionHotel: ['contact', '예약 대표자 외에 승객도 투숙객으로 등록돼 있습니다.'],
      pnrAgency: ['pnr', '개인 앱 대신 단체예약에서 귀국편 전자티켓이 확인됩니다.'],
      friendContact: ['contact', '지인이라는 설명과 연락처 기록이 맞습니다.'],
      ticketName: ['pnr', '철자는 다르지만 예약의 여권번호와 생년월일이 일치합니다.'],
      staySpan: ['contact', '두 번째 숙소 예약이 확인돼 나머지 숙박 일정도 설명됩니다.']
    }[anomaly];
    if (check && target.kind === check[0]) return rule(anomaly, q, target, same, '추가 소명과 조회', check[1]);
  }
  if (target.type !== 'doc') return;
  const { key, fieldName: field, fieldValue: value } = target;
  const result = (id, title, detail, status = more) => rule(id, q, target, status, title, detail);
  if (q === 'return' && key === 'PNR') {
    if (field === '귀국편' && /^SIM\d+$/.test(value) && text.includes(value + '편')) {
      return result('flight', '귀국편', '말한 편명과 예약의 귀국편이 같습니다.', same);
    }
    if (/귀국|출국|예약상태/.test(field) && /발권했습니다|발권 완료/.test(text) && /미발권|취소|없음|NONE|CANCELLED/.test(value)) {
      return result('GENERIC_PNR_RETURN', '귀국편 발권', '발권했다는 답과 예약 상태가 다릅니다. 최신 발권 여부를 확인하세요.');
    }
  }
  if (q === 'lodging' && key === 'HOTEL' && field === '숙박' && value && text.includes(value)) {
    return result('lodging', '숙소 이름', '숙소 이름이 일치합니다. 예약자와 숙박 기간은 별도 항목입니다.', same);
  }
  if (['hotel', 'stay', 'address', 'lodging'].includes(q) && key === 'E-ARRIVAL' && /체류지|숙소|숙박/.test(field)) {
    const hotel = /호텔|hotel/i, home = /자택|개인주택|친구 집|지인 집|private home/i;
    if ((hotel.test(text) && home.test(value)) || (home.test(text) && hotel.test(value))) {
      return result('GENERIC_STAY', '숙소 유형', '숙소 유형이 다릅니다. 같은 날짜에 묵는 곳인지 확인하세요.');
    }
  }
  if (q === 'funds' && /현금|체재비/.test(field) && /현금/.test(text)) {
    const amount = str => {
      const m = str.replaceAll(',', '').match(/(\d+)\s*(만?)원/);
      const n = m && Number(m[1]) * (m[2] ? 10000 : 1);
      return Number.isSafeInteger(n) ? n : null;
    };
    if (amount(text) !== null && amount(value) !== null && amount(text) !== amount(value)) {
      return result('GENERIC_FUNDS', '체재비', '금액이 다릅니다. 같은 시점의 현금 보유액인지 확인하세요.');
    }
  }
  if (q === 'detail' && ['VISA', 'ENTRY BASIS'].includes(key) && /C-3-9|관광/.test(value) &&
      /(?:사례비|시급|급여|현금|일당).{0,18}받기로/.test(text)) {
    return result('GENERIC_VISA_PURPOSE', '활동 계획', '관광 목적과 보수를 받기로 한 활동의 관계를 확인하세요.');
  }
}

// Pure function of two already verified selections plus acquisition metadata.
// Does not read answers, resolution, hidden records, player notes or global state.
export function compareEvidence(source, target, context) {
  const { caseId, looked, anomaly } = context || {};
  if (!source || !target || source.type !== 'statement' || !['statement', 'lookup', 'doc'].includes(target.type) ||
      typeof caseId !== 'string' || !caseId || !(looked instanceof Set) ||
      [source, target].some(item => item.caseId !== caseId || item.contentVersion !== CONTENT_VERSION ||
        !item.id || typeof item.id !== 'string' ||
        (item.type === 'statement' && (!item.questionId || typeof item.text !== 'string')) ||
        (item.type === 'lookup' && !looked.has(item.kind)) ||
        (item.type === 'doc' && (typeof item.fieldName !== 'string' || typeof item.fieldValue !== 'string'))) ||
      source.id === target.id) return invalid();
  const rules = Object.hasOwn(RELATIONS, caseId) ? RELATIONS[caseId] : [];
  const match = (a, b) => rules.find(r => {
    const t = r.target;
    if (a.questionId !== r.questionId || b.type !== t.type) return false;
    if (t.type === 'doc') return t.key === b.key && t.index === b.index && t.value === b.fieldValue;
    if (t.type === 'lookup') return t.kind === b.kind;
    return t.questionId === b.questionId;
  });
  const relation = match(source, target) || (target.type === 'statement' && match(target, source)) ||
    (caseId.startsWith('NORMAL-') && generatedRelation(source, target, anomaly));
  if (relation) {
    if (relation.requiresLookup && !looked.has(relation.requiresLookup)) {
      const name = { pnr: '항공 예약', contact: '국내관계', history: '출입국기록' }[relation.requiresLookup];
      return { status: more, requiredLookup: relation.requiresLookup, title: '추가 자료 필요', description: name + ' 조회 후 다시 대조하세요.' };
    }
    const { id, status, title, description, followUp } = relation;
    return { id, status, title, description, followUp };
  }
  if (target.type === 'doc' && ['여권번호', '성명', '국적'].includes(target.fieldName) &&
      ['purpose', 'return', 'occupation', 'funds', 'stay'].includes(source.questionId)) {
    return { status: apart, title: '확인 범위가 다름', description: '신원 항목으로는 이 진술을 확인할 수 없습니다.' };
  }
  return { status: LOCK_RESULTS.UNASSESSED, title: '자동 대조 대상 아님', description: '이 조합은 직접 검토하세요. 일치 여부는 판단하지 않았습니다.' };
}

export function invalid() {
  return { status: LOCK_RESULTS.INVALID, title: '다시 선택', description: '현재 사건에서 확인한 진술과 자료를 다시 선택하세요.' };
}
