// Night 2 · 2008.11.11 · Lost property 06
import {line,q,doc,match,when,deed} from '../lines.js';

const umbrella={
  id:'umbrella',face:'jaeho',time:'01:12',seat:'V-01',booking:'유실물',
  name:line('정재호','Jeong Jaeho'),passport:'N 620714',born:'1967.05.21',
  slip:line('번호 | V-01\n시각 | 01:12\n인원 | 1명\n용무 | 보관소 출입 · 유실물 수령','No. | V-01\nTime | 01:12\nCount | 1\nPurpose | Storage room, lost property'),
  first:[when('@momHome','제가 찾으러 온 건 우산이에요. 어머니는 어제 제가 모시고 갔는데요.','I came for an umbrella. I already took my mother home last night.'),
    when('','어제 어머니가 여기서 기다리셨다고 해서요. 우산이라도 받아 가려고요.','I heard my mother was waiting here last night. I’d like her umbrella, at least.')],
  questions:[
    q('what','어떤 우산이죠?','What does it look like?',
      '노란 장우산이요. 손잡이에 제 이름이 파여 있어요. 문구용 칼로 파서 삐뚤빼뚤해요.',
      'A long yellow one. My name’s carved in the handle. I used a craft knife, so it’s crooked.'),
    q('mother','어머님 성함을 여쭤봐도 될까요?','May I ask your mother’s name?',
      [when('@momHome','금옥이요. 윤금옥. 소금밭 지나서 첫 정류장까지 같이 걸었어요. 거기서 혼자 가겠다고 하셔서요.','Geumok. Yun Geumok. We walked to the first stop past the salt pans. She said she’d go on alone from there.'),
        when('','금옥이요. 윤금옥. 다섯 해 전에도 여기서 연락이 끊겼어요. 어제 또 그랬고요.','Geumok. Yun Geumok. This is where we lost her five years ago. And again last night.')],undefined,'',true),
    q('twice','아까 한 번 들어오셨나요?','Were you already in here a moment ago?',
      '아뇨, 지금 처음인데요. 제가 두 명으로 나와요?','No, I just got here. There are two of me?','cam',true),
    q('number','손잡이 안쪽 번호는 뭐죠?','What’s the number inside the handle?',
      '082-06이요? 이름은 제가 팠는데 그건 모르겠어요. 어머니가 짐 맡기실 때 적어 두셨나.',
      '082-06? The name is mine, but not that. Maybe she noted it when she checked a bag.','grip06')
  ],
  files:[
    doc('claim','수하물 인수증','Claim receipt','품목 | 노란 장우산 1개\n번호 | 06-1\n시각 | 11.10 02:08\n재발행 | 02:08','Item | 1 yellow umbrella\nNo. | 06-1\nTime | Nov 10, 02:08\nReissued | 02:08'),
    doc('reprint','프린터 전송 기록','Printer log','시각 | 02:08:11 · 용지 걸림\n재전송 | 02:08:40 · 같은 번호 06-1\n발행 | 1건, 종이 2장','Time | 02:08:11 · paper jam\nResent | 02:08:40 · same no. 06-1\nIssued | 1 receipt on 2 sheets'),
    doc('door','보관소 출입문 원장','Storage door log','시각 | 01:09\n열림 | 1회\n인원 | 1명\n비고 | 녹화기가 01:05~01:15 구간을 두 번 저장함','Time | 01:09\nOpened | once\nCount | 1\nNote | recorder saved 01:05–01:15 twice'),
    doc('shelf','유실물 선반','Lost property shelf','품목 | 노란 장우산\n들어온 시각 | 11.10 02:31\n맡긴 사람 | 배순임 (수하물)\n장소 | 06번 창구 앞 의자, 젖어 있었음','Item | yellow umbrella\nReceived | Nov 10, 02:31\nLeft by | Bae Sunim (baggage)\nPlace | chair facing booth 06, wet'),
    doc('yesterday','06번 근무 일지','Booth 06 journal',
      [when('^returnee=hold','시각 | 11.10 02:08\n성명 | 윤금옥 08B\n처리 | 격리·인계\n인계받은 사람 | 정재호 (아들)','Time | Nov 10, 02:08\nName | Yun Geumok 08B\nRuling | Referred\nReceived by | Jeong Jaeho (son)'),
        when('^returnee=deny','시각 | 11.10 02:08\n성명 | 윤금옥 08B\n처리 | 불허\n인계받은 사람 | 없음','Time | Nov 10, 02:08\nName | Yun Geumok 08B\nRuling | Denied\nReceived by | no one'),
        when('','시각 | 11.10 02:08\n성명 | 윤금옥 08B\n처리 | 통과\n인계받은 사람 | 없음. 버스 정류장에서도 못 봤다고 함','Time | Nov 10, 02:08\nName | Yun Geumok 08B\nRuling | Passed\nReceived by | no one. Never reached the bus stop')],undefined,{src:'journal'})
  ],
  acts:[deed('grip06','우산 손잡이 살펴보기','Examine the handle','우산 손잡이','Umbrella handle',
    '바깥쪽 | ‘재호’ · 오래된 칼자국\n안쪽 | 082-06 · 볼펜으로 덧쓴 숫자\n꼬리표 | 해솔공항 보관함 양식','Outside | “Jaeho”, an old knife mark\nInside | 082-06, inked over twice\nTag | Haesol Airport locker form',
    {needs:'shelf',on:'shelf',src:'object',sets:[{flag:'no08206'}]})],
  cam:line('같은 남자가 같은 걸음으로 두 번 들어온다.\n시각 | 01:09 / 01:09\n감지선 | 1건','The same man walks in twice with the same steps.\nTime | 01:09 / 01:09\nSensor | 1'),
  view:{seen:2,hits:1},
  links:[
    match('claim','reprint','용지가 걸렸다고 두 장을 주시더라고요. 같은 번호 아니에요?','They said the printer jammed and gave me both. Isn’t that the same number?'),
    match('cam','door','문은 한 번 열렸다면서요. 그럼 한 명이죠, 저.','The door opened once, right? Then there’s one of me.'),
    match('what','grip06','그거, 제가 초등학교 때 이름 쓴 자리예요.','That’s where I wrote my name. I was in grade school.'),
    match('shelf','yesterday',[when('@momHome','어머니가 의자에 두고 오셨대요. 비 그쳤으니 됐다고.','She left it on the chair. Said the rain had stopped, so never mind.'),
      when('','젖어 있었어요? …그럼 밖에 오래 계셨네.','It was wet? …Then she stood outside a long time.')])
  ],
  after:[when('=admit','보관소 문이 한 번 열리고 한 번 닫힌다. 복도 끝에서 우산을 털어 접는 소리가 난다.','The storage door opens once and closes once. Down the hall, someone shakes out an umbrella.'),
    when('=hold','격리실 의자에 앉은 그가 묻는다. “우산은요?”','From the holding room: “What about the umbrella?”'),
    when('','노란 우산이 선반에 남는다. 마른 바닥에 물이 한 방울 떨어진다.','The yellow umbrella stays on the shelf. One drop of water lands on the dry floor.')],
  sets:[{if:'=admit',flag:'umbrella'},{if:'=admit',add:['sunim',1]},{if:'!=admit',flag:'umbrellaLeft'}],
  truth:[when('=admit','프린터가 같은 인수증을 두 장 뽑았고 녹화기가 같은 구간을 두 번 저장했다. 문은 한 번만 열렸다. 정재호는 사람이고, 우산은 어머니 것이었다.','The printer reissued one receipt and the recorder saved one stretch twice. The door opened once. Jeong was a man collecting his mother’s umbrella.'),
    when('','두 번 찍힌 02:08은 용지 걸림, 두 번 들어온 남자는 녹화기 중복 저장이었다. 문은 한 번 열렸다. 정재호는 우산을 찾으러 온 사람이었고 허가하면 됐다.','The double 02:08 was a paper jam. The man who entered twice was a duplicated recording. The door opened once. He was only there for the umbrella and could be admitted.')]
};

