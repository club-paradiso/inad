import {firstNight} from '../../../src/night/cases.js';
import {register} from '../../../src/night/engines/shift.js';
export const nights=[firstNight];
for(let day=2;day<=7;day++)nights.push(register((await import(`../../../src/night/cases/night${day}.js`)).default));
