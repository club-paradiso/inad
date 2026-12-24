// Night 6 · 2008.11.15 · The relief
import {line,q,doc,match,when,deed} from '../lines.js';
import {records,pick,label,table,rulingName,ask,seed} from './records.js';

const was=(s,id)=>s.carry?.past?.[id];
const badge={
  id:'badge',face:'juhui',time:'01:07',seat:'S-06',booking:'직원',
  name:line('안주희','An Juhui'),passport:'직원 0006',born:'1981.03.03',
  variants:[{if:'^red>27A',face:2,name:line('한소라','Han Sora'),born:'1980.11.09'}],
  rows:[{seat:'S-06',role:'threat',if:'@moltloose'},{seat:'S-06',role:'human',if:'!@moltloose'}],
  slip:line('번호 | S-06\n시각 | 01:07\n인원 | 1명\n용무 | 06번 심사관 출근','No. | S-06\nTime | 01:07\nCount | 1\nPurpose | Officer, booth 06, reporting for duty'),
  first:[when(['@moltloose','^witness=admit'],'어제 들여보내 주셔서 감사합니다. 오늘부터 제가 06번입니다.','Thank you for letting me in yesterday. As of tonight, I’m booth 06.'),
    when('@moltloose','어제는 돌려보내셨죠. 괜찮습니다. 오늘부터 제가 06번입니다.','You turned me away yesterday. That’s all right. As of tonight, I’m booth 06.'),
    when('^witness=admit','어제 들여보내 주신 사람인데요. 문틈으로 출입증이 들어왔어요. 저더러 06번이래요. 도장도 같이요.','You let me in yesterday. Someone slid a staff pass under my door. It says I’m booth 06. There was a stamp with it.'),
    when('','어제 못 들어간 사람인데요. 숙소 문틈으로 출입증이 들어왔어요. 저더러 06번이래요. 도장도 같이요.','You didn’t let me in yesterday. Someone slid a staff pass under my door. It says I’m booth 06. There was a stamp with it.')],
  questions:[
    q('yesterday','어제 제가 뭘 물어봤죠?','What did I ask you yesterday?',s=>{
      if(s.carry?.flags?.moltloose)return line('도장을 찍으셨죠. 소리를 들었습니다. 저는 그 소리가 좋습니다.','You stamped. I heard the sound. I like that sound.');
      const asked=was(s,'witness')?.asked?.[0];
      return asked?line('“'+asked[0]+'” 그거요. 제가 대답을 잘 못 했잖아요. 집에 가서도 계속 생각했어요.','“'+asked[1]+'” That. I didn’t answer it well. I kept thinking about it at home.'):
        line('별말씀 안 하셨는데요. 그래서 더 기억나요.','Not much. That’s why I remember it.');
    },undefined,'',true),
    q('duty','06번이 무슨 일을 하는지 아세요?','Do you know what booth 06 does?',
      [when('@moltloose','명단에 있으면 열고, 없으면 적습니다. 쉽습니다. 이 손으로도 됩니다.','If it’s on the list, open. If it isn’t, write it in. It’s easy. Even these hands can do it.'),
        when('','저 이거 못 해요. 사람을 어떻게 돌려보내요. 어젯밤에 보고 알았어요.','I couldn’t do this. How do you turn a person away? I realized that watching you.')],undefined),
    q('stamp','그 도장, 볼 수 있을까요?','May I see that stamp?',
      [when('@moltloose','따뜻하죠? 방금까지 쓰시던 거라서요.','Warm, isn’t it? You were just using it.'),
        when('','여기요. 가져가세요. 어젯밤부터 가방 안에서 혼자 젖어요, 이거.','Here. Take it. It’s been getting wet by itself in my bag all night.')],undefined,'stampreg',true)
  ],
  files:[
    doc('pass6','직원 출입증','Staff pass','이름 | 06번 심사관\n사진 | 지금 눈앞의 얼굴\n발급 | 2008.11.15 00:00\n발급한 사람 | 기록 없음','Name | officer, booth 06\nPhoto | the face in front of you\nIssued | 2008.11.15 00:00\nIssued by | no record'),
    doc('stampreg','도장 대장','Stamp register','번호 | 06번\n등록 | 1점\n보관 | 06번 창구 서랍, 지금 있음\n감지 | 창구 앞에 1점 더','No. | 06\nRegistered | 1\nKept in | booth 06 drawer, present\nDetected | 1 more in front of the booth'),
    doc('prints','지문 대조','Fingerprint comparison',
      [when('@moltloose','지문 | 어제 심사 기록과 다름\n일치 | 신지훈 · 감정 HJ-112-10\n상태 | 손끝이 덜 말라 있음','Fingerprint | differs from yesterday’s record\nMatches | Shin Jihun · lab HJ-112-10\nState | fingertips not quite dry'),
        when('^red>27A','지문 | 어제 심사 기록과 같음\n어제 접수 | V-27 · 한소라\n일치 | 여권 본인','Fingerprint | same as yesterday\nPrevious slip | V-27 · Han Sora\nMatches | passport holder'),
        when('','지문 | 어제 심사 기록과 같음\n어제 접수 | C-11 · 안주희\n일치 | 여권 본인','Fingerprint | same as yesterday\nPrevious slip | C-11 · An Juhui\nMatches | passport holder')],undefined,{src:'prints'})
  ],
  acts:[deed('seize','두 번째 도장을 회수하기','Take the second stamp','도장 회수증','Stamp receipt','번호 | 06번\n실물 회수 | 도장 1점\n효력 정지 | 별도 처리\n흠집 | 오른쪽 아래. 서랍 안의 것은 왼쪽 아래\n상태 | 인주를 묻히지 않아도 젖어 있음','No. | 06\nIn custody | 1 stamp\nRevocation | separate procedure\nNick | lower right. The one in the drawer: lower left\nState | wet without ink',{needs:'stamp',on:'stampreg',src:'object',sets:[{flag:'seized'}]})],
  cam:[when('@moltloose','출근한 사람이 창구를 들여다본다. 숨을 쉴 때 옷깃 안쪽이 먼저 부푼다.\n인원 | 1명\n감지선 | 1건','The new arrival peers into your booth. When it breathes, the collar swells before the chest.\nCount | 1\nSensor | 1'),
    when('','출입증을 두 손으로 든 사람이 서 있다. 도장이 든 가방을 멀찍이 내려놓았다.\n인원 | 1명\n감지선 | 1건','Someone holds out a staff pass with both hands. The bag with the stamp sits well away from her feet.\nCount | 1\nSensor | 1')],
  links:[
    match('pass6','stampreg','도장이 두 개면, 어느 쪽이 06번이에요?','If there are two stamps, which one is booth 06?'),
    match('prints','pass6',[when('@moltloose','지문은 갈아 끼우면 됩니다. 얼굴은 어제 받았고요.','Prints can be changed. The face I got yesterday.'),when('','그쵸? 저 맞죠? 이 사진만 이상한 거죠?','Right? It’s me? Only this pass is wrong?')]),
    match('prints','stampreg',[when('@moltloose','하나 드릴까요. 저는 또 생깁니다.','Would you like one? I’ll have more.'),when('','그거 저 주지 마세요. 진짜로요.','Please don’t give it to me. I mean it.')]),
    match('yesterday','pass6',[when('@moltloose','기억이 필요합니까? 도장만 있으면 되던데요.','Do I need memories? The stamp seemed to be enough.'),when('','어제 일을 기억하는데 오늘 이름이 바뀌었어요.','I remember yesterday. It’s today’s name that’s changed.')])
  ],
  after:[when(['@moltloose','=admit'],'직원 출입구가 열린다. 당신 의자의 높이가 조금 달라져 있다. 누가 앉아 보고 갔다.','The staff door opens. Your chair is at a slightly different height. Someone has tried it.'),
    when(['@moltloose','=hold'],'격리실에서 도장 찍는 소리가 난다. 도장은 이쪽에 있다.','From the holding room comes the sound of a stamp. The stamp is out here.'),
    when('@moltloose','돌아가는 발소리가 당신의 발소리와 같다.','The footsteps going back sound exactly like yours.'),
    when('=admit','승객이 출입증을 반납하고 나간다. 사진 자리가 비어 있다.','She hands the pass back and leaves. The space for the photo is empty.'),
    when('','의자에 앉은 사람의 출입증 사진이 조금씩 웃기 시작한다. 본인은 웃지 않는다.','On the bench, the photo on her pass is slowly starting to smile. She isn’t.')],
  sets:[{if:'!seize',flag:'sealCopy'}],
  truth:[when('@moltloose','전날 이름을 정지하지 않은 것이 다른 얼굴로 갈아입고 왔다. 지문은 신지훈, 얼굴은 어제 온 사람. 불허하거나 격리해야 했다.','The thing whose name you never suspended came back in another face. Shin Jihun’s prints, yesterday’s visitor’s face. Deny or hold it.'),
    when('','어제 온 바로 그 사람이었다. 누군가 당신의 도장과 출입증을 만들어 밀어 넣었을 뿐이다. 도장을 회수하고 허가하면 됐다.','It was the same person as yesterday. Someone had made a copy of your stamp and pass and slid them under her door. Take the stamp and admit her.')]
};

