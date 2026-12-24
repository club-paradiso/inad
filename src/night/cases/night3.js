// Night 3 · 2008.11.12 · Calls before arrival
import {line,q,doc,match,when,deed} from '../lines.js';

const interp={
  id:'interp',face:'lan',time:'01:08',seat:'09A',booking:'K3M77',
  name:line('응우옌 티 란','Nguyen Thi Lan'),passport:'B 4471902',born:'1980.08.14',
  first:line('저는 한국어 통역 필요 없습니다. 저는 한국어 통역 필요 없습니다.','I do not need a Korean interpreter. I do not need a Korean interpreter.'),
  questions:[
    q('why','무슨 일로 오셨어요?','What brings you here?','해진김 가공. 김 말립니다. 아침 여섯 시. 잘 부탁드립니다.','Haejin Seaweed. I dry seaweed. Six in the morning. I am in your care.'),
    q('again','방금 하신 말, 다시 해 주시겠어요?','Could you say that once more?','저는 한국어 통역 필요 없습니다. (손에 쥔 카드를 슬쩍 뒤집는다)','I do not need a Korean interpreter. (She sneaks a look at the back of a card.)','',true),
    q('card','그 카드 좀 봐도 될까요?','May I see that card?','(웃는다) 남편이 썼어요. 7번이 제일 좋다고. 근데 아무도 안 웃어요.','(laughs) My husband wrote it. He said number 7 is the best one. But nobody laughs.','cards'),
    q('husband','남편분은 어디 계세요?','Where is your husband?','밖에. 트럭. 자고 있어요, 아마. 어제도 배 탔어요.','Outside. In the truck. Asleep, maybe. He was on the boat yesterday too.','relay')
  ],
  files:[
    doc('cards','손글씨 문장 카드','Handwritten phrase card','문장 | 12개, 번호 있음\n호흡 | 기재 없음\n7번 | 저는 한국어 통역 필요 없습니다\n뒷면 | 못 알아들으면 웃고 7번','Phrase | 12, numbered\nBreath | not recorded\nNo. 7 | I do not need a Korean interpreter\nBack | If you don’t understand, smile and say 7'),
    doc('invite','고용 확인서','Employment letter','성명 | 응우옌 티 란\n일터 | 해진김 가공\n시작 | 11.13 06:00\n숙소 | 배우자와 같은 주소','Name | Nguyen Thi Lan\nWork | Haejin Seaweed\nStart | Nov 13, 06:00\nLodging | same address as spouse'),
    doc('voice','인터폰 음성 분석','Intercom analysis','화자 | 1명, 독립\n문장 | 7번 문장 2회\n호흡 | 두 번 모두 다름\n겹치는 녹음 | 없음','Speakers | 1, independent\nPhrase | no. 7, twice\nBreath | different each time\nMatching tape | none')
  ],
  acts:[deed('relay','전화로 통역 연결하기','Connect a phone interpreter','통역 통화 기록','Interpreter call','성명 | 본인이 말한 이름과 여권 일치\n일터 | 본인 진술과 일치\n본인 말 | “7번이 무슨 뜻인지 이제 알았어요. 남편을 가만두지 않겠어요.”','Name | matches passport\nWork | matches her statement\nIn her words | “Now I know what number 7 means. My husband is in trouble.”',{needs:'',on:'phone',src:'interpreter',cost:1})],
  cam:line('여행객이 카드 한 장을 엄지로 넘긴다. 입술이 먼저 움직이고 소리가 뒤따른다.\n인원 | 1명\n감지선 | 1건','She thumbs a small card. Her lips rehearse, then the sound follows.\nCount | 1\nSensor | 1'),
  links:[
    match('voice','cards','…들켰어요? 7번?','…You found out? Number 7?'),
    match('again','cards','네. 이거. 7번.','Yes. This. Number 7.'),
    match('why','invite','해진김. 네. 김, 맛있어요.','Haejin Seaweed. Yes. Seaweed, delicious.'),
    match('invite','voice','목소리… 저 하나예요. 연습은 많이 했어요.','My voice… just me. I practiced a lot.')
  ],
  after:[when('=admit','주차장에서 트럭 경적이 짧게 한 번. 이어서 누군가 혼나는 소리.','One short honk from a truck outside, then the sound of someone getting told off.'),
    when('','카드가 창구에 남는다. 뒷면에 새 글씨가 있다. “7번 쓰지 마.”','The card is left at the booth. New writing on the back: “Do not use 7.”')],
  sets:[{if:'=admit',flag:'lan'}],
  truth:line('같은 문장을 두 번 똑같이 말한 건 외운 문장이었기 때문이다. 숨소리는 매번 달랐고 카드에 그 문장이 적혀 있었다. 말이 서툰 것은 아무 근거도 아니다. 허가하면 됐다.','She repeated a memorized line. Her breathing differed each time, and the line was on her card. Halting speech is not evidence of anything. She could be admitted.')
};

