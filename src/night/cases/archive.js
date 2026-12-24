// The record room: names given to things only after they have been met. Loaded when the page opens.
import {line} from '../lines.js';
export default {
  // Titles as they stand in night 7; a unit test keeps the two in step so this page stays small.
  endings:[
    {id:'first',title:line('첫차','First bus')},
    {id:'shift',title:line('교대 완료','Relieved')},
    {id:'baggage',title:line('주인 없는 짐','Unclaimed baggage')},
    {id:'inside',title:line('안쪽에서 울린 벨','A call from inside')},
    {id:'booth',title:line('06번 창구','Booth 06')},
    {id:'second',title:line('두 번째 퇴근','The second to leave')}
  ],
  beings:[
    {name:line('빈자리 동반자','The empty-seat companion'),cases:['red','sealed'],
      note:line('접수가 끝난 명단에 스스로 이름을 올린다. 혼자서는 문을 못 지나가고, 허가 도장 하나로 모두가 나가는 규칙을 빌린다. 막으면 옆줄에 붙는다. 그 행만 남겨야 한다.','It writes itself onto a finished list. It can’t pass alone, so it borrows the rule that one stamp opens the gate for everyone. Turn it away and it joins the next line. Leave only its row behind.')},
    {name:line('귀환자','The returnee'),cases:['returnee','operator'],
      note:line('자기가 죽은 줄 모르거나, 알면서도 볼일이 남아 있다. 사람을 해치지 않는다. 약속한 곳까지 데려다주는 사람이 필요할 뿐이다.','They don’t know they are dead, or they know and still have something to finish. They mean no harm. They only need someone to take them where they promised to be.')},
    {name:line('마중객','The one who waits'),cases:['greeter','greeter2'],
      note:line('도착한 적 없는 사람을 기다린다. 이름표에 적힌 이름은 늘 오늘 탑승한 사람이다. 누가 응답하면 그 사람을 데려간다.','Waits for someone who never arrived. The name on the board always belongs to a passenger on tonight’s flight. If someone answers, it takes them.')},
    {name:line('지연 도착자','The delayed'),cases:['late','manifest','nineteen'],
      note:line('사라진 스무 분에 갇힌 사람들. 시계가 02:08을 가리키면 줄에 선다. 이름을 전부 부르고 도착을 적어 주면 비로소 도착한다.','People caught in twenty missing minutes. They join the line when the clock reads 02:08. Call every name and write down the arrival, and at last they arrive.')},
    {name:line('방송실의 아이','The child in the PA room'),cases:['mother','child'],
      note:line('꺼진 방송실에서 이름을 부른다. 놀리는 게 아니다. 아무도 자기를 찾는 방송을 끝까지 해 주지 않았기 때문이다.','Calls names from a PA room that has no power. It isn’t teasing. No one ever finished the announcement that was looking for it.')},
    {name:line('퇴근하지 못한 심사관','The officer who never clocked out'),cases:['seomungi','seo'],
      note:line('다섯 해 전 마지막 도장을 찍고 이름을 쓰지 못했다. 교대자가 이름을 불러 주고 퇴근부를 채워야 자리에서 일어난다.','He pressed his last stamp five years ago and never signed out. He can stand up only when his relief says his name and fills in the sheet.')},
    {name:line('모방체','The mimic'),cases:['copy','courier','double05'],
      note:line('먼저 들은 말을 따라 한다. 말은 정확한데 시간이 틀린다. 아직 하지 않은 말을 이미 들은 것처럼 한다.','It repeats what it has heard. The words are right and the time is wrong. It answers things no one has said yet.')},
    {name:line('수하물 기생체','The luggage parasite'),cases:['grip'],
      note:line('가방 안이 아니라 가방인 척한다. 무게가 숨 쉬듯 바뀌고, 붙어 있는 손을 놓지 않는다. 봉인하고 저울 위에 두면 움직이지 못한다.','It isn’t in the bag. It is pretending to be one. Its weight rises and falls like breath, and it won’t let go of a hand. Sealed on a scale, it can’t move.')},
    {name:line('탈피체','The moulted'),cases:['molt'],
      note:line('남의 사진과 이름을 껍질처럼 입는다. 벗은 껍질이 창구 근처에 남는다. 어제의 얼굴이 오늘 다른 이름으로 온다.','It wears a photo and a name like a skin, and leaves the old one near the booth. Yesterday’s face comes back with a different name.')},
    {name:line('군체','The colony'),cases:['choir'],
      note:line('여럿으로 보이지만 숨이 하나다. 서로 떼어 놓으면 같은 말을 같은 순간에 한다. 숫자가 많다고 다 군체는 아니다.','It looks like several people with one breath. Kept apart, they say the same word at the same instant. Not every group is one.')},
    {name:line('반사면 포식자','The one in the reflection'),cases:['mirror'],
      note:line('유리와 물 고인 바닥에 먼저 나타난다. 본인보다 반 박자 늦다. 반사면을 가리면 나올 길이 없다.','It shows up first in glass and standing water, half a beat behind the person. Cover the surface and it has no way out.')},
    {name:line('인영 복제체','The stamped double'),cases:['auditor','seal','self'],
      note:line('찍힌 도장에서 태어난다. 도장의 흠집까지 닮지만 무엇을 물었는지는 모른다. 묻지 않은 질문을 물었다고 한다.','Born from a stamp impression. It has every nick of your seal and no idea what you asked. It claims questions you never put to anyone.')}
  ]
};
