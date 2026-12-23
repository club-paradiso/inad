// One guarded localStorage slot. A record that cannot be read, belongs to a newer version or was
// changed by another tab is never overwritten: the game goes on in memory and says so.
import {readSlot,storeSet,parseJSON} from '../../js/services/storage.js';
export function slot(key,decode){
  let raw=readSlot(key);
  const value=decode(parseJSON(raw));
  const self={key,value,blocked:raw!==null&&!value,
    write(next,encode=x=>x){
      self.value=next;
      if(self.blocked||readSlot(key)!==raw){self.blocked=true;return false;}
      const json=JSON.stringify(encode(next));
      if(storeSet(key,json))raw=json;else self.blocked=true;
      return !self.blocked;
    }};
  return self;
}
// A copy kept aside before something is replaced on purpose.
export const keepCopy=(key,value)=>storeSet(key,JSON.stringify(value));
export const readCopy=key=>parseJSON(readSlot(key));