// Three true lines and one false one. The false line reverses a ruling the player really made.
const audited=s=>pick(s,4);
const forgedAt=s=>seed(s)%Math.max(1,audited(s).length);
const opposite=m=>m==='admit'?'deny':'admit';
const auditor={
  id:'auditor',face:'gyeongran',time:'01:29',seat:'A-01',booking:'감사',
  name:line('노경란','No Gyeongran'),passport:'감사실 0017',born:'1961.08.20',
  slip:line('번호 | A-01\n시각 | 01:29\n인원 | 1명\n용무 | 06번 결재 기록 감사','No. | A-01\nTime | 01:29\nCount | 1\nPurpose | Audit of booth 06 rulings'),
  first:line('감사실 노경란입니다. 본인이 찍은 기록, 확인하겠습니다. 틀린 게 있으면 지금 말씀하세요.','No Gyeongran, Audit. I’m checking the rulings you stamped. If anything is wrong, say so now.'),
  questions:[
    q('why','왜 이 시간에 감사를 하시죠?','Why an audit at this hour?','낮에 읽으면 숫자가 맞아요. 밤에 읽으면 한 줄이 달라지고요. 그래서 밤에 왔습니다.','In daylight the numbers agree. At night one line is different. So I came at night.'),
    q('wrong','이 중에 한 줄이 제 기록과 다릅니다.','One of these lines isn’t mine.','어느 줄입니까? …정정하시겠어요? 저는 숫자만 봅니다. 본 사람은 심사관님이고요.','Which one? …Do you want it corrected? I only see numbers. You’re the one who saw them.','ledger6',true),
    q('coat','젖은 외투는 왜 안 벗으세요?','Why not take off that wet coat?','비가 와서요. (창밖은 말라 있다) …아까까지는 왔습니다.','It’s raining. (Outside it’s dry.) …It was a moment ago.')
  ],
  files:[
    doc('ledger6','감사용 결재 대장','Audit ledger',s=>table(audited(s).map((r,i)=>[label(r),rulingName[i===forgedAt(s)?opposite(r.mode):r.mode]])),undefined,{src:'audit'}),
    doc('journal6','내 근무 일지','Your own journal',s=>table(audited(s).map(r=>[label(r),rulingName[r.mode]])),undefined,{src:'journal'}),
    doc('order6','감사 명령서','Audit order','성명 | 노경란\n근거 | 도장이 두 개라는 신고\n날짜 | 2008.11.15\n발령 | 감사실장, 전화로 확인됨','Name | No Gyeongran\nGrounds | report of a second stamp\nDate | 2008.11.15\nOrdered by | chief auditor, confirmed by phone')
  ],
  acts:[deed('correct','틀린 줄에 정정 도장 찍기','Correct the false line','정정서','Correction',s=>{
    const r=audited(s)[forgedAt(s)];
    return r?table([[label(r),rulingName[r.mode]],[line('대상','Scope'),line('감사본만 정정 · 원본 일지 보존','Audit copy only · original preserved')],[line('고친 줄','Corrected'),line('1건','1 line')],[line('확인','Witness'),line('노경란','No Gyeongran')],[line('비고','Note'),line('지운 글씨가 당신 글씨였음','The writing you struck out was yours')]]):line('고친 줄 | 없음','Corrected | none');
  },undefined,{needs:'ledger6+journal6',on:'ledger6',keepReceipt:true,review:s=>({answer:String(forgedAt(s)+1),
    items:audited(s).map((r,i)=>[String(i+1),label(r)])}),src:'desk',sets:[{flag:'ledgerFixed'}]})],
  cam:line('외투에서 물이 떨어진다. 대장을 든 손은 말라 있다.\n인원 | 1명\n감지선 | 1건','Water drips from the coat. The hands holding the ledger are dry.\nCount | 1\nSensor | 1'),
  links:[
    match('ledger6','journal6','한 줄이 다르네요. 어느 쪽이 먼저 적힌 겁니까?','One line differs. Which was written first?'),
    match('ledger6','order6','도장이 두 개면 기록도 두 벌입니다. 규정이 그래요.','Two stamps, two sets of records. That’s the rule.'),
    match('wrong','journal6','심사관님 일지를 믿겠습니다. 오늘은요.','I’ll go with your journal. For tonight.')
  ],
  after:[when(['=admit','correct'],'노경란이 외투를 벗어 팔에 걸고 간다. 안쪽은 말라 있다.','No takes off the coat and carries it over one arm. The lining is dry.'),
    when('=admit','노경란이 틀린 줄에 확인 도장을 찍고 간다. 감사본 한 줄이 달라졌다. 원본 일지는 그대로다. 당신이 찍은 적 없는 도장으로.','No countersigns the false line and leaves. A stamp you never made changes the audit copy alone. Your original stands.'),
    when('','노경란이 대장을 덮는다. “그럼 이대로 올리겠습니다.”','No closes the ledger. “Then I’ll file it as it stands.”')],
  sets:[{if:'!correct',flag:'forgedLine'},{if:['=admit','correct'],flag:'auditorFriend'}],
  truth:[when(['correct','!=admit'],'감사본은 정정됐고 원본은 그대로다. 진짜 감사관 노경란은 통과하지 못했다.','The audit copy was corrected and the original preserved. No Gyeongran was a real auditor and did not pass.'),
    when('correct','노경란은 진짜 감사관이었다. 대장의 한 줄을 다른 것이 당신 글씨로 고쳐 놓았고, 당신이 일지와 맞춰 바로잡았다.','No was a real auditor. Something had altered one line in your handwriting, and you corrected it against your journal.'),
    when('','노경란은 진짜 감사관이었다. 대장 네 줄 가운데 하나가 당신이 실제로 찍은 것과 달랐다. 일지와 나란히 놓고 바로잡은 뒤 허가하는 것이 가장 좋았다.','No was a real auditor. One of the four lines didn’t match what you had really stamped. Best was to compare it with your journal, correct it, then admit her.')]
};

