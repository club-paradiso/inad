// The morning after night 7: how the week ends, and what became of the people in it.
// Fetched while the last night is being played, so the night itself opens sooner.
import {line} from '../lines.js';
export default {
  // Checked from the top. What leaves the booth matters first, then what the week added up to.
  endings:[
    {id:'second',if:'+breach',title:line('두 번째 퇴근','The second to leave'),act:line('내선을 받는다','Pick up the phone'),reply:line("“06번이요? 방금 타셨는데요.” 수화기 너머로 내가 말한다. “그냥 출발하세요.”","“Booth 06? You just got on.” I hear myself in the background. “Go ahead, drive.”"),
      art:'second',sound:'gate',
      body:line("버스 앞문이 닫힌다. 맨 뒷줄에 내가 앉아 있다. 유리에 입김을 불고 소매로 닦더니 이쪽을 보고 손을 흔든다.\n창구에 내선 전화가 온다. 차고지다.","The bus doors close. I’m in the back row. I breathe on the glass, wipe it with my sleeve and wave up at the booth.\nThe depot calls.")},
    {id:'booth',if:'=deny|=hold',title:line('06번 창구','Booth 06'),act:line('자리에 앉아 있는다','Stay in your seat'),reply:line("혼자라고 말해 주려고 몸을 기울였다. 내 입 앞에서 마이크가 꺼진다.","I lean forward to tell her she’s alone. She switches off the mic."),
      art:'booth06',sound:'end',
      body:line("둘 다 붙잡았다. 아침 근무자가 들어와 내 무릎 위에 가방을 놓는다. 서랍을 열고 승차권 두 장을 꺼낸다.\n“여기 누구랑 같이 써요?”","I kept both of us here. My relief comes in, puts her bag on my lap and pulls two tickets from the drawer.\n“Who am I sharing with?”")},
    {id:'inside',if:'@breachs>2',title:line('안쪽에서 울린 벨','A call from inside'),act:line('전화를 받는다','Answer the phone'),reply:line("“늦으셨네요. 밥 한 공기 더 퍼요?”","“You’re late. Shall I set another place?”"),
      art:'inside7',sound:'radio',
      body:line("집 앞에서 버스가 나를 내려 준다. 현관에 들어서자 인터폰이 울린다. 화면에 우리 집 부엌이 보인다.\n식탁에 앉은 얼굴들을 안다. 며칠 새 내가 통과시킨 사람들이다.","The bus drops me home. The intercom rings as I step inside. On the screen is my kitchen.\nI know those faces at the table. I let them through this week.")},
    {id:'baggage',if:'@harms>5',title:line('주인 없는 짐','Unclaimed baggage'),act:line('이름표 하나를 뗀다','Take one of the tags'),reply:line("이름을 소리 내 읽었다. 맨 끝에 앉아 있던 남자가 일어나 외투 단추를 잠근다. “우리 애 나와요?”","I read a name aloud. A man at the far end stands and buttons his coat. “Is my girl coming out?”"),
      art:'baggage7',sound:'end',
      body:line("배순임 씨가 벨트 앞에서 사람들한테 순번표를 나눠 준다. 짐은 계속 도는데 아무도 손을 안 뻗는다.\n“다들 짐 주인을 기다려요. 선생님이 붙잡아 둔 사람들.”","Sunim hands out numbers at the carousel. Bags go by. Nobody reaches for one.\n“They’re waiting for the owners. The people you kept here.”")},
    {id:'shift',if:['@seoDone','@nineteenDone','@signoff'],title:line('교대 완료','Relieved'),act:line('06번 창구의 불을 끈다','Switch off booth 06'),reply:line("기사님이 거울로 우릴 본다. 이번엔 내가 먼저 말한다. “06번, 두 명 다 탔어요.”","The driver checks the mirror. This time I speak first. “Booth 06. We’re both here.”"),
      art:'relieved',sound:'end',
      body:line("서문기 씨가 퇴근부에 제 이름을 쓰고 펜을 돌려준다. 손날에 잉크가 묻었다.\n“이거 번지면 또 써야 되나?”\n둘이 나란히 서서 잉크가 마를 때까지 기다렸다.","Seomun signs out and gives me back my pen. There’s ink on the side of his hand.\n“If it smudges, do I have to do it again?”\nWe stand side by side until the ink dries.")},
    {id:'first',title:line('첫차','First bus'),act:line('빈자리에 앉는다','Take the empty seat'),reply:line("버스가 출발한다. 내 옆자리에 있던 표 한 장이 차가 돌 때마다 조금씩 내 쪽으로 미끄러져 온다.","We pull away. With every turn the ticket on the seat beside me slides a little closer."),
      art:'firstbus',sound:'end',
      body:line("기사님이 내 표에 구멍을 뚫고 뒷문을 열어 둔다. 시계를 한 번 보고, 터미널 쪽을 한 번 본다.\n“한 바퀴 더 돌 거니까.”","The driver punches my ticket and leaves the back door open. A glance at his watch, another at the terminal.\n“I’ll make another run.”")}
  ],
  coda:[
    {if:["@wait6", "@seoDone"],text:line("운행일지의 ‘06번 한 자리 비워 둘 것’ 옆에 기사님이 연필로 ‘약속 지킴’이라고 써 두었다.","Beside “Save one seat for 06”, the driver pencilled in “Promise kept”.")},
    {if:["@wait6", "!@seoDone"],text:line("차고지에 쪽지를 남겼다. ‘제가 모시고 온다고 했는데, 못 했습니다.’","I left a note at the depot. “I said I’d bring him. I couldn’t.”")},
    {if:["@wait1", "@wait3"],text:line("기사님 수첩에 월요일부터 적힌 이름이 있다. 수요일에야 내가 목소리를 들은 사람. 서문기.","The driver had his name down on Monday. It took me until Wednesday to hear his voice. Seomun Gi.")},
    {if:"@nineteenDone",text:line("실종 신고 열아홉 건이 접수됐다. 접수일 옆에 가족들이 처음 찾아온 날짜도 적혔다.","Nineteen reports filed. Beside each date, the day the family first came in.")},
    {if:"@harin",text:line("강도윤 씨 집 자동응답기에 새 인사가 녹음됐다. “아빠랑 학교 가는 중입니다.”","A new greeting on Doyun’s machine. “Dad’s walking me to school.”")},
    {if:"@sunho",text:line("배순임 씨가 동생의 모자를 찾았다. 인수증에 ‘누나’라고 썼다.","Sunim picked up her brother’s cap. On the receipt she wrote “sister”.")},
    {if:"@baby",text:line("해진의료원에서 전화가 왔다. “아기 이름 지었어요. 정하나요.”","A call from Haejin Medical. “We named her Hana.”")},
    {if:"@kidHeard",text:line("제2방송실에서 처음으로 아이가 제 이름을 말한다.","For once the child on the PA gives his own name.")},
    {if:"@handnote",text:line("백선주가 내 메모를 유리 안쪽에 붙였다. 넷째 줄 옆에 작은 하트가 있다.","Baek taped my note inside the glass. A tiny heart by the fourth line.")}
  ]
};