const courier={
  id:'courier',face:'yujeong',time:'01:22',seat:'04C',booking:'긴급',
  name:line('권유정','Kwon Yujeong'),passport:'H 550318',born:'1975.12.01',
  first:line('이 상자, 네 시간 남았어요. 오래 안 걸리죠?','This box has four hours left. This won’t take long, will it?'),
  questions:[
    q('what','상자 안에 뭐가 들었죠?','What’s in the box?','각막 두 개요. 한 분 게 두 분한테 가요. 흔들면 안 되니까 저도 뛰면 안 되고요. 그게 제일 힘들어요.','Two corneas. One donor, two patients. I can’t shake it, so I can’t run. That’s the hardest part.'),
    q('who','누가 기다리고 있어요?','Who’s waiting for you?','해진의료원 안과요. 아이가 먼저예요. 아침에 눈 뜨면 엄마 얼굴부터 볼 거예요.','Ophthalmology at Haejin Medical. The child goes first. In the morning, the first thing they see will be their mother.'),
    q('phone','병원에서 내선으로 연락할 수 있나요?','Can the hospital call on an extension?',
      [when('fake','저 아직 도착했다고 말 안 했는데요. 거긴 외선으로만 걸어요. 번호 뭐라고 떴어요?','I haven’t told them I landed. They only call outside lines. What number came up?'),
       when('','공항 내선은 없어요. 늘 병원 대표번호로 연락해요.','They have no airport extension. I always use the hospital switchboard.')],undefined,'fake|exts',true)
  ],
  files:[
    doc('permit','장기 운송 증명서','Organ transport permit','품목 | 각막 2\n운송인 | 권유정\n유효 | 11.12 05:20까지\n받는 곳 | 해진의료원 안과','Item | 2 corneas\nCourier | Kwon Yujeong\nValid | until Nov 12, 05:20\nTo | Haejin Medical, ophthalmology'),
    doc('exts','공항 내선 목록','Airport extension list','05번 | 05번 창구\n09번 | 2005년 등록 폐지\n21번 | 수하물\n병원 | 내선 없음, 외선만','05 | booth 05\n09 | delisted in 2005\n21 | baggage\nHospital | no extension, outside line only',{src:'directory'})
  ],
  acts:[deed('hospital','병원 대표번호로 직접 걸기','Call the hospital’s main number','병원 회신','Hospital reply','시각 | 01:25\n운송인 | 권유정, 도착 대기 중\n받는 곳 | 안과 당직\n비고 | 공항에 전화한 적 없음','Time | 01:25\nCourier | Kwon Yujeong, expected\nTo | ophthalmology on call\nNote | never phoned the airport',{on:'phone',src:'hospital',cost:1})],
  cam:line('흰 상자를 두 팔로 안고 있다. 온도계 바늘이 초록 칸에 있다.\n인원 | 1명\n감지선 | 1건','The traveler holds a white box in both arms. The thermometer sits in the green.\nCount | 1\nSensor | 1'),
  links:[
    match('permit','hospital','네, 저 맞아요. 이제 가도 돼요?','Yes, that’s me. Can I go now?'),
    match('fake','exts','09번이요? 없는 번호에서 전화가 왔다고요?','Extension 09? You got a call from a number that doesn’t exist?'),
    match('permit','exts','병원은 내선이 없어요. 제가 이 길을 몇 번 왔는데.','The hospital has no extension here. I’ve made this run plenty of times.'),
    match('fake','hospital','…그럼 아까 그건 누구였는데요.','…Then who was that before?')
  ],
  after:[when('=admit','빠른 걸음. 뛰지는 않는다. 구급차 문이 닫힐 때까지 한 번도 뛰지 않는다.','Fast steps, never a run. Not once, all the way to the ambulance.'),
    when('','상자의 온도계 바늘이 초록 칸 끝에 닿는다. 09번에서 또 벨이 울린다. 받지 않아도 말한다. “고맙습니다.”','The needle on the box reaches the edge of the green. Line 09 rings again. It speaks without being answered: “Thank you.”')],
  sets:[{if:'=admit',flag:'cornea'},{if:'hospital',flag:'fakeCaught'}],
  truth:line('병원이라던 전화는 2005년에 등록 폐지된 09번 선로에서 왔다. 병원에는 내선이 없다. 권유정의 운송 증명은 진짜였고 시간이 정해져 있었다. 허가하면 됐다.','The “hospital” called from line 09, delisted in 2005. The hospital has no extension. The permit was genuine and the clock was running. She could be admitted.')
};