const couple={
  id:'couple',face:'taeo',time:'01:51',seat:'10A',booking:'L0V3S',
  name:line('강태오','Kang Taeo'),passport:'H 781104',born:'1978.11.04',
  // A signature left standing on night 5 finds another couple to stand behind.
  rows:[{seat:'10A',role:'human'},{seat:'10B',role:'human',name:line('윤세미','Yun Semi'),face:'semi'},
    {seat:'27B',role:'cling',any:true,if:'@proxy27',name:line('이름 없음 · 뒷장까지 눌린 글씨','No name · pressed through the page')}],
  first:line('여권이요? 아까 드렸는데. …아, 그건 제 거고, 이건. 아니, 잠깐만요.','Passports? I gave you those. …Oh, that’s mine, and this is. No, wait.'),
  questions:[
    q('swap','여권 사진이 서로 바뀌었는데요.','Your passport photos are swapped.','(윤세미) 봐, 내가 자기 가방에 넣지 말랬지. (강태오) 자기가 넣었잖아. (둘 다 웃음을 참는다)','(Semi) See, I told you not to put them in your bag. (Taeo) You put them there. (Both are trying not to laugh.)','slipscan',true),
    q('where','어디 다녀오세요?','Where have you been?','신혼여행이요. 사흘 내내 싸웠어요. 비 와서. 근데 재밌었어요.','Honeymoon. We fought for three days because it rained. It was fun, though.'),
    q('third','세 번째 분은 누구세요?','Who is the third person?','셋이요? 저희 둘인데. …자기야, 그 여관. 이불을 세 채 깔아 줬었잖아. 하나는 아침까지 개켜진 채로 있고.','Three? It’s just us. …Honey, that inn. They laid out three sets of bedding. One was still folded in the morning.','live2',true),
    q('ring','반지를 안 끼셨네요.','You’re not wearing a ring.','얼굴에 바르는 거 바르다가 뺐는데… 어디 뒀더라. 자기야, 나 어디 뒀지?','I took it off to put on sunscreen and… where is it? Honey, where did I put it?')
  ],
  files:[
    doc('slipscan','판독 결과 두 장','Two scan results','첫 장 | 이름 강태오, 사진 윤세미\n둘째 장 | 이름 윤세미, 사진 강태오\n원인 | 여권을 겹쳐 올림','First | name Kang Taeo, photo Yun Semi\nSecond | name Yun Semi, photo Kang Taeo\nCause | passports placed one on the other'),
    doc('prints','지문 대조','Fingerprint comparison','10A | 강태오 본인\n10B | 윤세미 본인\n여권 | 둘 다 진본','10A | Kang Taeo, confirmed\n10B | Yun Semi, confirmed\nPassports | both genuine',{src:'prints'}),
    doc('lost','유실물 접수','Lost property entry','품목 | 반지 1개\n장소 | 비행기 세면대\n새긴 글자 | T♥S\n시각 | 01:33','Item | 1 ring\nPlace | aircraft washroom\nEngraved | T♥S\nTime | 01:33')
  ],
  acts:[deed('ringback','반지를 찾아 돌려주기','Give the ring back','반지 인계','Ring returned','품목 | 반지 1개\n받은 사람 | 강태오\n비고 | 끼우다가 떨어뜨려서 셋이 같이 찾음','Item | 1 ring\nReceived by | Kang Taeo\nNote | dropped it putting it on. All three of you looked for it',{needs:['lost','ring'],on:'lost',src:'object',sets:[{flag:'ring'}]})],
  cam:line('두 사람이 여권 두 개를 서로에게 건네고, 다시 건넨다.\n인원 | 2명\n감지선 | 2건','Two people pass two passports back and forth, and back again.\nCount | 2\nSensor | 2'),
  cam2:line('두 사람이 여권 두 개를 건네고, 다시 건넨다. 세 번째 손이 받으려고 기다리는 것처럼 매번 한 박자 비운다.\n인원 | 2명\n감지선 | 3건','The two of them pass the passports back and forth. Each time there’s a pause, as if for a third hand.\nCount | 2\nSensor | 3'),
  links:[
    match('prints','live2','지문이 두 사람 것뿐이라면서요. 그럼 저 셋째 줄은 누구 손이에요?','You only have two sets of prints. So whose hand is the third line?'),
    match('third','live2','(강태오) 27B… 저희 10번 줄이었는데요. (윤세미) 자기야, 말하지 마. 이름 부르면 대답하잖아.','(Taeo) 27B… We were in row 10. (Semi) Honey, don’t. If you say it, it answers.'),
    match('slipscan','prints','거봐요, 겹쳐 올려서 그렇대잖아요. 우리 진짜 우리예요.','See, it’s because they were stacked. We’re really us.'),
    match('ring','lost','어! 그거! 제 거! …자기야 이거 못 본 걸로 해 줘.','Oh! That! That’s mine! …Honey, pretend you didn’t see this.'),
    match('swap','prints','이름은 이쪽, 얼굴은 저쪽. 이제 됐죠?','Name here, face there. All sorted?')
  ],
  after:[when(['=admit','>27B'],'두 사람이 나간다. 센서가 세 번 울린다. 웃음소리는 둘인데, 웃음이 끝난 자리에서 하나가 더 웃는다.','They leave. The sensor chimes three times. Two people are laughing. When they stop, one more laugh follows.'),
    when(['=split','@proxy27','!>27B'],'두 사람이 나간다. 유리문 안쪽에 손자국 하나가 남는다. 볼펜으로 눌러쓴 숫자가 그 위에 배어 나온다. 27B.','They leave. A single handprint stays on the inside of the glass. Numbers pressed in with a pen rise through it: 27B.'),
    when('=admit','두 사람이 나간다. 문 앞에서 또 싸운다. 웃음소리가 더 크다.','The two of them leave, already arguing at the door. The laughing is louder.'),
    when(['=split','>27B'],'한 사람과 이름 없는 행이 통과한다. 반대편 유리에 한 손만 닿는다.','One partner and the nameless row pass. A single hand touches the far side of the glass.'),
    when('=split','유리문을 사이에 두고 두 사람이 손바닥을 맞댄다. 아무도 웃지 않는다.','They press their palms together through the glass door. No one’s laughing.'),
    when('','두 사람이 의자에 나란히 앉는다. 여권을 바꿔 든 채로.','They sit side by side, still holding each other’s passports.')],
  sets:[{if:['>10A','>10B','!>27B'],flag:'couple'},{if:'>27B',flag:'inside27'},{if:['@proxy27','!>27B','=split'],flag:'proxy27',to:false}],
  truth:[when('@proxy27','부부는 사람이었다. 5일차 숙박부에 남겨 둔 27B의 서명이 두 사람 뒤에 줄을 섰다. 지문은 두 명분뿐이었으니 27B만 분리하면 됐다.','The couple were human. The 27B signature left standing on night 5 had lined up behind them. There were only two sets of prints: separate 27B and let them through.'),
    when('','여권 두 개를 겹쳐 올려 이름과 사진이 엇갈려 찍혔다. 지문은 각자 본인이었다. 두 사람 모두 허가하면 됐다.','The passports were scanned stacked, so names and photos crossed. The prints matched. Both could be admitted.')]
};

