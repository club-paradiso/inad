// Night 5 · 2008.11.14 · Full house
import {line,q,doc,match,when,deed} from '../lines.js';

const heart={
  id:'heart',face:'yuri',time:'01:10',seat:'03A',booking:'H2B2H',
  name:line('서유리','Seo Yuri'),passport:'H 741219',born:'1974.12.19',
  rows:[{seat:'03A',role:'guest',if:'!ems'},{seat:'03A',role:'ready',if:'ems'}],
  first:line('예정일은 스무날이나 남았어요. …근데 얘가 스무날을 모르나 봐요.','I’m not due for twenty days. …I don’t think anyone’s told the baby.'),
  handover:['vital|doctor','pain'],van:true,
  dual:'ems',notices:[when('ems','출구 대기 인력 · 구급대 출동 요청 완료','Exit coverage · ambulance requested')],
  questions:[
    q('pain','진통이 몇 분 간격이에요?','How far apart are they?','십 분… 아니, 지금 팔 분. 말 시키지 마세요. 아니, 시키세요. 안 시키면 무서워요.','Ten minutes… no, eight now. Don’t talk to me. No, do. It’s scarier when you don’t.','',true),
    q('husband','보호자분은요?','Is anyone with you?','남편은 원양 탔어요. 정해일. 금요일에 들어온댔는데 바람 때문에 늦는대요. 이 집안은 다들 늦어요.','My husband’s on a deep-sea boat. Jeong Haeil. He was due Friday, but the wind’s held him up. This whole family’s late.'),
    q('two','기계에 심박이 두 개로 나와요.','The monitor shows two heartbeats.','(웃다가 숨을 멈춘다) …그쪽 기계가 정상이네요. 하나면 큰일이죠.','(She laughs, then catches her breath.) …Then your machine works. If it said one, I’d be worried.','vital',true)
  ],
  files:[
    doc('vital','대기선 생체 감지','Lane vital signs','인원 | 1명\n심박 | 2개\n간격 | 하나는 분당 88, 하나는 분당 146','Count | 1\nHeartbeats | 2\nRates | one at 88, one at 146',{src:'vitals'}),
    doc('doctor','임신 확인서','Pregnancy certificate','성명 | 서유리\n주수 | 37주\n태아 심박 | 분당 140~150\n병원 | 해진의료원','Name | Seo Yuri\nWeeks | 37\nFetal rate | 140–150 per minute\nHospital | Haejin Medical'),
    doc('room','격리실 상태','Holding room status','상태 | 사용 중\n이름 | R-1\n넣은 사람 | 기록 없음\n시각 | 11.14 00:00부터','State | in use\nName | R-1\nPlaced by | no record\nTime | since Nov 14, 00:00')
  ],
  acts:[deed('ems','구급대를 출구로 부르기','Call an ambulance to the exit','출구 구급대 요청','Exit medical dispatch','시각 | 01:14\n대기 | 도착장 출구\n동승 | 조산사 1명\n병원 | 해진의료원 준비됨','Time | 01:14\nWaiting | arrivals exit\nOn board | 1 midwife\nHospital | Haejin Medical, ready',{on:'phone',src:'hospital',cost:1})],
  cam:line('승객이 창구 턱을 두 손으로 붙잡고 있다. 바닥에 물이 떨어진다. 천장은 새지 않는다.\n인원 | 1명\n감지선 | 1건','She grips the counter with both hands. Water falls to the floor. The ceiling isn’t leaking.\nCount | 1\nSensor | 1'),
  links:[
    match('vital','doctor','분당 백사십육. 얘 원래 성질이 급해요.','A hundred forty-six. This one’s always been impatient.'),
    match('pain','doctor','서른일곱 주면 괜찮댔어요. 그쵸? 괜찮댔죠?','Thirty-seven weeks is fine, they said. Right? They said it’s fine?'),
    match('cam','vital','저기요, 저 이제 육 분인 것 같아요.','Excuse me. I think it’s six minutes now.')
  ],
  after:[when('=hold','인계차가 사이렌 없이 온다. 서유리가 문을 붙잡고 묻는다. “저기요, 이름 뭐예요? 아니, 그쪽 말고. 창구 번호.”','The escort car comes without a siren. Holding the door, she asks, “What’s your name? No, not you. The booth number.”'),
    when(['=admit','ems'],'출구 앞에 구급대가 서 있다. 센서가 한 번 울린다. 두 심장 소리가 함께 멀어진다.','The ambulance crew is at the exit. The sensor chimes once. Two heartbeats fade together.'),
    when('=admit','센서가 한 번 울린다. 텅 빈 도착장에서 누군가 도와 달라고 부른다. 대답할 사람이 없다.','The sensor chimes once. Someone calls for help in the empty arrivals hall. No one is there to answer.'),
    when('','의자 팔걸이를 붙잡는 소리. 시계 초침 소리. 간격이 점점 짧아진다.','Hands on the arm of a chair. The second hand of a clock. The gaps keep getting shorter.')],
  sets:[{if:'!+harm',flag:'baby'}],
  truth:line('한 사람에게서 난 심박 두 개는 배 속 아이였다. 진통이 빨라지고 있어서 혼자 내보낼 수도 돌려보낼 수도 없었다. 인계차로 바로 보내거나, 출구에 구급대를 불러 놓고 허가해야 했다.','Two heartbeats in one person: her baby’s. Labor was close, so she couldn’t be sent out alone or turned back. Refer her straight to an escort car, or have an ambulance at the exit and admit her.')
};

