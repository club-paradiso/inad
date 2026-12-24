// A tiny condition language shared by questions, records, deeds, endings and text variants.
// Everything a case can react to is a token, so a checker can prove that each reference exists.
//   seat            evidence with this id has been seen (answer, record, deed or call)
//   paper+live2     this comparison has been made
//   @@flag          flag at the start of the night, before any local actions
//   @flag  @doyun>1 a campaign or shift flag; numbers can be compared
//   =admit          the ruling of the case being closed
//   >27B            this row went through the gate
//   +harm +breach   the result carries this tag
//   finger  shot2   a device has read this passenger, or read them again
//   ~ask  ~ink      a question has been asked; the ink pad is open
//   ~quiet          nobody has been asked anything tonight
//   ~expert         the third difficulty. Only devices may read this, never the truth of a case
//   ^red=split      an earlier passenger got this ruling; also ^red>27A (row passed),
//                   ^red?sales (that record was really inspected), ^red+harm, ^red (was met at all)
//   !x   a|b   [a,b]  not, or, and
export const linkKey=(a,b)=>[a,b].sort().join('+');

export function flagValue(s,name){
  return s.flags?.[name] ?? s.carry?.flags?.[name];
}
// Finished passengers from this night and from earlier ones, by case id.
export const pastOf=(s,id)=>s.history?.find(r=>r.id===id)||s.carry?.past?.[id];
function past(token,s){
  const [,id,op,value]=/^([\w-]+)([=>?+])?(.*)$/.exec(token)||[];
  const r=pastOf(s,id);
  if(!r||!op)return !!r;
  if(op==='=')return r.mode===value;
  if(op==='>')return r.left.includes(value);
  if(op==='?')return r.saw?r.saw.includes(value):r.notes.some(n=>n.id===value);
  return !!r[value];
}
const moments={ask:s=>s.answers.length>0,ink:s=>!!s.inked,
  quiet:s=>!s.answers.length&&!s.history.some(r=>r.asked?.length),expert:s=>s.level===2};
function atom(token,s,r){
  if(token[0]==='!')return !atom(token.slice(1),s,r);
  if(token.startsWith('@@'))return !!s.carry?.flags?.[token.slice(2)];
  if(token[0]==='@'){
    const [name,limit]=token.slice(1).split('>');
    const value=flagValue(s,name);
    return limit===undefined?!!value:Number(value||0)>Number(limit);
  }
  if(token[0]==='^')return past(token.slice(1),s);
  if(token[0]==='~')return !!moments[token.slice(1)]?.(s);
  if(token[0]==='=')return r?.mode===token.slice(1);
  if(token[0]==='>')return !!r?.left?.includes(token.slice(1));
  if(['+cell','+transfer','+escaped','+harm'].includes(token))return !!r?.[token.slice(1)];
  if(token==='+breach')return !!r?.breach;
  if(token.includes('+'))return s.links.includes(linkKey(...token.split('+')));
  return token==='first'||((token==='paper'||token==='pass')&&s.scanned)||s.reads?.some(r=>r.id===token)||s.answers.includes(token)||s.files.some(f=>f.id===token);
}
export function met(cond,s,r){
  if(!cond||!cond.length)return true;
  if(Array.isArray(cond))return cond.every(c=>met(c,s,r));
  return cond.split('|').some(t=>atom(t.trim(),s,r));
}
// Text is a [ko, en] pair, a function of the shift, or a list of {if, text} variants (first match wins).
export function words(value,s,r){
  if(typeof value==='function')return value(s,r);
  if(Array.isArray(value)&&value[0]&&typeof value[0]==='object'){
    return words(value.find(v=>met(v.if,s,r))?.text,s,r);
  }
  return value;
}
// Every token mentioned by a condition. Used by the definition checker.
export function tokens(cond){
  if(!cond||!cond.length)return [];
  if(Array.isArray(cond))return cond.flatMap(tokens);
  return cond.split('|').map(t=>t.trim().replace(/^!/,''));
}
