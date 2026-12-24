// Night 7 · 2008.11.16 · The one who never entered
import {line,q,doc,match,when,deed} from '../lines.js';
import {records,pick,label,table,rulingName,ask,seed} from './records.js';

const eggs={
  id:'eggs',face:0,time:'01:18',seat:'11C',booking:'재방문',
  name:line('오명수','Oh Myeongsu'),passport:'H 258711',born:'1954.03.22',
  rows:[{seat:'11C',role:'threat',if:'@copyIn'},{seat:'11C',role:'human',if:'!@copyIn'}],
  first:[when('@copyIn','이거 여기 올려놓으면 돼요? 달걀 두 개 샀어요. 시계 밑에서요. 하나는 심사관님 거.','Do I put this down here? I bought two eggs. Under the clock. One’s for you.'),
    when('^father>11C','심사관님! 달걀 두 개 샀어요. 하나는 심사관님 거. 일주일 내내 밤에 앉아 계셨다면서요.','Officer! I bought two eggs. One’s for you. I hear you’ve been sitting here every night this week.'),
    when('','월요일에 못 들어간 사람이에요. 일주일 만에 다시 왔네. 달걀은 그래도 샀어요. 습관이라.','I’m the one who couldn’t get in on Monday. A week later, here I am. I bought the eggs anyway. Habit.')],
  questions:[
    q('yujin','따님은 잘 계세요?','How’s your daughter?',[when('@copyIn','제가 자꾸 코를 곤다고요. 자기는 이어폰 끼고 자면서.','She says I snore. She wears headphones to bed herself.'),
      when('^family>18F','액자집에 갔어요. 졸업장을 글쎄, 내가 거꾸로 넣어 놨대. 일주일을 그러고 봤네.','At the frame shop. It turns out I put her diploma in upside down. We looked at it like that all week.'),
      when('','그날 여기서 엇갈리고… 아직요. 그래서 시계 밑에 있어요. 걔도 거기로 올 거니까.','We missed each other here that night… Not yet. So I stay under the clock. That’s where she’ll come.')],undefined,'',true),
    q('why','달걀은 왜 늘 두 개예요?','Why always two eggs?',[when('@copyIn','삶은 달걀 두 개 사놓기로 했어요. 삶은 달걀 두 개 사놓기로 했어요.','I’m to buy two boiled eggs. I’m to buy two boiled eggs.'),
      when('','하나만 사면 목이 메요. 둘이 먹어야 넘어가지. 노른자는 서로 떠넘기고.','One egg sticks in your throat. It takes two people. We each try to give away the yolk.')],undefined),
    q('there','지금 시계 밑에도 누가 있던데요.','Someone’s under the clock right now.',[when('@copyIn','저예요. 저요. …아니, 저기 있는 건 제가 아니에요. 제가 먼저 말했으니까요.','That’s me. Me. …No, that one isn’t me. I said it first.'),
      when('','제 외투예요. 자리 맡아 놨어요. 딸애가 와서 모르고 지나칠까 봐.','That’s my coat. I’m saving the seat, so she doesn’t walk past.')],undefined,'clockcam',true)
  ],
  files:[
    {id:'clockcam',title:line('중앙 시계 카메라','Main clock camera'),body:[when('@copyIn','시계 밑에 오명수가 앉아 있다. 달걀을 까서 휴지 위에 놓는다. 고개를 들어 카메라를 본다.\n시각 | 01:18\n인원 | 1명','Oh Myeongsu is sitting under the clock, peeling an egg onto a tissue. He looks up at the camera.\nTime | 01:18\nCount | 1'),
      when('','시계 밑 의자에 외투가 하나 걸려 있다. 달걀 껍데기가 휴지에 싸여 있다.\n시각 | 01:18\n인원 | 0명','A coat hangs on the chair under the clock. Eggshells are wrapped in a tissue.\nTime | 01:18\nCount | 0')],feed:true,scene:[{if:'@copyIn',text:'clock-man'},{if:'',text:'clock'}],src:'cctv2'},
    doc('voice','인터폰 음성 분석','Intercom analysis',[when('@copyIn','화자 | 독립 화자 없음\n일치 | 11.10 01:17 녹음\n호흡 | 녹음과 같은 자리에서 끊김','Speakers | no independent voice\nMatches | tape of Nov 10, 01:17\nBreaths | break at the same places'),
      when('','화자 | 1명, 독립\n일치 | 없음\n호흡 | 자연스러움. 달걀 먹는 중','Speakers | 1, independent\nMatches | none\nBreaths | natural. Eating an egg')],undefined),
    doc('visit','재방문 신청서','Return visit form','성명 | 오명수\n용무 | 월요일에 놓고 간 보관증 반납\n시각 | 01:15\n글씨 | 시계 밑 / 달걀 두 개','Name | Oh Myeongsu\nPurpose | returning Monday’s claim slip\nTime | 01:15\nWritten | under the clock / two eggs')
  ],
  cam:line('시각 | 01:18\n창구 | 노란 점퍼. 손에 달걀 봉지 하나.\n인원 | 1명\n감지선 | 1건','Time | 01:18\nBooth | A yellow windbreaker. One bag of eggs.\nCount | 1\nSensor | 1'),
  links:[
    match('clockcam','voice',[when('@copyIn','저 사람이 먹는 걸 보면, 저도 삼키게 돼요.','When that one eats, I swallow too.'),when('','봐요, 외투지. 나는 여기 있고.','See, it’s a coat. I’m right here.')]),
    match('visit','why',[when('@copyIn','적혀 있으니까 맞지요? 적혀 있으면 맞는 거지요?','It’s written down, so it’s true? If it’s written, it’s true?'),when('','안 적어 놓으면 잊어버려요. 일주일 전에도 그 말 했죠, 내가?','If I don’t write it down I forget. Didn’t I say that last week too?')]),
    match('visit','clockcam','시계 밑. 거기가 우리 집 다음으로 편해요.','Under the clock. Second most comfortable place after home.')
  ],
  after:[when(['@copyIn','=admit'],'출구가 울린다. 시계 밑에 앉아 있던 사람이 일어선다. 둘이 같은 걸음으로 서로에게 걸어간다.','The gate chimes. The man under the clock stands. The two walk toward each other in step.'),
    when('@copyIn','돌아서면서 그것이 연습한다. “달걀 두 개. 달걀 두 개.” 시계 밑의 오명수가 손을 흔든다.','Turning away, it rehearses. “Two eggs. Two eggs.” Under the clock, Oh Myeongsu waves.'),
    when('=admit','창구 위에 삶은 달걀 하나가 남는다. 아직 따뜻하다. 소금도 종이에 싸 놨다.','A boiled egg is left on your counter, still warm. Salt too, folded in paper.'),
    when('','달걀 두 개가 창구 위에 남는다. 둘 다 식을 때까지 아무도 까지 않는다.','Two eggs are left on the counter. They go cold unpeeled.')],
  sets:[{if:['=admit','!@copyIn'],flag:'egg'},{if:['!=admit','@copyIn'],flag:'copyOut'}],
  truth:[when('@copyIn','첫날 밤 들여보낸 16A가 오명수를 외워서 왔다. 진짜 오명수는 시계 밑에 있었다. 불허하거나 격리해야 했다.','The 16A you let in on the first night had learned Oh Myeongsu by heart. The real one was under the clock. Deny or hold it.'),
    when('','첫 손님이 마지막 밤에 다시 왔다. 목소리도 모습도 한 사람이었다. 허가하면 됐다.','Your first passenger came back on the last night. One voice, one man. He could be admitted.')]
};