const double05={
  id:'double05',face:'doyun',time:'01:50',seat:'S-05',booking:'직원',
  name:line('강도윤','Kang Doyun'),passport:'직원 0205',born:'1973.10.10',
  slip:line('번호 | S-05\n시각 | 01:50\n인원 | 1명\n용무 | 직원 통로 · 휴식','No. | S-05\nTime | 01:50\nCount | 1\nPurpose | Staff passage, break'),
  first:line('05번 강도윤입니다. 잠깐 바람 좀 쐬려고요. …왜 그렇게 보십니까.','Booth 05, Kang Doyun. Just stepping out for air. …Why are you looking at me like that?'),
  questions:[
    q('coffee','커피믹스 몇 봉 넣으세요?','How many coffee sticks do you use?','두 봉이요. 하린이가 하나만 넣으라고 하는데, 하나면 안 깹니다. 확인.','Two. My daughter says one. One doesn’t wake me up. Confirm.','',true),
    q('radio','방금 무전하셨어요?','Did you just radio me?','무전기는 05번 책상에 두고 왔는데요. …저 목소리, 저예요?','I left my radio on the desk. …That voice. Is that me?','voicelog|imposter',true),
    q('air','밖에 뭐가 있어요?','What’s out there?','공중전화요. 딸이 자기 전에 한 번은 걸라고 해서. 이 시간엔 자는데, 자동응답기에다 대고 합니다.','A pay phone. My daughter wants one call before bed. She’s asleep by now, so I talk to the machine.'),
    q('nine','09번 선로 아세요?','Do you know line 09?','옛날 교환실로 가던 선이요. 제가 신입일 때 끊었다고 들었습니다. 끊는 건 못 봤습니다.','It used to run to the old exchange. I was told they cut it when I was new. I never saw it cut.','voicelog')
  ],
  files:[
    doc('badge','직원 출입 기록','Staff entry log','성명 | 강도윤\n시각 | 11.11 21:58\n방법 | 지문\n현재 위치 | 06번 앞','Name | Kang Doyun\nTime | Nov 11, 21:58\nMethod | fingerprint\nNow at | booth 06',{src:'door'}),
    doc('voicelog','무전 수신 기록','Radio reception log','시각 | 01:49\n보낸 곳 | 09번 선로\n음성 | 오⌇번 강도⌇윤입니다 · 어젯밤 녹음과 겹침\n호흡 | 없음','Time | 01:49\nSent from | line 09\nVoice | Booth⌇five, Kang Do⌇yun · matches last night\nBreaths | none'),
    {id:'desk05',title:line('05번 창구 카메라','Booth 05 camera'),body:line('빈 의자에 겉옷이 걸려 있다. 종이컵 옆에 커피믹스 봉지 두 개. 책상 위 무전기에 불이 들어와 있다.\n인원 | 0명\n시각 | 01:49','A jacket on an empty chair. Two coffee sticks beside a paper cup. The radio on the desk is lit.\nCount | 0\nTime | 01:49'),feed:true,scene:'booth',src:'cctv05'}
  ],
  acts:[deed('cut09','09번 선로를 차단하기','Cut line 09','선로 차단 기록','Line cut-off','선로 | 09번\n시각 | 01:53\n상태 | 차단\n비고 | 차단 뒤 2초 동안 “확인”이 이어짐','Line | 09\nTime | 01:53\nState | cut\nNote | “Confirm” kept repeating for two seconds after',{needs:'voicelog',on:'voicelog',src:'line',sets:[{flag:'cut09'}]})],
  cam:line('강도윤이 유리에 비친 자기 얼굴을 보고 있다. 빈손이다.\n인원 | 1명\n감지선 | 1건','Doyun stares at his own reflection. His hands are empty.\nCount | 1\nSensor | 1'),
  links:[
    match('badge','voicelog','저는 열 시에 지문 찍고 들어왔습니다. 09번은… 제가 있을 자리가 아니고요.','I clocked in with my fingerprint at ten. Line 09… isn’t somewhere I could be.'),
    match('voicelog','desk05','01:49. 빈 책상의 무전기가 두 번 끊어져 깜빡인다.','01:49. The radio on the empty desk flickers twice.'),
    match('desk05','radio','네, 저기요. 제 무전기. …불이 왜 켜져 있죠.','Yes, there. My radio. …Why is it lit?'),
    match('desk05','coffee','두 봉이요. 확인하셨죠? 확인.','Two sticks. You checked? Confirm.'),
    match('voicelog','radio','숨을 안 쉬네요. 저는 말하기 전에 꼭 쉬거든요.','It doesn’t breathe. I always do before I talk.')
  ],
  after:[when(['=admit','cut09'],'공중전화 앞에서 강도윤이 동전을 고른다. 무전기는 조용하다.','Doyun sorts coins at the pay phone. The radio stays quiet.'),
    when('=admit','공중전화 앞에서 강도윤이 동전을 고른다. 같은 순간 무전기가 말한다. “05번 강도윤입니다. 확인.”','Doyun sorts coins at the pay phone. At the same moment your radio says, “Booth 05, Kang Doyun. Confirm.”'),
    when('=hold','격리실에서 강도윤이 동전을 센다. “하린이 자동응답기… 삼십 초면 되는데요.”','In the holding room Doyun counts his coins. “The answering machine… I only need thirty seconds.”'),
    when('','강도윤이 05번으로 돌아간다. 의자에 앉아 무전기를 보고만 있다.','Doyun goes back to booth 05. He sits and stares at the radio.')],
  sets:[{if:'=admit',add:['doyun',1]},{if:'!=admit',add:['doyun',-2]},{if:'!cut09',flag:'wire09'}],
  truth:line('창구 앞에 있던 쪽이 강도윤이었다. 무전은 등록이 폐지된 09번 선로에서 왔고, 숨소리 없이 어젯밤 통화를 잘라 붙인 소리였다. 허가하고 선로를 끊는 것이 가장 안전했다.','The man at the window was Doyun. The radio voice came down a dead line, breathless, spliced from last night’s call. Admitting him and cutting line 09 was safest.')
};