const grip={
  id:'grip',face:'mingyeong',time:'01:24',seat:'26C',booking:'T7R31',
  name:line('차민경','Cha Mingyeong'),passport:'H 338120',born:'1977.09.02',
  first:line('가방은 못 찾았어요. 일단 들어가도 되죠?','I couldn’t find my bag. I can still go in, can’t I?'),
  questions:[
    q('hands','두 손을 판독기에 올려 주시겠어요?','Would you put both hands on the reader?',
      '두 손 다요? 네. …저 아무것도 안 잡고 있는데, 소리 들리세요?','Both of them? Sure. …I’m not holding anything. Can you hear that?','',true),
    q('bag','가방은 어떻게 생겼어요?','What does your bag look like?',
      '남색 하드케이스요. 바퀴 하나가 덜덜거려요. 네, 딱 지금 저 소리요.','Navy hard case. One wheel rattles. Yes. Exactly like that.'),
    q('weight','무게는 재 보셨어요?','Did you weigh it?',
      '떠날 때 열두 키로였어요. 초과 요금 낼까 봐 두 번 쟀거든요.','Twelve kilos when I left. I checked twice so I wouldn’t pay extra.','scale'),
    q('follow','뒤에 있는 가방, 언제부터 있었죠?','How long has that bag been behind you?',
      '뒤에요? …벨트에서부터 바퀴 소리가 났어요. 제가 서면 같이 서길래, 누가 제 뒤에 있는 줄 알았어요.','Behind me? …I heard wheels all the way from the belt. They stopped when I stopped. I thought someone was there.','cam',true)
  ],
  files:[
    doc('tag','수하물 표','Baggage tag','번호 | KP 26C-06\n품목 | 남색 하드케이스\n출발지 봉인 | 완료\n무게 | 12kg','No. | KP 26C-06\nItem | navy hard case\nDeparture seal | applied\nWeight | 12 kg'),
    doc('scale','계근대 기록','Weighbridge log','01:20 | 0kg\n01:21 | 18kg\n01:22 | 0kg\n올려놓은 사람 | 기록 없음','01:20 | 0 kg\n01:21 | 18 kg\n01:22 | 0 kg\nPlaced by | not recorded'),
    doc('belt','컨베이어 정비 기록','Conveyor service log','시각 | 00:40\n상태 | 2번 벨트 모터 정지\n전원 | 차단, 잠금표 부착\n재가동 | 없음','Time | 00:40\nState | belt 2 motor stopped\nPower | locked out\nRestarted | no')
  ],
  acts:[deed('sealbag','가방에 봉인끈을 둘러 따로 넘기기','Strap the bag and hand it over separately','도착지 별도 인계','Separate transfer on arrival',
    '시각 | 01:27\n번호 | KP 26C-06\n받은 사람 | 배순임\n무게 | 저울 위 0kg · 손으로 들면 18kg','Time | 01:27\nNo. | KP 26C-06\nReceived by | Bae Sunim\nWeight | 0 kg on the scale · 18 in the hand',{needs:['scale','cam|belt|tag'],on:'scale',from:['cam','tag','belt'],src:'baggage'})],
  cam:line('승객은 두 손을 판독기 위에 올려놓고 있다. 세 걸음 뒤에 가방이 서 있다.\n인원 | 1명\n감지선 | 2건','Both of the traveler’s hands are on the reader. A bag stands three steps behind.\nCount | 1\nSensor | 2'),
  view:{seen:1,hits:2,thing:'bag'},
  hazards:[{clear:'sealbag',out:['breach'],thing:'bag'}],
  links:[
    match('scale','belt','모터가 꺼져 있었다면서요. 그럼 제 가방은 뭘 타고 왔어요?','You said the motor was off. Then what brought my bag here?'),
    match('tag','scale','열두 키로였어요. 열여덟이면 여섯 키로가 더 있는 건데… 저 안에 뭐가 있어요?','It was twelve. If it’s eighteen there’s six more… What’s in there?'),
    match('cam','hands','저 손 안 뗐어요. 보셨죠? 저 손 안 뗐어요.','I never let go of the reader. You saw. I never let go.'),
    match('weight','scale','열두 키로요. 확실해요.','Twelve. I’m certain.')
  ],
  after:[when(['=admit','sealbag'],'수하물실 무전 — “06번, 저희가 가져간 가방 말입니다.”\n(정적)\n“손잡이 반대편은 누가 들고 있습니까?”','Baggage room, on the radio: “06, about that bag we took.”\n(silence)\n“Who’s carrying the other end of the handle?”'),
    when('=admit','발소리가 먼저 지나간다. 세 걸음 뒤에 바퀴 소리가 문을 지난다. 끄는 사람은 없다.','Footsteps go through first. Three steps later, wheels. No one is pulling them.'),
    when(['=hold','sealbag'],'격리실 안에서 차민경이 두 손을 펴 보인다. 바퀴가 벽을 치는 소리는 수하물실 무전에서 난다.','Mingyeong shows both palms in the holding room. The knock of wheels against a wall comes over the baggage radio.'),
    when('=hold','격리실 문이 닫힌다. 안에서 바퀴가 벽을 한 번 친다.','The holding room locks. Inside, a wheel knocks once against the wall.'),
    when(['=deny','sealbag'],'발소리가 멀어진다. 수하물실에서 저울 숫자를 다시 불러 달라고 한다.','The footsteps fade. The baggage room asks you to read the weight back to them.'),
    when('=deny','발소리는 멀어지는데 바퀴 소리는 창구 앞에 남는다.','The footsteps fade. The wheels stay in front of your booth.'),
    when('','아무도 나가지 않았다. 바퀴가 제자리에서 한 바퀴 돈다.','Nobody left. The wheels turn once on the spot.')],
  sets:[{if:['=admit','!sealbag'],flag:'bagIn'},{if:['!=admit','!sealbag','!=hold'],flag:'bagLeft'},{if:'sealbag',flag:'bagSealed'},{if:['=admit','sealbag'],add:['sunim',1]}],
  truth:[when(['sealbag','!=admit'],'가방은 수하물실로 넘겼다. 두 손이 비어 있던 차민경도 문을 통과하지 못했다. 봉인 뒤에는 승객만 허가해도 됐다.','The bag went to the baggage room. The traveler with empty hands did not pass. Once it was sealed, she could go through alone.'),
    when('sealbag','승객은 사람이고 가방은 사람의 수하물이 아니었다. 전원이 끊긴 벨트에서 스스로 나와 표 번호를 빌려 따라왔다. 가방을 따로 넘기고 승객을 통과시키는 것이 맞는 순서였다.','The traveler was human. The bag was not luggage. It left a dead belt by itself and borrowed her tag number. Hand the bag over first, then admit the traveler.'),
    when('','명단에는 한 명이었지만 문을 지날 것은 둘이었다. 멈춘 벨트, 스스로 변한 무게, 놓은 손. 계근대 기록에서 가방을 봉인해 따로 넘긴 뒤 승객만 통과시킬 수 있었다.','The list said one, but two things were waiting to pass. A dead belt, a weight that changed itself, two empty hands. The bag could have been strapped and handed over from the weighbridge log, then the traveler admitted alone.')]
};