const recovered=s=>{
  const n=s.flags.breachs??s.carry?.flags?.breachs??1;
  return n+' → '+(n-1);
};
const cart={
  id:'cart',face:'suntaek',time:'01:38',seat:'S-14',booking:'직원',
  name:line('임순택','Im Suntaek'),passport:'직원 0514',born:'1947.05.14',
  slip:line('번호 | S-14\n시각 | 01:38\n인원 | 1명\n용무 | 카트 정리','No. | S-14\nTime | 01:38\nCount | 1\nPurpose | Collecting luggage carts'),
  first:line('카트가 자꾸 따라와요. 바닥이 기울어서 그래요. …그렇게 보지 마세요, 진짜 기울었어요.','The carts keep following me. It’s the floor, it slopes. …Don’t look at me like that. It really does.'),
  questions:[
    q('slope','어느 쪽으로 기울었어요?','Which way does it slope?','출구 쪽이요. 물 새고 나서부터. 구슬 하나 놔 보실래요? 저 주머니에 구슬 있어요. 손녀 거.','Toward the exit. Since the leak. Want to try a marble? I have one in my pocket. It’s my granddaughter’s.','',true),
    q('count','카트가 몇 대예요?','How many carts?',[when(['wedge','@@bagIn'],'이제 열한 대죠. 아까는 저 가방까지 세고 있었어요.','Eleven now. I was counting that bag earlier.'),when('@bagIn','열한 대요. …열두 대네. 맨 뒤에 저건 카트가 아닌데.','Eleven. …Twelve. That last one isn’t a cart.'),when('','열한 대요. 맨 뒤 놈이 바퀴가 헐거워서 혼자 떠들어요.','Eleven. The last one has a loose wheel and talks to itself.')],undefined,'cam|chain'),
    q('quiet','오늘 밤, 이상한 거 못 보셨어요?','Seen anything strange tonight?','사람이 없어요. 원래 일요일 새벽엔 없어요. 그게 제일 정상이지.','No people. There never are, Sunday before dawn. That’s as normal as it gets.')
  ],
  files:[
    doc('level','바닥 수평 측정','Floor level survey','장소 | 06번 앞\n기울기 | 출구 쪽으로 1.8도\n측정 | 11.14 시설과\n원인 | 누수로 바닥재가 들뜸','Place | in front of booth 06\nSlope | 1.8 degrees toward the exit\nMeasured | Nov 14, maintenance\nCause | flooring lifted by the leak'),
    doc('chain','카트 묶음 계근','Cart chain weight',[when('@@bagIn','묶음 | 11대\n무게 | 132kg → 150kg\n맨 뒤 | 카트가 아닌 것이 하나 걸려 있음','Chain | 11 carts\nWeight | 132 kg → 150 kg\nLast in line | something that is not a cart'),
      when('','묶음 | 11대\n무게 | 132kg, 변화 없음\n맨 뒤 | 바퀴 하나 헐거움','Chain | 11 carts\nWeight | 132 kg, unchanged\nLast in line | one loose wheel')],undefined)
  ],
  acts:[deed('wedge','맨 뒤 바퀴에 고임목 대기','Chock the last wheel','고임목 작업','Wheel chocked',s=>s.carry?.flags?.bagIn?line('시각 | 01:43\n카트 | 11대, 멈춤\n떼어 낸 것 | 남색 하드케이스 1개, 배순임이 끈으로 묶음\n표 번호 | KP 26C-06\n남은 침투 | '+recovered(s)+' · 당시 기록 보존\n감지선 | 1건','Time | 01:43\nCarts | 11, still\nRemoved | 1 navy hard case, strapped by Bae Sunim\nTag | KP 26C-06\nOpen breaches | '+recovered(s)+' · original retained\nSensor | 1'):
    line('시각 | 01:43\n카트 | 11대, 멈춤\n떼어 낸 것 | 없음\n감지선 | 1건','Time | 01:43\nCarts | 11, still\nRemoved | nothing\nSensor | 1'),undefined,{needs:'chain|level',on:'chain',src:'object',sets:[{if:'@bagIn',add:['breachs',-1]},{if:'@bagIn',flag:'bagSealed'},{if:'@bagIn',flag:'bagIn',to:false}]})],
  cam:line('사람이 멈추면 카트가 한 뼘 더 굴러온다. 밀지 않았다.\n인원 | 1명\n감지선 | 2건','When he stops, the carts roll one more hand’s width. No one pushed them.\nCount | 1\nSensor | 2'),
  view:{seen:1,hits:2,thing:'cart'},
  links:[
    match('level','chain','일 점 팔 도. 그거면 충분해요. 이 나이 되면 무릎이 먼저 알아요.','One point eight degrees. That’s plenty. At my age the knees notice first.'),
    match('cam','level','그쵸? 미는 사람 없죠? 경사라니까.','Right? No one’s pushing? I told you, it’s a slope.'),
    match('count','chain',[when('@@bagIn','저거, 월요일부터 돌아다니던 거 아니에요? 저는 안 만져요.','Isn’t that the one that’s been wandering around all week? I’m not touching it.'),when('','열한 대 맞네. 제 셈이 아직 쓸 만하죠.','Eleven it is. I can still count.')])
  ],
  after:[when(['=admit','wedge'],'발소리만 멀어진다. 고임목 뒤 바퀴가 한 번 떨리고 멎는다.','Only footsteps recede. A wheel trembles against the chock and stops.'),
    when('wedge','열한 대가 멈춰 서 있다. 남은 사람의 손이 손잡이에서 떨어진다.','Eleven carts stand still. The man’s fingers lift from the handle.'),
    when('=admit','발소리 하나. 한 뼘 늦게 바퀴 소리. 벽에 부딪혀 멈추고, 임순택이 욕을 한다. 사람 사는 소리다.','One set of footsteps. Wheels, a beat late. They bump the wall, and Im swears at them. It’s a very human sound.'),
    when('','카트 열한 대가 경사를 따라 천천히 출구에 닿는다. 센서가 울린다. 사람은 여기 있다.','Eleven carts drift down the slope and touch the exit. The sensor chimes. The man is still here.')],
  sets:[{if:'=admit',flag:'suntaek'}],
  truth:[when(['@@bagIn','wedge'],'경사로 굴러온 카트에 KP 26C-06이 붙었다. 고임목을 댄 뒤 18kg을 떼어 내 침투 한 건을 회수했다. 임순택은 사람이었다. 이전 일지는 그대로 남는다.','KP 26C-06 rode the sloping floor with the carts. Chocking them recovered the extra 18 kg and cleared one breach, independently of the porter’s ruling. The original entry stands.'),
    when('@@bagIn','카트는 경사로 굴러왔지만 늘어난 18kg은 KP 26C-06이었다. 고임목으로 회수할 수 있었다. 임순택은 사람이었다.','The slope explained the carts, not the extra 18 kg. Chocking the wheels would have recovered KP 26C-06. Im was human.'),
    when('','보이는 사람 한 명, 감지 두 건. 이번에는 바닥이 기울어서 카트가 따라온 것이었다. 수평 측정과 카트 무게가 맞는다. 허가하면 됐다.','One visible, two detected. This time the floor sloped and the carts rolled after him. The survey and the weights agree. He could be admitted.')]
};

const husband={
  id:'husband',face:'haeil',time:'01:57',seat:'M-28',booking:'선원',
  name:line('정해일','Jeong Haeil'),passport:'M 221017',born:'1968.10.17',
  slip:line('번호 | M-28\n시각 | 01:57\n인원 | 1명\n용무 | 하선 선원 입국','No. | M-28\nTime | 01:57\nCount | 1\nPurpose | Seafarer coming ashore'),
  first:line('아내가 여기로 지나갔다던데요. 서유리요. 저… 아빠가 됐나요?','They told me my wife came through here. Seo Yuri. Am I… a father?'),
  questions:[
    q('ship','배가 왜 늦었어요?','Why was your ship late?','바람이요. 이틀을 방파제 앞에서 불빛만 봤어요. 저기 병원이겠지, 하면서.','Wind. Two days outside the breakwater, looking at the lights. I kept guessing which one was the hospital.'),
    q('missing','실종 처리된 적이 있네요.','You were listed as missing.','아, 그거. 갑판에서 잠들었는데 방수포를 덮고 자서요. 이십이 분 동안 죽었었죠, 제가.','Oh, that. I fell asleep on deck under a tarp. I was dead for twenty-two minutes.','crewlist',true),
    q('baby','아이 이름은 정하셨어요?','Have you picked a name?',[when('@baby','아내가 그러는데, 창구 번호를 물어봤대요. 06번. …영육이라고 지을까 봐 걱정이에요.','My wife says she asked for your booth number. 06. …I’m worried she’ll name the baby Oh-Six.'),
      when('','아직요. 병원에서 자꾸 와서 얘기하재요. 전화로는 안 된대요.','Not yet. The hospital keeps saying to come in. They won’t tell me over the phone.')],undefined,'fax7',true)
  ],
  files:[
    doc('crewlist','승선 명부','Crew list','성명 | 정해일\n11.14 | 02:08 실종 → 02:30 정정 · 22분\n비고 | 방수포 아래에서 발견\n배 | 동명호','Name | Jeong Haeil\nNov 14 | missing 02:08 → corrected 02:30 · 22 min\nNote | found under a tarp\nShip | Dongmyeong'),
    doc('port','입항 기록','Port arrival record','배 | 동명호\n시각 | 2008.11.16 00:40\n하선 | 9명, 명부와 일치\n지연 | 바람, 이틀','Ship | Dongmyeong\nTime | 2008.11.16 00:40\nAshore | 9, matching the crew list\nDelay | wind, two days'),
    doc('fax7','해진의료원 팩스','Fax from Haejin Medical',[when('@baby','산모 | 서유리, 건강함\n아이 | 3.1kg, 잘 욺\n면회 | 24시간\n전할 말 | “늦었으니까 뛰지 말고 와.”','Mother | Seo Yuri, well\nChild | 3.1 kg, good lungs\nVisits | any time\nMessage | “You’re late already, so don’t run.”'),
      when('','산모 | 서유리, 회복 중\n아이 | 따로 돌보는 중\n면회 | 보호자 먼저 상담\n전할 말 | 없음','Mother | Seo Yuri, recovering\nChild | in separate care\nVisits | next of kin to see the doctor first\nMessage | none')],undefined)
  ],
  acts:[deed('givefax','팩스를 직접 건네기','Hand over the fax','팩스 전달','Fax delivered',
    [when('@baby','정해일이 마지막 문장을 한 번 더 읽고 종이를 접는다. “뛰지 말라고요?”','Jeong reads the last line again and folds it. “Don’t run?”'),
     when('','정해일이 상담 안내에 손가락을 댄 채 고개를 끄덕인다.','Jeong nods, a finger on the line about the consultation.')],undefined,{needs:'fax7',on:'fax7',src:'desk'})],
  cam:line('승객이 유리에 대고 머리를 다듬는다. 어깨에 소금이 하얗게 말라 있다.\n인원 | 1명\n감지선 | 1건','He fixes his hair in the glass. Dried salt whitens his shoulders.\nCount | 1\nSensor | 1'),
  links:[
    match('crewlist','port','아홉 명 다 내렸어요. 저까지 해서 아홉. 세 번 셌어요, 갑판장이.','All nine of us got off. Nine with me. The bosun counted three times.'),
    match('ship','port','이틀이요. 그 이틀이 제일 길었어요.','Two days. The longest two days.'),
    match('baby','fax7',[when('@baby','삼 점 일이요? 그거 제가 잡은 참돔만 한데. …네, 압니다. 이상한 비유죠.','Three point one? That’s the size of a bream I caught. …Yes, I know. Strange comparison.'),when('','전할 말 없음… 유리가요? 그럴 리가 없는데.','Message, none… From Yuri? That can’t be right.')])
  ],
  after:[when(['=admit','givefax','@baby'],'그가 종이를 접어 가슴에 넣는다. 조용히 두 걸음. 문이 닫히자마자 뛰기 시작한다.','He puts the note over his heart. Two quiet steps. As soon as the door closes, he runs.'),
    when(['=admit','givefax'],'종이를 양손으로 펴 들고 한참 서 있다. 천천히 걷기 시작한다.','He stands holding the sheet in both hands for a long time, then walks slowly.'),
    when(['=admit','@baby'],'걷는 소리. 걷는 소리. 문이 닫히자마자 뛰는 소리.','Walking. Walking. As soon as the door closes, running.'),
    when('=admit','걷는 소리. 출구 앞에서 한참 멈춰 있다가, 다시 걷는 소리.','Walking. A long pause at the exit, then walking again.'),
    when('','승객이 의자에 앉아 바다 냄새 나는 손으로 이름을 하나 쓴다. 지우고, 다시 쓴다.','On the bench, hands smelling of the sea, he writes a name. He rubs it out and writes it again.')],
  sets:[{if:'=admit',flag:'haeil'}],
  truth:line('실종 기록은 이십이 분 만에 정정됐고 배에서 내린 인원도 명부와 맞았다. 늦게 온 아버지였다. 허가하면 됐다.','The missing record was corrected after twenty-two minutes, and the head count matched the crew list. He was a father running late. He could be admitted.')
};

