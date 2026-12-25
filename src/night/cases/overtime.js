// Training film, not an eighth canonical night. Each bit changes evidence in one exercise.
// Keep storage and the bonus roster out of the seven-night record, including on retries.
import {line,doc,match,when,deed} from '../lines.js';

export default function overtime({slot,register,initial,replay}){
  const book=slot('inad-night-overtime-v1',v=>v?.version===1&&Number.isInteger(v.roll)&&v.roll>=0&&v.roll<128&&
    [0,1,2].includes(v.level)&&Array.isArray(v.events)?v:null);
  let roll;
  book.start=level=>{
    const old=book.value, day=8;
    if(old){
      register(film(old.roll));
      let state;
      try{state=replay(old.events,{day,level:old.level});}catch{/* broken command stream */}
      if(!state)book.blocked=true;
      else if(state.phase!=='end'&&state.events.length){roll=old.roll;return state;}
    }
    // Odd step visits all 128 combinations before repeating.
    roll=old?(old.roll+53)%128:46;
    register(film(roll));
    return initial({day,level});
  };
  book.record=s=>book.write({version:1,roll,level:s.start.level,events:s.events});
  return book;
}

export function film(roll){
  const changed=i=>!!(roll&(1<<i));
  const [guest,bag,echo,slow,empty,door,copy]=Array.from({length:7},(_,i)=>changed(i));
  const roster=[],desk={};
  function add(c,look,purpose,stay){
    const [a,b]=c.files;
    desk[c.id]={look,pace:c.pace,basic:[purpose,stay],staff:c.seat.includes('-')};
    roster.push({booking:'HJX 06',questions:[],links:[match(a.id,b.id,...c.reaction)],...c});
  }

  add({
    id:'ticket',pace:'B',time:'00:51',face:'junseo',seat:'27A',name:line('하준서','Ha Junseo'),born:'1990.06.11',passport:'H 920611',
    rows:[{seat:'27A',role:'human'},{seat:'27B',face:'jiho',name:line('하준호','Ha Junho'),role:guest?'human':'cling'}],
    files:[
      doc('seats','탑승권 두 장','Boarding cards','27A | 441\n27B | 442','27A | 441\n27B | 442'),
      doc('tear','출발지 반권','Departure stubs',guest?'27A | 441\n27B | 442\n확인 | 동반 탑승':'27A | 441\n27B | 미판매\n442 | 폐기, 남은 반권 없음',
        guest?'27A | 441\n27B | 442\nCheck | Both boarded':'27A | 441\n27B | Unsold\n442 | Voided, no stub')
    ],
    reaction:line('형이 앞에 섰는데, 왜 제 표가 먼저 나왔을까요.','My brother stood in front. Why did my ticket come out first?'),
    cam:line('형제가 한 칸씩 떨어져 선다. 손에 든 표의 찢긴 면이 맞닿는다.','The brothers stand a tile apart. The torn edges of their tickets touch.'),
    after:[when('+breach','승차장에 형이 셋이다.','Three older brothers wait at the bus stop.'),
      when('+harm','형이 주머니에서 구겨진 자기 표를 꺼낸다.','The older brother takes his crumpled ticket from his pocket.'),
      when('=split','남겨진 표가 저절로 한 번 더 찢어진다.','The ticket left behind tears itself in two.'),
      when('','한 사람이 두 사람 몫의 버스비를 낸다.','One boy pays two bus fares.')],
    truth:guest?line('두 반권 모두 남았다. 27B도 발권된 좌석이다.','Both stubs remained. Seat 27B was sold.'):
      line('폐기된 표에 붙었다. 27B만 분리하면 27A가 혼자 나간다.','A stowaway took a void ticket. Keep out only 27B so 27A can leave.')
  },line('두 장의 표를 한 손으로 내민다.','He offers both tickets in one hand.'),line('동생이랑 집에 가요.','Going home with my brother.'),line('다음 학기까지요.','Until next term.'));

  add({
    id:'thread',pace:'C',time:'01:19',face:'jaeho',seat:'V-01',name:line('정재호','Jeong Jaeho'),passport:'N 620714',born:'1967.05.21',
    files:[
      doc('scale','출발지 저울','Departure scale','우산 | 410 g\n포장 | 없음','Umbrella | 410 g\nWrap | None'),
      doc('tray','회수함','Collection tray',bag?'우산 | 820 g\n포장 | 없음\n움직임 | 손을 뗀 뒤에도 접힘':'우산 | 420 g\n포장 | 10 g\n움직임 | 없음',
        bag?'Umbrella | 820 g\nWrap | None\nMotion | Folds after release':'Umbrella | 420 g\nWrap | 10 g\nMotion | None')
    ],
    acts:[deed('wrap','우산만 봉인','Seal umbrella only','보관증','Receipt','06번 보관함 잠금. 인수증을 건넸다.','Locker 06 secured. A receipt was issued.',{on:'tray',needs:'tray'})],
    hazards:bag?[{clear:'wrap',out:['breach'],thing:'bag'}]:[],
    cam:line('한 사람이 우산 끝을 신발로 누르고 있다.','One man pins the tip of an umbrella under his shoe.'),
    reaction:line('엄마가 비 오면 같이 쓰라고 했어요.','Mum said to share it if it rained.'),
    after:[when('+breach','출구 너머로 우산이 먼저 달려 나간다.','The umbrella runs out ahead of him.'),
      when('+harm','아들이 막차를 놓쳤다.','The son missed the last bus.'),
      when('wrap',bag?'잠긴 함 안에서 비가 내린다.':'보관함에 마른 우산만 남는다.',bag?'Rain falls inside a locked box.':'A dry umbrella stays in the locker.'),
      when('','우산 하나가 버스 선반에 눕는다.','One umbrella rests on the bus rack.')],
    truth:bag?line('늘어난 무게만큼 하나 더 붙었다. 우산을 봉인하고 주인은 통과시킨다.','An extra presence doubled the weight. Seal the umbrella and admit its owner.'):
      line('늘어난 10 g은 포장지였다. 주인과 우산 모두 이상 없다.','The wrapper accounts for 10 g. Both man and umbrella are safe.')
  },line('장우산에서 물 한 방울 떨어지지 않는다.','Not a drop falls from his umbrella.'),line('분실물 찾으러요.','Lost property.'),line('막차 타기 전까지요.','Until the last bus.'));

  add({
    id:'chorus',pace:'C',time:'01:37',face:'minu',seat:'40A',name:line('도민우','Do Minu'),passport:'H 400001',born:'1970.01.01',
    role:echo?'threat':'human',
    files:[
      doc('mic','무대 녹음','Stage tape','첫 음 | 01:31:10\n두 번째 음 | 01:31:12','First note | 01:31:10\nSecond note | 01:31:12'),
      doc('delay','공항 중계기','Airport relay',echo?'첫 음 | 01:31:08\n두 번째 음 | 01:31:10\n송출 지연 | 2초':'첫 음 | 01:31:12\n두 번째 음 | 01:31:14\n송출 지연 | 2초',
        echo?'First note | 01:31:08\nSecond note | 01:31:10\nDelay | 2 seconds':'First note | 01:31:12\nSecond note | 01:31:14\nDelay | 2 seconds')
    ],
    cam:line('입술이 멎어도 복도 스피커에서 두 음이 더 나온다.','Two notes come through the hall speakers after his lips stop moving.'),
    reaction:line('시계는 둘 다 제가 맞췄어요.','I set both clocks myself.'),
    after:[when('+breach','꺼 둔 스피커가 다음 승객을 부른다.','An unplugged speaker calls the next passenger.'),
      when('+harm','다른 단원이 그의 악보를 반납한다.','Another singer returns his score.'),
      when('=admit','두 음 늦게 박수가 따라온다.','Applause follows two notes late.'),
      when('','무대에는 아직 도민우가 서 있다.','Do Minu is still on stage.')],
    truth:echo?line('원음보다 먼저 울린 목소리가 사람을 흉내 냈다.','A voice that preceded the original imitated a man.'):
      line('두 시각 모두 지연값과 맞는다. 실제 합창단원이다.','Both times fit the broadcast delay. He is a singer.')
  },line('검지로 박자를 센다.','He taps out a beat.'),line('공연 마치고 돌아왔어요.','Back from a concert.'),line('겨울 내내요.','All winter.'));


  add({
    id:'reverse',pace:'B',time:'02:11',face:'hagyeong',seat:'07F',name:line('류하경','Ryu Hagyeong'),passport:'H 833007',born:'1979.10.07',
    role:slow?'human':'threat',
    files:[
      doc('corridor','복도 카메라','Hall camera','문 열림 | 02:04\n통과 | 붉은 목도리, 1명','Door opens | 02:04\nPassed | Red scarf, one person'),
      doc('offset','시계 점검표','Clock service card',slow?'복도 시계 | 3분 느림\n원본 출입 | 02:07, 1명':'복도 시계 | 3분 빠름\n원본 출입 | 02:07, 1명\n02:01 | 문 잠김',
        slow?'Hall clock | 3 minutes slow\nOriginal entry | 02:07, one person':'Hall clock | 3 minutes fast\nOriginal entry | 02:07, one person\n02:01 | Locked')
    ],
    bio:{shot:{focus:'glass',state:'again',body:line('유리 반사 | 목도리 두 개','Reflection | Two scarves'),
      again:{focus:'glass',body:line('다시 촬영 | 반대편 목도리가 돌아섬','Second frame | The other scarf turns away')}}},
    cam:line('유리에 비친 붉은 목도리가 둘이다.','There are two red scarves in the glass.'),
    reaction:line('그날도 3분 차이였어요.','It was three minutes that day too.'),
    after:[when('+breach','목도리만 의자에 남고 유리 안쪽에서 손이 나온다.','A scarf lies on a chair. A hand reaches out of the glass.'),
      when('+harm','밖에 선 사람이 유리의 김을 닦는다.','A traveler outside wipes steam from the glass.'),
      when('=admit','문이 열릴 때 목도리가 한 번 펄럭인다.','A scarf flutters once as the door opens.'),
      when('','문은 그대로인데 반대편의 문만 닫힌다.','Only the reflected door shuts.')],
    truth:slow?line('표시 시각에 3분을 더하면 실제 출입 시각과 같다.','Adding three minutes gives the actual entry time.'):
      line('3분을 빼면 문이 잠겨 있던 때다. 반사상이 문을 통과했다.','Subtract three minutes. Only a reflection passed through the locked door.')
  },line('목도리를 푼 손으로 유리를 짚는다.','She touches the glass as she unwinds her scarf.'),line('동창회요.','A class reunion.'),line('이틀이요.','Two days.'));

  add({
    id:'bed',pace:'C',time:'02:48',face:'yuri',seat:'03A',name:line('서유리','Seo Yuri'),passport:'H 741219',born:'1974.12.19',
    role:empty?'spirit':'human',handover:['band','ward'],van:true,
    files:[
      doc('band','손목띠','Wristband','병동 | 6층\n환자 번호 | 7412','Ward | Floor 6\nPatient | 7412'),
      doc('ward','병동 원장','Ward ledger',empty?'환자 번호 | 7412\n기록 | 2003년 사망\n요청 | 야간 보호 인계':'환자 번호 | 7421\n기록 | 2003년 사망\n7412 | 금일 퇴원, 자택 귀가',
        empty?'Patient | 7412\nRecord | Died in 2003\nRequest | Night escort':'Patient | 7421\nRecord | Died in 2003\n7412 | Discharged home today')
    ],
    cam:line('휠체어가 빈 채로 그녀를 따라온다.','An empty wheelchair follows her.'),
    reaction:line('이름 옆에 숫자, 다시 한번 봐 주세요.','Please check the number beside my name again.'),
    after:[when('+breach','병원 복도에 침대 하나가 더 생겼다.','There is one more bed in the hospital corridor.'),
      when('+harm','바퀴 소리가 같은 곳을 맴돈다.','Wheels circle the same spot.'),
      when('=hold','차에 오르자 손목띠가 풀린다.','Her wristband comes loose in the escort car.'),
      when('','딸이 빈 휠체어를 접어 차에 싣는다.','Her daughter folds the chair into a car.')],
    truth:empty?line('사망자와 손목띠 번호가 같다. 당사자에게 알리지 않고 인계한다.','The band matches the deceased. Refer her discreetly.'):
      line('사망한 환자는 7421이다. 7412는 귀가할 수 있다.','Patient 7421 died. Patient 7412 can go home.')
  },line('손목띠가 끊어질 듯 팽팽하다.','A wristband is stretched almost to breaking.'),line('딸 보러 왔어요.','To see my daughter.'),line('봄까지요.','Until spring.'));

  add({
    id:'hinge',pace:'C',time:'03:08',face:'sangu',seat:'S-19',name:line('지상우','Ji Sangu'),passport:'N 770606',born:'1977.06.06',
    files:[
      doc('wiring','배선도','Circuit diagram','잠금 | 두 접점 모두 0\n작업 | 복도 폐쇄 후 직원 귀가','Locked | Both contacts read 0\nOrder | Secure hall before staff exit'),
      doc('meter','계전기','Relay',door?'접점 A | 0\n접점 B | 1\n표시등 | 꺼짐':'접점 A | 0\n접점 B | 0\n표시등 | 켜짐',
        door?'Contact A | 0\nContact B | 1\nLamp | Off':'Contact A | 0\nContact B | 0\nLamp | On')
    ],
    acts:[deed('isolate','복도 수동 잠금','Lock corridor by hand','복도 점검증','Corridor receipt','접점 | 0 / 0\n내선 | 차단','Contacts | 0 / 0\nIntercom | Isolated',
      {needs:'meter',on:'phone'})],
    hazards:door?[{clear:'isolate',out:['breach']}]:[],
    cam:[when('^thread+breach','복도 끝에 젖은 우산이 서 있다.','A wet umbrella stands at the end of the hall.'),
      when('','복도 끝에 불빛 하나가 흔들린다.','A light at the far end of the corridor sways.')],
    reaction:line('전구는 어제부터 반대로 들어와요.','That bulb has been backwards since yesterday.'),
    after:[when('+breach','안쪽 손잡이가 내려간다.','The inside handle turns.'),
      when('+harm','작업복 주머니에서 퇴근 카드가 떨어진다.','A time card slips out of his overalls.'),
      when('isolate','내선이 끊기고 정비사가 집으로 간다.','The intercom dies. The mechanic heads home.'),
      when('','잠금쇠가 한 번 버틴다.','The bolt holds.')],
    truth:door?line('B 접점이 살아 있었다. 직원과 별개로 복도 수동 잠금이 필요했다.','Contact B was live. The corridor needed a manual lock before the mechanic could leave.'):
      line('두 접점은 이미 0이었다. 표시등만 고장 났다.','Both contacts were zero. Only the lamp failed.')
  },line('손에 쥔 전구가 미지근하다.','He holds a lukewarm bulb.'),line('야간 점검입니다.','Night maintenance.'),line('교대 시간까지요.','Until shift change.'));

  const stamp=s=>s.history[4].mode;
  const other=s=>stamp(s)==='hold'?'admit':'hold';
  const labels={admit:line('허가','Admit'),hold:line('격리·인계','Refer'),deny:line('불허','Deny')};
  const officer=who=>s=>labels[who===copy?other(s):stamp(s)];
  add({
    id:'carbon',pace:'D',time:'05:40',face:'self',seat:'06-A',name:line('06번 심사관','Officer 06'),passport:'HJX 0006',born:'—',
    rows:[{seat:'06-A',role:copy?'threat':'human'},{seat:'06-B',role:copy?'human':'threat'}],
    files:[
      doc('carboncopy','도장 먹지','Carbon copy',s=>line('서유리 | '+labels[stamp(s)][0],'Seo Yuri | '+labels[stamp(s)][1])),
      doc('voices','교대 녹취','Handover tape',s=>[0,1].map(i=>'06-A | '+officer(true)(s)[i]+'\n06-B | '+officer(false)(s)[i]))
    ],
    reaction:line('기억나는 건 그 사람 손목의 숫자뿐인데요.','All I remember is the number on her wrist.'),
    cam:line('같은 제복 두 벌. 한 사람만 밖으로 보낼 수 있다.','Two identical uniforms. Only one may leave.'),
    after:[when('+breach','퇴근 대장에 내일의 서명이 있다.','Tomorrow’s signature is in the sign-out book.'),
      when('+harm','아침조가 왔다. 내 자리에는 여전히 내가 앉아 있다.','The morning shift is here. I am still in my chair.'),
      when('^hinge?isolate','끊어 둔 내선이 조용하다. 모의 심사 종료.','The isolated intercom stays silent. End of exercise.'),
      when('','문이 닫히자 내선에서 내 목소리가 퇴근을 알린다.','The door closes. My own voice signs out on the intercom.')],
    truth:line('먹지와 다른 처분을 말한 '+(copy?'A':'B')+'가 복제체였다.','The copy, '+(copy?'A':'B')+', contradicted the carbon paper.')
  },line('유리 건너편에서 내 손목을 내려다보고 있다.','Across the glass, someone studies my wrist.'),line('근무가 끝났습니다.','My shift is over.'),line('다음 조가 올 때까지요.','Until my relief arrives.'));

  return {day:8,date:'2008.11.17',flight:'SIM 06',bonus:true,roster,desk,lines:3,vans:1,
    title:line('먹지에 남은 밤','Carbon paper'),
    open:line('모의 심사 7건. 낯익은 얼굴도 기록은 달라질 수 있다. 지난주 결말은 바뀌지 않는다.',
      'Seven drills. Familiar faces can have different records. Your ending will stand.'),
    openMore:line('종료 전까지 따로 저장된다. 다음 근무에는 다른 필름이 걸린다.',
      'Progress is saved separately. Finish to load another reel next time.'),
    memo:[line('미발권 동반인은 분리하고 사칭자는 불허한다. 사망자는 인계한다. 위험한 물품이나 문은 따로 처리한다.',
      'Separate unticketed companions, deny impostors, refer the deceased. Handle dangerous objects and doors separately.'),
      line('중계는 원음보다 늦어야 한다. 마지막에는 서유리의 처분을 틀리게 기억한 쪽만 남겨라.',
        'Relays must follow their source. At the end, keep out only the speaker who misremembers your ruling on Seo Yuri.')],
    close:line('필름이 멈췄다.','The film stops.'),closeMore:line('먹지를 뒤집는다.','Turn over the carbon paper.'),
    moments:[{at:3,cue:'lamp',level:1},{at:6,if:'^hinge+breach',cue:'knock',level:2}]};
}
