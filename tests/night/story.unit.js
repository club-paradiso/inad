import test from 'node:test';
import assert from 'node:assert/strict';
import {nights} from './helpers/nights.js';
import {playNight,endgame} from './helpers/players.js';
import {words} from '../../src/night/engines/shift.js';
import {fresh,closeNight,depart,openNight,rewind,readable,finale,coda,carryInto} from '../../src/night/engines/campaign.js';

test('all eight journeys home survive reload and change the story without changing inspection results',()=>{
  const openings=new Set();
  let baseline;
  for(let route=0;route<8;route++){
    let save=fresh(0), s, branch=0;
    const seen=[];
    for(const n of nights){
      [,s]=playNight(save,endgame('split'));
      save=closeNight(save,s,true);
      if(!n.fork)continue;
      assert.equal(save.pending,n.day);
      const loaded=readable(JSON.parse(JSON.stringify(save)));
      assert.equal(loaded.pending,n.day);
      const wait=Boolean(route&(1<<branch++));
      save=depart(loaded,wait);
      assert.equal(save.pending,0);
      assert.equal(depart(save,!wait),save);
      assert.equal(save.nights.at(-1).stayed,wait);
      const key='wait'+n.day;
      assert.equal(!!carryInto(save,n.day+1).flags[key],wait);
      assert.equal(carryInto(rewind(save,n.day),n.day+1).flags[key],undefined);
      seen.push(words(nights[n.day].openMore,openNight(save))[0]);
    }
    assert.equal(branch,3);
    openings.add(seen.join('/'));
    assert.equal(finale(s).id,'shift');
    assert.equal(coda(s).some(l=>l[0].includes('약속 지킴')),!!(route&4));
    const judgments=save.nights.map(n=>n.out.past);
    baseline??=judgments;
    assert.deepEqual(judgments,baseline);
  }
  assert.equal(openings.size,8);
});