const relief={
  id:'relief',face:'seonju',time:'02:08',seat:'S-07',booking:'직원',
  name:line('백선주','Baek Seonju'),passport:'직원 0817',born:'1977.08.17',
  slip:line('번호 | S-07\n시각 | 02:08\n인원 | 1명\n용무 | 06번 인수인계','No. | S-07\nTime | 02:08\nCount | 1\nPurpose | Handover, booth 06'),
  first:line('내일부터 06번 맡습니다. 인수인계 받으러 왔는데… 너무 일찍 왔나요?','I take over booth 06 tomorrow. I came for the handover. …Am I too early?'),
  questions:[
    q('given','발령장은 누가 줬어요?','Who gave you that order?','비 맞은 분이 복도에서요. “미리 찍지 마세요. 와 있는 사람한테만 찍어요.” 그러시고 우산을 털면서 가셨어요.','A man soaked with rain, in the corridor. “Don’t stamp ahead of time. Only stamp people who are here.” Then he shook out his umbrella and left.','order7',true),
    q('why','왜 이 일을 하려고 하세요?','Why do you want this job?','안 된다고 할 때, 왜 안 되는지까지 말해 주는 사람이 있으면 좋겠어서요. 저는 못 들어 봤거든요.','I’d like there to be someone who, when they say no, also says why. No one ever did for me.'),
    q('stamp','도장은 받으셨어요?','Were you given a stamp?','아뇨. 도장은 선배님한테 직접 받으라던데요. 하나밖에 없다고.','No. They said I should get it from you in person. That there’s only one.','',true)
  ],
  files:[
    doc('order7','발령장','Assignment order','성명 | 백선주\n근무 | 06번, 2008.11.17부터\n서명 | 서문기\n종이 | 젖었다 마른 자국','Name | Baek Seonju\nPosting | booth 06, from 2008.11.17\nSigned by | Seomun Gi\nPaper | wet once, now dry'),
    doc('hr7','인사과 확인','Personnel confirmation','성명 | 백선주\n채용 | 2008.10 공채 합격\n근무 | 2008.11.17부터, 자리 미정\n서명 | 인사과장','Name | Baek Seonju\nHired | open recruitment, Oct 2008\nPosting | from 2008.11.17, booth undecided\nSigned by | head of personnel'),
    doc('prints','지문 대조','Fingerprint comparison','지문 | 채용 기록과 같음\n도장 | 없음\n상태 | 정상','Fingerprint | matches hiring record\nStamp | none\nState | normal',{src:'prints'})
  ],
  acts:[deed('handnote','인수인계 메모를 써 주기','Write the handover note','06번 인수인계','Booth 06 handover',[when('^red=split','하나 | 미리 찍지 말 것\n둘 | 전화한 곳을 볼 것\n셋 | 27열은 최초 접수표도 남겨 둘 것\n넷 | 옆 창구에 커피를 줄 것','One | never stamp ahead of time\nTwo | check where the call came from\nThree | keep the original slip for row 27\nFour | bring the next booth coffee'),when('','하나 | 미리 찍지 말 것\n둘 | 전화한 곳을 볼 것\n셋 | 두 숫자가 다르면 세 번째를 찾을 것\n넷 | 옆 창구에 커피를 줄 것','One | never stamp ahead of time\nTwo | check where the call came from\nThree | if two numbers differ, find a third\nFour | bring the next booth coffee')],undefined,{needs:'hr7|prints',on:'hr7',src:'desk',sets:[{flag:'handnote'}]})],
  cam:line('새 제복. 소매를 두 번 접었다. 창구 번호를 올려다본다.\n인원 | 1명\n감지선 | 1건','A new uniform, sleeves folded twice. The visitor looks up at the booth number.\nCount | 1\nSensor | 1'),
  links:[
    match('order7','hr7','채용은 맞는데 06번은 누가 정했죠?','I was hired. But who assigned booth 06?'),
    match('hr7','prints','저 맞아요. 증명사진이 좀 이상하게 나와서 그렇지.','It’s me. The photo just came out badly.'),
    match('given','order7','그분, 여기 직원 아니세요? 서명은 하셨는데.','Doesn’t he work here? He signed it.')
  ],
  after:[when(['=admit','handnote'],'백선주가 메모를 소리 내어 읽으며 간다. 넷째 줄에서 웃는다. 빈 의자에 메모를 올려 둔다.','Baek reads the note aloud on the way out, and laughs at the fourth line. She leaves it on the empty chair.'),
    when('=admit','새 구두 소리가 복도를 돌아 멀어진다. 아직 이 건물 바닥이 기운 걸 모르는 걸음이다.','New shoes go round the corridor. The walk of someone who doesn’t know yet that the floor slopes.'),
    when('','새 제복이 의자에 앉아 접은 소매를 편다. 다시 접는다.','On the bench, the new uniform unfolds its sleeves and folds them again.')],
  sets:[{if:'=admit',flag:'seonju'}],
  truth:line('발령장의 서명은 이 자리에 있을 수 없는 사람의 것이었지만, 백선주는 인사과가 확인한 새 직원이었다. 지문도 본인이었다. 허가하면 됐다.','The order was signed by a man who can’t have been there, but Baek was a new hire confirmed by personnel, with matching prints. She could be admitted.')
};