const proxy={
  id:'proxy',face:'yeongbae',time:'01:41',seat:'V-04',booking:'유실물',
  name:line('조영배','Jo Yeongbae'),passport:'N 581102',born:'1958.11.02',
  slip:line('번호 | V-04\n시각 | 01:41\n인원 | 1명\n용무 | 보관소 출입 · 대리 수령','No. | V-04\nTime | 01:41\nCount | 1\nPurpose | Storage room, pickup by proxy'),
  first:line('이거 제 이름 아니에요. 제 이름이면 오히려 이상하죠, 대신 받으러 온 건데.','That’s not my name on it. It’d be stranger if it were. I’m picking it up for someone.'),
  questions:[
    q('who','누구 짐을 받으러 오셨어요?','Whose parcel is it?',
      '우리 시장 표복순 할머니요. 생선 가게 옆 가게. 저는 생선 가게고요.','Pyo Boksun, from our market. Her stall’s next to mine. I sell fish.'),
    q('why','본인은 왜 안 오셨대요?','Why didn’t she come herself?',
      '허리요. 김장 오십 포기 해 놓고 허리 멀쩡하면 그게 더 무섭죠.','Her back. She pickled fifty heads of cabbage. If her back were fine, that would scare me.'),
    q('red','바닥에 떨어진 이건 뭐죠?','What’s that on the floor?',
      '아이고, 샜네. 국물이에요, 국물. 휴지 좀 주세요. 이거 지금 안 닦으면 내일까지 냄새나요.','Oh no, it’s leaking. It’s juice, just juice. Got a tissue? It’ll stink till tomorrow otherwise.','cam',true),
    q('call','확인 전화는 받으셨대요?','Did she take the confirmation call?',
      '받긴 받았는데 언니 동생이 동시에 떠들어서 직원분이 고생했다던데요.','She did. Both sisters talked at once. I hear the clerk had a rough time.','phonelog')
  ],
  files:[
    doc('claim','수하물 인수증','Claim receipt','접수 | 11.11 01:41\n성명 | 표복순\n품목 | 스티로폼 상자 1개\n무게 | 9kg\n대리인 | 조영배','Received | Nov 11, 01:41\nName | Pyo Boksun\nItem | 1 styrofoam box\nWeight | 9 kg\nProxy | Jo Yeongbae'),
    doc('phonelog','전화 확인 기록','Confirmation call log','성명 | 표복순 본인\n시각 | 11.10 17:20\n대리인 | 조영배, 생선 가게\n비고 | 통화 중 두 사람 목소리. 옆에 동생','Name | Pyo Boksun, in person\nTime | Nov 10, 17:20\nProxy | Jo Yeongbae, fishmonger\nNote | two people on the line. Her sister was there'),
    doc('xray','엑스선 판독','X-ray reading','파손 | 상자 아래쪽 모서리, 같은 쪽에 붉은 액체\n품목 | 배추, 무, 유리병 2\n금속 | 없음\n생물 | 없음','Damage | broken lower corner, red liquid along that edge\nItem | cabbage, radish, 2 jars\nMetal | none\nLiving | none')
  ],
  cam:line('상자 모서리에서 붉은 액체가 떨어진다. 창구까지 점이 이어진다.\n인원 | 1명\n감지선 | 1건','Red liquid drips from a corner of the box. A dotted trail leads to the booth.\nCount | 1\nSensor | 1'),
  links:[
    match('claim','phonelog','복순 할머니 맞죠? 그분이 제 이름을 똑바로 불러 준 게 이번이 처음이에요.','That’s her, right? First time she’s ever said my name properly.'),
    match('cam','xray','김치라니까요. 병 하나 드려요? 농담이고, 휴지나 좀.','I told you, kimchi. Want a jar? Kidding. Just the tissue.'),
    match('who','phonelog','네, 생선 가게. 그렇게 적어 놨어요? 이름보다 정확하네.','Yes, the fishmonger. That’s what they wrote? More accurate than my name.')
  ],
  after:[when('=admit','젖은 휴지를 든 사람이 상자를 안고 지나간다. 자기가 흘린 자국을 전부 닦고 나간다.','Jo goes through hugging the box, a wet tissue in hand, wiping up every drop on the way out.'),
    when('','상자가 창구 앞에 남는다. 새벽 네 시쯤 병 하나가 스스로 뚜껑을 연다. 발효 때문이다. 아마도.','The box stays at the booth. Around four, a jar pops its own lid. Fermentation. Probably.')],
  sets:[{if:'=admit',flag:'kimchi'}],
  truth:line('다른 사람 이름이 적힌 상자, 바닥의 붉은 자국. 둘 다 설명이 됐다. 표복순 본인이 전화로 대리인을 확인했고 상자 안에는 김치만 있었다. 허가하면 됐다.','A stranger’s name and a red trail. Both had answers. Pyo confirmed her proxy by phone, and the box held kimchi. He could be admitted.')
};