const choir={
  id:'choir',face:'minu',time:'02:14',seat:'40A',booking:'G0G0G',
  name:line('도민우','Do Minu'),passport:'H 400001',born:'1970.01.01',
  rows:[{seat:'40A',role:'threat'},{seat:'40B',role:'threat',name:line('도민지','Do Minji')},{seat:'40C',role:'threat',name:line('도민서','Do Minseo')}],
  first:line('저희는 / 합창단 / 이에요. (세 사람이 한 마디씩 나눠 말한다)','We are / the / choir. (The three of them share one sentence.)'),
  questions:[
    q('names','각자 성함을 말해 주세요.','Say your names, one at a time.','도민우. 도민지. 도민서. …맞죠? 맞죠? 맞죠?','Do Minu. Do Minji. Do Minseo. …Correct? Correct? Correct?'),
    q('sing','한 소절 불러 보시겠어요?','Would you sing me a line?','(화음이 없다. 세 목소리가 같은 음을 내고, 같은 숨에서 멈춘다)','(No harmony. Three voices hold one note and stop on one breath.)','',true),
    q('sick','학생들은 독감으로 취소됐다던데요.','I’m told the students cancelled. Flu.','나았어요. / 나았어요. / 나았어요.','They got better. / Better. / Better.','school',true)
  ],
  files:[
    doc('school','학교 공문','School notice','인원 | 인솔 1명, 학생 2명\n상태 | 11.11 전원 취소 (독감)\n인솔 | 도민우, 학교 병가 중','Count | 1 teacher, 2 students\nState | all cancelled Nov 11 (flu)\nTeacher | Do Minu, on sick leave'),
    doc('breath','대기선 생체 감지','Lane vital signs','인원 | 3명\n심박 | 1개\n들숨 | 4초마다 1회, 셋이 동시에','Count | 3\nHeartbeats | 1\nBreaths | once every 4 s, all three together',{src:'vitals'}),
    doc('sales','출발지 판매 원장','Departure ledger','좌석 | 40A · 40B · 40C\n상태 | 11.11 환불 완료\n탑승 | 게이트 기록 1건','Seat | 40A · 40B · 40C\nState | refunded Nov 11\nBoarded | 1 gate record')
  ],
  acts:[deed('apart','개별 문답 · 세 칸에서 같은 질문하기','Individual interviews · ask in three booths','개별 문답 기록','Separate interviews','40A | “물이 찼어요”\n40B | “물이 찼어요”\n40C | “물이 찼어요”\n시각 | 02:16:08, 세 칸 모두 같음\n방음 | 서로 들을 수 없음','40A | “The water came in”\n40B | “The water came in”\n40C | “The water came in”\nTime | 02:16:08 in all three rooms\nSoundproofing | they cannot hear each other',{needs:'names|sing',on:'breath',src:'interview'})],
  cam:line('세 사람이 서 있다. 바닥 그림자는 가운데 하나뿐이다.\n인원 | 3명\n감지선 | 1건','Three people stand in line. Only the middle one has a shadow.\nCount | 3\nSensor | 1'),
  view:{seen:3,hits:1,shadows:[1]},
  links:[
    match('breath','school','아프면 / 같이 / 아파요.','When we’re ill / we’re all / ill.'),
    match('breath','apart','하나니까요. / 하나 / 니까요.','Because we’re one. / Because / one.'),
    match('sales','school','돈은 / 돌려받았고 / 우리는 왔어요.','The money / went back / and we came.'),
    match('sing','breath','(셋이 동시에 숨을 참는다. 감지기 숫자가 0이 된다)','(All three hold their breath. The monitor drops to zero.)')
  ],
  after:[when('=deny','세 사람이 돌아선다. 발소리는 한 사람 것이다.','The three of them turn around. There is only one set of footsteps.'),
    when('=hold','격리실 한 칸에 셋이 들어간다. 자리는 남는다.','All three go into the one room. There’s space left over.'),
    when('=split','센서는 두 번 울린다. 문을 넘은 둘이 입을 다문다. 창구에 남은 한 명이 세 목소리로 다음 소절을 부른다.','The sensor chimes twice. The two who passed fall silent. The one left behind sings the next line in three voices.'),
    when('','출구가 열린다. 한 사람 발소리가 세 번 울린다. 안내방송이 노래의 다음 소절을 부르기 시작한다.','The gate opens. One set of footsteps, three chimes. The PA begins the next line of the song.')],
  sets:[{if:'+breach',flag:'choirIn'}],
  truth:line('심박 하나, 들숨 하나, 표는 전부 환불됐고 인솔자는 병가로 집에 있었다. 세 사람 모습의 한 무리였다. 가족처럼 나누면 남은 쪽이 들어온다. 전원 불허하거나 함께 격리해야 했다.','One heartbeat, one breath. The tickets were refunded and the teacher was home sick. It was one thing in three bodies. Splitting it only lets the rest in. Refuse or hold all of them.')
};