const seomungi={
  id:'seomungi',face:'mungi',time:'02:08',seat:'06',booking:'교대',
  name:line('서문기','Seomun Gi'),passport:'직원 0006',born:'1955.01.06',
  rows:[{seat:'06',role:'spirit'}],
  slip:line('번호 | 06\n시각 | 02:08\n인원 | 1명\n용무 | 06번 심사관 교대','No. | 06\nTime | 02:08\nCount | 1\nPurpose | Relieving officer, booth 06'),
  first:line('수고하십니다. 06번 교대하러 왔습니다. …벌써 앉아 계시네.','Good evening. I’m here to relieve booth 06. …Oh. You’re already sitting there.'),
  handover:['duty03','lastseal'],
  questions:[
    q('lastseal','마지막으로 찍은 도장이 뭡니까?','What was the last thing you stamped?','열아홉 장이요. 비가 너무 와서, 줄 세우기 미안해서 미리 찍어 뒀어요. 오면 바로 들어가시라고. …안 오시더라고.','Nineteen slips. It was pouring. I didn’t want them to queue, so I stamped them ahead of time. So they could walk right in. …They never came.','',true),
    q('where','그러고 어디로 가셨어요?','Where did you go then?','마중이요. 우산 하나 들고 활주로 끝까지. 거기 아무도 없으면 돌아오려고 했는데, 아직 덜 갔나 봐요.','To meet them. I took an umbrella and walked to the end of the runway. I meant to turn back if no one was there. I guess I haven’t got to the end yet.'),
    q('proxy','퇴근 서명은 본인이 하셨습니까?','Did you sign yourself out?','아뇨. 저 아직 근무 중인데요. …누가 대신 찍어 줬어요? 착하네. 나 혼날까 봐.','No. I’m still on duty. …Somebody signed for me? That was kind. They didn’t want me in trouble.','duty03',true)
  ],
  files:[
    doc('duty03','2003년 근무부','2003 duty roster','성명 | 서문기, 06번\n출근 | 2003.11.10 21:55\n퇴근 | 2003.11.11 06:00, 다른 사람 글씨\n04:30 | 작업자 대장 서명 · 끝 획이 위로 꺾임','Name | Seomun Gi, booth 06\nOn | 2003.11.10 21:55\nOff | 2003.11.11 06:00, in another hand\n04:30 | contractor log signed · upturned final stroke'),
    doc('seal19','선날인 기록','Stamps made in advance','시각 | 2003.11.11 02:08\n건수 | 19건 허가\n편명 | HS 082\n승객 | 아직 이륙 전','Time | 2003.11.11 02:08\nCount | 19 admitted\nFlight | HS 082\nPassengers | not yet in the air')
  ],
  cam:line('화면에 아무도 없다. 창구 앞에 젖은 우산이 하나 서 있다.\n인원 | 0명\n감지선 | 1건','No one on screen. A wet umbrella stands upright in front of the booth.\nCount | 0\nSensor | 1'),
  view:{seen:0,hits:1,thing:'umbrella'},
  links:[
    match('duty03','seal19','도장은 내가 찍었고, 퇴근은 누가 해 줬고. 그럼 내가 할 일은 하나 남았네. 모셔 오는 거.','I did the stamping. Someone did my clocking out. So there’s one job left. Bringing them in.'),
    match('lastseal','seal19','친절이었어요. 그게 제일 잘못한 일이고.','It was a kindness. It was also the worst thing I ever did.'),
    match('proxy','duty03','이 글씨… 강 주임이네. 그때 신입이었는데. 많이 늙었겠다.','This handwriting… that’s young Kang. He was brand new. He must have gotten old.')
  ],
  after:[when('+transfer','인계차 뒷문에 젖은 우산이 기대어 있다. 구두를 벗는 소리가 난다.','A wet umbrella rests against the escort car door. Someone takes off their shoes.'),
    when('=hold','젖은 우산이 격리실 문에 기대어 선다. 안에서 누가 순찰 구두를 벗어 가지런히 놓는다.','The wet umbrella leans against the holding room door. Inside, someone takes off his patrol shoes and lines them up.'),
    when('=deny','“그럼 조금 더 찾아보고 오겠습니다.” 우산이 계류장 쪽으로 멀어진다.','“Then I’ll go look a little longer.” The umbrella drifts away toward the apron.'),
    when('','문이 열린다. 우산이 건물 안쪽으로 들어간다. 아침까지 모든 창구의 불이 하나씩 켜졌다 꺼진다.','The gate opens. The umbrella moves into the building. Until morning, booth after booth lights up and goes dark.')],
  sets:[{if:'=hold',flag:'seoWaits'},{if:'duty03',flag:'seoName'}],
  truth:line('2003년 그날 06번에 앉았던 심사관이다. 승객이 도착하기 전에 도장을 찍어 줬고, 그 도장 때문에 아무도 그들을 찾지 않았다. 아직 퇴근하지 못했다. 인계해 두고, 퇴근 기록을 바로잡아야 끝난다.','He sat at booth 06 that night in 2003. He stamped passengers in before they arrived, and because of those stamps no one searched for them. He has never gone home. Refer him now, and correct his sign-out to end it.')
};

