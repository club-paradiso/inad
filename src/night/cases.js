// Original fiction. Each observation has a source. Hidden records are never offered as pins.
import {line,q,doc,match,when} from './lines.js';
export {line,q,doc,match};

export const companion = {
  id:'red', face:2, kind:'host', time:'01:42', seat:'27A', booking:'F2K19',
  rows:[{seat:'27A',role:'human'},{seat:'27B',role:'cling',any:true,name:line('성명 미입력','No name')}],
  sets:[{if:'=deny',flag:'moved27'},{if:['=split','!>27B'],flag:'sora'},{if:'=admit',flag:'inside27'},{if:'=hold',flag:'held27'}],
  name:line('한소라','Han Sora'), passport:'H 671043', born:'1980.11.09',
  first:line('혼자 왔어요. 그런데 아까부터 다들 제 일행이 어디 있냐고 물어보시네요.',
    'I came alone. Why does everyone keep asking where my friend is?'),
  questions:[
    q('seat','옆자리는 비어 있었나요?','Was the seat next to you empty?',
    '네. 이 가방을 거기 뒀거든요. 착륙할 때까지요.',
    'Yes. My bag was on it the whole way here.'),
    q('visit','여행 목적은요?','Purpose of travel?',
    '아버지 생신이요. 오늘 첫 배를 타야 하는데…',
    'My dad’s birthday. I need to catch the first ferry…'),
    q('call','27B 승객을 보셨어요?','Did you see anyone in 27B?',
    '내리는데 승무원이 제 뒤에 대고 인사를 했어요. 제가 맨 마지막이었는데.',
    'The crew said goodbye to someone behind me. I was the last one off.',
    'live2',true),
    q('sound','지금도 발소리가 들려요?','Can you still hear footsteps?',
    '제가 멈추면요. 그때 한 발 더 와요.',
    'Only when I stop. Then it takes one more step.','cam2',true)
  ],
  files:[
    doc('sales','출발지 판매 원장','Departure ledger','23:10   27A  한소라  발권\n           27B  미판매  /  배정 이력 없음',
      '23:10   27A  Han Sora  SOLD\n           27B  UNSOLD  /  never assigned'),
    doc('history','입국 이력','Earlier entries','2006.11.10   1명   귀가\n2007.11.10   1명   귀가','2006.11.10   1 arrival\n2007.11.10   1 arrival')
  ],
  cam:line('바닥 감지선 A · 대기 1   B · 비어 있음','Lane A · 1 waiting   B · clear'),
  links:[
    match('paper','live2','저 혼자라고 분명히 말씀드렸는데요. 한 장만 받았어요.',
      'I said it was just me. They only gave me one slip.'),
    match('sales','live2','그 자리요? 제 가방 말고는 아무것도 없었어요.',
      'That seat? There was nothing there but my bag.'),
    match('sales','paper','제 표는 A예요. 창가로 달라고 했거든요.',
      'Mine is A. I asked for a window seat.'),
    match('cam2','live2','저기… 저, 뒤를 봐야 하나요?',
      'Should I… should I turn around?')
  ],
  truth:line('27B는 미판매 좌석이었다. 접수 후 끼어든 동반자만 분리하면 한소라가 혼자 통과한다.',
    '27B was never sold. Separating just that added row lets Sora go home alone.')
};