const dog={
  id:'dog',face:'daeun',time:'02:03',seat:'31F',booking:'B2W08',
  name:line('신다은','Shin Daeun'),passport:'H 902277',born:'1985.03.30',
  first:line('소리 나는 거요? 애가 자는 소리예요. 깨우지 말아 주세요.','That sound? She’s asleep. Please don’t wake her.'),
  questions:[
    q('who','이동장에 누가 있죠?','Who’s in the carrier?',
      '보리요. 열일곱 살. 사람으로 치면 저희 할머니보다 언니예요.','Bori. She’s seventeen. In dog years she outranks my grandmother.'),
    q('why','왜 이 밤에 오셨어요?','Why come at this hour?',
      '얘가 처음 뛴 데가 여기 바다예요. 해 뜨는 거 보여 주고 싶어서요.','She ran for the first time on the beach here. I want her to have the sunrise.'),
    q('source','지금 이 소리는 어디서 나죠?','Where is that sound coming from?',
      '녹음기요. 아프기 전날 밤에 녹음해 둔 거예요. 이게 없으면 제가 잠이 안 와서요.','A recorder. I taped her the night before she got sick. I can’t sleep without it.','carrier',true),
    q('bell','방울은 왜 가져오셨어요?','Why did you bring the bell?',
      '묻어 주려고요. 모래 말고 풀 있는 데다. 모래는 파도가 가져가니까.','To bury it. In the grass, not the sand. The waves would take it.','carrier|vet')
  ],
  files:[
    doc('permit','동물 운송 신고서','Animal transport form','종류 | 개 · 보리\n나이 | 17세\n무게 | 3.2kg\n상태 | 11.09 신고 취소','Kind | dog, Bori\nAge | 17\nWeight | 3.2 kg\nState | cancelled Nov 9'),
    doc('vet','동물병원 기록','Vet record','종류 | 개 · 보리\n시각 | 11.09 19:40\n상태 | 사망 확인\n비고 | 보호자에게 담요와 방울을 돌려줌','Kind | dog, Bori\nTime | Nov 9, 19:40\nState | death confirmed\nNote | blanket and bell returned to owner'),
    doc('scale','계근대 기록','Weighbridge log','품목 | 이동장\n무게 | 2.1kg\n감지 | 움직임 없음','Item | pet carrier\nWeight | 2.1 kg\nMotion | none')
  ],
  acts:[deed('carrier','이동장을 열어 보기','Open the carrier','이동장 안','Inside the carrier','담요 | 1장, 접혀 있음\n방울 | 1개\n녹음기 | 1대, 재생 중\n생물 | 없음','Blanket | 1, folded\nBell | 1\nRecorder | 1, playing\nLiving | none',{needs:['permit|vet|scale'],on:'permit',from:['vet','scale'],src:'object'})],
  cam:line('이동장 안쪽이 비어 보인다. 숨소리가 규칙적으로 들린다.\n인원 | 1명\n감지선 | 1건','The carrier looks empty. Something inside breathes steadily.\nCount | 1\nSensor | 1'),
  links:[
    match('permit','vet','취소 전화할 때, 상담원분이 저보다 먼저 우셨어요.','When I called to cancel, the agent cried before I did.'),
    match('carrier','vet','그래도 이 안에 있는 것 같아서요. 이상하죠?','It still feels like she’s in there. Strange, isn’t it?'),
    match('cam','carrier','테이프가 사십 분이에요. 끝나면 제가 다시 돌려요.','The tape’s forty minutes. When it ends I start it over.')
  ],
  after:[when('=admit','방울 소리가 출구까지 간다. 감지선은 한 번만 울린다.','A small bell goes all the way to the exit. The sensor chimes once.'),
    when('','숨소리가 뚝 끊긴다. 테이프가 다 돌았다.','The breathing cuts off. The tape has run out.')],
  sets:[{if:'=admit',flag:'bori'}],
  truth:[when('carrier','열어 본 이동장에는 담요와 녹음기가 있었다. 숨소리는 녹음이고 신다은은 혼자 왔다.','The open carrier held a blanket and a recorder. The breathing was on tape. Shin traveled alone.'),
    when('','심사 종료 후 확인된 물품은 담요, 방울, 녹음기였다. 심사 중에는 취소된 신고서와 병원 기록으로 혼자 왔음을 확인할 수 있었다.','After inspection the blanket, bell and recorder were logged. The cancelled form and vet record had already accounted for a solo traveler.')]
};