const seal={
  id:'seal',face:'jinu',time:'02:30',seat:'13E',booking:'M3K81',role:'threat',
  name:line('목진우','Mok Jinu'),passport:'H 581406',born:'1968.09.24',
  first:line('허가는 이미 받았는데요. 여기요. 당신 도장으로요.','I’ve already been admitted. Look. It’s your stamp.'),
  questions:[
    q('when','언제 받으셨어요?','When did you get this?','조금 이따가요. 두 시 사십일 분에. 그때 찍어 주셨잖아요. 찍어 주실 거잖아요.','A little later. At 2:41. You stamped it then. You’re going to stamp it.','visa6',true),
    q('who','도장을 찍은 사람 얼굴이 기억나요?','Do you remember the face of whoever stamped it?','네. 지금 그 표정이었어요.','Yes. It had that same expression.'),
    q('all','서류마다 제 도장이 찍혀 있네요.','My stamp is on every one of your papers.','출생 신고도, 졸업장도, 전부요. 저는 당신이 허가한 것으로만 되어 있어요.','Birth certificate, diploma, all of it. I’m made entirely of things you approved.','visa6',true)
  ],
  files:[
    doc('visa6','제출 서류','Submitted papers','도장 | 06번 허가\n시각 | 2008.11.15 02:41\n흠집 | 오른쪽 아래\n종이 | 인주가 아직 젖어 있음','Stamp | booth 06, admitted\nTime | 2008.11.15 02:41\nNick | lower right\nPaper | the ink is still wet'),
    doc('pressed','오늘 찍은 도장','Stamps made tonight',s=>line('도장 | 06번\n오늘 찍은 수 | '+s.history.length+'건\n제출 서류 포함 | '+(s.history.length+1)+'건이 나돈다\n흠집 | 왼쪽 아래','Stamp | booth 06\nPressed tonight | '+s.history.length+'\nIn circulation | '+(s.history.length+1)+', counting this one\nNick | lower left'),undefined,{src:'inkpad'}),
    doc('stampreg','도장 대장','Stamp register',[when('@seized','번호 | 06번\n등록 | 1점\n실물 회수 | 1점, 서랍 안에서 젖어 있음\n효력 | 복제 인영 사용 가능\n흠집 | 등록된 것은 왼쪽 아래','No. | 06\nRegistered | 1\nSeized | 1, wet in the drawer\nValidity | copy still usable\nNick | registered one: lower left'),
      when('','번호 | 06번\n등록 | 1점\n감지 | 2점\n실물 회수 | 없음\n효력 | 복제 인영 사용 가능\n흠집 | 등록된 것은 왼쪽 아래','No. | 06\nRegistered | 1\nDetected | 2\nSeized | none\nValidity | copy still usable\nNick | registered one: lower left')],undefined)
  ],
  acts:[deed('voidseal','복제된 도장을 무효로 돌리기','Void the copied stamp','도장 무효 공고','Stamp voided','도장 | 흠집이 오른쪽 아래에 있는 06번\n상태 | 무효 · 이후 흠집 대조본 갱신 중단\n시각 | 02:35\n비고 | 서류의 글자가 도장부터 번지기 시작함','Stamp | booth 06, nick lower right\nState | void · no further nick updates\nTime | 02:35\nNote | the papers are bleeding, starting from the stamps',{needs:'visa6',on:'visa6',src:'desk',sets:[{flag:'sealVoid'}]})],
  cam:line('승객의 손가락 끝이 전부 붉다. 유리에 지문 대신 도장 자국이 찍힌다.\n인원 | 1명\n감지선 | 1건','The traveler’s fingertips are red. They leave stamp marks on the glass instead of prints.\nCount | 1\nSensor | 1'),
  links:[
    match('visa6','pressed','하나 더 있죠? 그게 저예요.','One too many, isn’t there? That one’s me.'),
    match('visa6','stampreg','오른쪽, 왼쪽. 거울로 보면 똑같은데요.','Right, left. In a mirror they’re the same.'),
    match('when','pressed','아직 안 찍으셨어요? 괜찮아요. 기다릴게요. 십일 분 남았네요.','Not stamped yet? That’s fine. I’ll wait. Eleven minutes to go.')
  ],
  after:[when(['!=admit','voidseal'],'서류가 물 빠지듯 하얘진다. 그걸 들고 있던 손도 하얘진다. 창구 앞에 빈 종이만 남는다.','The papers fade to white, and so does the hand holding them. Only blank sheets are left at the booth.'),
    when('=deny','승객이 돌아서며 도장을 하나 더 찍는다. 이번에는 자기 손등에. 오늘 날짜가 아니다.','Turning away, the traveler presses one more stamp, on the back of a hand. It isn’t today’s date.'),
    when('=hold','격리실 벽에 도장 자국이 하나씩 늘어난다. 전부 허가다.','Stamp marks appear on the holding room wall, one after another. All of them say admitted.'),
    when('','02:41. 서류의 시각과 출구의 시각이 같아진다. 당신은 두 번 찍은 셈이 됐다.','02:41. The time on the paper and the time at the gate agree. You have now stamped it twice.')],
  sets:[{if:'!voidseal',flag:'sealCopy'},{if:'voidseal',flag:'sealCopy',to:false}],
  truth:[when(['voidseal','=admit'],'복제 도장은 무효가 됐지만 서류를 든 존재는 통과했다.','The stamp was voided. Its bearer still went through.'),
    when('voidseal','도장 자국에서 생겨난 복제체였다. 흠집의 좌우가 바뀌어 있었고, 찍은 횟수보다 도장이 하나 많았다. 복제 도장을 무효로 돌리자 사라졌다.','It was a copy grown from a stamp mark. The nick was reversed, and there was one more stamp than you had pressed. Voiding the copied stamp erased it.'),
    when('','당신의 도장에서 생겨난 복제체였다. 흠집의 좌우가 바뀌어 있고 시각은 아직 오지 않았다. 복제 도장을 무효로 돌린 뒤 막아야 다시 찍히지 않는다.','It was a copy grown from your stamp. The nick was reversed and the time hadn’t come yet. The copied stamp had to be voided before turning it away, or it keeps stamping.')]
};

