// What happens to a row on the clearance list, by the kind of thing standing behind it.
// Three fates: it goes OUT through the gate, it is turned back (STAY), or it is HELD.
//   breach  something that must not enter did            harm  a person who needed help was failed
//   slip    it was turned away together with its host and looks for the next one
export const roles={
  human:{out:[],stay:['harm'],held:['harm']},
  guest:{out:['harm'],stay:['harm'],held:[]},          // a person who needs escort, not a stamp
  ready:{out:[],stay:['harm'],held:[]},                // help is waiting on either side of the gate
  threat:{out:['breach'],stay:[],held:[]},
  cling:{out:['breach'],stay:['slip'],held:[],split:[]},
  spirit:{out:['breach','harm'],stay:['harm'],held:[]},
  shade:{out:['breach'],stay:[],held:[]},              // unfinished, but not hostile
  self:{out:[],stay:[],held:[]},
  paper:{out:[],stay:[],held:[]}                       // an entry with nobody behind it
};
export function fate(row,mode,target){
  if(mode==='hold')return 'held';
  if(mode==='admit')return 'out';
  if(mode==='split')return row.seat===target?'split':'out';
  return 'stay';
}
export function tagsFor(row,where){
  const rule=roles[row.role];
  return rule[where]||rule.stay;
}