const operator={
  id:'operator',face:'handset',time:'02:25',seat:'EXT-0',booking:'교환',
  name:line('구영선','Gu Yeongseon'),passport:'교환 0001',born:'1949.02.28',
  rows:[{seat:'EXT-0',role:'spirit'}],
  slip:line('번호 | EXT-0\n시각 | 02:25\n인원 | 0명\n용무 | 통화 한 건','No. | EXT-0\nTime | 02:25\nCount | 0\nPurpose | One phone call'),
  first:[when('@yeongseon>0','교환입니다. …아니, 오늘은 제가 건너왔어요. 06번 얼굴도 한번 볼 겸. 마지막으로 한 통만 걸게요.','Exchange. …No, tonight I came over myself. I wanted to see what 06 looks like. Just one last call.'),
    when('','교환입니다. …아니, 오늘은 제가 건너왔어요. 마지막으로 한 통만 걸고 싶어서요.','Exchange. …No, tonight I came over myself. There’s one last call I’d like to make.')],
  handover:['plan7','where7|who7'],
  questions:[
    q('who7','누구한테 거시려고요?','Who do you want to call?','082편이요. 그날 밤 내내 걸었어요. 신호는 가는데 받질 않아서… 아직 안 끊었어요, 저.','Flight 082. I called all that night. It rang and rang, and no one answered… I never hung up.','',true),
    q('where7','지금 어디 계세요?','Where are you now?',[when('@askedWhere','지난번에도 물으셨죠. 생각해 봤는데… 물 끓는 소리가 안 난 지 오래됐더라고요. 제가 거기 없나 봐요.','You asked me that before. I thought about it… It’s been a long time since I heard the kettle. I don’t think I’m there.'),
      when('','교환실이요. 의자가 있고, 창이 하나 있고… 창밖이 안 보이네. 언제부터 안 보였지.','In the exchange. There’s my chair, one window… I can’t see out of it. How long has it been like that?')],undefined,'plan7',true),
    q('beat','왜 항상 한 박자 쉬세요?','Why do you always wait a beat?','받았나 들어 보려고요. 사람은 받으면 숨을 쉬거든요. …06번도 매번 숨 쉬고 나서 말하더라. 그래서 안심했어요.','To hear if they picked up. People breathe when they answer. …You always breathe before you talk, 06. That made me feel better.')
  ],
  files:[
    doc('plan7','교환실 기록','Exchange record','장소 | 교환실, 2004.03 폐지\n마지막 교환원 | 구영선\n날짜 | 2004.02.28 별세\n마지막 통화 | HS 082, 통화 중 상태로 남음','Place | exchange, closed Mar 2004\nLast operator | Gu Yeongseon\nDate | died 2004.02.28\nLast call | HS 082, still shown as connected'),
    doc('handset','창구 전화기 상태','Booth phone status','선로 | 연결 중\n보낸 곳 | 표시 없음\n통화 시간 | 43,848시간\n목소리 | 숨소리 없음, 따뜻함','Line | connected\nSent from | not shown\nCall length | 43,848 hours\nVoice | no breath, and yet warm')
  ],
  acts:[deed('dial','082편에 마지막으로 연결해 주기','Put her through to 082','HS 082 통화 기록','Call to HS 082','시각 | 02:29\n받은 사람 | 부기장 배순호\n통화 | “여기 다들 타고 있어요. 문만 열어 주시면 돼요.”\n02:29:08 | 구영선 쪽 수화기가 먼저 내려감','Time | 02:29\nAnswered by | First Officer Bae Sunho\nCall | “Everyone’s on board. We just need the door opened.”\n02:29:08 | Gu’s receiver goes down first',{needs:'who7',on:'phone',src:'line',sets:[{flag:'dialed'}]})],
  cam:line('창구 앞에 아무도 없다. 수화기가 내려와 있고, 줄이 팽팽하다.\n인원 | 0명\n감지선 | 1건','No one stands at the booth. The receiver is off the hook, its cord pulled tight.\nCount | 0\nSensor | 1'),
  view:{seen:0,hits:1},
  links:[
    match('plan7','handset','이월 이십팔일… 제 생일인데. 아, 그래서 케이크가 두 번이었구나.','February twenty-eighth… That’s my birthday. Oh. So that’s why there was cake twice.'),
    match('who7','plan7','연결 중이라고 나와요? 그럼 저 아직 일하는 거 맞네요.','It says connected? Then I’m still on the job.'),
    match('beat','handset','숨소리가 없대요? …연결할 때마다 남의 숨만 듣느라 제 걸 잊었나 봐.','No breath? …All those years listening for other people’s. I must have forgotten mine.')
  ],
  after:[when(['=hold','dial'],'수화기가 제자리에 놓인다. 처음으로, 이쪽보다 저쪽이 먼저 끊었다. “고마워요, 06번. 연결됐어요.”','The receiver settles on its hook. For once the other end hangs up first. “Thank you, 06. It went through.”'),
    when('+cell','자동응답이 시작된다. 한 박자 정적. 격리실 문이 닫힌다.','An answering machine starts. A beat of silence. The holding room door closes.'),
    when('=hold','자동응답 앞에 한 박자 정적. 인계차 기사가 빈 뒷자리에 묻는다. “댁이 어디세요?”','A pause before the answering machine. The driver asks the empty seat, “Where do you live?”'),
    when('=deny','전화가 끊긴다. 잠시 뒤 다시 벨이 울린다. 한 박자. “교환입니다. 처음 뵙겠습니다.”','The line goes dead. A moment later it rings again. A beat. “Exchange. I don’t believe we’ve met.”'),
    when('','건물의 모든 전화기가 한 번씩 울린다. 받으면 숨소리를 기다리는 소리가 난다.','Every phone in the building rings once. If you pick up, you hear someone listening for a breath.')],
  sets:[{if:['=hold'],flag:'operatorHome'}],
  truth:line('교환실은 없어졌고 구영선은 2004년에 세상을 떠났다. HS 082에 건 전화를 끊지 못해 남아 있던 귀환자다. 교환실 기록을 확인하고 사정을 들은 뒤 인계해야 했다. 마지막 통화를 연결해 주면 스스로 끊는다.','The exchange is gone and Gu died in 2004. She stayed because she never hung up on HS 082. Check the exchange record, hear her out, and refer her. Put the last call through and she ends it herself.')
};

