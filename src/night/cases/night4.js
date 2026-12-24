// Night 4 · 2008.11.13 · The leaking terminal
import {line,q,doc,match,when,deed} from '../lines.js';

const exam={
  id:'exam',face:'junseo',time:'01:05',seat:'22D',booking:'X1M08',
  name:line('하준서','Ha Junseo'),passport:'H 920611',born:'1990.06.11',
  first:line('여덟 시 십 분까지 고사장에 들어가야 돼요. 저 여기서 자면 안 돼요?','I have to be in the exam hall by 8:10. Can’t I just sleep here?'),
  questions:[
    q('late','왜 이 시간에 왔어요?','Why so late?','섬에는 고사장이 없어서요. 어제 낮 비행기였는데 바람 때문에 계속 밀렸어요. 공항에서 모의고사 두 회 풀었어요.','There’s no exam hall on our island. My flight was yesterday noon, but the wind kept pushing it. I did two mock tests at the gate.'),
    q('bag','뭐 챙겨 왔어요?','What did you bring?','수험표, 컴퓨터용 사인펜, 초콜릿 네 개. 엿은 할머니가 주셨는데 이 빠질까 봐 안 먹었어요.','Admission slip, marker pen, four chocolates. Gran gave me sticky taffy for luck, but I’m scared it’ll pull a tooth.','',true),
    q('stamps','도장이 이틀 날짜로 두 개네요.','You have stamps from two different days.','네? 저 여기 한 번 왔는데요. …이거 문제 생겨요? 저 삼수예요.','What? I’ve only been here once. …Is this a problem? This is my third try.','intake',true)
  ],
  files:[
    doc('admission','수험표','Admission slip','성명 | 하준서\n날짜 | 2008.11.13\n시각 | 08:10까지 입실\n장소 | 해진고등학교','Name | Ha Junseo\nDate | 2008.11.13\nTime | seated by 08:10\nPlace | Haejin High School'),
    doc('intake','접수 도장 두 개','Two intake stamps','첫 도장 | 2008.11.12 23:58\n경계 | ── 00:00 ──\n둘째 도장 | 2008.11.13 00:03\n인원 | 1명','First stamp | 2008.11.12 23:58\nBoundary | ── 00:00 ──\nSecond stamp | 2008.11.13 00:03\nCount | 1',{src:'desk'}),
    doc('delay','운항 지연 기록','Delay record','편명 | KP 415\n예정 | 2008.11.12 13:40\n도착 | 2008.11.12 23:58\n경계 | ── 00:00 ──','Flight | KP 415\nDue | 2008.11.12 13:40\nArrived | 2008.11.12 23:58\nBoundary | ── 00:00 ──',{src:'flight'})
  ],
  cam:line('대기선 의자에서 학생이 단어장을 넘긴다. 천장에서 물이 떨어져 책장 하나가 젖는다.\n인원 | 1명\n감지선 | 1건','On a bench, the student turns pages of a word list. Water drips from the ceiling and wets one page.\nCount | 1\nSensor | 1'),
  links:[
    match('intake','delay','23:58 → 00:03 · 5분. “아, 줄 서다 자정 넘었네요. 지각인 줄 알았어요.”','23:58 → 00:03 · 5 minutes. “Midnight in the queue. I thought I was late.”'),
    match('admission','late','맞아요. 오늘이에요. 오늘 맞죠? 13일?','Right. It’s today. It is the thirteenth, isn’t it?'),
    match('admission','intake','오늘 날짜 도장이 있으면 된 거 아니에요?','One of them has today’s date. That’s enough, right?')
  ],
  after:[when('=admit','학생이 나가면서 수험표를 두 번 확인한다. 의자 위에 초콜릿 하나가 남아 있다. “고맙습니다” 쪽지와 함께.','On the way out the student checks the slip twice. One chocolate is left on the bench with a note: “Thank you.”'),
    when('','의자에 단어장이 펼쳐져 있다. 형광펜으로 칠한 단어는 ‘대기하다’.','A word list lies open on the bench. The highlighted word is “to wait.”')],
  sets:[{if:'=admit',flag:'exam'}],
  truth:line('도장이 이틀에 걸친 이유는 줄을 서 있는 동안 자정이 지났기 때문이다. 지연 기록이 그 오 분을 설명한다. 하준서는 오늘 시험을 볼 학생이었고 허가하면 됐다.','The stamps span two days because midnight passed in the queue. The delay record explains those five minutes. Junseo was a student with an exam that morning and could be admitted.')
};