const witness={
  id:'witness',face:'juhui',time:'01:31',seat:'C-11',booking:'재방문',
  name:line('안주희','An Juhui'),passport:'H 810303',born:'1981.03.03',
  variants:[{if:'^red>27A',face:2,seat:'V-27',name:line('한소라','Han Sora'),passport:'H 671043',born:'1980.11.09'}],
  slip:[when('^red>27A','번호 | V-27\n시각 | 01:31\n인원 | 1명\n용무 | 숙소 기록 정정, 유실물','No. | V-27\nTime | 01:31\nCount | 1\nPurpose | Correct lodging record, lost property'),
    when('','번호 | C-11\n시각 | 01:31\n인원 | 1명\n용무 | KP 417 승무원 진술','No. | C-11\nTime | 01:31\nCount | 1\nPurpose | Statement by KP 417 cabin crew')],
  first:[when('^red>27A','나흘 전에 여기서 나간 사람이에요. 27A. 그런데 제 이름으로 두 사람이 퇴실했대요.','I left through here four nights ago. 27A. Now the inn says two people checked out under my name.'),
    when('','그날 27열에 인사한 승무원이에요. 제가 누구한테 인사한 건지, 아직 모르겠어요.','I was the crew member who said goodbye to row 27 that night. I still don’t know who I said it to.')],
  questions:[
    q('that','그날 밤 일, 기억나세요?','Do you remember that night?',
      [when(['^red>27B','!^red>27A'],'한소라 님은 남았어요. 아무도 안 보이는데 출구는 한 번 울렸어요. 저는 기내에서 지켜본 승무원이에요.','Ms Han stayed behind. I saw no one pass, but the gate chimed once. I was on the crew.'),
        when('^red>27B','문이 두 번 울렸잖아요. 저는 한 번 지나갔는데. 그 뒤로 택시도 숙소도 다 두 명으로 해 줘요.','The gate chimed twice. I only walked through once. Ever since, taxis, the inn, everyone counts two of me.'),
        when('^red>27A','도장 찍고 나서 뒤에서 누가 그랬어요. “제 여권은요?” 돌아보지 않았어요. 안 보길 잘했죠?','After you stamped, someone behind me said, “What about my passport?” I didn’t look back. That was right, wasn’t it?'),
        when('','한소라 님이 마지막이었어요. 그 뒤에 대고 “안녕히 가세요” 했는데, 대답을 들었거든요. 두 번요.','Ms. Han was the last one off. I said goodbye to the space behind her, and I got an answer. Twice.')],undefined,'',true),
    q('sign','퇴실 서명은 직접 하셨어요?','Did you sign the checkout yourself?',
      [when('^red>27A','하나는요. 다른 하나는 제 글씨 같은데… 저는 볼펜을 저렇게 안 눌러요. 종이 뒷장까지 파였잖아요.','One of them. The other looks like mine, but… I don’t press that hard. It’s gone through to the next page.'),
        when('','아뇨, 저는 숙소에 안 갔어요. 그런데 숙박부에 승무원 이름이 하나 더 있더라고요. 눌러쓴 글씨로.','No, I never went to the inn. But there’s an extra crew name in the register. Pressed in hard.')],undefined,'checkout'),
    q('money','가방은 찾으셨어요?','Did you get the bag back?',
      [when(['^red>27A','@payback'],'네. 이만 원이 봉투에 들어 있었어요. “미안합니다” 하고요. 손자 얘기는 못 들은 걸로 할게요.','Yes. There was twenty thousand won in an envelope. “I’m sorry,” it said. I’ll pretend I never heard about the grandson.'),
        when('^red>27A','네, 가방은요. 안에 있던 표 쪼가리는 못 봤고요. 제 표는 여기 있는데, 그럼 그건 누구 거였죠?','The bag, yes. Not the ticket scrap that was in it. Mine’s right here, so whose was that?'),
        when('','제 건 아니고요. 27열 밑에서 나온 거, 아직 여기 있죠? 버리지 마세요. 저 그거 봐야 돼요.','It isn’t mine. What they found under row 27, it’s still here, right? Don’t throw it away. I need to see it.')],undefined)
  ],
  files:[
    doc('checkout','숙소 퇴실 기록','Inn checkout record',
      [when('^red>27B','숙박부 명의 | 한소라 외 1\n인원 | 2명\n서명 | 2건, 하나는 뒷장까지 눌림\n시각 | 11.12 02:08','Registered guest | Han Sora and 1 other\nCount | 2\nSignature | 2, one pressed through the page\nTime | Nov 12, 02:08'),
        when('','숙박부 명의 | 한소라\n인원 | 1명\n서명 | 2건, 하나는 뒷장까지 눌림\n시각 | 11.12 02:08','Registered guest | Han Sora\nCount | 1\nSignature | 2, one pressed through the page\nTime | Nov 12, 02:08')],undefined),
    doc('vital','대기선 생체 감지','Lane vital signs','인원 | 1명\n심박 | 1개\n지문 | 여권과 일치','Count | 1\nHeartbeats | 1\nFingerprint | matches passport',{src:'vitals'}),
    doc('log27','06번 근무 일지 · 1일차','Booth 06 journal, night 1',
      [when(['^red=split','^red>27B'],'좌석 | 27A · 27B\n남음 | 27A\n통과 | 27B · 신호 1건','Seats | 27A · 27B\nHeld back | 27A\nPassed | 27B · 1 chime'),
        when('^red=split','좌석 | 27A · 27B\n처리 | 분리\n통과 | 1명','Seat | 27A · 27B\nRuling | Separated\nPassed | 1'),
        when('^red=admit','좌석 | 27A · 27B\n처리 | 허가\n통과 | 2명','Seat | 27A · 27B\nRuling | Admitted\nPassed | 2'),
        when('^red=hold','좌석 | 27A · 27B\n처리 | 격리\n통과 | 0명','Seat | 27A · 27B\nRuling | Referred\nPassed | 0'),
        when('','좌석 | 27A · 27B\n처리 | 불허\n통과 | 0명','Seat | 27A · 27B\nRuling | Denied\nPassed | 0')],undefined,{src:'journal'}),
    doc('stubfile','27열 표 조각','Row 27 ticket scrap','좌석 | 27B\n판매 | 이력 없음\n서명 | 없음\n글씨 | 뒷장까지 눌러쓴 숫자','Seat | 27B\nSale | none on record\nSignature | none\nWriting | digits pressed through the page',{needs:'@stub27',src:'stub'})
  ],
  acts:[deed('proxyvoid','두 번째 서명을 무효로 돌리기','Void the second signature','대리 서명 무효','Proxy signature voided','서명 | 두 번째 줄 삭제\n사유 | 본인 아님\n시각 | 01:38\n비고 | 지운 자리에 눌린 자국은 남음','Signature | second line struck\nReason | not the person named\nTime | 01:38\nNote | the dent in the paper remains',{needs:'sign',on:'checkout',src:'desk',sets:[{flag:'proxyVoid'}]})],
  cam:line('한 명이 서 있다. 센서도 한 번만 깜빡인다. 승객이 뒤를 한 번 본다.\n인원 | 1명\n감지선 | 1건','One person. One blink from the sensor. She looks over her shoulder once.\nCount | 1\nSensor | 1'),
  links:[
    match('checkout','vital','보세요, 하나죠. 저 하나죠?','Look, one. There’s just one of me?'),
    match('checkout','stubfile','같은 글씨네요. 표에서 숙박부로 옮겨 갔어.','It’s the same hand. It moved from the ticket to the register.'),
    match('checkout','log27','여기 서명한 게 그 자리에 앉아 있던 거예요?','Whatever signed this… was it sitting in that seat?'),
    match('sign','checkout','눌러쓴 거, 만져 보실래요? 종이가 차가워요.','Do you want to feel where it’s pressed? The paper’s cold.')
  ],
  after:[when('=admit','승객이 문 앞에서 멈춘다. 하나, 하고 세고 나간다. 센서도 하나, 하고 운다.','She stops at the door, counts “one” out loud, and leaves. The sensor agrees.'),
    when('','승객이 의자에 앉아 자기 손가락을 센다. 몇 번을 세도 열 개다. 그래도 다시 센다.','She sits and counts her fingers. Ten, every time. She counts again.')],
  sets:[{if:'=admit',flag:'witness'},{if:'!proxyvoid',flag:'proxy27'}],
  truth:line('심박도 지문도 하나였다. 이상한 것은 사람이 아니라 숙박부의 두 번째 서명이었다. 진술하러 온 사람을 허가하면 됐고, 서명은 따로 무효로 돌릴 수 있었다.','One heartbeat, one set of prints. The strange thing was the second signature, not the visitor. She could be admitted, and the signature voided separately.')
};