const nineteen={
  id:'nineteen',face:'sera',time:'02:41',seat:'082',booking:'단체',
  group:19,
  name:line('오세라 외 HS 082 승객','Oh Sera and the passengers of HS 082'),passport:'HS 0412',born:'1976.04.12',
  rows:[{seat:'082',role:'spirit',name:line('HS 082 · 전원','HS 082, all aboard')}],
  slip:line('번호 | 082\n시각 | 02:41\n인원 | 19명\n편명 | HS 082','No. | 082\nTime | 02:41\nCount | 19\nFlight | HS 082'),
  first:[when('@seraWaits','기다려 달라고 하셔서 기다렸습니다. 이제 다들 내리고 싶어 하세요.','You asked us to wait, so we waited. Everyone would like to get off now.'),
    when('','열아홉 분 모두 앉아 계십니다. 오늘은 다들 내리고 싶어 하세요.','All nineteen are seated. Tonight everyone would like to get off.')],
  handover:['list7','swap7'],
  questions:[
    q('answer','이름을 부르면 대답하실 수 있어요?','Can they answer if I call their names?','네. 틀린 이름이 하나 있어요. 그분 이름을 부르면 다들 조용해지세요. 미안해서요.','Yes. One name is wrong. When it’s called, everyone goes quiet. They feel bad about it.','list7',true),
    q('want','다들 어디로 가고 싶어 하세요?','Where do they want to go?','집이요. 그런데 이미 입국한 걸로 되어 있어서, 아무도 저희가 못 갔다는 걸 몰라요.','Home. But we’re down as already entered, so no one knows we never got there.'),
    q('luggage','짐은요?','What about their bags?',[when('@bagsReady|@box06','수하물실에 나와 있던데요. 이름표가 보이게요. 누가 닦아 놨어요. 다들 그거 보고 우셨어요.','They’re out in the baggage room, name tags showing. Someone wiped them down. Everyone cried when they saw.'),
      when('','못 찾았어요. 괜찮아요. 가벼운 게 나아요, 이제는.','We couldn’t find them. That’s all right. Lighter is better, now.')],undefined)
  ],
  files:[
    doc('list7','HS 082 탑승 명단','HS 082 manifest',[when('@manifestKept','문서 | 원본, 06번 창구 보관\n인원 | 19명\n08B | 권태식, 연필로 줄이 그어져 있음\n입국 처리 | 2003.11.11 02:08','Document | original, kept at booth 06\nCount | 19\n08B | Kwon Taesik, struck through in pencil\nEntry stamped | 2003.11.11 02:08'),
      when('','문서 | 사본\n인원 | 19명\n08B | 권태식\n입국 처리 | 2003.11.11 02:08','Document | copy\nCount | 19\n08B | Kwon Taesik\nEntry stamped | 2003.11.11 02:08')],undefined),
    doc('swap7','HS 082 좌석 변경 전표','HS 082 seat change slip',[when('^survivor?swap','4일차 대조 | HS-082-2132\n좌석 | 08B\n바꾸기 전 | 권태식\n바꾼 뒤 | 윤금옥\n반영 | 명단에는 옮겨 적지 않음','Seen night 4 | HS-082-2132\nSeat | 08B\nBefore | Kwon Taesik\nAfter | Yun Geumok\nUpdated | never copied to the manifest'),when('','좌석 | 08B\n바꾸기 전 | 권태식\n바꾼 뒤 | 윤금옥\n반영 | 명단에는 옮겨 적지 않음','Seat | 08B\nBefore | Kwon Taesik\nAfter | Yun Geumok\nUpdated | never copied to the manifest')],undefined)
  ],
  acts:[deed('recount','이름을 한 명씩 불러 명단 고치기','Call each name and correct the list','고친 명단','Corrected list',[when('@momHome','인원 | 18명 대답\n08B | 권태식, 타지 않음. 지움\n더한 이름 | 윤금옥, 먼저 집에 감\n입국 처리 | 취소, 미도착으로 고침','Count | 18 answered\n08B | Kwon Taesik never boarded. Struck\nAdded | Yun Geumok, already home\nEntry stamped | cancelled, marked never arrived'),
    when('','인원 | 18명 대답, 1명은 고개만 끄덕임\n08B | 권태식, 타지 않음. 지움\n더한 이름 | 윤금옥\n입국 처리 | 취소, 미도착으로 고침','Count | 18 answered, 1 only nodded\n08B | Kwon Taesik never boarded. Struck\nAdded | Yun Geumok\nEntry stamped | cancelled, marked never arrived')],undefined,{needs:['list7','swap7'],on:'list7',review:()=>({answer:'08B',items:['08A','08B','08C','09B'].map(id=>[id,line(id,id)])}),src:'desk',sets:[{flag:'recount'}]})],
  cam:line('대기선에 한 명. 그 뒤로 젖은 발자국이 열아홉 쌍, 줄을 맞춰 서 있다.\n인원 | 1명\n감지선 | 19건','One person in line. Behind, nineteen pairs of wet footprints stand in a neat queue.\nCount | 1\nSensor | 19'),
  view:{seen:1,hits:19},
  hazards:[{if:'!recount',held:['harm']}],
  links:[
    match('list7','swap7','권태식 님은 타지 않으셨어요. 그 자리에 앉은 분은 우산 이야기를 하셨어요.','Mr. Kwon never boarded. The lady in his seat kept talking about an umbrella.'),
    match('answer','list7','한 분씩 불러 주시겠어요? 천천히요. 다섯 해 만이라.','Would you call them one at a time? Slowly. It’s been five years.'),
    match('want','list7','“입국 완료.” 그 네 글자가 문을 잠갔어요.','“Entry complete.” That’s what locked the door.')
  ],
  after:[when(['+cell','recount'],'격리실에서 단체 인계가 접수된다. 열여덟 목소리 뒤, 한 자리가 늦게 조용해진다.','The group is received in holding. After eighteen voices, one place falls quiet a beat late.'),
    when('+cell','격리실에서 작은 목소리가 난다. “저는 권태식 씨가 아닌데요.”','A small voice inside the room. “I’m not Mr Kwon.”'),
    when(['=hold','recount'],'인계차가 여러 번 오간다. 뒷문이 열아홉 번 열리고 닫힌다. 기사는 매번 “어서 오세요” 한다.','The escort car makes trip after trip. Its rear door opens and closes nineteen times. Each time the driver says, “Welcome.”'),
    when('=hold','인계차 뒷자리에서 누가 묻는다. “저는 권태식 씨가 아닌데요.” 명단이 틀려서 문이 닫히지 않는다.','From the back seat of the escort car: “I’m not Mr. Kwon.” The list is wrong, so the door won’t close.'),
    when('=deny','열아홉 쌍의 발자국이 차례로 돌아선다. 맨 뒤의 작은 발자국 하나가 조금 늦게 돌아선다.','Nineteen pairs of footprints turn around one by one. The smallest, at the back, is a little slow.'),
    when('','출구가 한 번 울린다. 전광판에 열아홉 명이 찍힌다. 아무도 나오지 않는다. 도착 전광판에 불이 들어온다. HS 082 · 입국 완료.','One exit chime. Nineteen names light up on the board. No one comes out. The arrivals board lights up: HS 082, entry complete.')],
  sets:[{if:['=hold','recount'],flag:'nineteenDone'}],
  truth:[when(['recount','!=hold'],'명단은 고쳤지만 단체 인계는 이뤄지지 않았다. 정정된 명단과 인계 처분이 함께 필요하다.','The manifest was corrected but the group was never referred. Both were needed.'),
    when('recount','도장이 먼저 찍힌 탓에 아무도 찾지 않은 사람들이었다. 이름을 불러 명단을 바로잡고, 입국 완료를 미도착으로 고친 뒤 인계했다. 다섯 해 만에 실종 신고가 받아들여진다.','People no one searched for because the stamps came first. You called the names, fixed the list, changed “entered” to “never arrived,” and referred them. After five years, the missing-person reports will be accepted.'),
    when('','명단에는 타지 않은 권태식이 있고, 탄 윤금옥이 빠져 있었다. 이름을 불러 명단을 고친 뒤 인계해야 했다. 틀린 명단으로는 아무도 집에 갈 수 없다.','The list named Kwon Taesik, who never boarded, and left out Yun Geumok, who did. The names had to be called and the list corrected before a referral. No one gets home on a wrong list.')]
};