const father = {
  id:'father',face:0,kind:'human',time:'01:17',seat:'11C',booking:'M5J20',
  sets:[{if:'=admit',flag:'myeongsu'}],
  name:line('오명수','Oh Myeongsu'),passport:'H 258711',born:'1954.03.22',
  first:line('이거 여기 올려놓으면 돼요? 딸애는 저쪽 줄에 섰는데.','Do I put this down here? My daughter’s in the other line.'),
  questions:[
    q('where','따님과 어디서 만나세요?','Where are you meeting her?',
      '옛날 시계 밑이요. 제가 먼저 가면 삶은 달걀 두 개 사놓기로 했어요.',
      'Under the old clock. If I get there first, I’m to buy two boiled eggs.','',true),
    q('why','무슨 일로 오셨나요?','What brings you here?',
      '집이 여기예요. 딸 졸업식 보고 같이 들어오는 길입니다.',
      'We live here. I went to see her graduate.'),
    q('whyseat','좌석이 떨어져 있었네요.','You sat apart on the flight?',
      '제가 자꾸 코를 곤다고요. 자기는 이어폰 끼고 자면서.',
      'She says I snore. She wears headphones to bed herself.','sales',true),
    q('ticket','이 보관증도 가져가세요.','Don’t forget your claim slip.',
      '아, 이거. 졸업장 든 통이에요. 꼭 쥐고 있어야지.',
      'Oh! Her degree’s in that tube. I’d better hang on to that.','claim')
  ],
  files:[
    doc('sales','출발지 판매 원장','Departure ledger','23:10　11C 오명수  /  18F 오유진\nM5J20　각자 발권 · 같은 예약',
      '23:10　11C Oh Myeongsu / 18F Oh Yujin\nM5J20　Separate tickets, same booking'),
    doc('claim','수하물 보관증','Claim slip','00:54　2번 보관소 · 원통 1개\n메모　시계 밑 / 달걀 두 개',
      '00:54　Locker 2 · 1 tube\nMemo　Under the clock / Two eggs')
  ],
  cam:line('대기선 안 1명. 출구 쪽에는 아무도 없다.','1 person in lane. The exit is empty.'),
  links:[match('sales','where','유진이도 시계는 기억할 겁니다. 매번 거기서 만나니까.','Yujin will remember. We always meet there.'),
    match('where','claim','뭐든 적어 놔야 안 잊어버려요.','If I don’t write things down, I forget.'),
    match('paper','sales','제 표만 찍어 주시면 돼요. 애는 따로 올 겁니다.','Just me for now. She’ll be along.')],
  truth:line('11C와 18F는 개별 표를 산 가족이다. 오명수 한 명을 허가하면 된다. 시계와 달걀 약속이 뒤의 승객을 확인하는 데 쓰인다.',
    '11C and 18F are family with separate tickets. Admit him alone. Their meeting plan identifies a later traveler.')
};

const clerk = {
  id:'clerk',face:1,kind:'human',time:'01:29',seat:'04D',booking:'E81LA',
  sets:[{if:'=admit',flag:'taeseok'}],
  name:line('문태석','Moon Taeseok'),passport:'H 145216',born:'1979.07.16',
  first:line('예약자는 제가 아닌데, 방은 제 거 맞아요. 여기 확인서요.','I didn’t book the room, but it’s for me. Here’s the voucher.'),
  questions:[
    q('office','출장 오신 건가요?','Here for business?',
      '네, 항만 냉동창고에 온도계 달러요. 오늘 여섯 시부터 일입니다.',
      'Yes. Fitting thermometers at the cold storage depot. I start at six.'),
    q('hotel','예약자와 어떤 관계세요?','Who booked the room?',
      '경리팀 정은경 대리님이요. 아, 영수증은 꼭 제 이름으로 받아야 되는데.',
      'Ms Jeong in Accounts. Ah, I’ll need the receipt in my name.'),
    q('room','503호 투숙객, 맞습니까?','You’re the guest in 503?',
      '네! 여기 이 회사 도장 보이세요? 해, 림, 냉, 동. 옆이 제 이름이고요.',
      'Yes! See our seal? Hae-rim Cold Storage. That’s my name next to it.','guest',true),
    q('taxi','도착해서 바로 어디로 가셨죠?','Where did you go after landing?',
      '수하물 찾고 여기로요. 회사 차는 아직 안 왔대요.',
      'Baggage claim, then here. The company car isn’t here yet.','voucher')
  ],
  files:[
    doc('voucher','호텔 확인서','Hotel voucher','은하장 503호 · 예약인 정은경\n객실 1개   11.10 – 11.12   법인 결제',
      'Eunha Inn · 503 · Booked by Jeong Eungyeong\n1 room   Nov 10–12   Corporate card'),
    doc('guest','투숙객 명부','Guest list','01:24 호텔 회신   503호 문태석\n해림냉동   예약 담당 정은경',
      '01:24 Hotel reply   503 Moon Taeseok\nHaerim Cold Storage · Contact Jeong Eungyeong'),
    doc('sales','출발지 판매 원장','Departure ledger','23:10　04D 문태석　E81LA　법인 발권','23:10　04D Moon Taeseok　E81LA　Corporate')
  ],
  cam:line('가방 위에 놓인 봉투 한 장. 해림냉동.','An envelope on his case reads Haerim Cold Storage.'),
  links:[
    match('voucher','guest','이제 다 됐을까요? 전화까지 받아 주셨네, 이 시간에.','Does that clear things up? They answered, even at this hour.'),
    match('hotel','guest','맞습니다. 정 대리님이 새벽에 전화까지 해주셨네요.','That’s right. Ms Jeong even called in the middle of the night.'),
    match('hotel','voucher','정은경, 이분이 예약하셨어요. 제가 묵는 건 맞고요.','Jeong made the reservation. I’m the one staying there.')
  ],
  truth:line('회사가 대신 예약했다. 호텔이 회신한 503호 투숙객은 문태석 본인이다. 허가가 가능했다.',
    'His employer booked 503. The hotel confirmed Moon as the guest. He could be admitted.')
};

