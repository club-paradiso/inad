// Frozen before running evaluation. Synthetic prompts for regression only, never tuning data.
// Standard IDs from the case catalogue. multi: indicates two topics that need clarification.
export const DEC_SINGLE = {
  'ICN-S1-001': [
    ['방한하신 이유를 좀 더 자세히 듣고 싶어요.', 'purpose'],
    ['한국에 계실 동안 머무시는 숙소 말씀이에요.', 'hotel'],
    ['Which date is your flight home booked for?', 'return'],
    ['날씨가 쌀쌀한데 코트는 챙기셨죠?', 'unknown']
  ],
  'ICN-S1-002': [
    ['이번에 같이 여행하는 분하고 일정도 똑같아요?', 'companion'],
    ['일본으로 복귀하시는 날짜가 어떻게 돼요?', 'return'],
    ['Do you know anyone who lives in Korea?', 'friendKorea'],
    ['한국에 오신 이유랑 어느 숙소에 묵으실지 알려주세요.', 'multi:purpose+hotel']
  ],
  'ICN-S2-005': [
    ['하시는 일은 베트남에서 어떤 거였어요?', 'occupation'],
    ['한국에 머무는 한 달간 비용을 어떻게 내실 생각인지요?', 'funds'],
    ['어디 한번 여권을 보여 주실래요?', 'doc:PASSPORT'],
    ['Is an interpreter available please?', 'meta:INTERPRETER'],
    ['여행 목적하고 돌아가는 비행기 표가 없는 사유를 듣고 싶어요.', 'multi:purpose+return']
  ],
  'ICN-S2-006': [
    ['호텔을 다른 분 이름으로 잡은 사정이 있어요?', 'hotel'],
    ['친구분은 무슨 비행기로 입국하셨죠?', 'friend'],
    ['How did you budget for the trip?', 'funds'],
    ['커피에 우유 넣으시나요?', 'unknown']
  ],
  'ICN-S2-008': [
    ['초청한 곳에서 돈을 받고 일하나요?', 'pay'],
    ['초청장을 일정표랑 같이 볼 수 있을까요?', 'invite'],
    ['어느 업체에서 초청했는지 담당자와 함께 말씀해 주세요.', 'company']
  ]
};
export const DEC_DIALOGUES = [
  { caseId: 'ICN-S2-006', note: 'from a booking to onward travel',
    turns: [['친구분이 숙소 예약을 대신하신 이유가 뭔가요?', 'hotel'], ['그분 성함이 뭐예요?', 'friend'], ['그러면 귀국표를 한번 볼게요.', 'return']] },
  { caseId: 'ICN-S2-005', note: 'from personal plans to contact',
    turns: [['한국에서의 한 달 일정은요?', 'purpose'], ['베트남에서는 어떤 일을 하셨는데요?', 'occupation'], ['적어 놓으신 한국 연락처는 누구 거예요?', 'contact']] }
];