const seo={
  id:'seo',face:'mungi',time:'03:05',seat:'06',booking:'퇴근',
  name:line('서문기','Seomun Gi'),passport:'직원 0006',born:'1955.01.06',
  rows:[{seat:'06',role:'spirit'}],
  slip:line('번호 | 06\n시각 | 03:05\n인원 | 1명\n용무 | 퇴근','No. | 06\nTime | 03:05\nCount | 1\nPurpose | Off duty'),
  first:[when('@nineteenDone','다들 도착하셨다면서요. …그럼 저, 퇴근해도 될까요?','I hear they’ve all arrived. …Then may I go home?'),
    when('','활주로 끝까지 갔다 왔습니다. 아직 안 오셨네요. …교대할 사람이 없어서 못 가겠네.','I went to the end of the runway and back. They’re still not here. …And there’s no one to relieve me, so I can’t leave.')],
  handover:['roll7','home7'],
  notices:[
    when(['roll7','!@signout','!@signoutCopy','!@doyun>-3'],'05번 응답 거부 · 서류 없음. 근무 기록에서 6일차 원본 인수 또는 4일차 보관함을 다시 확인하세요.','Booth 05 declined to answer. No paper filed. Revisit night 6 for the original or night 4 for the locker.'),
    when(['roll7','!@signout','!@signoutCopy','@doyun>-3','!call05'],'서류함이 비었습니다. 전화에서 05번에게 연락할 수 있습니다.','No sheet on file. Booth 05 can be called from Phone.'),
    when('signoff','본인 서명 접수 · 인계 미처리','Signed in person · referral pending')],
  questions:[
    q('home7','집에 가고 싶으세요?','Do you want to go home?','가야죠. 근데 퇴근을 안 찍었잖아요. 남이 찍어 준 걸로는 문이 안 열려요. 저도 심사관이라 압니다.','I should. But I never signed out. The door won’t open on someone else’s signature. I’m an officer. I know.','',true),
    q('note7','새로 오는 사람한테 뭐라고 하셨어요?','What did you tell the new officer?',[when('^relief?given','미리 찍지 말라고요. 그거 하나만 알면 돼요. 나머지는 친절하게 해도 괜찮아요.','Not to stamp ahead of time. That’s the one thing. You can be as kind as you like with the rest.'),
      when('','만난 사람마다 말해요. 미리 찍지 말라고. 그거 하나만 알면 돼요.','I tell everyone I meet. Don’t stamp ahead of time. That’s the one thing.')],undefined),
    q('kang','강도윤 씨를 부를까요?','Shall I call Kang Doyun?',[when('@doyunComes','05번이요? 아까부터 저기 서 있던데요. 들어오라고 해요. 비 안 오니까.','Booth 05? He’s been standing over there a while. Tell him to come in. It isn’t raining.'),
      when('','부르지 마요. 미안해할 거야. …한 번만 불러 볼까.','Don’t. He’ll only feel sorry. …Well. Maybe just once.')],undefined,'roll7',true)
  ],
  files:[
    doc('roll7','2003년 퇴근부','2003 sign-out sheet',[when('@signout','성명 | 서문기, 06번\n퇴근 | 2003.11.11 06:00, 강도윤이 대신 찍음\n문서 | 원본\n빈칸 | 본인 서명','Name | Seomun Gi, booth 06\nOff | 2003.11.11 06:00, stamped by Kang Doyun\nDocument | original\nBlank | own signature'),
      when('@signoutCopy','성명 | 서문기, 06번\n퇴근 | 2003.11.11 06:00, 대리 서명\n문서 | 082-06 보관함에서 나온 사본\n빈칸 | 본인 서명','Name | Seomun Gi, booth 06\nOff | 2003.11.11 06:00, signed by proxy\nDocument | copy found in locker 082-06\nBlank | own signature'),
      when('','성명 | 서문기, 06번\n퇴근 | 2003.11.11 06:00\n문서 | 전산 기록뿐, 종이 없음\n빈칸 | 본인 서명','Name | Seomun Gi, booth 06\nOff | 2003.11.11 06:00\nDocument | computer record only, no paper\nBlank | own signature')],undefined),
    doc('umb7','우산꽂이','Umbrella stand','품목 | 검은 우산 1개, 젖어 있음\n이름표 | 06번 서문기\n날짜 | 2003.11.10','Item | 1 black umbrella, wet\nName tag | Seomun Gi, booth 06\nDate | 2003.11.10')
  ],
  acts:[
    deed('call05','05번 강도윤을 부르기','Call Kang Doyun from booth 05','강도윤 통화','Call to Kang Doyun',[when('@doyunComes','시각 | 03:09\n통화 | “…네. 앞에 있습니다. 들어가겠습니다.”\n가져온 것 | 퇴근부, 펜 한 자루','Time | 03:09\nCall | “…Yes. I’m right outside. I’m coming in.”\nBrought | the sign-out sheet and a pen'),
      when('','시각 | 03:09\n통화 | (자동응답) “강도윤입니다. 하린이면 자라.” 삼십 초 뒤, 그가 뛰어 들어온다.\n가져온 것 | 퇴근부, 펜 한 자루','Time | 03:09\nCall | (answering machine) “This is Doyun. If it’s Harin, go to sleep.” Thirty seconds later he runs in.\nBrought | the sign-out sheet and a pen')],undefined,{needs:['roll7','@doyun>-3'],on:'phone',src:'line',cost:1,sets:[{flag:'doyunThere'}]}),
    deed('signoff','대리 도장을 지우고 본인이 서명하게 하기','Strike the proxy stamp and let him sign','고친 퇴근부','Corrected sign-out','성명 | 서문기, 06번\n퇴근 | 2008.11.16 03:12, 본인 서명\n확인 | 06번 창구 접수\n지운 것 | 2003.11.11 대리 도장','Name | Seomun Gi, booth 06\nOff | 2008.11.16 03:12, own signature\nFiled | booth 06\nStruck | proxy stamp of 2003.11.11',{needs:['roll7','call05|@signout|@signoutCopy'],on:'roll7',src:'desk',sets:[{flag:'signoff'}]})],
  cam:line('젖은 우산 하나. 그 옆에 순찰 구두가 창구를 보고 서 있다.\n인원 | 0명\n감지선 | 1건','One wet umbrella. Beside it, a pair of patrol shoes faces the booth.\nCount | 0\nSensor | 1'),
  view:{seen:0,hits:1,thing:'umbrella'},
  hazards:[{if:'!signoff',held:['harm']}],
  links:[
    match('signoff','roll7','새 서명 아래로 대리 도장의 붉은 가장자리가 비친다.','The rim of the proxy stamp shows beneath the new signature.'),
    match('roll7','umb7','우산, 여기 있었네. 놓고 갔는 줄 알았으면 안 젖었을 텐데.','So that’s where my umbrella was. I’d have stayed dry if I’d known.'),
    match('home7','roll7','보세요. 제 글씨가 아니잖아요. 그러니까 저는 아직 근무 중이에요.','Look. That’s not my writing. So I’m still on duty.'),
    match('kang','roll7','그 친구, 도장 찍을 때 손을 떨었네. 여기 번진 거 봐요.','His hand was shaking when he stamped it. See the smudge?')
  ],
  after:[when(['=hold','signoff'],'본인 서명 확인 · 인계 완료. 서문기가 의자를 한 번 만져 보고 간다. “허리 받침, 내가 만든 건데. 아직 있네.” 구두 소리가 현관까지 가고, 거기서 끝난다.','Signature confirmed · handover complete. Seomun touches your chair on his way. “I made that back cushion. It’s still here.” His shoes go as far as the front door, and end there.'),
    when('+transfer','차 안에서 구두 소리가 계속 난다. 아직 근무 중이다.','Shoes pace inside the car. He is still on duty.'),
    when('=hold','격리실에서 구두 소리가 난다. 벽까지 갔다가 돌아온다. 아직 근무 중이다.','Shoes pace the holding room, to the wall and back. Still on duty.'),
    when('=deny','“그럼 한 바퀴만 더 돌고 오겠습니다.” 우산이 계류장으로 나간다.','“One more round, then.” The umbrella goes out to the apron.'),
    when('','문이 열리고 우산이 건물 안으로 들어간다. 그가 06번 의자에 앉으려고 한다. 당신이 앉아 있는데도.','The gate opens and the umbrella comes inside. He tries to sit in the chair at booth 06. You’re already in it.')],
  sets:[{if:['=hold','signoff'],flag:'seoDone'}],
  truth:[when(['signoff','!=hold'],'본인 서명은 받았지만 인계를 마치지 못했다.','He signed for himself. The referral was not completed.'),
    when('signoff','다섯 해 동안 퇴근하지 못한 심사관이었다. 남이 찍어 준 도장을 지우고 본인이 서명하자 퇴근할 수 있었다.','An officer who hadn’t been able to go home for five years. Once the proxy stamp was struck and he signed for himself, he could leave.'),
    when('','퇴근 도장을 남이 찍어 줘서 근무가 끝나지 않은 심사관이었다. 퇴근부를 바로잡은 뒤 인계해야 했다. 원본과 사본이 없다면 강도윤의 협조가 필요했다.','His shift never ended because someone else signed him out. The sheet had to be corrected before the referral. Without either sheet you needed Doyun’s cooperation.')]
};