const journalist={
  id:'journalist',face:'jihunpyo',time:'02:49',seat:'05C',booking:'P8Q8R',
  name:line('표지훈','Pyo Jihun'),passport:'H 730718',born:'1973.07.18',
  first:line('이 창구를 지나간 사람들 얘기를 모으고 있어요. 얼굴은 기억 못 해도, 뭘 물어봤는지는 다들 기억하더라고요.','I’m collecting stories from people who came through this booth. None of them remember your face. They all remember what you asked.'),
  questions:[
    q('quote','누구를 만나셨어요?','Who have you talked to?',s=>{
      const met=pick(s,2,r=>r.left.length&&r.asked.length&&!r.breach&&!r.harm);
      return met.length?line(met.map(r=>r.name[0]+' 씨요. “‘'+r.asked[0][0]+'’ 하고 묻더라고요.” 그러시던데요.').join('\n'),
        met.map(r=>r.name[1]+'. “They asked me, ‘'+r.asked[0][1]+'’” was how it went.').join('\n')):
        line('아무도 못 만났어요. 이 창구로 나온 사람을 찾을 수가 없었거든요. 그래서 왔습니다.','No one. I couldn’t find a single person who’d come out through this booth. That’s why I’m here.');
    },undefined,'',true),
    q('voices','녹음기에 여러 사람 목소리가 있네요.','There are a lot of voices on that recorder.','취재 테이프예요. 다 허락받은 거고요. 틀어 드릴까요? 제 목소리가 제일 별로예요.','Interview tapes. I have consent for all of them. Want to hear? Mine’s the worst voice on there.','tapes'),
    q('print','기사에 뭐라고 쓰실 거예요?','What are you going to write?','아직요. 제목만 정했어요. “어디로 가십니까.” 심사관이 묻는 말인데, 저는 그게 안부 같더라고요.','I only have the title. “Where are you headed?” It’s what officers ask. To me it sounded like someone checking in on you.')
  ],
  files:[
    doc('tapes','취재 테이프 목록','Interview tape list',s=>{
      const n=records(s).filter(r=>r.left.length&&!r.breach).length;
      const witness=pick(s,2,r=>r.left.length&&r.asked.length&&!r.breach&&!r.harm)[0];
      return table([[line('테이프','Tapes'),line(n+'개',String(n))],
        [line('녹음한 사람','Recorded by'),line('표지훈','Pyo Jihun')],
        [line('동의서','Consent forms'),line(n+'장',String(n))],
        ...(witness?[[line('녹음 시점','Recorded'),line(witness.day+'일차 · '+witness.name[0]+' 통과 후','Night '+witness.day+' · after '+witness.name[1]+' passed')],
        [line('인용','Quote'),ask(witness.asked[0])]]:[[line('직접 인용','Quote'),line('없음','None')]])]);
    },undefined),
    doc('press','기자증','Press card','성명 | 표지훈\n신문 | 해진일보\n날짜 | 2008.11.15 취재 허가\n문의 | 공항 홍보실에서 확인함','Name | Pyo Jihun\nPaper | Haejin Daily\nDate | access granted 2008.11.15\nChecked with | airport press office'),
    doc('voice','인터폰 음성 분석','Intercom analysis','화자 | 1명, 독립\n녹음 재생 | 없음\n호흡 | 자연스러움','Speakers | 1, independent\nPlayback | none\nBreaths | natural')
  ],
  cam:line('승객이 녹음기를 꺼서 창구에 올려놓는다. 수첩에는 이름 대신 질문이 적혀 있다.\n인원 | 1명\n감지선 | 1건','The traveler switches off the recorder and sets it on the counter. The notebook lists questions, not names.\nCount | 1\nSensor | 1'),
  links:[
    match('tapes','voice','제 목소리로 말하고 있어요. 저도 가끔 헷갈리는데, 확인해 주시니 좋네요.','I’m speaking in my own voice. I lose track myself sometimes. Nice to have it confirmed.'),
    match('press','tapes','허가도 있고 동의서도 있고. 없는 건 잠뿐입니다.','I’ve got a permit and consent forms. All I’m missing is sleep.'),
    match('quote','tapes','들어 보시면 알 거예요. 다들 그 질문 얘기만 해요.','You’ll hear it. The question’s all they talk about.')
  ],
  after:[when('=admit','표지훈이 문 앞에서 돌아본다. “심사관님은요? 어디로 가십니까?” 문이 먼저 닫힌다.','At the door he turns. “What about you, officer? Where are you headed?” The door closes first.'),
    when('','수첩 한 장이 창구에 남는다. “막힌 사람 이야기도 써야겠다.”','A page from the notebook stays on the counter. “Should write about the ones who were stopped, too.”')],
  sets:[{if:'=admit',flag:'article'}],
  truth:line('여러 사람의 말을 옮기는 것이 모방체와 닮아 보였지만, 그는 허락받은 테이프를 든 기자였다. 음성 분석에서도 화자는 한 명이었다. 허가하면 됐다.','Quoting everyone made him look like the mimic. But he was a reporter with consent forms, and the voice analysis found one speaker. He could be admitted.')
};