const late={
  id:'late',face:'jiho',time:'01:26',seat:'11F',booking:'S0301',
  name:line('맹지호','Maeng Jiho'),passport:'H 610225',born:'1964.02.25',
  rows:[{seat:'11F',role:'spirit'}],
  slip:line('번호 | 11F\n시각 | 01:26\n인원 | 1명\n승객 자필 기준일 | ____ . __ . __','No. | 11F\nTime | 01:26\nCount | 1\nDate in own hand | ____ . __ . __'),
  first:line('연착이 좀 심했네요. 지금 열 시 오십 분쯤 됐죠?','That was quite a delay. It’s about ten to eleven, isn’t it?'),
  handover:['basedate'],
  questions:[
    q('bus','밖에서는 뭘 타고 가세요?','How are you getting home?','막차가 열한 시 이십 분이에요. 뛰면 돼요. 저 다리는 빨라요.','Last bus is at 11:20. I can make it if I run. I’m quick.'),
    q('today','오늘 날짜를 적어 주시겠어요?','Would you write today’s date?','(2003. 11. 10. 이라고 또박또박 적는다) …왜 그렇게 보세요?','(He neatly writes 2003. 11. 10.) …Why are you looking at me like that?','',true),
    q('home','집에 누가 기다리세요?','Is someone waiting at home?','아내요. 지금 여덟 달이에요. …아. 이제는 아니겠네요. 지금쯤 다섯 살이겠네.','My wife. She’s eight months along. …Oh. Not anymore. The kid would be about five.','basedate',true),
    q('delay','왜 연착됐는지 들으셨어요?','Did they tell you why you were late?','바람이요. 안내방송이 계속 “곧 도착합니다” 그랬어요. 몇 번 들었더라. 세다가 말았어요.','Wind. They kept saying we’d arrive shortly. I lost count of how many times.')
  ],
  files:[
    doc('flight','운항 대장','Flight register','편명 | HS 080\n예정 | 2003.11.10 22:50\n도착 | 2008.11.13 01:19\n날씨 | 도착 시각 비 없음, 기체는 젖음','Flight | HS 080\nDue | 2003.11.10 22:50\nArrived | 2008.11.13 01:19\nWeather | no rain at arrival, aircraft wet'),
    doc('fare','종이 표','Paper ticket','편명 | HS 080\n날짜 | 2003.11.10\n운임 | 41,000원\n항공사 | 해솔항공, 2004년 폐업','Flight | HS 080\nDate | 2003.11.10\nFare | 41,000 won\nAirline | Haesol Air, closed 2004')
  ],
  acts:[deed('basedate','접수표의 기준일을 본인과 함께 고치기','Correct the base date with him','기준일 정정서','Base date correction','자필란 | 빈칸 → 2003.11.10\n고친 뒤 | 2008.11.13\n서명 | 맹지호, 서명에 4분 걸림\n비고 | 시계를 풀어 창구에 맡김','In own hand | blank → 2003.11.10\nAfter | 2008.11.13\nSignature | Maeng Jiho, took four minutes\nNote | took off his watch and left it at the booth',{needs:['today','flight'],on:'flight',src:'desk'})],
  cam:line('승객의 어깨에서 물이 떨어진다. 발밑은 말라 있다.\n인원 | 1명\n감지선 | 1건','Water runs off his shoulders. The floor beneath him is dry.\nCount | 1\nSensor | 1'),
  hazards:[{if:'!basedate',held:['harm']}],
  links:[
    match('flight','fare','이천… 팔 년이요? 농담이죠? 저 도시락 아직 따뜻한데.','Two thousand… eight? You’re kidding. My lunch is still warm.'),
    match('today','flight','제가 날짜를 잘못 썼나요? 다시 쓸까요? 똑같이 쓸 것 같은데.','Did I get it wrong? Should I try again? I think I’d write the same thing.'),
    match('bus','flight','막차… 벌써 갔겠네요. 몇 번이나 갔을까.','The last bus… must have gone. How many times, I wonder.')
  ],
  after:[when(['+cell','basedate'],'격리실 문 앞에서 인계 직원이 시계를 받는다. 맹지호가 묻는다. “여기서 초등학교까지 멀어요?”','At the holding room an officer takes the watch. “Is the school far from here?”'),
    when(['=hold','basedate'],'인계차가 온다. 맹지호가 묻는다. “저, 혹시 가는 길에 초등학교 있어요?”','The escort car arrives. He asks, “Is there an elementary school on the way, by any chance?”'),
    when('=hold','격리실에서 같은 말이 들린다. “연착이 좀 심했네요. 지금 열 시 오십 분쯤 됐죠?” 다섯 번째다.','From the holding room: “That was quite a delay. It’s about ten to eleven, isn’t it?” That’s the fifth time.'),
    when('=deny','승객이 계류장 쪽으로 돌아간다. 전광판에 한 줄이 켜진다. HS 080 · 곧 도착합니다.','He walks back toward the apron. A line lights up on the board: HS 080, arriving shortly.'),
    when('','버스 정류장 쪽으로 뛰는 발소리. 정류장에 닿기 전에 처음부터 다시 시작한다.','Footsteps run for the bus stop. Before they reach it, they start again from the beginning.')],
  sets:[{if:['=hold','basedate'],flag:'jihoHome'}],
  truth:[when(['basedate','!=hold'],'자필로 기준일을 바로잡았다. 인계 기록은 비어 있다. 날짜 정정만으로는 맹지호가 같은 밤을 벗어날 수 없다.','The date was corrected in his own hand. The referral line is empty. A date alone cannot get Maeng out of this night.'),
    when('basedate','맹지호는 다섯 해 늦게 도착했고 본인만 몰랐다. 기준일을 같이 고친 뒤 인계하면 제 시간으로 돌아갈 수 있다.','He arrived five years late and was the only one who didn’t know. Correcting the date with him, then referring him, let him rejoin the present.'),
    when('','앞의 학생은 자정 때문에 날짜가 둘이었지만 맹지호는 날짜가 다섯 해 어긋나 있었다. 접수표 기준일을 본인과 함께 고친 뒤 인계해야 했다. 그대로 보내면 같은 밤을 되풀이한다.','The student before him had two dates because of midnight. Maeng’s date was five years off. The base date had to be corrected with him before a referral. Otherwise he repeats the same night.')]
};

