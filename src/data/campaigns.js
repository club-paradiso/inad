// Data extracted verbatim from the v6.1 baseline (legacy/v6.1) — three-day campaigns
// Campaign calendar: do not edit without a documented review (docs/legal-baseline.md).
export const CAMPAIGNS = {
 none:{id:'none',name:'캠페인 없음',desc:'캠페인 없이 한 근무만 플레이합니다.',bonus:0,perfectBonus:0,days:[]},
 holiday:{id:'holiday',name:'연휴 입국 러시',desc:'연휴 전후 도착편 집중과 누적 전산부하를 3일 연속 관리합니다.',bonus:180,perfectBonus:90,days:[
  {title:'DAY 1 · 연휴 전야',scenario:'arrival',note:'도착편 집중이 시작됩니다.'},
  {title:'DAY 2 · 입국 정점',scenario:'arrival',note:'대기열과 입국객 유입이 가장 높은 날입니다.'},
  {title:'DAY 3 · 잔여 대기·전산 부하',scenario:'systems',note:'누적 대기와 전산 조회부하를 정리합니다.'}
 ]},
 recovery:{id:'recovery',name:'전산 복구 주간',desc:'불안정한 조회환경을 견디고 정상화 이후 운영품질을 검증합니다.',bonus:170,perfectBonus:80,days:[
  {title:'DAY 1 · 장애 발생',scenario:'systems',note:'출입국 전산조회가 전반적으로 지연됩니다.'},
  {title:'DAY 2 · 부분 복구',scenario:'systems',note:'복구 중이지만 조회지연이 계속됩니다.'},
  {title:'DAY 3 · 정상화 검증',scenario:'normal',note:'정상 운영으로 복귀한 뒤 누적 업무를 정리합니다.'}
 ]},
 nightops:{id:'nightops',name:'야간 특수근무',desc:'야간편·통역 수요·새벽 운영부담을 연속해서 처리합니다.',bonus:190,perfectBonus:100,days:[
  {title:'DAY 1 · 야간편 집중',scenario:'night',note:'야간근무 피로와 입국편 유입이 겹칩니다.'},
  {title:'DAY 2 · 심야 통역수요',scenario:'interpreter',note:'통역 연결 대기시간이 길어지는 근무입니다.'},
  {title:'DAY 3 · 새벽 특수운영',scenario:'night',note:'누적 피로 속에서 마지막 야간근무를 수행합니다.'}
 ]}
};