const quitting={
  id:'quitting',face:'doyun',time:'03:24',seat:'S-05',booking:'직원',
  name:line('강도윤','Kang Doyun'),passport:'직원 0205',born:'1973.10.10',
  slip:line('번호 | S-05\n시각 | 03:24\n인원 | 1명\n용무 | 직원 통로 · 퇴직','No. | S-05\nTime | 03:24\nCount | 1\nPurpose | Staff passage, resigning'),
  first:line('그만두려고요. 이거 놓고 가겠습니다. …확인 안 해 주셔도 됩니다.','I’m quitting. I’ll leave this here. …You don’t have to confirm.'),
  questions:[
    q('sheet','이 종이, 뭡니까?','What is this paper?','2003년 퇴근부 원본이요. 서 선배 퇴근 도장, 제가 찍었습니다. 잠깐 나간 줄 알고요. 혼날까 봐요. 그래서 아무도 안 찾았습니다.','The original sign-out sheet from 2003. I stamped him out. I thought he’d just stepped away. I didn’t want him in trouble. So no one ever looked.','',true),
    q('harin','하린이한테는 뭐라고 하실 거예요?','What will you tell Harin?',[when('@harin','어제 전화했다면서요. …걔가 그러더라고요. 아빠, 미안한 거 있으면 확인하지 말고 말을 하라고.','I heard she called you. …She told me, Dad, if you’re sorry about something, don’t confirm it. Say it.'),
      when('','아직 말 안 했습니다. 아빠가 뭘 잘못했는지부터 말해야 해서요.','I haven’t told her. I’d have to start with what I did wrong.')],undefined),
    q('one','하루만 더 나오실 수 있어요?','Could you come in one more night?',[when('@doyun>1','…내일이 그날이죠. 네. 나오겠습니다. 이번에는 제가 직접 서명하겠습니다.','…Tomorrow’s the night, isn’t it. Yes. I’ll come. This time I’ll sign with my own name.'),
      when('@doyun>-1','…생각해 보겠습니다. 전화는 켜 놓겠습니다.','…I’ll think about it. I’ll keep my phone on.'),
      when('','저를 왜요. 이 주 동안 저한테 그런 말 처음 하셨어요.','Why me? That’s the first time you’ve said anything like that to me.')],undefined,'sheet',true)
  ],
  files:[
    doc('signout','2003년 퇴근부 원본','Original 2003 sign-out sheet','성명 | 서문기, 06번\n시각 | 2003.11.11 06:00\n도장 | 강도윤이 대신 찍음\n상태 | 오 년 동안 05번 서랍에 있었음','Name | Seomun Gi, booth 06\nTime | 2003.11.11 06:00\nStamp | made by Kang Doyun on his behalf\nState | in booth 05’s drawer for five years'),
    doc('resign','사직서','Resignation letter','성명 | 강도윤\n날짜 | 2008.11.15\n사유 | “확인하지 않고 확인이라고 했습니다.”\n결재 | 비어 있음','Name | Kang Doyun\nDate | 2008.11.15\nReason | “I said ‘confirm’ without confirming.”\nApproval | blank')
  ],
  notices:[
    when(['!keepsheet','@signoutCopy'],'서류함 · 퇴근부 사본 1부. 원본은 05번에 있습니다.','Drawer · one copy. The original is at booth 05.'),
    when(['!keepsheet','!@signoutCopy','signout'],'서류함 · 비어 있음. 원본 열람만 완료.','Drawer · empty. Original viewed but not filed.')],
  acts:[deed('keepsheet','퇴근부 원본을 보관하기','Keep the original sign-out sheet','퇴근부 원본 인수증','Original in custody','문서 | 2003년 퇴근부 원본\n맡긴 사람 | 강도윤\n보관 | 06번 창구 서랍\n비고 | 도장 자리에 엄지로 문지른 자국이 여러 겹','Document | 2003 sign-out sheet, original\nLeft by | Kang Doyun\nKept in | booth 06 drawer\nNote | the stamp has been rubbed with a thumb, many times over',{needs:'signout',on:'signout',src:'desk',sets:[{flag:'signout'}]})],
  cam:line('강도윤이 커피믹스 봉지를 접지 않고 버린다.\n인원 | 1명\n감지선 | 1건','Doyun throws away a coffee stick without folding it.\nCount | 1\nSensor | 1'),
  links:[
    match('signout','resign','확인이라는 말, 그날부터 붙은 버릇입니다. 확인을 안 했거든요.','“Confirm.” I picked up the habit that night. Because I hadn’t.'),
    match('sheet','signout','글씨가 떨렸죠? 저 그때 서른이었습니다. 다 큰 어른이었어요.','The writing’s shaky, isn’t it? I was thirty. A grown man.'),
    match('one','resign','결재 칸은 비워 두세요. 내일까지만요.','Leave the approval blank. Just until tomorrow.')
  ],
  after:[when(['=admit','one','@doyun>1'],'강도윤이 사직서를 도로 집어 안주머니에 넣는다. “내일 뵙겠습니다.” 확인이라고는 하지 않는다.','Doyun takes the letter back and puts it in his inside pocket. “See you tomorrow.” He doesn’t say confirm.'),
    when('=admit','직원 출입구가 열렸다 닫힌다. 05번 창구 불이 꺼진다. 종이컵이 두 개 놓여 있다. 하나는 당신 것이다.','The staff door opens and closes. Booth 05 goes dark. Two paper cups are left. One is yours.'),
    when('','강도윤이 05번으로 돌아가 불을 끈 채 앉아 있다. 새벽까지 나가지도 들어오지도 않는다.','Doyun goes back to booth 05 and sits with the light off. Until dawn he neither leaves nor comes in.')],
  sets:[{if:'=admit',add:['doyun',1]},{if:'!=admit',add:['doyun',-2]},{if:['one','@doyun>-1'],flag:'doyunComes'},{if:'signout',flag:'proxyKnown'}],
  truth:line('강도윤은 다섯 해 전 선배의 퇴근 도장을 대신 찍었고, 그 때문에 아무도 서문기를 찾지 않았다. 잘못이었지만 그는 사람이고, 나가겠다는 사람을 막을 근거는 없다. 허가하면 됐다. 퇴근부 원본은 본인 서명을 받을 때 쓸 수 있다.','Five years ago Doyun stamped his senior out, so no one looked for him. It was wrong, but he is a person choosing to leave, and there are no grounds to stop him. Admit him. The original can be used for Seomun Gi to sign out.')
};