const sealed={
  id:'sealed',face:'sangu',time:'01:52',seat:'S-19',booking:'작업',
  name:line('지상우','Ji Sangu'),passport:'N 770606',born:'1977.06.06',
  rows:[{seat:'S-19',role:'human'},{seat:'R-1',role:'cling',any:true,if:'!openroom',name:line('격리실 인원','Room occupant')}],
  slip:line('번호 | S-19\n시각 | 01:52\n인원 | 1명\n용무 | 격리실 청소','No. | S-19\nTime | 01:52\nCount | 1\nPurpose | Cleaning the holding room'),
  first:line('격리실 청소하러 왔는데요. 안에 사람 있던데. …사람 맞죠?','I’m here to clean the holding room. There’s somebody in there. …It is somebody, right?'),
  questions:[
    q('inside','안에서 뭘 보셨어요?','What did you see inside?','담요가 사람 모양으로 접혀 있었어요. 말 걸었더니 제 이름을 물어보길래, 안 가르쳐 줬죠. 저 그런 거 잘해요.','A blanket folded in the shape of a person. I said hello and it asked my name. I didn’t tell it. I’m good at that.','',true),
    q('attach','승인 명단에 한 줄이 늘었는데요.','There’s a new line on your clearance.','저 혼자 왔는데? R… R이 뭔데요. 저 안 데려가요. 저 애도 있어요.','I came alone. R… what’s R? I’m not taking it with me. I’ve got a kid at home.','live2',true),
    q('key','격리실 열쇠는 누가 줬어요?','Who gave you the key?','열려 있던데요? 잠긴 데 들어간 거 아니에요. 진짜로.','It was open. I didn’t break in. I swear.')
  ],
  files:[
    doc('room','격리실 상태','Holding room status','상태 | 사용 중\n이름 | R-1\n무게 | 0kg\n문 | 안에서 잠긴 적 없음','State | in use\nName | R-1\nWeight | 0 kg\nDoor | never locked from inside'),
    doc('shift','청소 배정표','Cleaning rota','성명 | 지상우\n장소 | 격리실\n인원 | 1명\n시각 | 01:30','Name | Ji Sangu\nPlace | holding room\nCount | 1\nTime | 01:30'),
    doc('meals','격리실 식사 기록','Holding room meals','이름 | R-1\n식사 | 다섯 끼 나감, 다섯 끼 그대로 돌아옴\n담당 | 기록 없음','Name | R-1\nMeals | five sent in, five returned untouched\nServed by | no record')
  ],
  acts:[deed('openroom','격리실 문을 열고 빈 방으로 고치기','Open the room and mark it empty','격리실 개방 확인','Room opened','시각 | 01:58\n인원 | 0명\n담요 | 접힌 채로 식어 있음\n상태 | 사용 중 → 빈 방','Time | 01:58\nCount | 0\nBlanket | folded, cold\nState | in use → empty',{needs:['room','inside|meals'],on:'room',src:'door',sets:[{flag:'r1out'}]})],
  cam:line('작업복 차림 한 명. 물통에 비친 얼굴도 하나다.\n인원 | 1명\n감지선 | 1건','One person in work clothes. One face reflected in the bucket.\nCount | 1\nSensor | 1'),
  cam2:line('화면에는 한 명. 격리실 문이 열려 있고, 문턱에서 여기까지 물기 없는 발자국이 찍혀 있다.\n인원 | 1명\n감지선 | 2건','One on screen. The holding room door is open. Dry footprints lead from it across the wet floor.\nCount | 1\nSensor | 2'),
  links:[
    match('shift','live2','배정표에는 저 하나예요. 하나. 일당도 하나 치만 나와요.','One name on the rota. One. They only pay for one.'),
    match('room','meals','다섯 끼를 하나도 안 먹었어요? 그럼 그 방은 왜 만실이에요?','It never touched five meals? Then why is the room full?'),
    match('room','live2','저 방에 있던 거잖아요, 저 줄.','That line… that’s what was in the room.'),
    match('inside','cam2','…발자국, 저 따라온 거죠? 저 안 돌아봐요.','…Those footprints followed me, didn’t they. I’m not turning around.')
  ],
  after:[when(['>R-1','=split'],'지상우는 물통 옆에 서 있다. 센서는 한 번 울리고, 출구 기록에 R-1만 남는다.','Ji stands beside his bucket. One chime. The gate log shows only R-1.'),
    when('>R-1','한 사람이 나가고, 센서가 한 번 더 운다. 격리실 표시등이 꺼진다. 방이 비었다.','One person leaves. The sensor chimes again. The holding room light goes out. It’s empty now.'),
    when(['=admit','openroom'],'물통 끄는 소리가 멀어진다. 격리실 문이 활짝 열려 있다. 안에는 담요 한 장.','A bucket drags away down the hall. The holding room stands wide open. One blanket inside.'),
    when('=split','지상우가 나간다. 격리실은 여전히 사용 중이다. 뒤에서 누가 이름을 묻는다. 대답하지 않는다.','Ji walks out. The room stays occupied. Something behind him asks his name. He doesn’t answer.'),
    when(['=deny','openroom'],'지상우가 돌아간다. 격리실은 빈 방으로 남고 다음 명단은 깨끗하다.','Ji turns back. The room stays vacant. The next list is clear.'),
    when('=deny','지상우가 돌아간다. 명단에서 R-1이 지워지지 않고 다음 칸으로 내려간다.','Ji goes back. R-1 isn’t erased from the list. It slides down to the next line.'),
    when('','아무도 나가지 못했다. 격리실 안에서 접힌 담요가 펴진다.','Nobody left. In the holding room, a folded blanket opens out.')],
  sets:[{if:['=deny','!openroom'],flag:'r1moved'},{if:'>R-1',flag:'r1in'},{if:'>R-1',flag:'r1out'}],
  truth:[when('openroom','만실이라던 방에는 아무도 없었다. 식사는 그대로 돌아왔고 무게는 0이었다. 방을 열어 빈 방으로 고치자 명단의 R-1도 사라졌다.','The “full” room was empty. The meals came back untouched and the weight was zero. Once it was opened and corrected, R-1 vanished from the list.'),
    when('','R-1은 방을 차지하고 있던 것이고, 문을 연 사람에게 붙었다. 격리실을 열어 빈 방으로 고치거나 R-1 행만 분리해야 했다.','R-1 had been occupying the room and attached itself to whoever opened the door. The room had to be opened and marked empty, or R-1 separated from the list.')]
};