// Narrative supplements only. The calendar, case documents, required actions,
// resolutions and scoring are independent of these fictional duty records.
// Do not put the findings in day titles: the timeline is visible on day one.
const pair = (ko, en) => ({ ko, en });
const flights = { doc: 'PNR', lookup: 'pnr', hint: pair('항공예약 문서를 열거나 항공 PNR을 조회하세요.', 'Open the flight booking or run a PNR check.') };
const documentGate = (doc, ko, en) => ({ doc, hint: pair(ko + ' 문서를 열어 보세요.', 'Open the ' + en + '.') });
export const CAMPAIGN_ARCS = {
  holiday: { title: '연휴 예약 기록', chapters: [
    { anchor: 'ICN-S1-002', title: '여행사 배차표', en: 'Shuttle dispatch', gate: flights,
      record: pair('여행사 예약표 · OZ101 / Seoul Gate Travel / 예약군 HJ-42 / 셔틀 SG-17', 'Agency booking · OZ101 / Seoul Gate Travel / block HJ-42 / shuttle SG-17'),
      reference: pair('셔틀 배차표 · SG-17 / 배정 예약군 HJ-42', 'Dispatch sheet · SG-17 / assigned block HJ-42'),
      question: pair('예약표와 배차표의 예약군은 같은가요?', 'Do the booking and dispatch sheet list the same block?'),
      relation: 'same', reason: pair('두 기록에서 확인한 범위는 HJ-42의 셔틀 배정까지입니다.', 'The records establish only the shuttle assignment for HJ-42.') },
    { anchor: 'ICN-S2-005', title: '셔틀 이용 기록', en: 'Shuttle use', gate: flights,
      record: pair('배차 기록 · VN416 / 셔틀 SG-17 / 예약군 미기재', 'Dispatch record · VN416 / shuttle SG-17 / block not listed'),
      question: pair('두 예약이 같은 예약군에 속하나요?', 'Do both bookings belong to the same block?'),
      relation: 'unknown', reason: pair('셔틀은 같지만 오늘 배차 기록에 예약군이 없습니다. 예약군 명부가 필요합니다.', 'The shuttle matches. The current block is missing. Check the block register.'),
      reply: pair('여행사 회신 · VN416 예약은 HJ-42 명부에 없음.', 'Agency reply · The VN416 booking is not on the HJ-42 register.') },
    { anchor: 'ICN-S2-006', title: '동반 예약', en: 'Joint booking', gate: flights,
      record: pair('여행사 예약표 · GA878 / Seoul Gate Travel / 동반 예약 NADIA PUTRI', 'Agency booking · GA878 / Seoul Gate Travel / co-booked with NADIA PUTRI'),
      question: pair('어제와 오늘 기록의 입국편 번호가 같은가요?', 'Are the inbound flight numbers the same today and yesterday?'),
      relation: 'different', reason: pair('VN416과 GA878은 다른 편입니다. 동반 예약의 범위는 오늘의 항공예약에서 확인하세요.', 'VN416 and GA878 differ. Use today’s booking to establish who is traveling together.') }
  ] },
  recovery: { title: '전산 복구 기록', chapters: [
    { anchor: 'ICN-S3-009', title: '문서 감식 기록', en: 'Document examination', gate: { lookup: 'forensic', hint: pair('문서감식 결과를 먼저 조회하세요.', 'Run the document examination first.') },
      record: pair('감식 기록 F-091 · 전자서명 불일치 / 데이터페이지 변조 흔적', 'Examination F-091 · signature mismatch / altered data page'),
      reference: pair('판독 기록 F-091 · 전자서명 오류', 'Reader log F-091 · signature error'),
      question: pair('두 기록에 표시된 전자서명 검증 결과는 같은가요?', 'Do both records show the same signature check outcome?'),
      relation: 'same', reason: pair('두 기록 모두 서명 오류를 가리킵니다. 같은 문서의 판독과 감식입니다.', 'Both show a signature error, for the same document.') },
    { anchor: 'ICN-S2-008', title: '복구 후 재검증', en: 'Verification after recovery', gate: documentGate('PASSPORT', '여권', 'passport'),
      record: pair('장비 점검표 · 캐시 재동기화 중 경보 / 재검증 시 전자서명 일치', 'Equipment log · alert during cache resync / signature valid on recheck'),
      question: pair('최종 서명 검증 결과가 전날과 같은가요?', 'Does the final signature check match yesterday’s?'),
      relation: 'different', reason: pair('이번 서명은 재검증을 통과했습니다. 최초 경보만으로 두 기록을 연결하지 마세요.', 'Today’s signature passed on recheck. The initial alert alone cannot link the records.') },
    { anchor: 'ICN-S1-001', title: '항공사 전송 기록', en: 'Airline transmission', gate: flights,
      record: pair('항공사 전송 기록 · KE086 / 전자문서 전송 후 수신 지연', 'Airline log · KE086 / delayed receipt of electronic documents'),
      question: pair('두 기록의 지연 원인이 같은가요?', 'Do the records establish a common cause for the delays?'),
      relation: 'unknown', reason: pair('항공사 전송 기록에는 서명키 캐시 상태가 없습니다.', 'The airline log says nothing about the signing-key cache.') }
  ] },
  nightops: { title: '야간 법인 대조', chapters: [
    // Separate directory entry. The actual invitation names HANSEONG ROBOTICS.
    { anchor: 'ICN-S2-008', title: '초청사와 업체 명부', en: 'Invitation and directory', gate: documentGate('INVITATION', '초청장', 'invitation'),
      record: pair('업체 명부 · 미래로보틱스 / SIM-MR-204', 'Directory · Mirae Robotics / SIM-MR-204'),
      reference: pair('초청장 · HANSEONG ROBOTICS / 법인 식별자 미기재', 'Invitation · HANSEONG ROBOTICS / company ID not listed'),
      question: pair('두 명칭이 같은 법인을 가리키나요?', 'Do both names identify the same company?'),
      relation: 'unknown', reason: pair('명칭이 다르고 초청장에 식별자가 없어 동일 법인 여부를 판단할 수 없습니다.', 'The names differ. The invitation lacks the identifier needed to establish identity.') },
    { anchor: 'ICN-S2-005', title: '업체 명부 대조', en: 'Directory check', gate: documentGate('E-ARRIVAL', '전자입국신고', 'arrival declaration'),
      record: pair('업체 명부 · 미래테크서비스 / SIM-MTS-771', 'Directory · Mirae Tech Service / SIM-MTS-771'),
      question: pair('두 명부 항목의 법인 식별자가 같은가요?', 'Are the directory company IDs identical?'),
      relation: 'different', reason: pair('식별자는 서로 다릅니다. 명부만으로 승객과 업체의 관계를 알 수 없습니다.', 'The IDs differ. Directory entries alone establish no relationship to the traveler.') },
    { anchor: 'ICN-S1-001', title: '행사 참가사 명단', en: 'Event exhibitors', gate: documentGate('SUPPORTING', '컨퍼런스 등록증', 'conference registration'),
      record: pair('행사 참가사 · 미래로보틱스 / SIM-MR-204', 'Exhibitor · Mirae Robotics / SIM-MR-204'),
      question: pair('행사 참가사와 어제 명부의 식별자가 같은가요?', 'Does the exhibitor ID match yesterday’s directory entry?'),
      relation: 'different', reason: pair('행사 명단의 SIM-MR-204와 어제 명부의 SIM-MTS-771을 구분하세요.', 'Distinguish the exhibitor SIM-MR-204 from yesterday’s SIM-MTS-771.') }
  ] }
};
