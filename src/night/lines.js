// Bilingual building blocks shared by every night. Text is [ko, en], a list of variants, or a function.
export const line = (ko, en) => [ko,en];
// Without a translation the text is already bilingual: a list of variants or a function.
const said = (ko, en) => en===undefined?ko:line(ko,en);
export const q = (id, ko, en, reply, translation, needs='', pose=false) =>
  ({ id, title:line(ko,en), body:said(reply,translation), needs, pose });
export const doc = (id, ko, en, body, translation, more) =>
  ({id,title:line(ko,en),body:said(body,translation),...more});
export const match = (a,b,ko,en) => ({a,b,body:said(ko,en)});
// Campaign vocabulary. `when` builds a text variant, `deed` an action that leaves a record.
export const when = (cond,ko,en) => ({if:cond,text:line(ko,en)});
export const deed = (id,ko,en,title,titleEn,body,bodyEn,more={}) =>
  ({id,label:line(ko,en),title:line(title,titleEn),body:said(body,bodyEn),...more});

// Everyday questions, the same for everyone. People who work here get their own wording.
const everyday=[['purpose','방문 목적이 무엇인가요?','What is the purpose of your visit?'],
  ['stay','며칠 머무실 예정인가요?','How long will you be staying?'],
  ['lodging','어디에서 머무시나요?','Where will you be staying?']];
const onDuty=[['purpose','무슨 일로 오셨나요?','What are you here for?'],
  ['stay','얼마나 걸리나요?','How long will it take?'],
  ['lodging','어디로 가시나요?','Where are you headed?']];
// Joins a case to its desk entry: what can be seen without asking (`look`, `first`, `bio`) and the
// three everyday answers. An answer may take over an older question of the same meaning with `as`.
export const as = (id, ...body) => ({as:id,body:body.length>1?body:body[0]});
export const sit = (roster, desk) => roster.map(c=>{
  const {basic=[],staff,...seen}=desk[c.id];
  const asked=basic.map((a,i)=>{
    const [id,ko,en]=(staff?onDuty:everyday)[i];
    return a&&{id:a.as||id,title:line(ko,en),body:a.as?a.body:a,needs:'',basic:true};
  }).filter(Boolean);
  return {...c,...seen,links:[...c.links,...(seen.links||[])],questions:[...asked,...c.questions.filter(x=>!asked.some(b=>b.id===x.id))]};
});