const child={
  id:'child',face:'haneul',time:'02:10',seat:'10A',booking:'보호',
  name:line('신하늘','Shin Haneul'),passport:'H 020505',born:'2002.05.05',
  rows:[{seat:'10A',role:'guest',if:'!guardian'},{seat:'10A',role:'ready',if:'guardian'}],
  first:line('할머니가 여기 서 있으래요. 움직이면 안 된대요. 근데 쉬 마려워요.','Granny said stand right here. I’m not allowed to move. But I need to pee.'),
  handover:['minor','word'],
  questions:[
    q('word','할머니랑 정한 비밀 말이 있어?','Do you and Granny have a secret word?','있는데 말하면 안 되는데. …감자떡.','Yes, but I can’t tell. …Potato cake.','',true),
    q('voice','방송에서 누가 널 불렀어?','Who was calling you on the speaker?','저보다 작은 애요. 심심하대요. 자기는 오래 기다렸대요. 저는 두 시간 기다렸는데.','A kid littler than me. He’s bored. He said he’s waited a really long time. I’ve waited two hours.','pa5',true),
    q('trip','혼자 비행기 탔어?','You flew by yourself?','네! 이모가 태워 줬어요. 창문으로 별 봤어요. 근데 하나는 계속 따라왔어요.','Yes! My aunt put me on. I saw stars out the window. One of them kept following us.')
  ],
  files:[
    doc('minor','보호자 없는 어린이 서류','Unaccompanied minor form','성명 | 신하늘, 6세\n보호자 | 신옥분 (할머니)\n만나는 곳 | 도착장 2번 기둥\n확인 | 전화 필요','Name | Shin Haneul, 6\nGuardian | Shin Okbun (grandmother)\nMeeting at | arrivals, pillar 2\nConfirm | phone call needed'),
    doc('pa5','안내방송 송출 기록','PA broadcast log','시각 | 02:07\n보낸 곳 | 제2방송실\n문구 | “하늘아, 이리 와. 여기 안 심심해.”\n전원 | 차단','Time | 02:07\nSent from | PA room 2\nText | “Haneul, come here. It’s not boring here.”\nPower | cut off'),
    doc('pillar','도착장 2번 기둥 카메라','Pillar 2 camera','시각 | 02:09\n인원 | 0명\n바닥 | 작은 신발 자국, 기둥 뒤에서 방송실까지','Time | 02:09\nCount | 0\nFloor | small shoe prints, from the pillar to the PA room',{feed:true,scene:'pillar',src:'cctv2'})
  ],
  acts:[
    deed('guardian','할머니에게 전화하기','Phone the grandmother','하늘이 인계 장소','Haneul’s meeting point','성명 | 신옥분 (할머니)\n위치 | 버스가 늦어 02:20 도착\n비밀 말 | 감자떡\n만나는 곳 | 2번 기둥 말고 06번 앞으로 바꿈','Name | Shin Okbun (grandmother)\nLocation | bus delayed, here at 02:20\nSecret word | potato cake\nMeeting at | booth 06, not pillar 2',{needs:'minor',on:'phone',src:'home',cost:1}),
    deed('answer','제2방송실에 답해 주기','Answer PA room 2','방송실에 남긴 답','Reply left at PA room 2','시각 | 02:15\n문구 | “하늘이는 할머니랑 가. 네가 기다리는 사람도 내가 적어 둘게. 이름이 뭐야?”\n대답 | (오래 있다가) “…몰라. 엄마가 부르면 알아.”','Time | 02:15\nText | “Haneul’s going with her granny. I’ll write down who you’re waiting for too. What’s your name?”\nReply | (after a long time) “…Don’t know. I’ll know it when Mommy calls.”',{needs:'pa5',on:'pa5',src:'line',sets:[{flag:'kidHeard'}]})],
  cam:line('아이가 노란 선 위에 발끝을 맞추고 서 있다. 한 발도 넘지 않았다.\n인원 | 1명\n감지선 | 1건','The child stands with both toes on the yellow line. Not one step over.\nCount | 1\nSensor | 1'),
  links:[
    match('minor','guardian','할머니 맞아요! 감자떡 맞죠? 제가 말한 거 비밀이에요.','That’s Granny! Potato cake, right? Don’t tell her I told you.'),
    match('pa5','pillar','저기 가면 안 돼요? 쟤 신발 한 짝밖에 없는데.','Can’t I go over there? He’s only got one shoe.'),
    match('minor','pillar','이 번 기둥이요? 거기 할머니 없어요. 걔 있어요.','Pillar two? Granny’s not there. He is.'),
    match('word','minor','비밀인데. 다 적어 놨네.','That was a secret. You wrote it all down.')
  ],
  after:[when('+cell','격리실 작은 창을 아이가 연다. “쟤도 들어오면 안 돼요?” 복도 스피커가 조용해진다.','The child opens the holding room hatch. “Can they come in too?” The speaker falls silent.'),
    when('=hold','인계차에서 아이가 창문을 내린다. “아저씨, 쟤도 데려가면 안 돼요?” 스피커가 조용해진다.','From the escort car the child rolls down the window. “Can’t he come too?” The speaker goes quiet.'),
    when(['=admit','guardian'],'할머니 목소리가 복도 끝까지 들린다. “감자떡!” 아이가 처음으로 노란 선을 넘는다.','Granny’s voice carries down the hall: “Potato cake!” For the first time, the child steps over the yellow line.'),
    when('=admit','센서가 울린다. 2번 기둥 뒤에서 작은 손이 나와 아이 손을 잡는다. 나란히 걷는 소리가 방송실 쪽으로 간다.','The sensor chimes. A small hand reaches from behind pillar 2 and takes the child’s. Two sets of small steps head for the PA room.'),
    when('','아이가 노란 선 위에 그대로 서 있다. 방송이 다시 부른다. 이번에는 이름을 안다.','The child stays on the yellow line. The PA calls again. It knows the name now.')],
  sets:[{if:'!+harm',flag:'haneul'},{if:'+harm',flag:'kidTook'}],
  truth:line('사람인 아이였다. 다만 보호자가 늦었고, 방송실의 아이가 같이 놀 친구를 찾고 있었다. 할머니와 통화해 만날 곳을 바꾼 뒤 허가하거나 보호 인계해야 했다. 혼자 내보내면 안 됐다.','A real child. But the guardian was late, and the child in the PA room wanted company. Phone the grandmother and change the meeting place, or refer the child to protection. Never send them out alone.')
};

