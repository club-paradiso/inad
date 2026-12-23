// Later nights, and the screens only the week uses, arrive as separate hashed files.
// The build replaces NIGHT_FILES with their names.
import {register,known,nightOf} from '../engines/shift.js';
/* global NIGHT_FILES */
const path=name=>typeof NIGHT_FILES==='undefined'?(name==='week'?'../ui/':'../cases/')+name+'.js':NIGHT_FILES[name];
const waiting=new Map();
let tries=0;
// A failed module stays failed in some browsers, so a retry asks for a fresh address.
export function part(name){
  if(!waiting.has(name))waiting.set(name,import(path(name)+(tries?'?retry='+tries:'')).then(m=>m.default)
    .catch(()=>{waiting.delete(name);tries++;return null;}));
  return waiting.get(name);
}
const here=new Set();
export const ready=day=>here.has(day);
export async function bring(day){
  if(here.has(day))return true;
  const night=await part('night'+day);
  if(!night)return false;
  if(!here.has(day))register(known(day)?{...nightOf({day}),...night}:night);
  here.add(day);
  return true;
}