const greeter={
  id:'greeter',face:'gicheol',time:'02:29',seat:'14B',booking:'S9K44',
  name:line('남기철','Nam Gicheol'),passport:'M 114905',born:'1961.12.19',
  first:line('마중 나올 사람 없어요. 없는데, 밖에 누가 제 이름을 들고 서 있대요.','Nobody’s meeting me. Nobody would. But they say someone’s out there holding my name.'),
  questions:[
    q('who','마중 나올 분이 있나요?','Is anyone meeting you?',
      '없어요. 배 타는 사람은 배가 마중하고 배가 배웅해요.','No one. If you work on ships, the ship sees you off and the ship takes you back.'),
    q('bag','짐은 찾으셨어요?','Did you get your bag?',
      '더플백 하나요. 근데 가족이 벌써 찾아갔다는데요. 저한테 그런 사람이 어딨어요.','One duffel. They tell me family already picked it up. What family?'),
    q('hand','이 글씨, 아는 분 겁니까?','Do you know this handwriting?',
      '…제 글씨인데요. 저 ‘ㄹ’을 저렇게 꺾어 쓰거든요. 저 오늘 아무것도 안 썼어요.','…That’s mine. I hook the letter like that. I haven’t written anything today.','pickup',true),
    q('board','밖에 선 사람이 보여요?','Can you see who’s out there?',
      '이름판은 보여요. 사람 키쯤에 떠 있는데, 드는 손이 안 보이네.','I see the sign. It’s up at head height. I don’t see the hand.','cam')
  ],
  files:[
    doc('pickup','마중 서명부','Pickup ledger','성명 | 남기철\n관계 | 가족\n시각 | 02:41\n인수 조건 | 인수 완료 시 마중인에게 인계\n서명 | 완료\n짐 | 더플백 1개 인수','Name | Nam Gicheol\nRelation | family\nTime | 02:41\nCondition | release to greeter on collection\nSignature | complete\nBags | 1 duffel collected'),
    doc('crew','선원 수첩','Seafarer’s book','성명 | 남기철\n관계 | 가족 칸 비어 있음 (1998년 정정)\n하선 | 11.11 18:30','Name | Nam Gicheol\nRelation | next of kin left blank (amended 1998)\nSigned off | Nov 11, 18:30'),
    doc('clock','창구 시계','Booth clock','시각 | 02:29\n확인 | 교환 시보와 일치','Time | 02:29\nChecked | matches the exchange time signal')
  ],
  acts:[deed('void','마중 서명을 무효로 돌리기','Void the pickup signature','마중 서명 정정','Pickup correction',
    '성명 | 남기철\n처리 | 본인 확인 전 서명 무효\n짐 | 더플백 회수\n이름판 | 글자가 먼저 사라짐. 줄에는 여전히 한 사람','Name | Nam Gicheol\nRuling | signed before confirmation, void\nBags | duffel recovered\nSign | the name fades first. One traveler still waits',{needs:'pickup',on:'pickup',src:'desk'})],
  cam:line('대기선에 한 명. 마중 구역에는 이름판이 눈높이에 떠 있다. 드는 사람은 없다.\n인원 | 1명\n감지선 | 1건','One person in lane. In the arrivals hall a name board hangs at eye level. No one holds it.\nCount | 1\nSensor | 1'),
  view:{seen:1,hits:1,thing:'board'},
  hazards:[{clear:'void',out:['harm']}],
  links:[
    match('pickup','clock','지금 두 시 이십구 분이죠? 저 사람은 벌써 사십일 분에 저를 데려갔네요.','It’s 2:29 now, isn’t it? So at 2:41 that one’s already taken me home.'),
    match('pickup','crew','가족 칸에 뭐라고 썼대요? 저 그 칸 비운 지 십 년인데.','What did they put under family? I’ve left that blank for ten years.'),
    match('who','pickup','없다니까요. 있으면 저도 좀 만나고 싶네.','There isn’t one. If there were, I’d like to meet them.')
  ],
  after:[when(['=admit','void'],'이름판이 바닥에 떨어진다. 남기철이 그걸 주워 쓰레기통에 넣고 간다.','The sign falls to the floor. Nam picks it up, drops it in a bin and walks on.'),
    when('=admit','02:41. 서명부의 시각과 출구의 시각이 같아진다. 이름판이 내려가고, 팔짱 낀 사람들처럼 발소리가 붙어서 멀어진다.','02:41. The ledger and the exit now show the same time. The sign lowers. Two sets of steps leave close together, as if arm in arm.'),
    when('','밖의 이름판이 천천히 돌아 이쪽을 본다. 이제 이름이 적혀 있지 않다.','Outside, the sign slowly turns to face you. There’s no name on it now.')],
  sets:[{if:['=admit','!void'],flag:'greeterTook'},{if:'void',flag:'greeterKnown'}],
  truth:[when(['void','!=admit'],'미래 시각의 마중 서명은 지웠지만 남기철은 통과하지 못했다. 그를 기다리던 이름판이 비었을 때 들여보낼 수 있었다.','The future pickup was voided, but Nam did not pass. Once the board went blank he could have gone through safely.'),
    when('void','마중 나온 것은 아직 오지 않은 시각에 서명했다. 서명을 무효로 돌리자 짐도 이름도 돌려놓았다. 그 뒤에 통과시킨 것이 맞았다.','The one who came to meet him had signed at a time that hadn’t happened yet. Voiding the signature gave back the bag and the name.'),
    when('','남기철에게는 가족이 없었고, 서명 시각은 십이 분 뒤였다. 마중 서명을 무효로 돌린 뒤 통과시켜야 했다.','Nam had no family, and the signature was twelve minutes in the future. The pickup had to be voided before he went through.')]
};