const clock={
  id:'clock',face:'jeongho',time:'01:48',seat:'S-41',booking:'작업',
  name:line('탁정호','Tak Jeongho'),passport:'N 411130',born:'1941.11.30',
  slip:line('번호 | S-41\n시각 | 01:48\n인원 | 1명\n용무 | 작업자 출입 · 중앙 시계','No. | S-41\nTime | 01:48\nCount | 1\nPurpose | Contractor, main clock'),
  first:line('이 공항 시계가 전부 두 시 팔 분에 서요. 내 탓은 아니고, 나는 고치는 사람이오.','Every clock in this airport stops at 2:08. Not my doing. I’m the one who fixes them.'),
  questions:[
    q('since','언제부터 멈췄어요?','Since when?','2003년 11월 10일. 그날 처음 섰어요. 부품은 멀쩡해. 시계가 고장 난 게 아니라 그 시간이 고장 난 거지.','November 10, 2003. That was the first time. The parts are fine. It isn’t the clock that’s broken, it’s the hour.'),
    q('three','가방 속 시계 세 개는요?','What about the three clocks in your bag?','증거요. 말로 하면 다들 나를 고치려고 들거든.','Proof. When I just tell people, they try to fix me instead.','',true),
    q('sign','대장에 서명한 사람은 누구죠?','Who signed the log?','서문기 씨. 밤에 그 창구에 앉던 사람. …지금 당신이 앉은 자리네.','Seomun Gi. Sat at that booth, nights. …The very chair you’re in.','entry',true)
  ],
  files:[
    doc('work','작업 지시서','Work order','장소 | 중앙 시계\n증상 | 매일 02:08에 정지\n횟수 | 여섯 번째 수리\n작업자 | 탁정호','Place | main clock\nFault | stops daily at 02:08\nVisits | sixth repair\nContractor | Tak Jeongho'),
    doc('entry','작업자 출입 대장','Contractor entry log','작업자 | 탁정호\n첫 출입 | 2003.11.11 04:30\n이후 | 해마다 11월\n첫 서명 | 06번 서문기 · 끝 획이 위로 꺾임','Contractor | Tak Jeongho\nFirst entry | Nov 11, 2003, 04:30\nSince | every November\nFirst signed by | Booth 06, Seomun Gi · upturned final stroke'),
    doc('xray','공구 엑스선','Tool bag X-ray','품목 | 벽시계 3, 드라이버, 태엽\n바늘 | 셋 다 02:08\n폭발물 | 없음','Items | 3 wall clocks, drivers, springs\nHands | all at 02:08\nExplosives | none')
  ],
  cam:line('중앙 시계가 두 시 팔 분을 가리킨다. 지금은 한 시 사십팔 분이다.\n인원 | 1명\n감지선 | 1건','The main clock says 2:08. It is 1:48.\nCount | 1\nSensor | 1'),
  links:[
    match('work','entry','해마다 와요. 그때마다 서명해 주는 사람만 바뀌더라고.','I come every year. Only the person who signs me in changes.'),
    match('xray','three','봐요, 다 두 시 팔 분이지. 집에 가면 멀쩡히 돌아요, 이거.','See? All 2:08. They run fine when I get them home.'),
    match('since','entry','그날 새벽에 불려 왔어요. 서문기 씨가 우산을 들고 서 있더라고.','They called me in before dawn that day. Mr. Seomun was standing there with an umbrella.')
  ],
  after:[when('=admit','사다리 놓는 소리. 태엽 감는 소리. 분침이 두 시 팔 분을 지나 한 칸 더 간다.','A ladder, then the sound of winding. The minute hand passes 2:08 and moves one more notch.'),
    when('','아무도 고치지 않은 시계가 두 시 팔 분에 선다. 창구 시계도 같이 선다.','No one fixes the clock. It stops at 2:08. So does the one on your desk.')],
  sets:[{if:'=admit',flag:'clockfix'},{if:'sign|entry',flag:'seoName'}],
  truth:line('시계를 멈추게 한 사람이 아니라 해마다 고치러 온 사람이었다. 작업 지시와 여섯 해 치 출입 기록이 맞는다. 허가하면 됐다.','He wasn’t the one stopping the clocks. He came every year to fix them. The work order and six years of entries agree. He could be admitted.')
};