const returnee = {
  id:'returnee',face:3,kind:'return',role:'spirit',time:'02:08',seat:'08B',booking:'S0605',
  name:line('윤금옥','Yun Geumok'),passport:'H 030445',born:'1930.05.04',
  first:line('바람이 세서 배 대신 비행기를 탔지. 얘, 지금도 터미널 앞에 버스 서니?','Too windy for the ferry. Dear, does the bus still stop out front?'),
  handover:['civil','old'],sets:[{if:'=hold',flag:'momHome'}],
  questions:[
    q('bus','어디까지 가세요?','Which stop do you need?',
      '소금밭 지난 첫 정류장. 아들이 우산 들고 마중 나온댔어.',
      'First stop past the salt pans. My son said he’d bring an umbrella.'),
    q('year','마지막으로 오신 게 언제예요?','When were you here last?',
      '작년. 월드컵 보러 왔지. 빨간 옷 입고 다들 노래하고 그랬잖아.',
      'Last year. For the World Cup. Remember all those red shirts and songs?'),
    q('old','옛 표를 잠깐 빌려도 될까요?','May I borrow the old ticket?',
      '그럼. 저기 노란 우산 든 사람이 기다리래. 조금 앉아 있을게.',
      'Of course. The one with the yellow umbrella asked me to wait. I’ll sit here.','civil',true),
    q('route','해솔공항에서 타셨어요?','Did you board at Haesol?',
      '그래. 비 오면 양동이 받쳐 두는 작은 공항. 오늘도 바닥이 젖었더라.',
      'Yes. The little airport with buckets under the leaks. The floor was wet again today.','ticket',true)
  ],
  files:[
    doc('ticket','종이 탑승권','Paper ticket','해솔 → 해진   HS 082   2003.11.10\n운항대장   해솔공항 2004년 폐쇄',
      'Haesol → Haejin   HS 082   Nov 10, 2003\nAirport register   Haesol closed 2004'),
    doc('civil','신원 기록','Identity archive','윤금옥　1930.05.04　H 030445\n2003.11.10 사망 신고 · 야간 인계 대상',
      'Yun Geumok　1930.05.04　H 030445\nReported dead Nov 10, 2003 · night escort'),
    doc('sales','출발지 판매 원장','Departure ledger','23:10　KP417 08B 윤금옥\n좌석 배정 1건 · 휴대 탑승권 재발행 없음',
      '23:10　KP417 08B Yun Geumok\n1 seat assigned · no ticket reissued')
  ],
  cam:line('닫힌 문에 노란 우산 하나가 비친다. 문 앞에는 아무도 없다.',
    'A yellow umbrella is reflected in the doors. No one is there.'),
  links:[match('civil','ticket','아유, 종이가 다 삭았네. 비에 젖어서 그렇지?','Oh, the paper is coming apart. Must be the rain.'),
    match('year','ticket','작년 가을이 엊그제 같네.','Last fall feels like yesterday.'),
    match('cam','bus','노란 우산 맞지? 애가 어릴 때부터 좋아했어.','It’s yellow, isn’t it? His favorite since he was little.')],
  truth:line('귀환자는 자신의 죽음을 모른다. 사망 기록을 확인하고 옛 표를 물으면 격리실이 가득 차도 인계할 수 있다.',
    'The returnee is unaware of her death. Check the identity archive and ask for the old ticket to arrange an escort even if the room is full.')
};

