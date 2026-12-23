// The booth and the exit monitor are mutually exclusive. Move the decoded
// images themselves between them so WebKit never needs a second CSS load.
import {app} from './app.js';
import {cast} from './visuals.js';
import {dateOf,moment} from './parts.js';
function loadImage(file, className, previous) {
  if(previous?.naturalWidth)return {image:previous,loaded:Promise.resolve(true)};
  const image=new Image();
  image.alt='';
  image.draggable=false;
  image.className=className;
  image.decoding='async';
  const loaded=new Promise(resolve=>{
    image.onload=async()=>{
      try { await image.decode?.(); } catch { /* WebKit may already have decoded it. */ }
      resolve(image.naturalWidth>0);
    };
    image.onerror=()=>resolve(false);
  });
  // Firefox can keep a corrupt 200 response in its image cache. Give only
  // the failed image a fresh URL when the user reconnects.
  image.src='art/'+file+'.webp'+(previous?'?retry='+Date.now():'');
  return {image,loaded};
}
function prepare(previous){
  const gate=loadImage('gate','gate-image',previous?.gate);
  const walk=loadImage('walk','walk-image',previous?.walk);
  const assets={gate:gate.image,walk:walk.image,state:'pending'};
  assets.ready=Promise.all([gate.loaded,walk.loaded]).then(results=>{
    assets.state=results.every(Boolean)?'ready':'failed';
    return assets.state;
  });
  return assets;
}
let feed=prepare();

const stampTime=(c,frame,hits)=>dateOf(app.s).slice(2).replaceAll('.','·')+'   '+moment(c.time,hits?34+hits*2:32+Math.min(frame,3));
// `faces` are the people who will be seen walking; `loose` are things moving on their own.
export function camera(c,faces,frame=0,opened=false,hits=0,loose=[],still=false){
  return `<div class="monitor ${opened?'open':''}" data-state="pending">
    <div class="door"></div>
    ${faces.slice(0,3).map((f,i)=>`<i aria-hidden="true" class="walker step${frame}" data-face="${f}" ${c.view?.shadows?.includes(i)?'data-shade':''} style="--n:${i}" ${frame<3?'':'hidden'}>${typeof f==='string'?cast.look(f,'-walk'):''}</i>`).join('')}
    ${loose.map((id,i)=>`<i aria-hidden="true" class="thing thing-${id}" data-thing="${id}" style="--n:${i}" ${still?'':'hidden'}>${cast.thing(id)}</i>`).join('')}
    <b>● REC &nbsp; CH 06</b><time>${stampTime(c,frame,hits)}</time>
    <span class="feed-status" role="status"></span>
  </div>`;
}

// A missing image must not strand a committed inspection. Keep the textual
// log playable, and allow Replay to reconnect without reapplying the stamp.
export function connectCamera(el,english,{retry=false,onReady}={}){
  if(retry&&feed.state==='failed')feed=prepare(feed);
  const assets=feed;
  const label=el.querySelector('.feed-status');
  let settled=false;
  function finish(state){
    if(settled||!el.isConnected)return;
    settled=true;
    clearTimeout(timeout);
    el.dataset.state=state;
    if(state==='ready'){
      el.prepend(assets.gate);
      const walker=[...el.querySelectorAll('.walker')].find(w=>/^\d$/.test(w.dataset.face));
      if(walker){
        const face=Number(walker.dataset.face);
        assets.walk.style.left=-(face%3)*100+'%';
        assets.walk.style.top=face<3?'0':'-100%';
        walker.append(assets.walk);
      }
      label.textContent='';
    }else{
      label.textContent=english?'Video unavailable · sensor log active':'영상 수신 지연 · 센서 기록 중';
    }
    onReady?.();
  }
  const timeout=setTimeout(()=>finish('failed'),3000);
  if(assets.state==='pending'){
    label.textContent=english?'Connecting to camera…':'영상 연결 중…';
    assets.ready.then(finish);
  }else finish(assets.state);
}

export function setFrame(el,c,frame,hits){
  for(const walker of el.querySelectorAll('.walker')){
    walker.hidden=frame>=3;
    walker.className='walker step'+Math.min(frame,3);
  }
  for(const item of el.querySelectorAll('.thing')){
    item.hidden=frame<3||frame>5;
    item.className='thing thing-'+item.dataset.thing+' step'+Math.max(0,frame-3);
  }
  el.classList.toggle('open',frame===2||(frame>=3&&frame<6&&hits>0&&(frame===3||!!el.querySelector('.thing'))));
  el.querySelector('time').textContent=stampTime(c,frame,hits);
}