const sisters={
  id:'sisters',face:'boksun',time:'02:35',seat:'12A',booking:'P5Y05',
  name:line('표복순','Pyo Boksun'),passport:'H 119340',born:'1938.04.17',
  rows:[{seat:'12A',role:'human'},{seat:'12B',role:'human',name:line('표복희','Pyo Bokhui'),face:'bokhui'}],
  first:[when('@kimchi','김치 받았어요. 국물이 좀 비었더라. (동생이 고개를 젓는다) 동생은 손으로 말해요.','We got the kimchi. Short on juice, though. (Her sister shakes her head.) My sister signs.'),
    when('','동생 몫까지 제가 말해요. 얘는 손으로 하고요. 그나저나 여기가 김치 안 내준 창구죠?','I do the talking for us both. My sister uses her hands. By the way, isn’t this the booth that kept our kimchi?')],
  questions:[
    q('where','어디 다녀오세요?','Where have you been?','뭍에 시집간 막내네요. 얘가 이모할머니 된 기념으로다가.','Our youngest’s place on the mainland. My sister’s a great-aunt now.'),
    q('direct','표복희 씨에게 필담으로 여쭤볼까요?','May I ask Bokhui in writing?',[when('@kimchi','표복희 필담 · “언니가 국물부터 마셨어요. 인수증은 11월 11일 01:41.”','Bokhui writes · “She drank the brine first. Receipt dated Nov 11, 01:41.”'),when('','(표복희가 종이에 쓴다) “언니는 말이 길어요. 저한테 물으면 빨라요.”','(Bokhui writes on paper) “My sister talks too much. Ask me, it’s faster.”')],undefined,'',true),
    q('same','두 분, 손이 똑같이 움직이시네요.','Your hands move at the same time.','오십 년을 같이 떠들면 그렇게 돼요. 얘가 먼저 시작하고 나는 받아쓰는 거지.','Fifty years of chattering together. She starts. I just take dictation.','cam')
  ],
  files:[
    doc('breath','대기선 생체 감지','Lane vital signs','인원 | 2명\n심박 | 2개\n들숨 | 서로 다름','Count | 2\nHeartbeats | 2\nBreaths | not in step',{src:'vitals'}),
    doc('relay','통신 중계 기록','Relay service log','시각 | 11.10 17:20\n성명 | 표복순, 표복희\n내용 | 김치 맡길 사람을 두고 7분 다툼','Time | Nov 10, 17:20\nName | Pyo Boksun, Pyo Bokhui\nContent | argued seven minutes over who’d carry the kimchi'),
    doc('sales','출발지 판매 원장','Departure ledger','좌석 | 12A · 12B\n상태 | 두 장 모두 현장 구매\n탑승 | 게이트 기록 2건','Seat | 12A · 12B\nState | both bought at the counter\nBoarded | 2 gate records')
  ],
  cam:line('두 사람이 같은 순간에 같은 손짓을 한다. 그림자는 둘이다.\n인원 | 2명\n감지선 | 2건','Two people make the same gesture at the same moment. There are two shadows.\nCount | 2\nSensor | 2'),
  view:{shadows:[0,1]},
  links:[
    match('breath','cam','둘이지 그럼, 하나로 보여요? 살이 좀 쪘나.','Of course there’s two. We look like one? Have I put on weight?'),
    match('relay','direct','(표복희가 쓴다) “그때 제가 이겼어요.”','(Bokhui writes) “I won that argument.”'),
    match('sales','breath','표도 두 장, 도시락도 두 개. 얘가 내 것까지 먹어서 그렇지.','Two tickets, two lunches. Not that I got to eat mine.'),
    match('same','cam','보세요, 얘가 반 박자 빨라요.','Look closely. She’s half a beat ahead.')
  ],
  after:[when('=admit','두 사람이 나란히 나간다. 센서가 두 번 울리고, 둘은 손으로 계속 떠든다.','They leave side by side. Two chimes. Their hands never stop talking.'),
    when('=split','한 사람이 문 안쪽에서, 한 사람이 문 바깥에서 같은 손짓을 한다.','One on each side of the glass, making the same sign.'),
    when('','두 사람이 의자에 앉는다. 손이 처음으로 멈춘다.','They sit down together. For the first time, their hands are still.')],
  sets:[{if:'=admit',flag:'sisters'}],
  truth:line('앞 손님들과 비슷해 보였지만 심박도 들숨도 둘이었다. 오래 같이 산 자매다. 수어로 말하는 것은 의심할 이유가 아니다. 두 사람 모두 허가해야 했다.','They resembled the last group, but there were two hearts and two breaths. Sisters who have lived together for decades. Signing is no reason for suspicion. Both should have gone through.')
};

const mother={
  id:'mother',face:'seoyeong',time:'02:52',seat:'08D',booking:'C1V44',
  name:line('민서영','Min Seoyeong'),passport:'H 727205',born:'1974.07.08',
  first:line('우리 애가 왜 저기서 저를 불러요? 걔 지금 집에 있는데.','Why is my son calling me over the speakers? He’s at home.'),
  questions:[
    q('voice','아드님 목소리가 맞아요?','Is it really his voice?','똑같아요. 똑같은데… 얘는 지난주에 앞니가 빠졌거든요. 바람이 새야 되는데 안 새요.','Exactly his. Except… he lost his front teeth last week. It should whistle. It doesn’t.','pa',true),
    q('kid','아드님은 누구랑 있어요?','Who’s with him now?','애 아빠요. 자고 있을 거예요. 여섯 살이라 한번 자면 업어 가도 몰라요.','His father. He’ll be asleep. He’s six. You could carry him off and he’d never wake.'),
    q('go','방송실에 가실 생각이세요?','Are you going to go to the PA room?','엄마가 어떻게 안 가요. 아닌 거 알아도 발이 가요.','How could I not? Even knowing it isn’t him, my feet are already going.','pa')
  ],
  files:[
    doc('pa','안내방송 송출 기록','PA broadcast log','시각 | 02:49\n보낸 곳 | 제2방송실\n전원 | 2004년부터 차단\n문구 | “민서영 엄마, 방송실로 와 주세요”','Time | 02:49\nSent from | PA room 2\nPower | cut off since 2004\nText | “Min Seoyeong, Mommy, please come to the PA room”'),
    doc('lostkid','미아 보호 대장','Lost children register','시각 | 2003.11.10 23:40\n나이 | 여섯 살쯤\n이름 | 말하지 않음\n찾아간 사람 | 없음\n기다린 곳 | 제2방송실','Time | Nov 10, 2003, 23:40\nAge | about six\nName | would not say\nCollected by | no one\nWaited in | PA room 2')
  ],
  acts:[
    deed('homecall','집에 전화를 연결해 주기','Put a call through to her home','집 통화 기록','Call home','시각 | 02:55\n받은 사람 | 남편, 아이\n아이 말 | “엄마 언제 와아” (바람 새는 소리)\n집에 있음 | 확인','Time | 02:55\nAnswered by | husband, child\nChild said | “Mommy, when are you coming?” (whistling)\nAt home | confirmed',{on:'phone',src:'home',cost:1}),
    deed('closehall','제2방송실 통로 닫기','Close the corridor to PA room 2','통로 폐쇄 기록','Corridor closed','장소 | 제2방송실 앞\n시각 | 02:56\n상태 | 셔터 내림\n비고 | 안쪽에서 문을 두드리다 멈춤','Place | PA room 2\nTime | 02:56\nState | shutter down\nNote | knocking from inside, then none',{needs:'pa',on:'pa',src:'door'})],
  cam:line('승객이 자꾸 천장 스피커를 본다. 복도 끝 문이 한 뼘 열려 있다.\n인원 | 1명\n감지선 | 1건','She keeps looking up at the speaker. A door at the end of the hall is open a hand’s width.\nCount | 1\nSensor | 1'),
  hazards:[{clear:'homecall|closehall',out:['harm']}],
  links:[
    match('pa','lostkid','여섯 살… 아무도 안 왔대요? 오 년 동안?','Six years old… Nobody came? For five years?'),
    match('homecall','voice','들으셨죠? 바람 새죠? 저게 우리 애예요.','Hear that? The whistle? That’s mine.'),
    match('pa','homecall','그럼 저기 있는 애는… 누구 애예요.','Then whose child… is that one?'),
    match('pa','voice','제 이름을 아는데, 앞니 빠진 건 모르네요.','It knows my name. It doesn’t know about his teeth.')
  ],
  after:[when(['=admit','homecall','closehall'],'문에 걸쇠가 걸린다. 전화기에서 아이가 엄마를 부르자 발소리가 출구로 돌아선다.','The latch catches. A child calls Mum down the line and the steps turn toward the exit.'),
    when(['=admit','homecall'],'수화기 너머로 아이가 잠꼬대를 한다. 엄마의 발소리가 방송실 앞에서 멈췄다가 출구로 방향을 튼다.','A child murmurs in sleep on the line. The mother’s steps stop outside the PA room, then turn toward the exit.'),
    when(['=admit','closehall'],'방송실 문이 걸쇠에 한 번 걸린다. 손잡이가 아래로 내려간 채다. 승객은 출구를 지난다.','The PA door catches on the latch. Its handle stays down as the traveler passes the exit.'),
    when('=admit','센서는 울렸는데 출구에는 아무도 없다. 복도 끝 문이 닫히고, 방송이 말한다. “엄마 왔다.”','The sensor chimed, but no one is at the exit. The door down the hall closes. The PA says, “Mommy’s here.”'),
    when('','스피커가 밤새 같은 이름을 부른다. 목소리가 점점 작아진다.','All night the speaker calls the same name, a little softer each time.')],
  sets:[{if:'lostkid',flag:'kidSeen'},{if:['=admit','!homecall','!closehall'],flag:'kidTook'}],
  truth:[when(['homecall|closehall','!=admit'],'방송실로 유인되는 일은 막았지만 민서영은 통과하지 못했다. 아이는 집에 있었다. 조치 뒤에는 어머니를 허가할 수 있었다.','You kept her away from the PA room, but Min did not pass. Her child was home. She could have been admitted after the intervention.'),
    when('homecall|closehall','아이는 집에서 자고 있었다. 방송은 전원이 끊긴 방에서 나왔고, 2003년에 아무도 찾아가지 않은 아이가 있었다. 부르는 소리부터 끊고 통과시킨 것이 맞았다.','Her son was home in bed. The voice came from a room with no power, where a child had waited since 2003. Breaking the call first, then admitting her, was right.'),
    when('','민서영은 사람이었지만 그대로 내보내면 방송실로 간다. 집에 전화를 연결해 주거나 통로를 닫은 뒤 허가해야 했다.','She was human, but sent through as she was, she would follow the voice. Call her home or close the corridor first, then admit her.')]
};