// The last inspection. Both rows know every stamp. Only one of them remembers what was asked.
const copyIsA=s=>seed(s)%2===0;
const remembered=s=>pick(s,3,r=>r.asked.length>0);
const slipAt=s=>{
  const list=remembered(s), at=list.findIndex(r=>r.skip);
  return at<0?Math.min(1,list.length-1):at;
};
const claims=(s,copy)=>{
  const list=remembered(s), slip=slipAt(s);
  return list.map((r,i)=>{
    // Even a thorough officer hears a plausible question, borrowed from a different interview.
    const q=copy&&i===slip ? r.skip||list.flatMap(p=>p.asked)
      .find(x=>r.asked.every(y=>x[0]!==y[0]&&x[1]!==y[1]))||line('언제 퇴근하세요?','When do you clock out?') : r.asked[0];
    const quote=ask(q);
    return [label(r),line(rulingName[r.mode][0]+' · '+quote[0],rulingName[r.mode][1]+' · '+quote[1])];
  });
};
const speech=(s,copy)=>{
  const t=table(claims(s,copy));
  return line('세 사람만 말할게요.\n'+t[0],'I’ll name three of them.\n'+t[1]);
};
const mark=(s,a)=>{
  const wrong=copyIsA(s)===a&&!s.carry?.flags?.sealCopy;
  return wrong?line('흠집 오른쪽 아래','nick lower right'):line('흠집 왼쪽 아래','nick lower left');
};
const self={
  id:'self',face:'self',time:'05:40',seat:'06-A',booking:'퇴근',
  expertPair:'journal7+tape7',oldProof:'marks+register7',
  review:s=>({label:line('기억이 어긋난 줄','Which recollection conflicts?'),answer:String(slipAt(s)+1),
    items:remembered(s).map((r,i)=>[String(i+1),label(r)])}),
  name:line('06번 심사관','Officer, booth 06'),passport:'직원 0006',born:'—',
  rows:s=>[{seat:'06-A',role:copyIsA(s)?'threat':'self'},{seat:'06-B',role:copyIsA(s)?'self':'threat'}],
  slip:line('번호 | 06\n시각 | 05:40\n인원 | 1명\n감지 | 2명\n용무 | 퇴근','No. | 06\nTime | 05:40\nCount | 1\nDetected | 2\nPurpose | Off duty'),
  first:line('수고하셨습니다. 이제 저만 나가면 됩니다.\n(두 사람이 같은 목소리로 동시에 말한다)','Good work tonight. I’m the last one out.\n(Two people say it at once, in the same voice.)'),
  questions:[
    q('a','A. 이번 주에 만난 사람들을 말해 보세요.','A. Tell me about the people you met this week.',s=>speech(s,copyIsA(s)),undefined),
    q('b','B. 이번 주에 만난 사람들을 말해 보세요.','B. Tell me about the people you met this week.',s=>speech(s,!copyIsA(s)),undefined),
    q('why','왜 나가려고 하세요?','Why do you want to leave?','A “집에 가려고요.”\nB “집에 가려고요.”\n(한 박자 뒤, 둘 다 당신을 본다)','A: “To go home.”\nB: “To go home.”\n(A beat later, both of them look at you.)','a|b',true)
  ],
  files:[
    doc('audit7','감사 정정 영수증','Audit correction receipt',s=>s.carry?.past?.auditor?.correction||line('보관 | 6일차 감사본 정정 완료\n원본 | 질문과 도장 기록 보존','Filed | night 6 audit copy corrected\nOriginal | questions and rulings preserved'),undefined,{needs:'@ledgerFixed',src:'audit'}),
    doc('journal7','내 근무 일지','Your own journal',s=>table(remembered(s).map(r=>[label(r),
      line(rulingName[r.mode][0]+' · 물은 것: '+r.asked.map(x=>ask(x)[0]).join(' '),rulingName[r.mode][1]+' · asked: '+r.asked.map(x=>ask(x)[1]).join(' '))])),undefined,{src:'journal'}),
    doc('tape7','창구 녹취','Booth recording',s=>{
      // One passenger per line, both voices under the same name, so the journal can be laid beside it.
      const [x,y]=[claims(s,copyIsA(s)),claims(s,!copyIsA(s))];
      const rows=x.flatMap(([k,v],i)=>[[k,line('A '+v[0],'A '+v[1])],[k,line('B '+y[i][1][0],'B '+y[i][1][1])]]);
      return table(rows);
    },undefined,{needs:['a','b'],src:'tape'}),
    doc('marks','도장 자국 비교','Stamp marks compared',s=>line('06-A | '+mark(s,true)[0]+'\n06-B | '+mark(s,false)[0]+(s.carry?.flags?.sealCopy?'\n비고 | 무효로 돌리지 않은 복제 도장이 흠집까지 고쳤다':''),
      '06-A | '+mark(s,true)[1]+'\n06-B | '+mark(s,false)[1]+(s.carry?.flags?.sealCopy?'\nNote | the copied stamp you never voided has corrected its nick':'')),undefined,{src:'marks'}),
    doc('register7','도장 대장','Stamp register','번호 | 06번\n등록 | 1점\n흠집 | 왼쪽 아래','No. | 06\nRegistered | 1\nNick | lower left')
  ],
  cam:line('06번 창구를 찍는 화면. 창구 앞에 제복 두 벌이 서 있다. 창구 안에는 아무도 앉아 있지 않다.\n인원 | 2명\n감지선 | 1건','The view of booth 06. Two uniforms stand in front of it. No one is sitting inside.\nCount | 2\nSensor | 1'),
  view:{seen:2,hits:1},
  links:[
    match('tape7','journal7','(한 사람이 입을 다문다. 다른 사람이 묻는다) “…제가 그렇게 물었던가요?”','(One of them stops talking. The other asks,) “…Is that what I asked?”'),
    match('a','journal7','A “그건 도장에 안 남는 거잖아요.”','A: “But that doesn’t show up in the stamp.”'),
    match('b','journal7','B “그건 도장에 안 남는 거잖아요.”','B: “But that doesn’t show up in the stamp.”'),
    match('marks','register7','(두 사람이 동시에 자기 손바닥을 내려다본다)','(Both of them look down at their own palms.)')
  ],
  after:[when(['=split','!+breach'],'한 사람이 문을 지난다. 남은 사람이 당신 의자에 앉으려다, 의자가 없는 것처럼 바닥까지 내려간다. 도장 자국 하나만 남는다.','One of you goes through. The other moves to sit in your chair and sinks to the floor as if it weren’t there. Only a stamp mark is left.'),
    when('=admit','두 사람이 나란히 문을 지난다. 센서가 두 번 울린다. 발소리는 한 사람 몫이다.','They walk out side by side. The sensor chimes twice. Only one set of footsteps.'),
    when('+breach','한 사람이 문을 지난다. 뒤돌아 고개를 숙인다. 당신은 의자에서 일어나려고 한다. 의자가 놓아 주지 않는다.','One of them goes through, turns back and bows. You try to get up. The chair won’t let you.'),
    when('','도장이 아무 문도 열지 않는다. 05번 창구의 불이 꺼지고, 06번 창구의 불만 남는다.','The stamp opens no gate. Booth 05 goes dark. Only booth 06 is still lit.')],
  sets:[],
  truth:line('도장은 무엇을 찍었는지만 안다. 무엇을 물었는지는 당신만 안다. 복제체는 결재 결과를 전부 맞혔지만, 한 사람에게 남기지 않은 질문을 그 사람의 기억에 끼워 넣었다.','A stamp only knows what it stamped. Only you know what you asked. The copy got every ruling right, but attached a question to the wrong encounter.')
};

