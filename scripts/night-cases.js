// Writes docs/night/CASES.md from the case data, so the design table can never drift from the game.
// Outcomes are played through the real engine after a full investigation, not copied by hand.
import {readFileSync,writeFileSync} from 'node:fs';
import {nights} from '../tests/night/helpers/nights.js';
import {investigate,compareAll,stamp,outcomes,endgame,playNight} from '../tests/night/helpers/players.js';
import {current,met,permitted,readings,seats,words} from '../src/night/engines/shift.js';
import {fresh,openNight,closeNight,nextDay} from '../src/night/engines/campaign.js';

const flat=x=>String(x??'—').replace(/\s*\n\s*/g,' / ').replaceAll('|','·');
const ko=v=>flat(Array.isArray(v)?v[0]:v);
const names={admit:'허가',deny:'불허',hold:'격리·인계',split:'분리'};
// How much a first-time officer is expected to need, for the design table only. The game never says.
const pace={A:'없음',B:'한두 개면 충분',C:'자세히 볼 사건',D:'핵심 사건'};
const states=Object.fromEntries(Object.entries(readings).map(([k,v])=>[k,v[0]]));
const devices=c=>Object.entries(c.bio).flatMap(([id,v])=>(Array.isArray(v)?v:[v]).filter(x=>x.state||x.body).map(x=>
  `${id==='finger'?'지문':'얼굴'} ${states[x.state||'ok']}${x.if?' ('+ko(list(x.if).join(', '))+')':''} — ${x.body?ko(Array.isArray(x.body[0])||typeof x.body[0]==='string'?x.body:x.body.at(-1).text):''}`));
const list=v=>v===undefined?[]:Array.isArray(v)?v:[v];
// `^id=mode` reads an earlier passenger, `@flag` an earlier night or case.
const conditions=c=>JSON.stringify(c,(k,v)=>typeof v==='function'?v.toString():v);
const reads=c=>[...new Set([...conditions(c).matchAll(/[@^]([a-zA-Z0-9]+)/g)].map(m=>m[1]))];
const sets=c=>[...new Set(JSON.stringify([c.sets||[],(c.acts||[]).map(a=>a.sets||[])]).match(/"flag":"(\w+)"/g)?.map(x=>x.slice(8,-1))||[])];
const setter=new Map(), order=new Map();
nights.forEach(n=>n.roster.forEach((c,i)=>{order.set(c.id,`${n.day}-${i+1}`);for(const f of sets(c))setter.set(f,[...(setter.get(f)||[]),c.id]);}));
const readers=new Map();
nights.forEach(n=>n.roster.forEach(c=>{for(const r of reads(c)){const from=setter.get(r)||(order.has(r)?[r]:[]);for(const f of from)if(f!==c.id)readers.set(f,new Set([...(readers.get(f)||[]),c.id]));}}));