const repair={
  id:'repair',face:'boseok',time:'03:21',seat:'S-30',booking:'작업',
  name:line('황보석','Hwang Boseok'),passport:'N 560929',born:'1956.09.29',
  slip:line('번호 | S-30\n시각 | 03:21\n인원 | 1명\n용무 | 작업자 출입 · 통신','No. | S-30\nTime | 03:21\nCount | 1\nPurpose | Contractor, phone lines'),
  first:line('전화선 보러 왔어요. 신고한 분이 구영선 씨라는데… 이분 이름이 왜 여기 있지.','I’m here about the phone line. The request is from Gu Yeongseon… Why would her name be on this?'),
  questions:[
    q('who','구영선 씨를 아세요?','You know Gu Yeongseon?','교환실 누님이요. 하루에 백 번을 “연결합니다” 하고, 꼭 한 박자 쉬었어요. 상대가 받았나 들어 보느라고.','She ran the exchange. A hundred times a day she’d say “Connecting you,” then wait a beat, to hear if they’d picked up.','',true),
    q('room','교환실이 어디 있죠?','Where is the exchange room?','없어요. 2004년에 제가 뜯었는데. 누님 의자까지 제 손으로 내렸어요. …누가 받아요, 그럼. 지금 그 전화를.','There isn’t one. I tore it out in 2004. I carried her chair down myself. …So who answers it now?','plan',true),
    q('nine','09번 선로는 뭐죠?','What about line 09?',[when('@cut09','누가 끊어 놨네요. 깔끔하게. 근데 이거, 우리 쪽 사람이 한 건 아니에요. 매듭이 반대야.','Somebody’s already cut it. Neat job. Not one of ours, though. The knot’s backwards.'),
      when('','살아 있어요. 전기도 안 먹는데 신호가 와요. 끊어 드릴게요. 원래 그러려고 온 거니까.','It’s live. No current, and still a signal. I’ll cut it. That’s what I came for.')],undefined,'order'),
    q('tools','가방에 잘린 선이 많네요.','That’s a lot of cut wire.','다 이 공항 거예요. 끊어도 끊어도 다음 해에 또 있어요.','All from this airport. I cut it, and the next year there’s more.')
  ],
  files:[
    doc('order','작업 지시서','Work order','신청 | 교환실 구영선\n접수 | 11.12 01:00\n등록 | 2005년 폐지\n물리 철거 | 미확인\n오늘 작업 | 09번 차단 확인\n작업자 | 황보석','Requested by | Gu Yeongseon, exchange\nReceived | Nov 12, 01:00\nListing | withdrawn 2005\nPhysical removal | unconfirmed\nTonight | check line 09 isolation\nContractor | Hwang Boseok'),
    doc('plan','통신실 배치도','Communications floor plan','교환실 | 2004년 폐지, 자동 교환\n09번 선로 | 2005년 철거 예정, 완료 도장 없음\n현재 용도 | 청소 도구 보관','Exchange | closed 2004, automatic switching\nLine 09 | removal due 2005, never signed off\nNow used for | cleaning supplies'),
    doc('license','공사업 등록증','Contractor registration','성명 | 황보석\n등급 | 통신 2급\n출입 | 해진공항 2001년부터\n유효 | 2009.06','Name | Hwang Boseok\nGrade | communications, class 2\nAccess | Haejin Airport since 2001\nValid | Jun 2009')
  ],
  cam:line('공구 가방 밖으로 잘린 전화선 끝이 나와 있다. 끝이 문 쪽을 향한다.\n인원 | 1명\n감지선 | 1건','Cut phone wire sticks out of the tool bag. The ends all point toward the door.\nCount | 1\nSensor | 1'),
  links:[
    match('order','plan','보세요. 신청한 방이 없는 방이에요.','See? The room that called me doesn’t exist.'),
    match('license','order','제 이름은 맞고, 일도 맞고. 부른 사람만 이상한 거지.','My name’s right, the job’s right. It’s only the caller that’s wrong.'),
    match('room','plan','여기, 이 네모요. 지금은 대걸레 있어요.','Here, this square. There’s mops in it now.')
  ],
  after:[when(['=admit','^double05?cut09'],'끊긴 선 끝을 맞춰 본 황보석이 반대편 매듭을 푼다. 전화기 안에서 펜치 소리가 난다.','Hwang checks the cut wire and unties a knot at the other end. The sound of pliers comes from inside the phone.'),
    when('=admit','통신실 쪽에서 펜치 소리가 한 번 난다. 창구 전화기가 짧게 울리고 멈춘다.','One snip from the communications room. Your phone gives half a ring and stops.'),
    when('','작업 지시서가 창구에 남는다. 신청인 칸의 글씨가 조금 번져 있다.','The work order stays on your counter. The ink under “requested by” has run a little.')],
  sets:[{if:'room|plan',flag:'pbx'},{if:'=admit',flag:'wire09',to:false},{if:'=admit',flag:'cut09'}],
  truth:line('작업을 신청한 교환실은 2004년에 없어졌다. 그래도 황보석은 등록된 작업자였고 지시된 일을 하러 온 사람이었다. 허가하면 됐다. 이상한 것은 그를 부른 쪽이다.','The exchange that placed the order closed in 2004. Hwang himself was a registered contractor doing the job he was given. He could be admitted. The strange part was whoever sent for him.')
};

