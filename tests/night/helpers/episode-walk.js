// Walks every ruling of the original six-passenger episode through the public engine API and
// folds it into digests. `rulings` holds what every stamp led to and was recorded from commit 41da275,
// when a question was still required. `digest` also holds every line of text.
import {createHash} from 'node:crypto';

export function episodeDigest(engine,roster,silent=false) {
  const {initial,act,current,evidence,questions,availableFiles,permitted,ending,seats,exchange,replay}=engine;
  const hash=createHash('sha256'), fates=createHash('sha256');
  const totals={runs:0,safe:0,cost:0,inside:0};
  const pick=r=>[r.id,r.mode,r.target,r.proof,r.cell,r.transfer,!!r.extra,r.breach,r.harm,!!r.move,!!r.escaped,r.exits,r.visible];
  function open(s) {
    let a=act(s,'scan');
    if(silent)for(const id of ['finger','shot'])a=act(a,'enroll',{id});
    else a=act(a,'talk',{id:questions(a)[0].id});
    for(const f of availableFiles(a))a=act(a,'look',{id:f.id});
    if(!silent&&current(a).id==='returnee')a=act(a,'talk',{id:'old'});
    return act(a,'pair',{id:'first',b:'paper'});
  }
  (function walk(s) {
    if(s.phase==='end') {
      totals.runs++;totals[ending(s)]++;
      for(const h of [hash,fates])h.update(JSON.stringify(s.history.map(pick))+ending(s));
      return;
    }
    const a=open(s),c=current(a);
    hash.update(JSON.stringify([c.id,seats(a),evidence(a).map(n=>[n.id,n.title,n.body]),questions(a).map(q=>q.id),
      c.links.map(l=>exchange(a,l.a,l.b)),['admit','deny','hold','split'].map(m=>!!permitted(a,m))]));
    const next=['admit','deny','hold'].filter(m=>permitted(a,m)).map(m=>act(a,'stamp',{mode:m}));
    for(const seat of seats(a))next.push(act(a,'stamp',{mode:'split',target:seat,proof:'first+paper'}));
    for(const r of next)walk(act(r,'next'));
  })(initial());
  // A stored event stream from the released build must rebuild the same shift.
  let s=initial();
  for(const c of roster) {s=open(s);s=act(act(s,'stamp',{mode:c.id==='returnee'?'hold':'admit'}),'next');}
  hash.update(JSON.stringify(s.events));
  hash.update(String(replay(JSON.parse(JSON.stringify(s.events))).history.length));
  return {digest:hash.digest('hex'),rulings:fates.digest('hex'),totals};
}