const mirror={
  id:'mirror',face:'hagyeong',time:'02:05',seat:'07F',booking:'R4R4R',
  name:line('류하경','Ryu Hagyeong'),passport:'H 833007',born:'1979.10.07',
  first:line('유리에 비친 제가, 방금 저보다 먼저 고개를 돌렸어요.','My reflection just turned its head before I did.'),
  questions:[
    q('hand','여권을 왼손으로 옮겨 보시겠어요?','Would you move the passport to your left hand?','(02:06:11 유리 속 왼손, 02:06:12 여행객 왼손. 손을 내린다.)','(02:06:11 left in glass. 02:06:12 left at counter. Hands lower.)','',true),
    q('since','언제부터 그랬어요?','When did it start?','이 옆 통로로 들어오면서요. 화장실 거울에서는 멀쩡했는데, 여기 유리만요.','When I came in along that side corridor. The washroom mirror was fine. It’s only this glass.'),
    q('want','뭘 하려는 것 같아요?','What do you think it wants?','제가 문을 나가면… 쟤가 이쪽에 남는 게 아니라, 쟤가 나가고 제가 남을 것 같아요.','When I go out… I don’t think it stays in there. I think it goes, and I stay.','sidecam|hand')
  ],
  files:[
    {id:'sidecam',title:line('옆 통로 카메라','Side corridor camera'),body:line('02:05 | 두 사람 모두 오른손에 여권을 들고 있다.\n인원 | 1명\n유리 속 | 1명','02:05 | Both hold their passports in the right hand.\nCount | 1\nIn the glass | 1'),feed:true,scene:'mirror',src:'cctv2'},
    doc('glass','유리 교체 기록','Glass replacement record','장소 | 06번 옆 통로\n설치 | 2004.03\n출처 | 해솔공항 도착장에서 떼어 온 유리','Place | corridor beside booth 06\nInstalled | Mar 2004\nSource | taken from the arrivals hall at Haesol'),
    doc('hands','청소 신고','Cleaning report','신고 | 고말순\n장소 | 06번 옆 통로\n내용 | 바깥을 닦았는데 손자국이 안쪽에 남음\n시각 | 11.09 03:40','Reported by | Go Malsun\nPlace | corridor beside booth 06\nDetail | wiped the outside, but the handprint is on the inside\nTime | Nov 9, 03:40')
  ],
  noticeFiles:['sidecam','glass'],
  notices:[when(['sidecam','hand'],'영상 02:06:11 유리 속 왼손 → 02:06:12 창구 왼손','CCTV 02:06:11 left in glass → 02:06:12 left at counter')],
  acts:[deed('shutter','옆 통로 셔터 내리기','Lower the side corridor shutter','셔터 작동 기록','Shutter log','장소 | 06번 옆 통로\n시각 | 02:09\n상태 | 닫힘\n유리 속 | 0명','Place | corridor beside booth 06\nTime | 02:09\nState | closed\nIn the glass | 0',{needs:'glass|sidecam',on:'glass',from:['sidecam'],src:'door'})],
  cam:line('여행객이 유리에서 눈을 떼지 못한다. 유리 속 사람은 카메라를 보고 있다.\n인원 | 1명\n감지선 | 1건','The traveler can’t look away from the glass. The one in the glass is looking at the camera.\nCount | 1\nSensor | 1'),
  view:{seen:1,hits:1,thing:'reflection'},
  hazards:[{clear:'shutter',out:['breach','harm']}],
  links:[
    match('sidecam','glass','해솔공항 유리요? 거기 문 닫은 지가 언젠데.','Glass from Haesol? That place closed ages ago.'),
    match('sidecam','hand','같은 손이요… 거울이면 반대여야 하잖아요.','The same hand… A mirror should be the other way round.'),
    match('glass','hands','안쪽이라고요? 유리에 안쪽이 어딨어요.','On the inside? How does a pane of glass have an inside?')
  ],
  after:[when(['=admit','shutter'],'출구가 한 번 울린다. 닫힌 셔터 안쪽에서 손바닥으로 치는 소리가 세 번 난다.','The exit chimes once. Behind the closed shutter, a palm slaps the metal three times.'),
    when('=admit','사람이 웃으며 나간다. 여권을 든 손이 반대다. 유리 속에서 누군가 이쪽 유리를 두드린다. 소리는 나지 않는다.','A smiling figure walks out, passport in the wrong hand. Inside the glass, someone is pounding on it. There’s no sound.'),
    when('','여행객이 유리에서 등을 돌리고 앉는다. 유리 속 사람은 돌아앉지 않았다.','The traveler sits down facing away from the glass. The one in the glass hasn’t turned around.')],
  sets:[{if:['=admit','!shutter'],flag:'mirrorOut'},{if:'shutter',flag:'shutter'}],
  truth:[when(['shutter','!=admit'],'셔터를 내려 유리 안의 것을 막았지만 류하경은 통과하지 못했다.','The shutter stopped the figure inside the glass. Ryu Hagyeong did not get through.'),
    when('shutter','유리 속 모습은 좌우가 바뀌지 않았다. 비친 게 아니라 안에 있는 것이었다. 셔터를 내린 뒤 류하경만 통과시킨 것이 맞았다.','The figure in the glass wasn’t reversed. It wasn’t a reflection. It was inside. Lowering the shutter first and then admitting Ryu was right.'),
    when('','류하경은 사람이었지만 유리 속 것이 자리를 바꾸려고 기다리고 있었다. 옆 통로 셔터를 내린 뒤 통과시켜야 했다.','Ryu was human, but the thing in the glass was waiting to trade places. The side corridor shutter had to come down before she went through.')]
};

