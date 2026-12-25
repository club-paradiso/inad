// Dialog contents: briefing, settings, warnings. The controller opens and closes them.
import {app,t,tr,num,week,levels,fears} from './app.js';
import {btn} from './parts.js';
import {icon} from './visuals.js';
import {line} from '../lines.js';
import {nightOf} from '../engines/shift.js';

const rules=[
  line('여권을 판독하면 지문과 얼굴이 함께 등록됩니다. 질문은 필요할 때만 하세요. 입국 도장은 현재 승인 명단 전원에게 문을 엽니다. 찍기 직전 인원과 좌석을 확인하세요.',
    'Reading the passport also registers a print and a face. Ask only when you need to. Your stamp opens the gate for everyone on the current list. Check the seats and count before stamping.'),
  line('최초 접수표는 바뀌지 않습니다. 지문이나 얼굴이 잘못 읽히는 일은 흔합니다. 그것만으로 정하지 말고 다른 기록과 대조하세요.',
    'The paper slip never changes. Prints and photos misread all the time. Don’t decide on one alone; set it beside another record.'),
  line('빈 좌석에 붙는 것은 불허하면 다른 줄로 옮겨갑니다. 접수 후 이름이 늘었다면 출발지 원장과 대조하세요. 분리한 행만 국경 밖에 남고 나머지는 모두 통과합니다.',
    'A stowaway denied entry can move to another line. Check additions against departure sales. Separating a row keeps it out and admits ALL other rows.'),
  line('격리실은 한 자리입니다. 인계 전까지 승객과 동반인 모두 대기합니다. 사망 기록이 보이면 당사자에게 알리지 말고 인계하세요. 만실이면 사망 기록과 옛 표를 확인해 야간 인계선을 여세요.',
    'There is one holding room. Referral detains the whole party. Refer deceased travelers discreetly. If full, the death record and the old ticket open the night escort.'),
  line('사람을 대신해 타는 것은 이 창구에서 실제로 오간 말과 지문을 따라 합니다. 시간을 맞춰 보고 사칭자는 불허하세요. 단순한 착오에는 설명할 기회를 주세요.',
    'An impostor in a stolen seat copies words and prints left at this booth. Check the times. Deny impostors. Give genuine travelers a chance to explain discrepancies.')
];
export function guide(){
  const later=week()&&app.s.day>1, night=week()?nightOf(app.s):null;
  // From the second night the briefing starts with tonight's notes. The standing rules stay below.
  const list=[...(night?.memo||[]),...(later?[line(
    '등록 후 전화로 관제실에 대조할 자료를 문의할 수 있습니다. 심야에는 횟수가 제한됩니다. 구조와 인계는 조회 횟수를 쓰지 않습니다.',
    'After registration, ask control which files to compare. Expert limits these tips. Rescue and handover never spend them.'),rules[0],rules[1]]:rules)];
  return [t('야간 인계 메모','Night briefing'),`<div class="manual"><small>HJX &nbsp; / &nbsp; 06 &nbsp; · &nbsp; ${night?night.date:'2008.11.10'}</small>${list.map((r,i)=>`<p><b>${num(i+1)}</b>${tr(r)}</p>`).join('')}</div>`,'paper-dialog'];
}
export const saveWarning=()=>t('기존 저장을 읽을 수 없거나 다른 창에서 진행 중입니다. 저장을 보호하려고 이 탭에서만 진행합니다. 새로 고침하면 이번 진행은 사라집니다.','Save unavailable, incompatible or changed in another tab. This run stays in memory only. Reloading will discard it.');
const onoff=v=>`<b>${v?'ON':'OFF'}</b>`;
const picker=(cmd,items,now,label)=>`<fieldset><legend>${label}</legend><div class="pick3">${items.map((x,i)=>btn(cmd+':'+i,tr(x.name),'',`aria-pressed="${i===now}"`)).join('')}</div><p>${tr(items[now].note)}</p></fieldset>`;
export function options(){
  const inShort=app.s&&!week()&&app.screen!=='start';
  const level=app.level(), running=week()&&!app.s.trial&&app.screen==='desk'&&app.s.level!==level;
  return [t('설정','Settings'),`<div class="options">
    ${inShort?'':picker('level',levels,level,t('난이도','Difficulty'))+(running?`<p class="soon">${t('다음 승객부터 바뀐다. 이미 끝낸 심사는 그대로 둔다.','Changes from the next passenger. Finished inspections stay as they are.')}</p>`:'')}
    ${picker('fear',fears,app.fear,t('공포 연출','Atmosphere'))}
    ${btn('lang',`Language / 언어 <b>${t('한국어','English')} ⇄</b>`)}
    ${btn('audio',t('소리','Sound')+onoff(app.sound))}
    ${btn('volume',t('음량','Volume')+`<b>${'▮'.repeat(app.volume)}${'▯'.repeat(4-app.volume)}</b>`,'',`aria-label="${t('음량','Volume')} ${app.volume}/4"`)}
    ${btn('captions',t('소리 자막','Sound captions')+onoff(app.captions))}
    ${btn('motion',t('동작 줄이기','Reduce motion')+onoff(app.reduced))}
    ${btn('contrast',t('고대비','High contrast')+onoff(app.contrast))}
    ${btn('large',t('큰 글자','Large text')+onoff(app.large))}
    ${app.screen!=='start'?btn('home',t('제목 화면','Title screen')+icon('arrow')):''}
    <p>${app.blocked()?saveWarning():t('이 브라우저에 자동 저장됩니다. 심사 중에 다시 열면 확인한 자료와 결정이 남습니다. 연습은 저장하지 않습니다.','Auto-saves records and decisions in this browser. Practice does not affect your shift.')}</p>
    <small>INAD &nbsp; / &nbsp; NIGHT SHIFT</small></div>`];
}
export const ask=(title,body,yes,label)=>[title,`${body.map(x=>`<p>${x}</p>`).join('')}
  <div class="row">${btn('close',t('취소','Cancel'),'ghost')}${btn(yes,label,'gold')}</div>`];
export const askReset=()=>ask(t('새 근무','New shift'),[t('현재 근무와 일지를 덮어쓰고 처음부터 시작할까요?','Replace this shift and its journal and start over?')],'fresh',t('처음부터','Restart'));