const molt={
  id:'molt',face:'jihun',time:'02:31',seat:'21B',booking:'N3W0N',
  name:line('신지훈','Shin Jihun'),passport:'H 700913',born:'1970.09.13',role:'threat',
  first:line('사진이 좀 다르죠? 요즘 살이 빠져서요.','Not much like the photo, is it? I’ve lost weight.'),
  questions:[
    q('job','하시는 일이 뭐예요?','What do you do?','신지훈입니다. 항구에서 하역합니다. 신지훈이 하던 거, 다 할 수 있습니다.','I’m Shin Jihun. I unload ships. Whatever Shin Jihun did, I can do.'),
    q('photo','사진과 귀 모양이 다른데요.','Your ears don’t match the photo.','아직 안 말라서 그래요. 내일이면 맞을 겁니다.','They’re not dry yet. They’ll match by tomorrow.','idcard',true),
    q('yesterday','어제는 어디 계셨어요?','Where were you yesterday?','어제는 다른 사람이었어요. …농담입니다. 다들 그러잖아요, 어제의 나는 내가 아니라고.','Yesterday I was someone else. …A joke. People say that, don’t they? I’m not who I was yesterday.','missing',true)
  ],
  files:[
    doc('idcard','신분증','Identity card','성명 | 신지훈 1970.09.13\n발급 | 2008.11.12 재발급\n사진 | 턱 아래에 이음매 같은 선','Name | Shin Jihun 1970.09.13\nIssued | reissued 2008.11.12\nPhoto | a line like a seam under the jaw'),
    doc('missing','실종 신고','Missing person report','성명 | 신지훈 1970.09.13\n마지막 확인 | 11.12 05:20, 해진항\n신고 | 동거인\n비고 | 신분증은 집에 있음','Name | Shin Jihun 1970.09.13\nLast seen | Nov 12, 05:20, Haejin port\nReported by | housemate\nNote | his identity card is at home'),
    doc('glove','항구 유류품','Item found at the port','품목 | 장갑 한 켤레로 신고됨\n감정 번호 | HJ-112-10\n감정 | 장갑 아님. 지문 열 개가 모두 있음\n지문 | 신지훈과 일치\n날짜 | 11.12','Item | reported as a pair of gloves\nLab ref | HJ-112-10\nAssessment | not gloves. All ten fingerprints present\nPrints | match Shin Jihun\nDate | Nov 12')
  ],
  acts:[deed('voidid','신지훈의 신분증 효력을 정지하기','Suspend the identity card','신분증 정지','Card suspended','성명 | 신지훈\n이름의 효력 | 정지 · HJ-112-10\n시각 | 02:36\n비고 | 본인 확인 때까지 누구도 이 이름을 쓸 수 없음','Name | Shin Jihun\nName status | suspended · HJ-112-10\nTime | 02:36\nNote | no one may use the name until he is found',{needs:'missing|glove',on:'idcard',from:['missing','glove'],src:'desk',sets:[{flag:'voidid'}]})],
  cam:line('승객이 옷깃을 자꾸 여민다. 목과 옷깃 사이가 떠 있다.\n인원 | 1명\n감지선 | 1건','The traveler keeps closing his collar. There’s a gap between it and his neck.\nCount | 1\nSensor | 1'),
  links:[
    match('idcard','missing','집에 하나 있다고요? 그럼 저는 두 개네요. 다행이다.','There’s one at home? Then I have two. That’s a relief.'),
    match('missing','glove','장갑… 네, 그거 벗어 둔 겁니다. 필요하면 가지세요.','Gloves… yes, I took those off. Keep them if you like.'),
    match('photo','idcard','눈은 맞죠? 눈은 제일 먼저 말라요.','The eyes are right, aren’t they? Eyes dry first.')
  ],
  after:[when(['=deny','voidid'],'회수증 · 이름 효력 정지. 돌아가는 발소리가 점점 질척해진다. 이름을 잃은 것이 복도 끝에서 멈춰, 한참 자기를 부른다.','Receipt · name suspended. The footsteps going back turn wet. At the end of the hall the thing without a name stops and calls for itself.'),
    when('=deny','불허증 · 이름 효력 유지. 발소리가 멀어진다. 화장실 문이 열리고, 나올 때는 발소리가 다르다.','Denied · name still valid. The footsteps fade. The washroom door opens. When it opens again, the steps are different.'),
    when('=hold','격리실 바닥에 옷이 가지런히 개켜져 있다. 옷만 있지는 않다.','In the holding room, clothes are neatly folded on the floor. Not only clothes.'),
    when('','출구가 울린다. 나간 사람은 신지훈의 어깨로 걷는다. 걸음은 처음 보는 걸음이다.','The gate chimes. Whoever left walks on Shin Jihun’s shoulders. The walk is new.')],
  sets:[{if:'!voidid',flag:'moltloose'}],
  truth:[when(['voidid','=admit'],'신지훈의 이름은 정지됐다. 하지만 그 이름을 쓰던 것이 이미 출구를 지났다. 신분증을 정지한 뒤 그 존재까지 막아야 했다.','The name was suspended. The thing using it still passed through the gate. It had to be stopped as well.'),
    when('voidid','진짜 신지훈의 신분증은 집에 있었고, 항구에서 그의 지문이 붙은 껍질이 발견됐다. 이름을 정지시켜 더는 갈아입지 못하게 했다.','The real card was at home, and a shed skin with his prints lay at the port. Suspending the name kept it from wearing anyone else.'),
    when('','실종된 사람의 겉모습을 입고 온 것이었다. 막는 것만으로는 모자랐다. 신분증을 정지하지 않으면 다른 이름으로 갈아입고 다시 온다.','It was wearing a missing man. Turning it away wasn’t enough. Unless the identity card was suspended, it would change into someone else and return.')]
};