const survivor={
  id:'survivor',face:'taesik',time:'02:24',seat:'15C',booking:'N0V10',
  name:line('권태식','Kwon Taesik'),passport:'H 500815',born:'1950.08.15',
  first:line('제가 죽은 걸로 나오죠? 압니다. 올 때마다 그래요.','It says I’m dead, doesn’t it? I know. Happens every time.'),
  questions:[
    q('alive','그럼 어떻게 여기 계시죠?','Then how are you here?','법원까지 가서 살려 놨는데 여기 기계만 몰라요. 혈압약 먹는 귀신 봤어요?','I went to court to get my life back, but your machine never heard. Ever seen a ghost on blood pressure pills?','',true),
    q('why','왜 해마다 오세요?','Why do you come every year?','자리 값 하러요. 여기 바다에 대고 고맙다고 한마디 하고 갑니다. 그분이 들으실까 싶어서.','To pay for my seat. I go say thank you to the sea. In case she can hear it.'),
    q('seat','이 좌석 변경 전표, 직접 쓰셨어요?','Did you write this seat change slip?',
      [when('@momHome','바람이 세서 배 대신 비행기 탄다는 할머니가 있었어요. 아들이 우산 들고 기다린대서. 저는 하루 늦게 가도 되는 사람이었고. …집에 가셨다고요? 그분이요? (한참 말이 없다)','There was an old lady who’d switched from the ferry because of the wind. Her son was waiting with an umbrella. I could go a day later. …She got home? She did? (He says nothing for a long while.)'),
        when('','바람이 세서 배 대신 비행기 탄다는 할머니가 있었어요. 아들이 우산 들고 기다린대서. 저는 하루 늦게 가도 되는 사람이었고.','There was an old lady who’d switched from the ferry because of the wind. Her son was waiting with an umbrella. I was someone who could go a day later.')],undefined,'swap',true)
  ],
  files:[
    doc('civil','신원 기록','Identity archive','성명 | 권태식 1950.08.15\n발생일 | 2003.11.10 · HS 082 사망 처리\n단말 갱신 | 없음','Name | Kwon Taesik 1950.08.15\nState | recorded dead 2003.11.10 (HS 082)\nTerminal update | none'),
    doc('court','법원 정정 결정문','Court correction','성명 | 권태식 1950.08.15\n상태 | 생존 확인\n결정일 | 2004.02.17\n단말 갱신 | 정정 결정 전송 누락','Name | Kwon Taesik 1950.08.15\nState | confirmed living\nDate | 2004.02.17\nTerminal update | correction never transmitted'),
    doc('swap','HS 082 좌석 변경 전표','HS 082 seat change slip','변경 번호 | HS-082-2132\n좌석 | 08B\n바꾸기 전 | 권태식\n바꾼 뒤 | 윤금옥\n시각 | 2003.11.10 21:32','Change | HS-082-2132\nSeat | 08B\nBefore | Kwon Taesik\nAfter | Yun Geumok\nTime | 2003.11.10 21:32')
  ],
  cam:line('승객이 약통을 꺼내 물 없이 삼킨다. 유리에 김이 서린다.\n인원 | 1명\n감지선 | 1건','The traveler swallows a pill without water. His breath fogs the glass.\nCount | 1\nSensor | 1'),
  links:[
    match('civil','court','그 종이 들고 다닌 지 오 년째예요. 살아 있는 증명이 제일 무거워.','I’ve carried that paper for five years. Proof you’re alive is the heaviest thing.'),
    match('civil','swap','제 이름으로 탄 사람이 저 대신… 네. 그렇게 됐습니다.','The one who flew under my name went instead of me… Yes. That’s how it was.'),
    match('seat','swap','창가 쪽이 바람이 덜 들어온다고 했어요, 제가. 그 말이 아직도 걸려요.','I told her that seat had less of a draft. That still bothers me.')
  ],
  after:[when('=admit','바다 쪽 문이 열린다. 한참 있다가 닫힌다. 돌아오는 발소리가 조금 가볍다.','The door to the shore opens. It’s a long while before it closes. The steps coming back are a little lighter.'),
    when('','권태식이 정정 결정문을 접는다. 접힌 자리가 이미 닳아 있다.','Kwon folds the court paper. The creases are already worn through.')],
  sets:[{if:'=admit',flag:'taesik'},{if:'swap',flag:'swapSeen'}],
  truth:line('윤금옥처럼 사망 기록이 있었지만, 이쪽은 법원이 바로잡은 살아 있는 사람이다. 공항 단말만 갱신되지 않았다. 허가하면 됐다. HS 082의 08B 자리를 양보한 사람이기도 하다.','Like Yun Geumok he had a death record, but a court had corrected it. Only the airport terminal was out of date. He was alive and could be admitted. He was also the one who gave up seat 08B on HS 082.')
};

const manifest={
  id:'manifest',face:'sera',time:'02:46',seat:'C-02',booking:'승무원',
  name:line('오세라','Oh Sera'),passport:'HS 0412',born:'1976.04.12',
  rows:[{seat:'C-02',role:'spirit'}],
  slip:line('번호 | C-02\n시각 | 02:46\n인원 | 1명 (뒤에 열아홉)\n편명 | HS 082','No. | C-02\nTime | 02:46\nCount | 1 (nineteen behind)\nFlight | HS 082'),
  first:line('열아홉 분 모두 앉아 계십니다. 문만 열어 주시면 됩니다.','All nineteen are seated. We just need the door opened.'),
  handover:['manifest19','stampedfirst'],
  checklist:[['manifest19',line('운항 기록 확인','Check flight papers')],['stampedfirst',line('당사자 설명 청취','Hear the traveler’s account')]],
  questions:[
    q('who','누구시죠?','Who are you?','해솔항공 객실 승무원입니다. 착륙 준비하겠습니다. …아직 착륙은 안 했고요.','Cabin crew, Haesol Air. Preparing for landing. …We haven’t landed yet.'),
    q('stampedfirst','도착도 안 했는데 도장이 먼저 찍혔네요.','The stamps came before the plane did.','네. 저희는 이미 입국했어요, 서류로는. 그래서 아무도 찾으러 안 와요.','Yes. On paper, we’ve already entered. That’s why nobody comes looking.','manifest19',true),
    q('nineteen','정말 열아홉 분이 맞아요?','Is it really nineteen?','제가 셀 때는 열아홉이었어요. 자리 바꾼 분까지 하면… (손가락이 멈춘다) 다시 셀게요.','It was nineteen when I counted. With the seat change… (her finger stops) Let me count again.','manifest19')
  ],
  files:[
    doc('manifest19','HS 082 탑승 명단','HS 082 manifest','편명 | HS 082\n인원 | 19명\n입국 처리 | 2003.11.11 02:08, 19건 허가\n도장 | 06번 서문기','Flight | HS 082\nCount | 19\nEntry stamped | 2003.11.11 02:08, 19 admitted\nStamp | booth 06, Seomun Gi'),
    doc('arrive','운항 대장','Flight register','편명 | HS 082\n도착 | 기록 없음\n수색 | 2003.11.24 종료\n입국 처리 | 완료로 표시되어 실종 신고 반려됨','Flight | HS 082\nArrived | no record\nSearch | ended 2003.11.24\nEntry stamped | marked complete, missing-person reports rejected')
  ],
  acts:[deed('keepmanifest','명단 원본을 창구에 보관하기','Keep the original manifest at the booth','명단 원본 보관증','Manifest custody slip','문서 | HS 082 탑승 명단 원본\n보관 | 06번 창구 서랍\n사본 | 승무원에게 돌려줌\n비고 | 종이가 젖어 있음','Document | HS 082 manifest, original\nKept in | booth 06 drawer\nCopy | returned to the attendant\nNote | the paper is wet',{needs:'manifest19',on:'manifest19',src:'desk',sets:[{flag:'manifestKept'}]})],
  cam:line('승무원 뒤로 빈 대기선이 열아홉 칸. 칸마다 바닥이 젖어 있다.\n인원 | 1명\n감지선 | 1건','Behind the attendant, nineteen empty places in line. The floor under each one is wet.\nCount | 1\nSensor | 1'),
  links:[
    match('manifest19','arrive','네. 도착은 안 했고, 입국은 했습니다. 어느 쪽으로 가야 하는지 아무도 안 알려 줬어요.','Yes. We never arrived, and we’ve already entered. No one ever told us which way to go.'),
    match('stampedfirst','manifest19','비가 와서 미리 찍어 두셨대요. 줄 서지 말라고. 친절한 분이었어요.','He stamped them early because of the rain, so no one would have to queue. He was a kind man.'),
    match('nineteen','manifest19','한 분은… 타지 않으셨는데 이름이 있어요.','One of them… never boarded. But the name is here.')
  ],
  after:[when('=hold','승무원이 뒤돌아 고개를 숙인다. “조금만 더 기다려 주세요.” 젖은 자국 열아홉 개가 천천히 마른다.','The attendant turns and bows. “Just a little longer, please.” Nineteen wet marks slowly dry.'),
    when('=deny','승무원이 문을 닫는 시늉을 한다. 전광판에 HS 082가 켜졌다가 꺼진다.','The attendant mimes closing a door. HS 082 lights up on the board, then goes dark.'),
    when('','문이 열린 채 닫히지 않는다. 센서가 열아홉 번 울리려다 만다.','The door opens and won’t close. The sensor starts to chime, nineteen times, and stops short.')],
  sets:[{if:'=hold',flag:'seraWaits'},{if:['!=hold','keepmanifest'],flag:'manifestKept'}],
  truth:line('HS 082는 도착하지 않았는데 입국 처리가 먼저 끝나 있었다. 그래서 실종자로 찾지도 않았다. 오세라는 돌려보낼 곳도 들여보낼 곳도 없는 귀환자다. 명단을 확인하고 사정을 들은 뒤 인계해야 했다.','HS 082 never landed, but its passengers had already been stamped in, so nobody searched. There was nowhere to send her back to and nowhere to let her in. She had to be referred after reading the manifest and hearing her out.')
};