const record=(s,id)=>s.history.find(r=>r.id===id);
const family = {
  id:'family',face:4,kind:'family',time:'02:31',seat:'18F',booking:'M5J20',slipTo:'escape',
  rows:[{seat:'18F',role:'human'},{seat:'27B',role:'cling',any:true,if:'@moved27',name:line('성명 미입력','No name')}],
  sets:[{if:'>18F',flag:'yujin'},{if:['@moved27','=split','!>27B'],flag:'late27'}],
  name:line('오유진','Oh Yujin'),passport:'H 791031',born:'1984.06.18',
  first:s=>record(s,'father').visible?
    line('아빠 먼저 갔죠? 노란 점퍼 입고, 이만한 통 하나 들고.','Was Dad here? Yellow windbreaker, carrying a tube about this long?'):
    line('아빠가 전화를 안 받아요. 여기서 무슨 일 있었어요?','Dad’s not picking up. Did something happen here?'),
  questions:[
    q('meeting','어디서 만나기로 했나요?','Where are you meeting him?',
      '큰 시계 아래요. 먼저 온 사람이 삶은 달걀 두 개 사는 게 우리 규칙이에요.',
      'Under the big clock. First one there buys two boiled eggs. Our rule.','',true),
    q('bag','짐은 누가 가지고 있죠?','Who has your luggage?',
      '옷가지는 제가요. 아빠는 제 졸업장만 들고 있어요. 액자에 넣으신대요.',
      'I have my clothes. Dad’s got my diploma. Wants to frame it.'),
    q('ticket','아버지 표 번호도 아세요?','Do you know his seat?',
      '11C요. 코 고는 소리 피해서 일부러 멀리 앉았어요.',
      '11C. I sat well away from him. He snores.','familyFile',true),
    q('other','27B도 일행입니까?','Is 27B with you, too?',
      '전혀요. 줄 바꿨더니 누가 자꾸 제 가방을 당겨요.',
      'No. Something’s been tugging my bag since I changed lines.','live2',true)
  ],
  files:[
    {id:'familyFile',title:line('선행 심사 일지','Earlier interview'),body:s=>{
      const dad=record(s,'father'),met=dad.notes.find(n=>n.id==='where');
      return line('01:17　오명수　11C / M5J20　'+(dad.visible?'통과':'미통과')+'\n'+(met?met.body[0]:'수하물 보관증 메모　시계 밑 / 달걀 두 개'),
        '01:17　Oh Myeongsu　11C / M5J20　'+(dad.visible?'Passed':'Not through')+'\n'+(met?met.body[1]:'Locker note · Under clock / Two eggs'));
    }},
    doc('sales','출발지 판매 원장','Departure ledger','23:10　M5J20 / 11C 오명수 · 18F 오유진\n27B　미판매 · 가족 예약에 없음',
      '23:10　M5J20 / 11C Oh Myeongsu · 18F Oh Yujin\n27B　Unsold · outside booking'),
    doc('tags','수하물 인계증','Bag transfer','18F 오유진 → 11C 오명수\n졸업장 원통 1개','18F Oh Yujin → 11C Oh Myeongsu\n1 diploma tube')
  ],
  cam:line('대기선 한 명. 시계 아래로 버스 불빛이 지나간다.','One person waiting. Bus headlights pass under the clock.'),
  links:[match('meeting','familyFile','아빠도 기억했네요. 둘 다 노른자 퍽퍽한 거 싫어하는데.','He remembered! Neither of us even likes hard yolks.'),
    match('bag','tags','저보다 액자 값 걱정을 더 하신다니까요.','He worries more about the price of that frame than I do.'),
    match('sales','live2','아빠하고 저. 우리 둘이 다예요.','Dad and me. Just us.'),
    match('paper','live2','처음에는 한 명으로 찍혔는데 저 숫자, 왜 바뀌었죠?','It said one at first. Why did that number change?')],
  linksPlus:[match('familyFile','tags','11C, 네. 원통 이름표에도 제가 그렇게 적었어요.','11C, yes. I wrote it on the tube myself.')],
  truth:r=>r.extra?line('가족은 맞지만 앞서 불허한 27B가 옮겨 왔다. 27B만 분리해야 한다. 전원 불허하면 다른 창구로 도망친다.',
    'She is his daughter. The denied 27B moved here. Separate it alone. Another blanket denial sends it through the neighboring booth.'):
    line('약속과 예약이 일치하는 실제 가족이다. 오유진 한 명을 허가하면 된다.',
      'The plan and booking match. Yujin can go through alone.')
};
const mimic = {
  id:'copy',face:5,kind:'copy',role:'threat',time:'03:17',seat:'16A',booking:'A193C',
  sets:[{if:'+breach',flag:'copyIn'}],
  name:line('이진우','Lee Jinwoo'),passport:'H 104877',born:'1970.02.16',
  first:s=>record(s,'red').target==='27A'?
    line('아무도 안 지나갔는데, 문이 열렸죠? 저도 봤어요.','The gate opened for nobody, didn’t it? I saw that, too.'):
    record(s,'red').exits===2 ?
    line('두 번 울렸죠? 한 번 더 열어 주시면 됩니다.','Two chimes, right? Just open it once more.'):
    record(s,'red').target==='27B'?
    line('제 여권은요? …아, 제가 먼저 드려야죠.','What about my passport? …Oh, I have to give it to you first.'):
    line('이거 여기 올려놓으면 돼요? 줄이 너무 길었네요.','Do I put this down here? Quite a line tonight.'),
  questions:[
    q('reason','오늘 일정이 어떻게 되세요?','What’s on your schedule?',
      '출장입니다. 여섯 시에 항만 냉동창고에서 온도계를 달고, 첫 배로 아버지 생신에 갑니다.',
      'Business. Fitting thermometers at the depot at six. Then the first ferry for my dad’s birthday.'),
    q('when','언제 심사장에 들어왔습니까?','When did you enter this hall?',
      '한 시 십칠 분. 제가 이 창구 첫 손님이었잖아요. 시계 밑에서 달걀 두 개도 샀죠.',
      'One seventeen. I was your first passenger. Even bought two eggs under the clock.'),
    q('voice','녹음에 왜 당신 목소리가 없죠?','Why isn’t your voice on tape?',
      '아, 이거. 졸업장 든 통이에요. 꼭 쥐고 있어야지.',
      'Oh! Her degree’s in that tube. I’d better hang on to that.','tape',true),
    q('alone','그때 누가 옆에 있었죠?','Who was standing beside you?',
      '제가 멈추면요. 그때 한 발 더 와요.',
      'Only when I stop. Then it takes one more step.','timeline',true)
  ],
  files:[
    doc('timeline','시간 대조표','Timeline','01:17　창구 첫 접수　오명수 11C\n02:56　16A 구역 최초 진입　이진우\n03:17　16A 최초 접수',
      '01:17　First interview　Oh Myeongsu 11C\n02:56　16A first enters hall　Lee Jinwoo\n03:17　16A first scan'),
    doc('tape','인터폰 음성 분석','Intercom tape','03:17　단독 화자 없음\n01:29 문태석 / 01:42 한소라의 음성 조각이 같은 숨소리까지 반복됨',
      '03:17　No independent voice\nFragments of Moon at 01:29 and Han at 01:42 repeat, down to the same breaths.'),
    {id:'archive',title:line('창구 녹취 원본','Booth archive'),body:s=>{
      const earlier=record(s,'family');
      const voice=earlier.notes.find(n=>n.id==='meeting');
      const label=earlier.visible?line('통과','Passed'):line('미통과','Held back');
      const red=record(s,'red');
      return line('01:42　통과 '+red.exits+'건\n02:31　오유진 '+label[0]+' · '+(voice?voice.body[0]:'약속에 대한 진술 없음'),
        '01:42　'+red.exits+' gate signals\n02:31　Yujin '+label[1]+' · '+(voice?voice.body[1]:'No statement about the plan.'));
    }},
    doc('sales','출발지 판매 원장','Departure ledger','23:10　16A 이진우 · 1석 판매\n개찰 영상의 탑승객이 도착 영상과 다름',
      '23:10　16A Lee Jinwoo · 1 assigned\nDifferent travelers on boarding and arrival footage')
  ],
  cam:s=>record(s,'family').breach?line('옆 통로의 비어 있는 문이 두 번 닫혔다.','An empty gate in the next lane closes twice.'):
    record(s,'family').visible?line('오유진은 통과했다. 16A는 뒤늦게 그 자리에 섰다.','16A stepped into the space Yujin left behind.'):
    line('오유진이 유리 너머에 남아 있다. 16A의 입술이 그와 동시에 움직인다.','Yujin is still behind the glass. 16A mouths her words.'),
  links:[match('timeline','when','한 시 십칠 분. 한 시 십칠 분. 한 시 십칠 분.','One seventeen. One seventeen. One seventeen.'),
    match('tape','reason','출장입니다. 출장입니다. 아버지 생신이요.','Business. Business. My dad’s birthday.'),
    match('archive','when','제가 먼저 가면 삶은 달걀 두 개 사놓기로 했어요.','If I get there first, I’m to buy two boiled eggs.')],
  linksPlus:[match('timeline','archive','한 번 더 들려주시면, 제가 더 잘할 수 있는데요.','Play it once more. I can do it better.'),
    match('timeline','sales','늦게 들어온 게 죄는 아니잖아요. 자리는 맞게 앉았고요.','Coming in late isn’t a crime. I sat in the right seat.')],
  truth:line('16A는 탑승자를 대신했다. 본인이 주장한 첫 심사 시각과 입장 기록이 다르고 다른 사람들의 호흡까지 베꼈다. 불허하거나 격리할 수 있었다.',
    '16A replaced a passenger. The timeline contradicts the first interview claim. The tape repeats other voices. Deny entry or contain him.')
};
export const roster=[father,clerk,companion,returnee,family,mimic];