const cleaner={
  id:'cleaner',face:'malsun',time:'03:20',seat:'S-11',booking:'청소',
  name:line('고말순','Go Malsun'),passport:'직원 0311',born:'1946.02.08',
  slip:line('번호 | S-11\n시각 | 03:20\n인원 | 1명\n용무 | 직원 통로 · 습득물 신고','No. | S-11\nTime | 03:20\nCount | 1\nPurpose | Staff passage, found property'),
  first:line('나 청소하는 사람이에요. 가방을 주웠는데, 만 원짜리 두 장이 빈다고들 해서.','I clean here. I turned in a bag and now they’re saying two bills are missing.'),
  questions:[
    q('where','가방은 어디서 주우셨어요?','Where did you find it?',
      '스물일곱째 줄 밑에. 엎드려야 보이는 데. 남들은 거길 안 닦아요.','Under row 27. You have to lie down to see it. Nobody else mops there.'),
    q('money','현금은 보셨어요?','Did you see the cash?',
      '…봤지. 이만 원. 손자가 오늘이 그날이라고 난리를 쳐서 빼빼로 사 줬어. 월급날 넣어 놓으려고 했어요.','…I did. Twenty thousand. My grandson was howling for Pepero Day, so I bought him some. I was going to put it back on payday.','',true),
    q('heavy','카트가 무거워 보이네요.','That cart looks heavy.',
      [when('@bagLeft','아까부터 그러네. 비운 카트가 왜 이렇게 무거워. 바퀴 소리도 하나가 더 나고.','It’s been like this a while. I emptied it, so why’s it heavy? And there’s one wheel too many.'),
        when('','물이 반이에요. 나머지 반은 내 무릎이고.','Half of that’s water. The other half’s my knees.')],undefined,'cart'),
    q('ticket','가방에 다른 건 없었나요?','Anything else in the bag?',
      '표 쪼가리가 하나 있데. 주인 표는 A인데 그건 B야. 버릴까 하다가 뒀어요.','A scrap of a ticket. The owner’s was A. That one says B. I nearly threw it out.','found')
  ],
  files:[
    doc('found','습득물 신고서','Found property form','성명 | 고말순 (신고)\n장소 | 27열 좌석 아래\n품목 | 갈색 가방\n현금 | 적지 않음','Name | Go Malsun (finder)\nPlace | under row 27\nItem | brown bag\nCash | left blank'),
    doc('owner','분실 신고서','Lost property form',
      [when('^red>27A','성명 | 한소라\n장소 | 27A\n품목 | 갈색 가방\n현금 | 20,000원\n비고 | 통화됨. 내일 찾으러 온다고 함','Name | Han Sora\nPlace | 27A\nItem | brown bag\nCash | 20,000 won\nNote | reached by phone. Coming tomorrow'),
        when('','성명 | 한소라\n장소 | 27A\n품목 | 갈색 가방\n현금 | 20,000원\n비고 | 연락 안 됨','Name | Han Sora\nPlace | 27A\nItem | brown bag\nCash | 20,000 won\nNote | could not be reached')],undefined),
    doc('cart','청소 카트 계근','Cart weight',
      [when('@bagLeft','출발 | 31kg\n도착 | 49kg\n차이 | +18kg','Out | 31 kg\nBack | 49 kg\nChange | +18 kg'),
        when('','출발 | 31kg\n도착 | 31kg\n차이 | 0kg','Out | 31 kg\nBack | 31 kg\nChange | 0 kg')],undefined)
  ],
  acts:[
    deed('stub','표 조각을 봉투에 보관하기','Keep the ticket scrap in an envelope','증거 보관 · 표 조각 원본','Evidence · ticket scrap','좌석 | 27B\n판매 | 이력 없음\n글씨 | 인쇄가 아니라 볼펜으로 눌러쓴 숫자\n보관 | 06번 창구','Seat | 27B\nSale | none on record\nWriting | not printed, pressed in with a pen\nKept at | booth 06',{needs:'ticket',on:'found',src:'object',sets:[{flag:'stub27'}]}),
    deed('payback','변상 약속을 메모로 받기','Take a note promising repayment','민원 메모 · 변상','Service note · repayment','성명 | 고말순\n현금 | 20,000원, 월급날 갚음\n글씨 | “미안합니다. 손자한테는 말하지 말아 주세요.”','Name | Go Malsun\nCash | 20,000 won, repaid on payday\nWritten | “I’m sorry. Please don’t tell my grandson.”',{needs:'money',on:'owner',src:'desk',sets:[{flag:'payback'}]}),
    deed('cartout','카트를 세워 두고 사람만 지나가게 하기','Leave the cart. Let only the person through','통과 대상 변경 · 카트 제외','Gate list · cart excluded',[when('@bagLeft','시각 | 03:24\n카트 | 창구 앞에 고정\n무게 | 혼자 18kg이 늘었다 줄었다 함\n받은 사람 | 배순임','Time | 03:24\nCart | locked at the booth\nWeight | gaining and losing 18 kg by itself\nReceived by | Bae Sunim'),
      when('','시각 | 03:24\n카트 | 창구 앞에 고정\n무게 | 31kg 그대로\n비고 | 고말순이 걸레만 챙김','Time | 03:24\nCart | locked at the booth\nWeight | still 31 kg\nNote | Go took only the mop')],undefined,{needs:'cart',on:'cart',src:'baggage'})
  ],
  cam:[when('@bagLeft','사람 한 명과 카트 한 대. 카트 뒤에 남색 가방이 붙어 서 있다.\n인원 | 1명\n감지선 | 2건','One person, one cart. A navy bag stands close behind it.\nCount | 1\nSensor | 2'),
    when('','사람 한 명과 카트 한 대. 걸레 자국이 창구까지 곧게 이어진다.\n인원 | 1명\n감지선 | 1건','One person, one cart. A straight mopped line runs up to the booth.\nCount | 1\nSensor | 1')],
  hazards:[{if:'@bagLeft',clear:'cartout',out:['breach'],thing:'bag'}],
  links:[
    match('found','owner','만 원짜리 두 장이요. …내가 먼저 말하려고 했어요. 진짜로.','Two bills. …I was going to say it first. Honestly.'),
    match('money','owner','이만 원 맞아요. 딱 이만 원.','Twenty thousand, yes. Exactly that.'),
    match('cart','cam',[when('@bagLeft','저 가방 누구 거야? 나 저거 안 실었어요.','Whose bag is that? I never loaded that.'),when('','봐요, 깨끗하죠. 사진 찍어 놔요.','See? Spotless. Take a picture.')]),
    match('ticket','found','B. 비싼 자리인가 봐? 글씨를 이렇게 꾹꾹 눌러 썼네.','B. Must be a good seat. Look how hard they pressed.')
  ],
  after:[when(['=admit','@bagLeft','!cartout'],'빈 카트가 지나가고, 세 걸음 뒤에 바퀴 소리가 하나 더 지나간다.','The empty cart goes through. Three steps later, so does another set of wheels.'),
    when('=admit','직원 통로 불이 켜진다. 걸레 끄는 소리가 한참 동안 이어진다.','The staff corridor lights come on. A mop drags along for a good while.'),
    when('','아무도 닦지 않은 27열 아래가 카메라에 잡힌다.','On camera, the floor under row 27. No one has mopped it.')],
  sets:[{if:'=admit',flag:'malsun'},{if:['=admit','@bagLeft','!cartout'],flag:'bagIn'},{if:['@bagLeft','cartout'],flag:'bagSealed'},{if:['@bagLeft','cartout'],add:['sunim',1]},{if:['@bagLeft','cartout'],flag:'bagLeft',to:false}],
  truth:[when(['@bagLeft','cartout','=admit'],'변상 문제는 따로 남았다. 카트를 세워 두자 따라붙은 가방은 창구에 남고 고말순만 통과했다.','Repayment was a separate matter. With the cart held back, the bag stayed at the booth and only Go passed.'),
    when(['@bagLeft','cartout'],'카트와 가방은 창구에 묶어 뒀다. 고말순은 통과하지 못했다. 변상과 별개로 직원의 출입을 허가할 수 있었다.','The cart and bag stayed at the booth. Go did not pass. Repayment did not prevent admitting her.'),
    when('@bagLeft','고말순은 이만 원을 쓴 사람이지 침입자가 아니었다. 다만 앞서 창구에 남겨 둔 가방이 카트에 붙었다. 카트를 세워 두고 사람만 통과시켜야 했다.','Go had spent twenty thousand won. She was no intruder. But the bag left at your booth earlier had attached itself to the cart. The cart had to stay while she went through.'),
    when('','고말순은 손자에게 과자를 사 주려고 이만 원을 썼다. 돈을 가져간 일과 통과할 수 있는 사람인지는 다른 문제다. 직원 한 명을 허가하면 됐다.','Go spent the money on sweets for her grandson. Taking it was wrong, but it had nothing to do with whether she could pass. She was one employee and could be admitted.')]
};