const convoy={
  id:'convoy',face:'juntaek',time:'02:52',seat:'S-60',booking:'인계',
  name:line('오준택','Oh Juntaek'),passport:'N 590701',born:'1959.07.01',slipTo:'escape',
  rows:[{seat:'S-60',role:'human'},{seat:'R-1',role:'cling',any:true,if:'@r1moved',name:line('격리실 인원','Room occupant')}],
  slip:line('번호 | S-60\n시각 | 02:52\n인원 | 1명\n용무 | 인계차 기사 · 서류 분실','No. | S-60\nTime | 02:52\nCount | 1\nPurpose | Escort driver, lost papers'),
  first:line('인계차 기삽니다. 어제 태운 분이 내리면서 제 서류까지 들고 가셨어요.','I drive the escort car. My passenger last night walked off with my papers too.'),
  questions:[
    q('who','어제 누굴 태우셨는데요?','Who did you carry last night?',
      [when('@jihoHome','시계도 안 찬 남자분이요. 초등학교 앞에서 내려 달래요. 새벽 네 시에요. 교문 앞에 한참 서 있더라고요.','A man with no watch. Asked to be let off at an elementary school. At four in the morning. He stood at the gate a long time.'),
        when('@seraWaits','유니폼 입은 분이요. 뒷자리에 대고 안전벨트 매 달라고 열아홉 번 말하더라고요.','A lady in uniform. She turned to the back seat and asked them to buckle up. Nineteen times.'),
        when('','글쎄, 뒷자리 문이 열렸다 닫혔는데 백미러에는 안 보였어요. 그래도 내려 드렸죠. 요금은 안 받아요, 원래.','Well, the back door opened and shut, but the mirror showed no one. I drove them anyway. We don’t charge.')],undefined,'',true),
    q('belt','뒷좌석 안전벨트가 채워져 있던데요.','The back seat belt was fastened.','제가 채워 놔요. 안 채우면 경고음이 울리는데, 빈 차에서 그거 울리면 무섭잖아요.','I do that. If it’s open, the alarm goes off, and nobody wants that in an empty car.','car'),
    q('fear','이 일, 안 무서우세요?','Doesn’t this job scare you?','사람 태우는 게 더 무서워요. 이분들은 길 막힌다고 욕은 안 하거든.','The living scare me more. These ones never swear at me about traffic.')
  ],
  files:[
    doc('dispatch','배차 원장','Dispatch ledger','성명 | 오준택\n근무 | 2004년부터 야간 전담\n차 번호 | 7704\n신분 확인 | 사진 일치','Name | Oh Juntaek\nService | nights only, since 2004\nCar no. | 7704\nIdentity | photo matches'),
    doc('car','차량 기록','Vehicle log','차 번호 | 7704\n인원 | 1명\n안전벨트 | 뒷좌석 채워짐, 무게 0kg\n주행 | 시속 60 이하','Car no. | 7704\nCount | 1\nSeat belts | rear fastened, 0 kg\nSpeed | never above 60')
  ],
  cam:line('기사가 모자를 벗어 턴다. 차 뒷문이 열려 있고, 실내등이 켜져 있다.\n인원 | 1명\n감지선 | 1건','The driver shakes out his cap. The car’s rear door is open, the inside light on.\nCount | 1\nSensor | 1'),
  cam2:line('화면에는 기사 한 명. 명단에 R-1이 있다. 열린 뒷문 앞, 마른 발자국이 차에 타려고 한다.\n인원 | 1명\n감지선 | 2건','Only the driver on screen. R-1 is on his list. At the open rear door, dry footprints are about to get in.\nCount | 1\nSensor | 2'),
  links:[
    match('dispatch','car','칠칠공사, 제 차 맞아요. 사 년 탔어요. 저보다 말이 많아요, 걔가.','7704, that’s mine. Four years. It talks more than I do.'),
    match('belt','car','빈 좌석에 벨트 채우는 거, 이상해 보이죠? 저도 알아요.','A belt on an empty seat looks odd, I know.'),
    match('dispatch','live2','R-1이요? 저 그런 손님 안 받았는데. 배차표에 없잖아요.','R-1? I took no such passenger. It’s not on my sheet.'),
    match('who','dispatch','사 년 동안 누구 태웠냐고 물어본 건 여기가 처음이네.','Four years, and you’re the first to ask who I drive.')
  ],
  after:[when('+escaped','빈 운전석에 불이 켜진다. 옆 통로 센서가 한 번 울린다. R-1이 그쪽으로 빠져나갔다.','The empty cab lights up. The adjacent lane chimes once. R-1 escaped there.'),
    when(['>R-1','>S-60'],'기사가 탄 차의 뒷문이 저절로 닫힌다. 센서 두 번. 다음 심사부터 인계차 +1. 배차표에 없는 R-1도 통과했다.','The rear door closes itself behind the driver. Two chimes. One extra car from the next case. R-1 got through too.'),
    when('>R-1','기사는 창구에 남는다. 빈 차에서 안전벨트 경고음이 멎는다. R-1만 통과했다.','The driver stays at the booth. The belt alarm stops in the empty car. Only R-1 passed.'),
    when('=admit','시동 거는 소리. 기사가 창문을 내리고 손을 한 번 든다. 다음 심사부터 인계차 +1.','The engine starts. The driver lowers his window and raises one hand. One more escort car from the next case.'),
    when('=split','차가 떠난다. 마른 발자국 하나가 주차선 안에 남는다. 다음 심사부터 인계차 +1.','The car leaves. One dry footprint stays inside the parking line. One more escort car from the next case.'),
    when('','인계차가 불을 켠 채 서 있다. 운전석이 비어 있다.','The escort car sits with its lights on. The driver’s seat is empty.')],
  sets:[{if:'>S-60',add:['moreVans',1]},{if:'>R-1',flag:'r1in'},{if:'>S-60',flag:'juntaek'}],
  truth:[when('@r1moved','기사는 사람이었다. 앞서 불허로 떠넘긴 R-1이 그의 명단에 붙었을 뿐이다. R-1만 분리해야 했다.','The driver was human. R-1, passed along by an earlier denial, had attached to his list. Only R-1 needed separating.'),
    when('','빈 좌석의 안전벨트는 그가 직접 채운 것이었다. 배차 원장과 차량 기록이 맞는다. 허가하면 됐고, 그러면 다음 심사부터 인계차를 한 대 더 쓸 수 있었다.','He fastened the empty seat’s belt himself. The dispatch and vehicle records agree. Admit him, and one more escort car is available from the next inspection.')]
};

