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
