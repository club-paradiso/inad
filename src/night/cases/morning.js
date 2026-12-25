// The morning after night 7: how the week ends, and what became of the people in it.
// Fetched while the last night is being played, so the night itself opens sooner.
import {line} from '../lines.js';
export default {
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
    {if:['!@harms','!@breachs'],text:line('분실물 창구에 당신 앞으로 종이봉투 하나가 왔다. 달걀 두 개가 아직 따뜻하다.','Someone left a bag for you at Lost Property. Both eggs are still warm.')},
    {if:'@breachs>2',text:line('아침 근무자들이 유리문에 얼굴을 비춘다. 하나같이 당신 모자를 쓰고 있다.','The morning crew look at their reflections. Every one of them is wearing your cap.')},
    {if:'@harms>5',text:line('유리 밑으로 민원 서류가 밀려온다. 맨 위에는 집에 보내 달라는 말만 여섯 번 적혀 있다.','A stack of petitions slips under the glass. The first reads “Let me go home” six times.')},
    {if:['@doyun>2','@seoDone'],text:line('05번 창구가 다시 열린다. 강도윤이 퇴근부 빈칸을 손으로 가린다. “이번엔 직접 쓰세요.”','Booth 05 opens again. Doyun guards the empty line in the book. “Sign it yourself this time.”')},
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