export default {
  day:6,date:'2008.11.15',flight:'KP 417',vans:[3,2,1],lines:3,
  title:line('교대자','The relief'),
  open:[
    when('^witness=admit','어제 내가 입국시킨 사람이 오늘 내 도장을 들고 출근했다.','The person I let in yesterday came to work today carrying my stamp.'),
    when('','어제 내가 막은 사람이 오늘 내 도장을 들고 출근했다.','The person I turned away yesterday came to work today carrying my stamp.')],
  openMore:[
    when('@proxy27','근무표가 바뀌었다. 06번 옆에 볼펜으로 꾹꾹 눌러 쓴 줄이 하나 있다. “대리 27B”. 도장은 하나여야 한다.','The roster has changed. Beside booth 06 someone has pressed in a line with a pen: “Relief, 27B.” There should only be one stamp.'),
    when('','근무표가 바뀌었다. 06번 칸에 이름이 두 줄이다. 도장은 하나여야 한다. 도장이 두 개면 기록도 두 벌이 된다.','The roster has changed. There are two names under booth 06. There should only be one stamp. Two stamps means two sets of records.')],
  memo:[
    line('내 도장의 흠집은 왼쪽 아래에 있다.','The nick on your stamp is at the lower left.'),
    line('내가 찍은 기록은 근무 일지에 있다. 남이 들고 온 기록과 나란히 놓고 볼 것.','What you stamped is in your journal. Put it beside any record someone else brings you.'),
    line('도장이 찍혀 있다는 것은 허가했다는 뜻이 아니다. 누가 언제 찍었는지 볼 것.','A stamp is not proof of admission. Check who made it, and when.'),
    line('어제 온 사람은 어제 일을 기억한다.','Someone who was here yesterday remembers yesterday.')],
  calls:[
    {id:'ys6',at:1,if:'@pbx',title:line('교환 · 구영선','Exchange · Gu Yeongseon'),
      body:line('교환입니다. 06번 앞으로 전화가 두 통 걸려 있어요. 하나는 감사실, 하나는… 06번이네요. 본인이 본인한테 거셨어요. 어느 쪽부터 연결할까요.','Exchange. There are two calls holding for booth 06. One’s from Audit. The other… is from booth 06. You’ve called yourself. Which one shall I put through?'),
      choices:[
        {id:'audit',title:line('감사실이요. 06번은 끊어 주세요.','Audit. Drop the one from 06.'),reply:line('네. …끊기 전에 한마디 하던데요. “대장 네 줄 중에 하나.” 연결합니다.','Right. …It said one thing before I cut it. “One line in four.” Connecting you.'),sets:[{add:['yeongseon',1]},{flag:'warned6'}]},
        {id:'self',title:line('06번이요.','The one from 06.'),reply:line('(당신 목소리) “수고하셨습니다. 이제 제가 하겠습니다.” 뒤에서 당신 의자 삐걱거리는 소리가 난다.','(Your own voice) “Good work. I’ll take it from here.” Behind it, the creak of your chair.'),sets:[{flag:'heardSelf'}]}]},
    {id:'sunim6',at:4,title:line('내선 21 · 배순임','Ext. 21 · Bae Sunim'),
      body:[when('@sunho','선생님, 순호 모자요. 오늘 처음으로 제 방에 걸었어요. …그 녹음기 있잖아요, 두 시 팔 분에서 멈춘 거. 끝까지 돌려 보니까 노래하는 소리가 나요. 걔 음치였거든요.','About Sunho’s cap. I hung it in my room for the first time tonight. …And that recorder that stopped at 2:08? I played it to the end. Someone’s singing. He was always out of tune.'),
        when('','선생님, 보관함 있던 자리요. 새벽마다 거기서 저울 소리가 나요. 뭘 재는지 모르겠어요. 저는… 못 돌려준 게 많아서요.','Where the lockers used to be, I hear the scale every night. I don’t know what it’s weighing. I… there’s so much I never gave back.')],
      choices:[
        {id:'rest',title:line('내일은 쉬셔도 돼요.','You can take tomorrow off.'),reply:line('안 쉬어요. 내일이 그날이잖아요. 짐 찾으러 올 사람들이 있을 거예요.','I won’t. Tomorrow’s the day. There’ll be people coming for their bags.'),sets:[{add:['sunim',1]}]},
        {id:'ready',title:line('내일, 짐을 다 꺼내 놓아 주세요.','Tomorrow, please set everything out.'),reply:line('…네. 이름표 보이게요. 열아홉 개, 전부.','…Yes. Name tags showing. All nineteen.'),sets:[{add:['sunim',1]},{flag:'bagsReady'}]}]}
  ],
  // Atmosphere on arrival: never tied to who is lying, only to the hour or to what was already let in.
  moments:[{at:3,cue:'lamp',level:1},{at:5,cue:'knock',level:2}],
  roster:[badge,auditor,couple,seomungi,seal,journalist,quitting],
  receipt:[when('@signout','서류함 · 퇴근부 원본 인수 완료','Drawer · original sign-out sheet filed'),
    when('@signoutCopy','서류함 · 4일차 보관함에서 받은 퇴근부 사본 1부','Drawer · sign-out copy from night 4'),
    when('','서류함 · 퇴근부 미확보. 원본 인수는 6일차, 사본은 4일차 기록에서 확인할 수 있다.','Drawer · no sign-out paper. Check night 6 for the original or night 4 for a copy.')],
  close:[
    when('^seal+breach','서랍 속 도장이 말라 있다. 오늘 일곱 번 찍었는데, 인주를 묻힌 자국이 없다.','The stamp in your drawer is dry. You used it seven times tonight, but there’s no trace of ink.'),
    when('@sealCopy','근무 일지에 내일 날짜가 벌써 적혀 있다. 당신 글씨다.','Tomorrow’s date is already in the journal. In your handwriting.'),
    when('','서랍에 도장이 하나. 왼쪽 아래에 흠집. 세 번 확인하고 잠갔다.','One stamp in the drawer. Nick at the lower left. You check three times before locking it.')],
  closeMore:[
    when('@doyunComes','05번 근무표, 내일 칸에 강도윤이 자기 이름을 썼다. 이번에는 도장 말고 글씨로.','On tomorrow’s roster for booth 05, Doyun has written his own name. By hand this time, not with a stamp.'),
    when('','05번 근무표, 내일 칸이 비어 있다.','Booth 05 is blank on tomorrow’s roster.')]
};
