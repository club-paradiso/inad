// The first night as part of the week: everything around the six inspections. The cases themselves
// live in cases.js and are shared with the short episode.
import {line,when} from '../lines.js';
import {firstNight} from '../cases.js';
const [father,clerk,red,returnee,family,copy]=firstNight.roster;
const amend=(c,changes)=>({...c,files:c.files.map(f=>({...f,...changes[f.id]}))});
const roster=[
  {...amend(father,{sales:{body:line(
    '예약 번호 | M5J20\n개인 좌석 | 11C 오명수\n같은 예약 | 18F 오유진 · 각자 발권\n발권 | 23:10',
    'Booking | M5J20\nIndividual seat | 11C Oh Myeongsu\nSame booking | 18F Oh Yujin · separate ticket\nIssued | 23:10')}}),
    slip:line('예약 번호 | M5J20\n개인 좌석 | 11C 오명수\n동반 | 0명\n접수 | 01:17',
      'Booking | M5J20\nIndividual seat | 11C Oh Myeongsu\nParty | 0\nIntake | 01:17'),
    example:line('최초 접수표와 판매 원장에서 예약 번호와 개인 좌석을 대조하세요.','Compare the booking and individual seat on the intake slip and departure ledger.')},
  amend(clerk,{guest:{body:line('호텔 회신 | 01:24 · 503호\n예약 담당 | 해림냉동 정은경\n실제 투숙 | 문태석','Hotel reply | 01:24 · Room 503\nBooked by | Jeong Eungyeong, Haerim Cold Storage\nStaying | Moon Taeseok')}}),
  red,
  amend(returnee,{civil:{jumpTo:'old',jump:line('옛 표에 대해 물어볼 수 있습니다.','You can ask about the old ticket.')}}),
  {...family,trace:line('인쇄 흔적 · 01:42 불허 접수 06-03','Print trace · 01:42 denied slip 06-03')},
  amend(copy,{tape:{body:line('03:17 · 반복 구간 01:29 / 01:42\n출처 | 창구 녹음 · 04D 문태석 / 27A 한소라','03:17 · repeated segments 01:29 / 01:42\nSource | Booth audio · 04D Moon Taeseok / 27A Han Sora'),analysis:copy.files.find(f=>f.id==='tape').body}})
];
export default {
  ...firstNight,shortRoster:firstNight.roster,roster,
  open:line("일요일까지만 야간을 맡기로 했다. 첫 출근인데 내 서랍에 벌써 통근버스 승차권이 두 장 들어 있다. 둘 다 06번.","I agreed to cover nights until Sunday. First shift, and there are already two shuttle tickets in my drawer. Both for booth 06."),
  openMore:line("옆 창구 강도윤 씨가 한 장을 빼 가려다 말았다. “아침에 기사님이 물어보면 그냥 혼자라고 하세요.”","Doyun from next door reaches for one, then draws his hand back. “If the driver asks in the morning, just say you’re on your own.”"),
  memo:[
    line('명단에 있는 사람 수와 창구 앞에 선 사람 수를 비교할 것.','Compare the number on the list with the number standing in front of you.'),
    line('허가 도장은 명단에 있는 모두에게 문을 열어 준다.','An admission stamp opens the gate for everyone on the list.'),
    line('격리실은 한 자리뿐이다.','The holding room has one place.')],
  calls:[{id:'doyun1',at:3,title:line('내선 05 · 강도윤','Ext. 05 · Kang Doyun'),
    body:line('05번 강도윤입니다. 옆 창구요. 오늘은 방송이 한 명씩 더 부릅니다. 명단부터 열어 보시는 게 좋습니다. 확인.','Kang Doyun, booth 05. Next to you. The PA calls one extra tonight. Best to open the list first. Confirm.'),
    choices:[
      {id:'why',title:line('왜 한 명씩 더 부르죠?','Why does it call one extra?'),reply:line("작년 오늘도 그랬어요. 저기, 혹시 제 이름 부르면 받지 마세요. 확인.","Same date last year. If you hear my name, don’t answer. Confirm."),sets:[{flag:'askedTen'}]},
      {id:'coffee',title:line('커피 남는 거 있어요?','Got any spare coffee?'),reply:line('두 봉 남았습니다. 저는 한 잔에 두 봉 넣습니다. …그럼 한 봉씩 하시죠. 확인.','Two sticks left. I use two per cup. …One each, then. Confirm.'),sets:[{add:['doyun',1]}]},
      {id:'busy',title:line('나중에 얘기합시다.','Let’s talk later.'),reply:line("네. 그럼 이따 차에서 뵙죠. 확인.","Right. See you on the bus. Confirm."),sets:[]}]}],
  fork:[line("“저 혼자예요.”","“Just me.”"),line("“잠깐만 기다려 주세요.”","“Could you wait a minute?”")],
  close:[
    when('@inside27','02:08에 빈 차 뒷좌석 안전벨트가 채워졌다고 택시 회사에서 전화가 왔다.','A taxi company calls. At 2:08 the back seat belt fastened in an empty cab.'),
    when('@late27','복도 끝에서 “제 여권은요?” 하고 묻는 소리가 났다. 가 보니 의자만 돌아앉아 있었다.','From the end of the hall: “What about my passport?” When you got there, one chair was facing the wrong way.'),
    when('@held27','격리실 문을 여니 의자가 비어 있다. 앉은 자국은 두 개다.','The holding room chair is empty in the morning. The seat has been warmed twice.'),
    when('',"밖에서 누가 내 창구를 두드렸다. 도윤 씨가 먼저 대답했다. “오늘은 제가 같이 퇴근할게요.” 그러고는 나 혼자 버스에 태웠다.","Someone knocked on my window. Doyun answered for me. “I’ll take the bus with you today.” He put me on it alone.")],
  closeMore:line("버스에 올라 표를 두 장 다 냈다. 기사님이 한 장을 돌려주며 거울로 뒷자리를 훑는다. “06번, 두 분 다 타셨어요?”","I hand over both tickets. The driver gives one back and checks the mirror. “Both of you from booth 06 aboard?”")
};