// The first night. The short episode uses only the roster; the campaign adds the rest.
export const firstNight={
  day:1,date:'2008.11.10',flight:'KP 417',roster,
  title:line('빈 좌석','Empty seats'),
  open:line('해진공항 국제선. 자정이 넘으면 06번 창구만 열어 둔다. 오늘부터 당신 자리다. 의자 등받이에 누가 만든 허리 받침이 묶여 있다.',
    'Haejin Airport, international arrivals. After midnight only booth 06 stays open. As of tonight it’s yours. Someone has tied a homemade cushion to the back of the chair.'),
  openMore:line('안내방송이 승객 이름을 부른다. 실제보다 한 명 많이.','The PA is calling passengers. It keeps calling one too many.'),
  memo:[
    line('명단에 있는 사람 수와 창구 앞에 선 사람 수를 비교할 것.','Compare the number on the list with the number standing in front of you.'),
    line('허가 도장은 명단에 있는 모두에게 문을 열어 준다.','An admission stamp opens the gate for everyone on the list.'),
    line('격리실은 한 자리뿐이다.','The holding room has one place.')],
  calls:[{id:'doyun1',at:3,title:line('내선 05 · 강도윤','Ext. 05 · Kang Doyun'),
    body:line('05번 강도윤입니다. 옆 창구요. 오늘은 방송이 한 명씩 더 부릅니다. 명단부터 열어 보시는 게 좋습니다. 확인.','Kang Doyun, booth 05. Next to you. The PA calls one extra tonight. Best to open the list first. Confirm.'),
    choices:[
      {id:'why',title:line('왜 한 명씩 더 부르죠?','Why does it call one extra?'),reply:line('십일월 십일만 그럽니다. 오 년째 봤습니다. …아, 아닙니다. 못 들은 걸로 해 주십시오. 확인.','Only on November tenth. I’ve seen it five years running. …No, forget I said that. Confirm.'),sets:[{flag:'askedTen'}]},
      {id:'coffee',title:line('커피 남는 거 있어요?','Got any spare coffee?'),reply:line('두 봉 남았습니다. 저는 한 잔에 두 봉 넣습니다. …그럼 한 봉씩 하시죠. 확인.','Two sticks left. I use two per cup. …One each, then. Confirm.'),sets:[{add:['doyun',1]}]},
      {id:'busy',title:line('나중에 얘기합시다.','Let’s talk later.'),reply:line('네. 저도 바쁩니다. …사실 안 바쁩니다. 확인.','Right. I’m busy too. …I’m not, actually. Confirm.'),sets:[]}]}],
  close:[
    when('@inside27','02:08에 빈 차 뒷좌석 안전벨트가 채워졌다고 택시 회사에서 전화가 왔다.','A taxi company calls. At 2:08 the back seat belt fastened in an empty cab.'),
    when('@late27','복도 끝에서 “제 여권은요?” 하고 묻는 소리가 났다. 가 보니 의자만 돌아앉아 있었다.','From the end of the hall: “What about my passport?” When you got there, one chair was facing the wrong way.'),
    when('@held27','격리실 문을 여니 의자가 비어 있다. 앉은 자국은 두 개다.','The holding room chair is empty in the morning. The seat has been warmed twice.'),
    when('','교대 시간. 방송이 마지막 이름을 부른다. 아무도 일어나지 않는다. 한 자리만 의자가 접혀 올라간다.','End of shift. The PA calls one last name. No one gets up. One folding seat swings shut by itself.')],
  closeMore:[
    when('@momHome','배순임이라는 수하물 직원이 노란 우산을 선반에 올린다. “찾으러 올 거예요. 짐은 거짓말 안 해요.”','A baggage clerk named Bae Sunim puts a yellow umbrella on the shelf. “Someone will come for it. Bags don’t lie.”'),
    when('','의자 앞에 노란 우산이 하나 젖은 채 놓여 있다. 배순임이라는 수하물 직원이 말없이 집어 선반에 올린다.','A yellow umbrella lies wet in front of the chairs. A baggage clerk named Bae Sunim picks it up without a word and puts it on the shelf.')]
};
