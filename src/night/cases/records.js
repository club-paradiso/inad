// Reads the player's own finished shifts. Nothing here invents a ruling or a question:
// every line comes from what was stamped and what was actually asked.
import {line} from '../lines.js';
export const rulingName={admit:line('허가','Admitted'),deny:line('불허','Denied'),hold:line('격리·인계','Referred'),split:line('분리','Separated')};
export const records=s=>Object.entries(s.carry?.past||{}).map(([id,r])=>({id,...r}))
  .sort((a,b)=>a.day-b.day||a.at-b.at);
export const seed=s=>records(s).reduce((n,r)=>(n*31+r.mode.length*7+r.left.length*3+r.saw.length)>>>0,7);
// Spread the picks over the whole week, always the same ones for the same history.
export function pick(s,count,test=()=>true) {
  const all=records(s).filter(test), n=seed(s), step=all.length/count;
  if(all.length<=count)return all;
  return Array.from({length:count},(_,i)=>all[Math.min(all.length-1,Math.floor(i*step)+n%Math.max(1,Math.floor(step)))]);
}
export const label=r=>line(r.day+'일차 '+r.name[0],'Night '+r.day+', '+r.name[1]);
export const table=rows=>line(rows.map(([a,b])=>a[0]+' | '+b[0]).join('\n'),rows.map(([a,b])=>a[1]+' | '+b[1]).join('\n'));
export const ask=q=>line('“'+q[0]+'”','“'+q[1]+'”');