const greeter2={
  id:'greeter2',face:'oldman',time:'03:19',seat:'V-90',booking:'마중',role:'threat',
  name:line('마중객','The greeter'),passport:'—',born:'—',
  slip:line('번호 | V-90\n시각 | 03:19\n인원 | 1명\n용무 | 마중 · 06번 심사관','No. | V-90\nTime | 03:19\nCount | 1\nPurpose | Meeting booth 06 officer'),
  first:[when('@greeterKnown','지난번엔 서명을 지우셨더군요. 괜찮습니다. 이번엔 심사관님 마중입니다.','You struck out my signature last time. No matter. This time I’ve come to meet you, officer.'),
    when('','06번 심사관 마중 나왔습니다. 늦게까지 고생이 많으십니다.','I’m here to meet the officer from booth 06. You work so late.')],
  questions:[
    q('name','제 이름을 아세요?','Do you know my name?','여기서는 번호로 부르시지 않습니까. 댁에서도 이제 번호로 부릅니다.','Here they call you by number, don’t they? They do at home now, too.'),
    q('sent','누가 보냈습니까?','Who sent you?','가족이요. 명단에 가족 칸이 비어 있길래, 제가 적었습니다.','Family. The box on the form was empty, so I filled it in.','ledger5',true),
    q('when','언제까지 기다리실 건데요?','How long will you wait?','오래 안 걸립니다. 일요일 아침, 다섯 시 사십팔 분. 이미 서명하셨어요.','Not long. Sunday morning, 5:48. You’ve already signed for it.','ledger5',true)
  ],
  files:[
    doc('ledger5','마중 서명부','Pickup ledger','마중할 사람 | 06번 심사관\n관계 | 가족\n시각 | 2008.11.16 05:48\n글씨 | 06번 창구 일지와 같음','Meeting | officer, booth 06\nRelation | family\nTime | 2008.11.16 05:48\nWriting | same hand as the booth 06 journal'),
    doc('hr','인사 기록','Personnel file','성명 | 06번 심사관\n관계 | 비상 연락처 적지 않음\n마중 요청 | 없음\n퇴근 예정 | 정해지지 않음','Name | officer, booth 06\nRelation | no emergency contact given\nPickup request | none\nOff duty | not scheduled')
  ],
  acts:[deed('void5','내 마중 서명을 무효로 돌리기','Void the signature in my name','마중 서명 정정','Pickup correction','마중할 사람 | 06번 심사관\n처리 | 본인이 쓰지 않음, 무효\n시각 | 03:23\n이름판 | 앞면은 그대로. 지운 글씨가 종이 뒤로 배어 나옴','Meeting | officer, booth 06\nRuling | not written by the officer, void\nTime | 03:23\nSign | face unchanged. Ink seeps through the reverse',{needs:'ledger5',on:'ledger5',src:'desk',sets:[{flag:'void5'}]})],
  cam:line('노신사가 이름판을 가슴에 안고 있다. 판에는 ‘06’이라고 적혀 있다.\n인원 | 1명\n감지선 | 0건','An old gentleman hugs a name board to his chest. It reads “06.”\nCount | 1\nSensor | 0'),
  view:{seen:1,hits:0},
  links:[
    match('ledger5','hr','빈칸은 채우라고 있는 거지요.','A blank is there to be filled.'),
    match('name','hr','보십시오. 이름 칸에도 번호뿐이네요.','See? Even your file only has the number.'),
    match('cam','ledger5','저는 아직 안 온 사람이라, 세지지 않습니다.','I haven’t come yet, so I can’t be counted.')
  ],
  after:[when('=deny','노신사가 모자를 벗어 인사한다. “그럼 일요일에.” 이름판을 뒤집어 놓고 간다. 뒷면에는 당신의 글씨가 있다.','The old man lifts his hat. “Sunday, then.” He leaves the board face down. On the back is your handwriting.'),
    when('=hold','격리실 앞에 구두 한 켤레가 가지런히 놓여 있다. 안에서 누군가 당신을 기다린다.','A pair of shoes sits neatly outside the holding room. Inside, someone is waiting for you.'),
    when('','노신사가 안으로 들어가 도착장 의자에 앉는다. 이름판을 무릎에 세운다. 당신이 퇴근할 때까지 그러고 있다.','The old man walks in and sits in arrivals with the board on his knees. He’s still there when your shift ends.')],
  sets:[{if:'+breach',flag:'claimed'}],
  truth:line('마중 서명은 이틀 뒤 시각으로 되어 있었고 당신은 쓴 적이 없다. 마중을 부탁한 사람도 없다. 불허하거나 격리해야 했다.','The signature was dated two days ahead and you never wrote it. No one asked for a pickup. Deny or hold him.')
};