export default {
  day:2,date:'2008.11.11',flight:'KP 417',vans:2,lines:3,
  title:line('유실물 06','Lost property 06'),
  open:[
    when('^red=deny','어젯밤 불허한 27B가 어디로 갔는지, 아침 회의에서는 아무도 묻지 않았다.','At the morning meeting nobody asked where the 27B you denied had gone.'),
    when('^red>27B','어젯밤 출구가 한 번 더 열렸다. 아침 회의록에는 “기기 오류”라고 적혔다.','Last night the exit opened one extra time. The morning minutes say “equipment error.”'),
    when('','어젯밤 06번 창구에서 나온 의자 하나가 젖어 있다. 닦은 사람도, 앉은 사람도 기록에 없다.','One chair in front of booth 06 is wet this evening. No record of who sat there or who wiped it.')],
  openMore:line('오늘부터 06번 창구가 유실물 보관소 출입도 본다. 서식은 다르지만 도장은 똑같다. 명단에 있는 건 전부 들어간다.','From tonight booth 06 also handles the lost property room. The form is different. The stamp is not. Whatever is on the list goes in.'),
  memo:[
    line('물건을 찾으러 온 사람도 같은 도장으로 통과한다. 접수표의 용무를 먼저 볼 것.','People collecting property pass on the same stamp. Read the purpose on the slip first.'),
    line('전화와 무전은 통화 탭에 남는다. 끊긴 통화도 다시 읽을 수 있다.','Calls stay under Phone. You can reread them after they end.'),
    line('자료를 열면 할 수 있는 조치가 그 자료 아래에 나온다. 조치도 기록으로 남는다.','Opening a record shows what you can do about it. What you do becomes a record too.'),
    line('한 가지 출처만 믿지 말 것. 숫자 두 개가 다르면 세 번째를 찾을 것.','Never trust a single source. If two numbers differ, look for a third.')],
  calls:[
    {id:'baeCall',at:1,title:line('내선 21 · 수하물 배순임','Ext. 21 · Bae Sunim, baggage'),
      body:line('(여자 목소리) 교환입니다. 06번 창구죠? …연결합니다.\n수하물 배순임이에요. 2번 벨트, 모터 내려놨는데 짐이 하나 더 나왔어요. 선생님 쪽으로 갔나 봐요.','(a woman) Exchange. Is this booth 06? …Connecting you.\nBae Sunim, baggage. I shut belt 2 down and one more bag came out. I think it went your way.'),
      choices:[
        {id:'tag',title:line('표 번호를 불러 주세요.','Read me the tag number.'),reply:line('KP 26C-06이요. …근데 선생님, 짐은 거짓말 안 해요. 이건 좀 하는 것 같아요.','KP 26C-06. …You know, bags don’t lie. This one might.'),sets:[{add:['sunim',1]},{flag:'baeTag'}]},
        {id:'stay',title:line('벨트 근처에 가지 마세요.','Stay away from the belt.'),reply:line('안 가요. 저 이 일 이십 년 했어요. 가지 말라는 덴 안 가요.','I won’t. Twenty years on this job. When someone says don’t go, I don’t.'),sets:[{add:['sunim',1]}]},
        {id:'shelve',title:line('그냥 창고에 넣어 두세요.','Just put it in storage.'),reply:line('…네. 제가 들어요? 혼자요?','…Right. I carry it? By myself?'),sets:[{add:['sunim',-1]}]}],
      missed:[{add:['sunim',-1]}]},
    {id:'doyunCall',at:4,title:line('무전 · 05번 강도윤','Radio · Kang Doyun, booth 05'),
      body:line('05번 강도윤입니다. 마중 구역에 이름판 든 사람 보이십니까. 저는 이름판만 보입니다. 확인.','Booth 05, Kang Doyun. Do you see someone with a name board in arrivals? I only see the board. Confirm.'),
      choices:[
        {id:'stay',title:line('내려가지 마세요. 서명부부터 볼게요.','Don’t go down. I’ll check the ledger.'),reply:line('알겠습니다. …커피 타 놨습니다. 두 봉 넣었습니다. 확인.','Understood. …I made coffee. Two sticks. Confirm.'),sets:[{add:['doyun',1]}]},
        {id:'go',title:line('가까이 가서 봐 주실래요?','Could you go take a look?'),reply:line('…가 보겠습니다. (한참 뒤) 이름이 바뀌었습니다. 제 이름입니다. 돌아가겠습니다. 확인.','…I’ll go. (a long pause) The name changed. It’s mine. I’m coming back. Confirm.'),sets:[{add:['doyun',-1]},{flag:'doyunNamed'}]}],
      missed:[{add:['doyun',-1]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:5,if:'@bagLeft',cue:'knock',level:1},{at:3,cue:'lamp',level:2}],
  roster:[umbrella,grip,proxy,dog,greeter,cleaner],
  close:[
    when('^grip+breach','퇴근길 버스에서 누군가 가방을 끈다. 뒤돌아보면 전부 앉아 있다.','On the bus home, someone is wheeling a bag. When you look back, everyone is sitting down.'),
    when('^cleaner+breach','퇴근길 버스에서 누군가 가방을 끈다. 뒤돌아보면 전부 앉아 있다.','On the bus home, someone is wheeling a bag. When you look back, everyone is sitting down.'),
    when('@bagSealed','수하물실 문 앞에 배순임이 의자를 놓고 앉아 있다. “무거운 건 괜찮아요. 가벼워질 때가 문제지.”','Bae Sunim has put a chair outside the baggage room. “Heavy is fine. It’s when it gets light that I worry.”'),
    when('','수하물실 저울이 밤새 0을 가리킨다. 아무도 끄지 않았다.','The baggage room scale reads zero all night. No one switched it off.')],
  closeMore:[
    when('^greeter+harm','남기철의 숙소에서 연락이 왔다. 짐만 와 있고 사람은 아직이라고.','Nam Gicheol’s inn called. His bag arrived. He hasn’t.'),
    when('@payback','고말순이 창구에 빼빼로 한 갑을 놓고 갔다. 영수증도 같이.','Go Malsun left a box of Pepero at your booth, with the receipt.'),
    when('@umbrella','버스 정류장에 노란 우산이 하나 서 있다. 비는 오지 않는다.','A yellow umbrella stands at the bus stop. It isn’t raining.'),
    when('','강도윤이 빈 커피믹스 봉지를 네 번 접어 버린다. 매일 네 번이다.','Doyun folds an empty coffee stick four times before throwing it away. Always four.')]
};