const locker={
  id:'locker',face:'sunim',time:'03:18',seat:'S-02',booking:'직원',
  name:line('배순임','Bae Sunim'),passport:'직원 0102',born:'1954.09.17',
  slip:line('번호 | S-02\n시각 | 03:18\n인원 | 1명\n용무 | 직원 통로 · 보관함 이동','No. | S-02\nTime | 03:18\nCount | 1\nPurpose | Staff passage, moving lockers'),
  first:line('선생님. 짐은 거짓말 안 해요. …제가 했어요.','Bags don’t lie, officer. …I did.'),
  questions:[
    q('what','뭘 숨기셨어요?','What did you hide?','해솔에서 가져온 보관함이요. 내일 폐기라 오늘 옮기려고요. 주인들한테 돌려준 적이 없어요. 돌려줄 사람이 없어서.','The lockers from Haesol. They’re being scrapped tomorrow, so I’m moving them tonight. I never gave them back. There was no one to give them to.'),
    q('brother','배순호 씨가 누구죠?','Who is Bae Sunho?','…동생이요. 082편 부기장. 걔 모자가 저 안에 있어요. 그걸 신고하면 폐기장으로 간대서.','…My brother. First officer on 082. His cap is in there. If I report it, it goes to the scrapyard.','staff',true),
    q('gloves','장갑은 왜 두 켤레 끼세요?','Why two pairs of gloves?','손이 시려서요. 저 안에 손 넣으면 물이 차요. 매번 다른 데가 젖어요.','My hands get cold. It’s like reaching into water. It’s a different part that’s wet every time.')
  ],
  files:[
    doc('transfer','구 해솔공항 이관 대장','Haesol transfer ledger',[when('@no08206','품목 | 보관함 19칸\n번호 | 082-01 ~ 082-19\n창구 메모 | 082-06\n담당 | 배순임','Item | 19 lockers\nNo. | 082-01 to 082-19\nBooth note | 082-06\nHandled by | Bae Sunim'),when('','품목 | 보관함 19칸\n번호 | 082-01 ~ 082-19\n빠진 것 | 082-06, 열쇠 분실\n담당 | 배순임','Item | 19 lockers\nNo. | 082-01 to 082-19\nMissing | 082-06, key lost\nHandled by | Bae Sunim')],undefined),
    doc('staff','인사 기록','Personnel file','성명 | 배순임\n경력 | 해솔공항 2001–2004\n가족 | 배순호, HS 082 부기장\n예비 열쇠 인수 | 배순임 · 082-06\n비고 | 유품 인수 거부함','Name | Bae Sunim\nHistory | Haesol Airport 2001–2004\nFamily | Bae Sunho, first officer of HS 082\nSpare key | Bae Sunim · 082-06\nNote | declined to receive his effects'),
    doc('scrap','폐기 승인서','Scrap order','품목 | 보관함 19칸\n날짜 | 2008.11.14 09:00\n사유 | 누수\n내용물 | 확인 안 함','Item | 19 lockers\nDate | 2008.11.14 09:00\nReason | water damage\nContents | not checked')
  ],
  acts:[
    deed('open06','열쇠 번호와 보관함 대조','Match key to locker','082-06 · 퇴근부 사본 보관증','082-06 · sign-out copy receipt','모자 | 부기장 배순호\n녹음기 | 1대, 테이프 02:08에서 멈춤\n종이 | 06번 창구 퇴근부 사본 · 대리 서명\n바닥 | 물 2cm, 빗물이 아니라 바닷물','Cap | First Officer Bae Sunho\nRecorder | 1, tape stopped at 02:08\nPaper | copy of booth 06 sign-out, signed by proxy\nFloor | 2 cm of water, not rain but sea',{needs:'@no08206|staff',on:'transfer',from:['staff'],review:()=>({answer:'082-06',items:['082-04','082-06','082-16'].map(id=>[id,line(id,id)])}),src:'object',sets:[{flag:'box06'},{flag:'signoutCopy'}]})],
  cam:line('배순임이 보관함 하나를 등으로 막고 서 있다. 문틈으로 물이 샌다.\n인원 | 1명\n감지선 | 1건','Bae stands with her back against one locker. Water seeps from the gap.\nCount | 1\nSensor | 1'),
  links:[
    match('transfer','scrap','내용물 확인 안 함. 저 네 글자 때문에 제가 오 년을…','Contents not checked. Because of those three words I spent five years…'),
    match('staff','transfer','제가 적은 거예요. 열쇠 분실. …제 주머니에 있어요.','I wrote that. Key lost. …It’s in my pocket.'),
    match('brother','staff','받으면 진짜 끝난 게 되잖아요.','If I sign for his things, then it’s really over.'),
    match('what','scrap','아침 아홉 시면 다 고철이에요. 이름표까지.','By nine it’s all scrap metal. Name tags too.')
  ],
  after:[when(['=admit','open06'],'배순임이 모자를 두 손으로 들고 지나간다. 저울 앞에서 멈췄다가, 이번에는 재지 않는다.','Bae goes by with the cap in both hands. She pauses at the scale. This time she doesn’t weigh it.'),
    when('=admit','카트 바퀴 소리가 멀어진다. 보관함은 열리지 않은 채로 어딘가로 간다.','The cart rolls away. The lockers go somewhere, still unopened.'),
    when('=hold','격리실에서 배순임이 말한다. “선생님, 아홉 시 전에는 꼭 열어 줘요.”','From the holding room Bae says, “Just open it before nine. Please.”'),
    when('','아침 아홉 시, 폐기 트럭이 온다. 배순임은 뒷문에 서서 보지 않는다.','At nine the scrap truck comes. Bae stands at the back door and doesn’t watch.')],
  sets:[{if:'=admit',add:['sunim',2]},{if:'!=admit',add:['sunim',-3]},{if:['=admit','open06'],flag:'sunho'}],
  truth:line('배순임은 유품을 훔친 것이 아니라 버려지지 않게 숨기고 있었다. 규정 위반이었지만 사람을 막을 이유는 아니다. 허가해야 했다. 082-06 안에는 HS 082 사고와 06번 창구를 잇는 종이가 있었다.','Bae hadn’t stolen the belongings. She was hiding them so they wouldn’t be thrown away. It broke the rules, but it was no reason to stop her. Locker 082-06 held the paper linking HS 082 to booth 06.')
};

