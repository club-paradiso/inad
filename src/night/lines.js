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