export default {
  day:3,date:'2008.11.12',flight:'KP 417',vans:3,lines:4,
  title:line('도착 전 통화','Calls before arrival'),
  open:[
    when('@bagIn','국내선 벤치 밑에서 남색 가방을 봤다는 신고가 세 건 들어왔다. 신고 시각이 전부 같다.','Three people reported a navy bag under a bench in the domestic terminal. All three calls came in at the same minute.'),
    when('@greeterTook','남기철의 가족이라는 사람이 숙박비를 냈다. 영수증 이름 칸에 남기철의 글씨로 남기철이라고 적혀 있다.','Someone calling himself family paid for Nam’s room. The receipt says “Nam Gicheol,” in Nam Gicheol’s handwriting.'),
    when('','창구에 새 전화번호부가 와 있다. 09번 칸만 줄을 그었다가 다시 썼다.','A new phone list is waiting at the booth. Extension 09 has been crossed out, then written in again.')],
  openMore:line('오늘은 승객보다 전화가 먼저 온다. 전화로 들은 말과 눈앞에 있는 사람의 말이 다르면, 둘 중 하나는 여기 없는 것이다.','Tonight the calls come before the passengers. When the voice on the line and the person in front of you disagree, one of them isn’t here.'),
  memo:[
    line('전화한 곳을 먼저 확인할 것. 내선 목록에 없는 번호도 울린다.','Check where a call came from. Numbers that aren’t on the list can still ring.'),
    line('여러 명이 함께 오면 생체 감지를 볼 것. 인원과 심박은 같은 숫자여야 한다.','For groups, check vital signs. The head count and the heartbeats should match.'),
    line('말이 서툴거나 손으로 말하는 것은 근거가 아니다.','Halting speech or signing is not evidence.'),
    line('밖에 전화해서 확인하는 일은 통화 탭에서 할 수 있다.','You can place outside calls from the Phone tab.')],
  calls:[
    {id:'jaehoCall',at:0,if:'@umbrellaLeft',title:line('외선 · 정재호','Outside line · Jeong Jaeho'),
      body:line('어제 우산 때문에 갔던 사람인데요. 어머니가 비 온다고 하셔서요. 오늘도 안 되면… 비 그칠 때까지 여기 서 있을게요.','I came about an umbrella last night. My mother says it’s raining. If it’s no again tonight… I’ll just stand here till it stops.'),
      choices:[
        {id:'send',title:line('배순임 씨 편에 보내 드리겠습니다.','I’ll send it with Ms. Bae.'),reply:line('…손잡이에 번호도 있대요. 082-06. 어머니가 그것도 돌려주라고 하셨는데, 뭔지는 말씀을 안 하세요.','…She says there’s a number on the handle. 082-06. She wants that returned too. She won’t say what it is.'),sets:[{flag:'no08206'},{flag:'umbrella'},{add:['sunim',1]}]},
        {id:'rules',title:line('절차대로 다시 신청하세요.','You’ll have to apply again.'),reply:line('네. …비 와요, 여기. 거긴 안 오죠?','Right. …It’s raining here. Not there, is it?'),sets:[{flag:'jaehoWaits'}]}]},
    {id:'baeMorning',at:0,if:'@umbrella',title:line('내선 21 · 배순임','Ext. 21 · Bae Sunim'),
      body:line('선생님, 어제 그 우산요. 손잡이 번호 보셨어요? 082. 그거 옛날 해솔공항 보관함 번호예요. 저 거기서 일했거든요. …아니에요. 그냥 그렇다고요.','About that umbrella. Did you see the number on it? 082. That’s a locker number from the old Haesol airport. I worked there. …Never mind. I’m just saying.'),
      choices:[
        {id:'more',title:line('그 보관함, 지금 어디 있어요?','Where are those lockers now?'),reply:line('창고 맨 안쪽이요. 열쇠는 없어요. …있어도 없어요.','At the very back of storage. There’s no key. …Even if there is, there isn’t.'),sets:[{flag:'no08206'},{flag:'askedLocker'}]},
        {id:'fine',title:line('말씀하고 싶을 때 하세요.','Tell me when you want to.'),reply:line('…선생님은 사람 짐을 안 뒤지네요.','…You don’t go through people’s bags, do you.'),sets:[{add:['sunim',1]},{flag:'no08206'}]}]},
    {id:'fake',at:1,title:line('내선 09 · 해진병원','Ext. 09 · “Haejin Hospital”'),
      body:line('해진병원입니다. 상자를 든 운송인은 가짜입니다. 붙잡아 두세요. 상자만 저희가 가지러 가겠습니다.\n보낸 곳 | 내선 09\n시각 | 01:20','This is Haejin Hospital. The courier with the box is an impostor. Detain her. We’ll come for the box alone.\nSent from | ext. 09\nTime | 01:20'),src:'line09',
      choices:[
        {id:'who',title:line('성함과 외선 번호를 말씀해 주세요.','Your name and outside number, please.'),reply:line('…해진병원입니다. 해진병원입니다. 해진병원입니다.','…This is Haejin Hospital. This is Haejin Hospital. This is Haejin Hospital.'),sets:[{flag:'pressed09'}]},
        {id:'ok',title:line('알겠습니다.','Understood.'),reply:line('고맙습니다. 06번.','Thank you, 06.'),sets:[]}]},
    {id:'imposter',at:2,title:line('무전 · 05번 강도윤?','Radio · Kang Doyun, booth 05?'),
      body:line('05번 강도윤입니다. 지금 창구 앞에 있는 건 제가 아닙니다. 확인.\n보낸 곳 | 표시 없음\n시각 | 01:49','Booth 05, Kang Doyun. The one at your window is not me. Confirm.\nSent from | not shown\nTime | 01:49'),src:'line09',
      choices:[
        {id:'coffee',title:line('커피, 몇 봉 넣었어요?','How many coffee sticks?'),reply:line('…커피 타 놨습니다. 두 봉 넣었습니다. 커피 타 놨습니다. 두 봉…','…I made coffee. Two sticks. I made coffee. Two…'),sets:[{flag:'pressed05'}]},
        {id:'where',title:line('지금 어디예요?','Where are you?'),reply:line('05번입니다. 05번입니다. (의자 끄는 소리는 들리지 않는다)','Booth 05. Booth 05. (There’s no sound of a chair.)'),sets:[]}]},
    {id:'bagCall',at:5,if:'@bagIn',title:line('내선 21 · 배순임','Ext. 21 · Bae Sunim'),
      body:line('선생님, 그 가방이요. 국내선 벤치 밑에 있대요. 애들이 자꾸 옆에 앉아요. 인계 차 한 대만 돌려 주시면 제가 가서 끈 묶어 올게요.','That bag. It’s under a bench in the domestic terminal, and children keep sitting next to it. Lend me one escort car and I’ll go strap it down.'),
      choices:[
        {id:'van',van:1,title:line('차를 보낼게요. 혼자 들지 마세요.','Take a car. Don’t lift it alone.'),reply:line('(한 시간 뒤) 가져왔어요. 저울에 올리니까 0이네요. 이럴 줄 알았어.','(an hour later) Got it. Zero on the scale. Figures.'),sets:[{flag:'bagIn',to:false},{flag:'bagSealed'},{add:['breachs',-1]},{add:['sunim',1]}]},
        {id:'no',title:line('오늘은 차를 아껴야 해요.','I need the cars tonight.'),reply:line('…네. 애들한테 자리 옮기라고 할게요.','…Okay. I’ll tell the children to move.'),sets:[{add:['sunim',-1]}]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:2,cue:'lamp',level:2},{at:5,cue:'lamp',level:1}],
  roster:[interp,courier,double05,choir,sisters,mother,repair],
  close:[
    when('^courier=admit','해진의료원에서 팩스가 왔다. “아이, 눈 떴습니다.” 보낸 시각 05:31.','A fax from Haejin Medical. “The child’s eyes are open.” Sent 05:31.'),
    when('','해진의료원에서 팩스가 왔다. “상자 받지 못함.” 그 아래 칸은 비어 있다.','A fax from Haejin Medical. “Box not received.” The next line is blank.')],
  closeMore:[
    when('@pbx','퇴근 전에 교환 번호를 눌러 봤다. 두 번 울리고, 한 박자 쉬고, 끊긴다.','Before leaving, you dial the exchange. Two rings, a beat, then nothing.'),
    when('@kidTook','도착장 분실물 칸에 여자 구두 한 켤레가 있다. 방송실 쪽을 보고 놓여 있다.','A pair of women’s shoes in lost property. They point toward the PA room.'),
    when('','강도윤이 공중전화 앞에 동전 탑을 쌓아 놨다. 삼십 초짜리 다섯 개.','Doyun has stacked coins by the pay phone. Five calls of thirty seconds each.')]
};
