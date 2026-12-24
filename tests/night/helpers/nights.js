import {firstNight} from '../../../src/night/cases.js';
import extras from '../../../src/night/cases/night1.js';
import {register} from '../../../src/night/engines/shift.js';
export const nights=[register({...firstNight,...extras})];
for(let day=2;day<=7;day++)nights.push(register((await import(`../../../src/night/cases/night${day}.js`)).default));
