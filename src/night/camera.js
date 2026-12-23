// The booth and the exit monitor are mutually exclusive. Move the decoded
// images themselves between them so WebKit never needs a second CSS load.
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

export function camera(c,person,frame=0,opened=false,hits=0){
  return `<div class="monitor ${opened?'open':''}" data-face="${c.face}" data-state="pending">
    <div class="door"></div>
    <i aria-hidden="true" class="walker step${frame}" ${person?'':'hidden'}></i>
    <b>● REC &nbsp; CH 06</b><time>08·11·10 &nbsp; ${c.time}:${hits===2?38:hits===1?36:32+frame}</time>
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
      const face=Number(el.dataset.face);
      assets.walk.style.left=-(face%3)*100+'%';
      assets.walk.style.top=face<3?'0':'-100%';
      el.prepend(assets.gate);
      el.querySelector('.walker').append(assets.walk);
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

export function setFrame(el,c,visible,frame,hits){
  const walker=el.querySelector('.walker');
  walker.hidden=!visible||frame>=3;
  walker.className='walker step'+frame;
  el.classList.toggle('open',frame===2||(frame===3&&hits>0));
  el.querySelector('time').textContent='08·11·10   '+c.time+':'+(hits===2?38:hits===1?36:32+frame);
}