export default {
  day:5,date:'2008.11.14',flight:'KP 417',vans:[3,2,2],lines:3,taken:'first',freed:'@r1out',
  title:line('만실','No vacancy'),
  open:[
    when('@mirrorOut','옆 통로 유리 앞을 지나던 직원들이 요즘 자꾸 부딪힌다. 유리 속에 사람이 서 있는 줄 알고 비켜서다가.','Staff keep bumping into things near the side corridor. They step aside for someone in the glass.'),
    when('^locker=admit','배순임이 오늘은 장갑을 한 켤레만 꼈다.','Bae Sunim is wearing only one pair of gloves today.'),
    when('','보관함이 있던 자리에 네모난 물자국 열아홉 개가 남아 있다. 아무리 닦아도 다시 생긴다.','Nineteen square water marks where the lockers stood. They come back however often they’re wiped.')],
  openMore:line('출근하자마자 격리실이 차 있다. 이름은 R-1. 누가 넣었는지 아무도 모른다. 오늘 밤은 가둘 곳이 없다.','The holding room is full before you start. The name is R-1. No one knows who put it in. Tonight there is nowhere to keep anyone.'),
  memo:[
    line('격리실이 차 있어도, 보호가 필요한 사람은 인계차로 보낼 수 있다. 서류와 사정을 확인하면 길이 열린다.','Even with the room full, people who need protection can go by escort car. Confirm their papers and their situation first.'),
    line('방이 정말 찼는지도 확인할 것. 기록이 그렇다는 것과 사람이 있다는 것은 다르다.','Check whether the room is really full. A record saying so and a person being there are different things.'),
    line('이름을 정지하지 않으면 같은 것이 다른 이름으로 다시 온다.','Unless a stolen name is suspended, the same thing comes back under another.'),
    line('도와준 사람은 다음 날 다시 돕는다.','People you help tend to help you the next night.')],
  calls:[
    {id:'full',at:0,title:line('무전 · 05번 강도윤','Radio · Kang Doyun, booth 05'),
      body:line('05번 강도윤입니다. 격리실, 제가 넣은 거 아닙니다. 저도 출근하니까 차 있었습니다. 식사는 나가는데 그대로 돌아옵니다. 확인.','Booth 05, Kang Doyun. I didn’t put anyone in the holding room. It was full when I got in. Meals go in and come back untouched. Confirm.'),
      choices:[
        {id:'together',title:line('이따 같이 열어 봅시다.','Let’s open it together later.'),reply:line('…네. 같이요. 혼자는 싫습니다. 확인.','…Yes. Together. I don’t want to do it alone. Confirm.'),sets:[{add:['doyun',1]}]},
        {id:'why',title:line('서문기 씨 얘기, 아는 거 있죠?','You know something about Seomun Gi, don’t you?'),if:'@seoName|@signoutCopy',reply:line('(무전이 한참 비어 있다) …그날 제가 대신 찍었습니다. 퇴근 도장요. 잠깐 나간 줄 알았습니다. 오 년째 잠깐입니다.','(a long gap) …I clocked him out that night. I thought he’d just stepped away. It’s been five years of just stepping away.'),sets:[{flag:'doyunTold'},{add:['doyun',1]}]},
        {id:'your',title:line('그쪽에서 처리하세요.','Deal with it on your end.'),reply:line('…알겠습니다. 확인.','…Understood. Confirm.'),sets:[{add:['doyun',-1]}]}]},
    {id:'harin',at:4,title:line('외선 · 강하린','Outside line · Kang Harin'),
      body:line('여보세요? 거기 05번이에요? 06번? …저 강하린인데요, 아홉 살이에요. 아빠가 자동응답기에 맨날 똑같은 말 하는데, 오늘은 “확인”을 세 번 했어요. 아빠 괜찮아요?','Hello? Is this booth 05? 06? …I’m Kang Harin. I’m nine. Dad says the same thing on the machine every night, but tonight he said “confirm” three times. Is he okay?'),
      choices:[
        {id:'fine',title:line('괜찮아. 커피를 너무 마셔서 그래.','He’s fine. Too much coffee.'),reply:line('또 두 봉 넣었죠? 하나만 넣으라고 했는데! …근데 진짜 괜찮은 거죠?','Two sticks again? I told him one! …But he’s really okay, right?'),sets:[{add:['doyun',1]},{flag:'harin'}]},
        {id:'connect',title:line('아빠 바꿔 줄게. 잠깐만.','I’ll put you through. Hold on.'),reply:line('(05번 쪽에서 의자가 넘어지는 소리) “하린아? 왜 안 자. …아니야. 아빠 안 울어. 확인.”','(A chair falls over in booth 05.) “Harin? Why aren’t you asleep? …No. Dad’s not crying. Confirm.”'),sets:[{add:['doyun',2]},{flag:'harin'}]},
        {id:'busy',title:line('지금은 근무 중이라 끊을게.','I’m working. I have to go.'),reply:line('…네. 아저씨도 밥 먹어요.','…Okay. You should eat something too.'),sets:[]}],
      missed:[{add:['doyun',-1]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:2,cue:'knock',level:1},{at:5,cue:'lamp',level:2}],
  roster:[heart,witness,sealed,child,molt,convoy,greeter2],
  receipt:[when('@void5','05:48 · 이름판 뒷면에 지운 글자의 눌린 자국만 남았다.','05:48 · Only the pressure of the erased name remains on the back of the board.'),when('','05:48 · 이름판 뒤 서명이 아직 마르지 않았다.','05:48 · The signature on the back is still wet.')],
  close:[
    when('@baby','해진의료원에서 팩스가 왔다. “04:40 · 3.1kg · 산모 건강함.” 아래에 볼펜으로, 이름은 아직.','A fax from Haejin Medical. “04:40. 3.1 kg. Mother well.” Below it in pen: no name yet.'),
    when('','해진의료원 팩스가 백지로 나온다. 세 장째 백지다.','The fax from Haejin Medical comes out blank. That’s the third blank page.')],
  closeMore:[
    when('@moltloose','화장실 쓰레기통에서 신지훈의 웃옷이 나왔다. 단추가 안쪽에서 채워져 있었다.','Shin Jihun’s jacket turned up in the washroom bin. It was buttoned from the inside.'),
    when('@kidHeard','제2방송실 문 앞에 누가 사탕을 하나 놓았다. 아침에는 껍질만 있었다.','Someone left a sweet outside PA room 2. By morning there was only the wrapper.'),
    when('','강도윤이 달력에 동그라미를 쳤다. 일요일이다. 뭘 하는 날인지는 적지 않았다.','Doyun has circled Sunday on the calendar. He hasn’t written why.')]
};