export default {
  day:7,date:'2008.11.16',flight:'HS 082',vans:[4,3,2],lines:3,final:true,
  title:line('미입국자','The one who never entered'),
  open:[
    when('@copyIn','시계 밑 의자에 봉지가 두 개 놓여 있다. 둘 다 아직 따뜻하다.','Two bags on the seat under the clock. Both still warm.'),
    when('@article','해진일보 1면 아래쪽에 작은 기사가 실렸다. 제목은 “어디로 가십니까”.','A small piece ran at the bottom of the Haejin Daily’s front page. The headline: “Where are you headed?”'),
    when('','일요일 새벽. 항공편은 하나뿐이다. 다섯 해 전에 뜬 비행기다.','Sunday, before dawn. There’s only one flight tonight. It took off five years ago.')],
  openMore:line('오늘은 전부 돌아온다. 네가 보낸 사람도, 막은 사람도. 끝까지 앉아 있으면 마지막 접수표에 아는 이름이 찍힌다.','Tonight they all come back, the ones you let through and the ones you stopped. Stay until the end and a name you know will print on the last slip.'),
  memo:[
    line('와 있는 사람에게만 찍을 것.','Only stamp people who are here.'),
    line('도장은 무엇을 찍었는지만 안다. 무엇을 물었는지는 일지에 있다.','The stamp knows what it stamped. Your journal knows what you asked.'),
    line('인계차는 남은 대수만큼만 부를 수 있다. 오늘은 태울 사람이 많다.','You only have as many escort cars as are left. There are many to carry tonight.')],
  calls:[
    {id:'ys7',at:0,if:'@pbx',title:line('교환 · 구영선','Exchange · Gu Yeongseon'),
      body:line('교환입니다. 오늘은 걸려 온 전화가 하나도 없네요. 다들 직접 오나 봐요. …06번, 저도 이따 갈게요.','Exchange. Not one call tonight. I suppose everyone’s coming in person. …I’ll be over later too, 06.'),
      choices:[
        {id:'come',title:line('기다리고 있겠습니다.','I’ll be here.'),reply:line('(한 박자) …그 말, 들어 본 지 오래됐다.','(a beat) …It’s been a long time since anyone said that.'),sets:[{add:['yeongseon',1]}]},
        {id:'rest',title:line('이제 쉬셔도 돼요.','You can rest now.'),reply:line('쉬는 건 어떻게 하는 거였더라. 가서 물어볼게요.','How does one do that again? I’ll ask when I get there.'),sets:[{add:['yeongseon',1]}]}]},
    {id:'dy7',at:4,title:line('내선 05 · 강도윤','Ext. 05 · Kang Doyun'),
      body:[when('@doyunComes','05번 강도윤입니다. 나왔습니다. 커피는… 한 봉만 넣었습니다. 하린이가 이겼습니다.','Booth 05, Kang Doyun. I came in. The coffee… just one stick. Harin won.'),
        when('','(05번 창구에서 울리는 전화) …강도윤입니다. 집입니다. 잠이 안 와서 걸었습니다. 오늘, 선배 오십니까.','(A call from outside, forwarded through 05) …It’s Doyun. I’m at home. I couldn’t sleep. Tonight… is he coming?')],
      choices:[
        {id:'name',title:line('서문기 씨 이름, 직접 불러 줄래요?','Will you call him by name yourself?'),reply:line('…네. 그건 제가 해야 됩니다.','…Yes. That should be me.'),sets:[{add:['doyun',1]},{flag:'doyunComes'}]},
        {id:'ok',title:line('제가 할게요. 쉬세요.','I’ll take care of it. Rest.'),reply:line('…저한테 맡기셔도 됐는데요.','…You could have trusted me with it.'),sets:[]}]},
    {id:'me',at:7,title:line('내선 06 · 06번 창구','Ext. 06 · Booth 06'),
      body:line('(당신이 앉아 있는 창구에서 걸려 온 전화다)\n“수고하셨습니다. 이제 저만 나가면 됩니다.”','(The call comes from the booth you are sitting in.)\n“Good work tonight. I’m the last one out.”'),
      choices:[
        {id:'q',title:line('당신이 마지막으로 물어본 게 뭡니까?','What was the last thing you asked someone?'),reply:line('(오래 조용하다) …도장은 기억하는데요.','(a long silence) …I remember the stamp.'),sets:[{flag:'askedSelf'}]},
        {id:'hang',title:line('끊는다.','Hang up.'),reply:line('끊어도 유리 너머에서 같은 말이 들린다. 이번에는 두 사람 목소리다.','You hang up, and hear the same words through the glass. Two voices this time.'),sets:[]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:7,cue:'lamp',level:1}],
  roster:[eggs,cart,husband,relief,operator,nineteen,seo,self],
  // Checked from the top. What leaves the booth matters first, then what the week added up to.
  endings:[
    {id:'second',if:'+breach',title:line('두 번째 퇴근','The second to leave'),act:line('호출 버튼을 누른다','Press the call button'),reply:line('“다음 분.” 유리 너머에서 익숙한 목소리가 먼저 말한다. 강도윤의 구내번호로 전화가 온다. “선배, 방금 나가셨는데… 거기 누가 앉아 있습니까?”','“Next.” A familiar voice says it first, from the other side of the glass. Doyun’s extension rings. “You just left. So… who’s sitting there?”'),
      art:'second',sound:'gate',
      body:line('05:48. 출구 센서가 울린다. 화면 속에서 당신이 걸어 나간다. 문 앞에서 카메라를 올려다보고, 모자를 벗어 인사한다.\n당신은 아직 창구에 앉아 있다. 다음 승객 호출 버튼에 불이 들어온다. 내일 날짜다.','05:48. The exit sensor chimes. On the monitor, you walk out. At the door you look up at the camera, lift your cap and bow.\nYou are still sitting in the booth. The call button lights up. It shows tomorrow’s date.')},
    {id:'booth',if:'=deny|=hold',title:line('06번 창구','Booth 06'),act:line('자리에 앉아 있는다','Stay in your seat'),reply:line('강도윤이 커피를 두 잔 들고 와서 하나를 창구에 놓고 간다. 매일 아침 그렇게 한다. 매일 저녁 식은 잔을 치운다.','Doyun brings two coffees and leaves one at the booth. He does it every morning. Every evening he takes the cold one away.'),
      art:'booth06',sound:'end',
      body:line('어느 쪽도 내보내지 않았다. 문은 열리지 않았고, 아무것도 나가지 않았다.\n해가 떠도 06번 창구의 불은 켜져 있다. 사람들은 이 창구를 그냥 지나친다. 아무도 앉아 있지 않은 것처럼. 가끔 아이들이 멈춰 서서 고개를 숙인다.','You let neither of them out. The gate never opened, and nothing got away.\nThe sun comes up and booth 06 is still lit. People walk past as if no one were in it. Now and then a child stops and bows.')},
    {id:'inside',if:'@breachs>2',title:line('안쪽에서 울린 벨','A call from inside'),act:line('전화를 받는다','Answer the phone'),reply:line('이번에는 강도윤 목소리다. 커피믹스를 두 번 접는 소리까지 똑같다. 당신은 그가 오늘 비번이라는 걸 안다.','This time it’s Doyun’s voice, down to the sound of a coffee stick being folded twice. You know he’s off today.'),
      art:'inside7',sound:'radio',
      body:line('밖으로 나왔는데 전화벨이 따라온다. 버스 안에서, 편의점에서, 집 현관에서. 받으면 전부 같은 말을 한다.\n“어제 들여보내 주셔서 감사합니다. 저희 이제 다 왔어요.”','You’re outside, but the ringing follows you: on the bus, in the shop, at your own front door. They all say the same thing.\n“Thank you for letting us in. We’re all here now.”')},
    {id:'baggage',if:'@harms>5',title:line('주인 없는 짐','Unclaimed baggage'),act:line('이름표 하나를 뗀다','Take one of the tags'),reply:line('배순임이 옆에 와서 선다. 아무 말 없이 벨트를 같이 본다. 한 바퀴를 다 돌 때쯤 장갑 한 짝을 벗어 당신에게 준다. “버리지 말고, 읽어 줘요.”','Bae Sunim comes and stands beside you. She watches the belt without a word. After one full turn she takes off a glove and hands it to you. “Don’t throw them out. Read them.”'),
      art:'baggage7',sound:'end',
      body:line('05:48. 퇴근길이 수하물실을 지난다. 벨트 위에 짐이 돌고 있다. 이름표를 읽는다. 전부 아는 이름이다.\n당신이 막았거나, 늦게 보냈거나, 잘못 보낸 사람들. 벨트는 멈추지 않는다. 아무도 찾으러 오지 않는다.','05:48. Your way out passes the baggage room. Bags are circling on the belt. You read the tags. You know every name.\nPeople you stopped, or sent too late, or sent the wrong way. The belt doesn’t stop. No one comes for them.')},
    {id:'shift',if:['@seoDone','@nineteenDone','@signoff'],title:line('교대 완료','Relieved'),act:line('06번 창구의 불을 끈다','Switch off booth 06'),reply:line('스위치가 내려간다. 강도윤이 문을 잡고 기다린다. “확인.” 그리고 잠깐 있다가, “수고하셨습니다.”','The switch goes down. Doyun is holding the door. “Confirmed,” he says. Then, after a moment: “Good work.”'),
      art:'relieved',sound:'end',
      body:line('05:48. 퇴근부에 이름을 쓴다. 도장 말고 글씨로. 그 윗줄에 서문기, 그 옆에 확인 강도윤.\n중앙 시계가 두 시 팔 분을 한참 지나 있다. 도착 전광판에서 HS 082가 한 글자씩 꺼진다. 비가 그친 활주로에 우산이 열아홉 개, 전부 접혀 있다.','05:48. You sign out by hand, not with a stamp. On the line above: Seomun Gi. Beside it: witnessed, Kang Doyun.\nThe main clock is well past 2:08. On the arrivals board, HS 082 goes out letter by letter. On the runway, where the rain has stopped, lie nineteen umbrellas, all folded.')},
    {id:'first',title:line('첫차','First bus'),act:line('빈자리에 앉는다','Take the empty seat'),reply:line('주머니에서 접수표 한 장이 나온다. 이름 칸이 비어 있다. 당신은 자기 이름을 쓰고, 접어서, 버리지 않는다.','There is an intake slip in your pocket. The name is blank. You write your own, fold it, and don’t throw it away.'),
      art:'firstbus',sound:'end',
      body:line('05:48. 첫차가 온다. 빈자리가 하나 있다. 옆자리에 가방을 올려 둔 사람이 가방을 무릎으로 옮겨 준다.\n앉는다. 창밖으로 터미널이 멀어진다. 06번 창구의 불이 꺼져 있다. 꺼진 게 맞는지, 한 번 더 본다.','05:48. The first bus comes. There’s one empty seat. The passenger beside it lifts a bag onto their lap to make room.\nYou sit. The terminal falls away behind you. Booth 06 is dark. You look back once more to be sure.')}
  ],
  coda:[
    {if:'@seoDone',text:line('서문기의 구두는 유실물 선반에 없다. 신고 간 모양이다.','Seomun Gi’s shoes aren’t on the lost property shelf. He must be wearing them.')},
    {if:['@nineteenDone'],text:line('월요일 아침, 다섯 해 전 실종 신고 열아홉 건이 접수된다.','On Monday morning, nineteen missing-person reports from five years ago are accepted.')},
    {if:'@doyun>2',text:line('강도윤은 하린이에게 전화를 건다. 자동응답기가 아니라 하린이가 받는다. 그는 “확인”이라고 하지 않는다.','Doyun calls home. Harin answers, not the machine. He doesn’t say “confirm.”')},
    {if:'!@doyun>-1',text:line('05번 창구에 새 이름표가 붙는다. 서랍에서 접힌 커피믹스 봉지가 백 장 넘게 나온다.','A new name goes up on booth 05. In the drawer they find over a hundred folded coffee sticks.')},
    {if:'@sunho',text:line('배순임이 저울에 자기 도시락을 올려 본다. 0.6kg. “맞네.” 그날은 장갑을 끼지 않는다.','Bae Sunim weighs her own lunch. 0.6 kg. “That’s right.” She doesn’t wear gloves that day.')},
    {if:'!@sunim>-1',text:line('배순임의 의자가 비어 있다. 저울 위에 직원증이 놓여 있다. 0kg.','Bae Sunim’s chair is empty. Her staff pass lies on the scale. 0 kg.')},
    {if:'@operatorHome',text:line('교환 번호를 누르면 이제 자동응답이 나온다. 한 박자도 쉬지 않는다.','Dial the exchange now and you get a recording. It doesn’t pause at all.')},
    {if:'@baby',text:line('해진의료원 신생아실 명단. 정하나, 3.1kg. 메모 칸에 “06번 창구에 고맙다고 전해 주세요.”','Newborn list, Haejin Medical. Jeong Hana, 3.1 kg. Note: please thank the officer at booth 06.')},
    {if:'@kidHeard',text:line('제2방송실에서 아침 방송이 나온다. 이름을 부르지 않는다. 그냥 “안녕히 가세요” 한다.','PA room 2 makes a morning announcement. It doesn’t call a name. It just says, “Goodbye.”')},
    {if:'@handnote',text:line('백선주가 메모를 창구 안쪽에 붙인다. 넷째 줄 옆에 하트를 그렸다가 지운다.','Baek tapes your note inside the booth. She draws a heart by the fourth line, then rubs it out.')}
  ]
};