let save=fresh(1), total=0;const out=[], perNight=[];
while(nextDay(save)<=7){
  const day=nextDay(save), night=nights[day-1];
  out.push(`## ${day}일차 — ${ko(night.title)}`,'');
  const [next]=playNight(save,s=>{
    const c=current(s), after=compareAll(investigate(s,{deed:()=>false})), best=endgame('split')(s);
    const results=[];
    for(const mode of ['admit','deny','hold','split']){
      if(!permitted(after,mode)||(mode==='split'&&seats(after).length<2))continue;
      for(const target of mode==='split'?seats(after):[undefined]){
        const y=stamp(after,mode,target);
        if(y.phase!=='after'){results.push(`${names[mode]}: 인용할 대조가 있어야 가능`);continue;}
        const r=y.result, note=[r.breach&&'침투',r.harm&&'피해',r.move&&'옆줄로 이동',r.cell&&'격리실 사용',r.transfer&&'인계선 사용',r.loose.length&&'짐이 따라 나감'].filter(Boolean).join(', ')||'문제 없음';
        results.push(`${names[mode]}${target?' '+target:''}: ${note}${c.after?' — '+ko(r.echo):''}`);
      }
    }
    const b=best.result, good=`${names[b.mode]}${b.target?' '+b.target:''}${best.files.filter(f=>(c.acts||[]).some(a=>a.id===f.id)).map(f=>' + '+ko(c.acts.find(a=>a.id===f.id).label)).join('')}`;
    const truth=ko(b.story);
    const routes=outcomes(s).filter(o=>!o.bad&&o.mode===b.mode&&(o.target??null)===b.target);
    const actions=(c.acts||[]).map(a=>{
      const used=routes.some(o=>o.chosen.includes(a.id));
      const required=used&&routes.every(o=>o.chosen.includes(a.id));
      return ko(a.label)+' ('+(required?'필요':used?'선택':'다른 경로')+')';
    });
    total++;
    out.push(`### ${order.get(c.id)} ${ko(c.name)} \`${c.id}\``,'',
      `- 진실: ${truth}`,
      `- 면담: ${pace[c.pace]}`,
      `- 묻지 않아도 보이는 것: ${ko(words(c.look,s))}`,
      `- 먼저 하는 말: ${ko(words(c.first,s))}`,
      `- 기본 질문의 답: ${c.questions.filter(q=>q.basic).map(q=>ko(words(q.body,s))).join(' · ')}`,
      ...(c.bio?[`- 지문·얼굴: ${devices(c).join(' / ')}`]:[]),
      `- 더 물을 수 있는 것: ${c.questions.filter(q=>!q.basic).map(q=>ko(words(q.title,s))+(q.needs?` (${ko(list(q.needs).join(', '))} 확인 후)`:'')).join(' / ')}`,
      `- 자료: ${(c.files||[]).map(f=>ko(f.title)).join(' / ')||'접수표·명단·영상'}`,
      ...(c.acts?.length?[`- 조치: ${actions.join(' / ')}`]:[]),
      `- 서로 맞대면 말이 바뀌는 기록: ${[...c.links,...(c.linksPlus||[])].map(l=>l.a+'×'+l.b).join(', ')}`,
      `- 피해 없는 처리의 예: ${good}`,
      ...results.map(x=>'  - '+x),
      `- 앞 사건의 영향: ${[...new Set(reads(c).flatMap(r=>setter.get(r)||(order.has(r)?[r]:[])))].filter(x=>x!==c.id).map(x=>order.get(x)+' '+x).join(', ')||'—'}`,
      `- 뒤 사건에 주는 영향: ${[...(readers.get(c.id)||[])].map(x=>order.get(x)+' '+x).join(', ')||'일지·전화·결말의 집계'}`,
      `- 그림·소리: ${typeof c.face==='string'?'인물 `'+c.face+'`':'원화 '+c.face}${c.view?.thing?', 물건 `'+c.view.thing+'`':''}`,'');
    return best;
  });
  save=next;perNight.push(`${day}일차 ${ko(night.title)} ${night.roster.length}건`);
}
const head=`# 사건표 — 결말 포함

\`node scripts/night-cases.js\`가 사건 자료에서 생성한다. 직접 고치지 않는다. 처분 결과는 2단계(야간근무) 난이도에서 조치 없이 모든 자료를 읽은 상태로 엔진을 돌린 값이다. 7일을 피해 없이 진행한 기록 위에서 계산하므로, 다른 선택을 하면 앞뒤 사건의 문장과 결과가 달라진다. 모든 문장은 한국어와 영어가 있고 \`content.unit.js\`와 \`campaign.unit.js\`가 검사한다.

아래 처분별 결과에는 추가 조치를 넣지 않았다. ‘피해 없는 처리의 예’는 조치를 포함한다. 조치의 필요·선택 여부는 그 예와 같은 처분·좌석, 이번 주 이력과 전화 응답에 한정한다. 침투·피해·옆줄 이동·동반 물건을 모두 피하는 모든 조합에 들어가면 ‘필요’, 일부에 들어가면 ‘선택’, 어디에도 없으면 ‘다른 경로’다. 선택 조치도 이후 서류와 대화, 결말에 영향을 줄 수 있다.

총 ${total}건 · ${perNight.join(' · ')}

`;
const text=head+out.join('\n');
if(process.argv.includes('--check')){
  if(readFileSync('docs/night/CASES.md','utf8')!==text){console.error('docs/night/CASES.md is stale: run node scripts/night-cases.js');process.exit(1);}
}else writeFileSync('docs/night/CASES.md',text);