export default {
  day:4,date:'2008.11.13',flight:'KP 415',vans:[4,3,2],lines:4,
  title:line('비가 새는 터미널','The leaking terminal'),
  open:[
    when('@kidTook','민서영의 남편이 아이 손을 잡고 도착장에 앉아 있다. 아이가 스피커를 올려다보며 웃는다.','Min Seoyeong’s husband sits in arrivals holding their son’s hand. The boy looks up at the speaker and smiles.'),
    when('@choirIn','안내방송 뒤에 짧은 합창이 붙는다. 기계실에서는 원래 그랬다고 한다.','A few bars of singing now follow every announcement. The machine room says it was always like that.'),
    when('','비 예보는 없었다. 그런데 중앙 시계 밑에 양동이가 세 개 놓여 있다.','No rain was forecast. There are three buckets under the main clock anyway.')],
  openMore:line('이 공항은 물이 새지 않는다. 물이 새던 곳은 오 년 전에 문 닫은 해솔공항이다. 오늘은 날짜를 볼 것. 날짜가 다른 사람과 날짜가 틀린 사람은 다르다.','This airport doesn’t leak. The one that leaked was Haesol, which closed years ago. Tonight, watch the dates. A person with two dates and a person with the wrong one are not the same.'),
  memo:[
    line('자정을 넘긴 승객은 날짜가 둘일 수 있다. 운항 기록으로 확인할 것.','Anyone who crossed midnight in line may carry two dates. Check the flight record.'),
    line('사망 기록만으로 귀환자라고 단정하지 말 것. 기록도 틀린다.','A death record alone doesn’t make someone a returnee. Records can be wrong.'),
    line('격리실이 차면 야간 인계차로 보낼 수 있다. 상대의 사정을 확인한 뒤에만 부를 수 있다.','When the holding room is full, a night escort car can take over, but only after you’ve confirmed their circumstances.'),
    line('옛 공항에서 온 물건이 이 건물에 남아 있다. 유리, 보관함, 시계.','Things from the old airport are still in this building. Glass, lockers, clocks.')],
  calls:[
    {id:'yeongseon1',at:0,if:'@pbx',title:line('교환 · 구영선','Exchange · Gu Yeongseon'),
      body:line('교환입니다. …그 사람, 다녀갔죠. 제 의자 얘기도 하던가요.\n(한 박자)\n아직 있대요?','Exchange. …He’s been, hasn’t he. Did he mention my chair?\n(a beat)\nIs it still there?'),
      choices:[
        {id:'kept',title:line('직접 내려서 옮겼다고 했어요.','He said he carried it down himself.'),reply:line('그랬구나. 버린 줄 알았는데. …06번, 고마워요. 연결할 데 있으면 말해요. 내가 오래 했거든.','He did. I thought they threw it out. …Thank you, 06. If you need a line, ask. I did this a long time.'),sets:[{add:['yeongseon',1]}]},
        {id:'where',title:line('지금 어디서 거시는 겁니까?','Where are you calling from?'),reply:line('…늘 있던 데서요. 물 끓는 소리 들리죠? 안 들려요? 이상하네.','…Where I always am. You can hear the kettle, can’t you? No? That’s odd.'),sets:[{flag:'askedWhere'}]},
        {id:'none',title:line('교환실은 없어졌다고 들었습니다.','I was told the exchange is gone.'),reply:line('(한 박자보다 길게 쉰다) 그럼 나는 지금 뭘 하고 있는 거죠. …연결합니다.','(longer than a beat) Then what is it I’m doing? …Connecting you.'),sets:[{add:['yeongseon',-1]}]}],
      missed:[{flag:'yeongseonMissed'}]},
    {id:'leak',at:3,title:line('내선 21 · 배순임','Ext. 21 · Bae Sunim'),
      body:line('선생님, 중앙 시계 밑에 양동이 세 개요. 제가 놨어요. 근데 이거 빗물이 아니라 짜요. 여긴 원래 안 새는 데예요. 해솔이 샜지.','Those buckets under the clock, I put them there. But it isn’t rain. It’s salty. This place never leaked. Haesol did.'),
      choices:[
        {id:'glass',title:line('해솔에서 가져온 게 또 있나요?','Is there anything else here from Haesol?'),reply:line('많죠. 시계, 의자, 옆 통로 유리. 보관함도… 있고요. 그 유리는 저도 안 쳐다봐요.','Plenty. Clocks, chairs, the glass in your side corridor. And… lockers. I don’t look at that glass, myself.'),sets:[{add:['sunim',1]}]},
        {id:'call',title:line('시설과에 신고할게요.','I’ll report it to maintenance.'),reply:line('했어요. 내일 다 뜯어서 버린대요. …전부 다요.','I did. They’re ripping it all out tomorrow. …All of it.'),sets:[{flag:'scrapKnown'}]}]},
    {id:'voice05',at:5,if:'@wire09',title:line('무전 · 05번 강도윤?','Radio · Kang Doyun, booth 05?'),
      body:line('05번 강도윤입니다. 다음 분은 제가 확인했습니다. 승무원입니다. 통과시키면 됩니다. 확인.\n보낸 곳 | 표시 없음','Booth 05, Kang Doyun. I’ve cleared the next one. She’s crew. Let her through. Confirm.\nSent from | not shown'),src:'line09',
      choices:[
        {id:'back',title:line('제가 05번으로 다시 걸게요.','I’ll call booth 05 back.'),reply:line('(05번으로 걸자 강도윤이 받는다) 네? 저 무전 안 했는데요. 계속 여기 있었습니다. 확인.','(You dial booth 05. Doyun picks up.) What? I didn’t radio. I’ve been here the whole time. Confirm.'),sets:[{add:['doyun',1]},{flag:'wire09',to:false},{flag:'cut09'}]},
        {id:'ok',title:line('확인.','Confirm.'),reply:line('확인. 확인. 확인.','Confirm. Confirm. Confirm.'),sets:[]}]},
    {id:'bagCall4',at:4,if:'@bagIn',title:line('내선 21 · 배순임','Ext. 21 · Bae Sunim'),
      body:line('그 남색 가방, 이번엔 유아 휴게실이래요. 안에서 숨을 쉰대요. 차 한 대 주시면 오늘은 꼭 묶어 올게요.','That navy bag. It’s in the nursing room now. They say it breathes. Give me a car and I’ll get it tonight.'),
      choices:[
        {id:'van',van:1,title:line('차 보낼게요.','Take a car.'),reply:line('묶었어요. 이번엔 손잡이가 두 개더라고요. 하나는 안에서 잡고 있고.','Got it. It had two handles this time. One of them was being held from the inside.'),sets:[{flag:'bagIn',to:false},{flag:'bagSealed'},{add:['breachs',-1]},{add:['sunim',1]}]},
        {id:'no',title:line('오늘도 차가 모자라요.','I’m short on cars again.'),reply:line('…알겠어요. 휴게실 문에 못질이라도 할게요.','…Fine. I’ll nail the door shut.'),sets:[{add:['sunim',-1]}]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:3,cue:'lamp',level:1},{at:6,cue:'knock',level:2}],
  roster:[exam,late,clock,mirror,survivor,manifest,locker],
  close:[
    when(['@box06'],'모자 안쪽에 이름이 두 개 적혀 있다. 배순호. 그 옆에 작게, 누나 것 아님.','Two lines are written inside the cap. Bae Sunho. And smaller, beside it: not my sister’s.'),
    when('^locker=admit','아침, 폐기 트럭이 빈 채로 돌아간다. 기사가 서류를 두 번 본다.','In the morning the scrap truck leaves empty. The driver reads the paperwork twice.'),
    when('','아침 아홉 시, 보관함 열아홉 칸이 눌려서 한 덩어리가 된다. 틈에서 물이 오래 나온다.','At nine, nineteen lockers are crushed into one block. Water runs from it for a long time.')],
  closeMore:[
    when('@exam','하준서가 두고 간 초콜릿은 진짜였다. 강도윤이 반을 먹었다. 확인.','The chocolate Junseo left was real. Doyun ate half. Confirm.'),
    when('@seoName','옛 근무표에서 이름 하나를 찾았다. 서문기. 출근 도장은 있고 퇴근 도장은 글씨가 다르다.','You find a name on an old roster. Seomun Gi. He clocked in. The handwriting on the clock-out isn’t his.'),
    when('','양동이 세 개가 아침까지 가득 찼다. 비는 끝내 오지 않았다.','By morning all three buckets are full. It never did rain.')]
};
