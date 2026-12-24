import {register} from '../../../src/night/engines/shift.js';
export const nights=[];
for(let day=1;day<=7;day++)nights.push(register((await import(`../../../src/night/cases/night${day}.js`)).default));
