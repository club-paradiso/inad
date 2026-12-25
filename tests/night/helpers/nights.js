import {register} from '../../../src/night/engines/shift.js';
import morning from '../../../src/night/cases/morning.js';
export const nights=[];
for(let day=1;day<=7;day++)nights.push(register((await import(`../../../src/night/cases/night${day}.js`)).default));
Object.assign(nights[6],morning);   // the game fetches this while night 7 is being played
