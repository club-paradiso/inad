// Live synthesis uses the audio clock. No microphones, streamed files or OS voices.
let ctx, bus, air, enabled=true, level=.65, bed=.34;
let ambience, noiseBuffer, inRoom=false;
const cues=new Set();
function track(source) {
  cues.add(source);
  source.onended=()=>cues.delete(source);
}
export function clearCues() {
  for(const source of cues)source.stop();
  cues.clear();
}
// 4 steps; the third is the mix the episode shipped with.
export function volume(step){
  level=[.2,.4,.65,.95][step-1];bed=[.1,.2,.34,.5][step-1];
  if(bus)bus.gain.value=level;
  if(ambience)ambience.volume=bed;
}
export function room(on){
  inRoom=on;
  if(!on || !enabled || document.hidden){
    ambience?.pause();return;
  }
  if(!ambience){
    ambience=new Audio(document.body.dataset.bed);
    ambience.loop=true;
    ambience.volume=bed;
  }
  if(ambience.paused)ambience.play().catch(()=>{});
}
function note(hz, end, duration, amp, delay=0, kind='sine'){
  const wave=ctx.createOscillator(),t=ctx.currentTime+delay,g=ctx.createGain();
  wave.type=kind;
  wave.frequency.setValueAtTime(hz,t);
  wave.frequency.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(.00001,t);
  g.gain.linearRampToValueAtTime(amp,t+Math.min(.014,duration/6));
  g.gain.exponentialRampToValueAtTime(.00001,t+duration);
  wave.connect(g).connect(bus); track(wave);wave.start(t); wave.stop(t+duration+.01);
}
function noise(hz,delay,duration,amp,loop=false){
  const t=ctx.currentTime+delay,n=ctx.createBufferSource(),gain=ctx.createGain(),f=ctx.createBiquadFilter();
  // Reuse one three-second noise bed instead of allocating and filling a
  // buffer for each printer tick or footstep on the main thread.
  if(!noiseBuffer){
    noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
    const values=noiseBuffer.getChannelData(0);
    for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1;
  }
  n.buffer=noiseBuffer;n.loop=loop;f.type='bandpass';f.frequency.value=hz;f.Q.value=.8;
  gain.gain.setValueAtTime(amp,t);
  if(!loop)gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
  n.connect(f).connect(gain).connect(bus);
  if(loop)n.start(t,Math.random()*noiseBuffer.duration);
  else{
    track(n);
    n.start(t,Math.random()*(noiseBuffer.duration-duration),duration);
  }
}
export function power(on) {
  enabled=on;
  room(inRoom);
  if(!enabled || document.hidden) {
    clearCues();
    if(ctx?.state==='running')ctx.suspend().catch(()=>{});
    return;
  }
  if(!ctx) {
    if(!globalThis.AudioContext) return;
    try{ctx=new AudioContext();}catch{return;}
    bus=ctx.createGain();bus.gain.value=level;bus.connect(ctx.destination);
    air=ctx.createGain();air.gain.value=.027;air.connect(bus);
    for(const hz of [61,122.2,183.15,123.1]){
      const osc=ctx.createOscillator();osc.frequency.value=hz;
      osc.connect(air);osc.start();
    }
    noise(3600,0,3,.022,true);noise(260,0,3,.07,true);
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{if(ctx||inRoom)power(enabled);});
export function play(name) {
  if(!ctx||!enabled||document.hidden) return;
  switch(name){
  case 'call':
    [392,494,587,370].forEach((h,i)=>note(h,h,1.75,.09,.23*i));
    noise(900,.91,.42,.1); break;
  case 'scan':
    noise(860,0,.35,.21);note(600,165,.65,.025,0,'triangle');
    note(1130,1130,.135,.13,.28);
    for(let i=0;i<9;i++) {noise(1100,.41+i*.04,.067,.16);note(186,156,.052,.07,.41+i*.04,'square');}break;
  case 'stamp':
    noise(650,0,.21,.83);note(135,43,.24,.68);noise(2000,.103,.09,.33);note(172,83,.09,.21,.1);break;
  case 'gate':note(970,970,.29,.18);note(1940,1940,.2,.032);noise(500,.06,.68,.1);break;
  case 'talk':noise(1100,0,.055,.15);noise(1520,.033,.32,.082);break;
  case 'radio':noise(1200,0,.12,.42);noise(2100,.04,1.65,.22);note(97,86,.84,.115);break;
  case 'walk':noise(240,0,.26,.3);note(83,48,.17,.17);break;
  case 'ring':
    for(const d of [0,.34,1.5,1.84])for(const h of [440,482])note(h,h,.29,.07,d,'triangle');break;
  case 'line':noise(1800,0,.09,.2);noise(1500,.1,1.1,.05);note(425,425,.35,.03,.12);break;
  case 'hang':noise(700,0,.08,.3);note(210,120,.09,.12);break;
  case 'knock':for(const d of [0,.31,.74]){noise(180,d,.11,.5);note(92,55,.13,.24,d);}break;
  case 'lamp':note(118,58,1.1,.06,0,'sawtooth');noise(3000,.05,.16,.06);break;
  case 'print':note(880,880,.07,.05);noise(1500,0,.06,.06);break;
  case 'shutter':noise(2600,0,.05,.22);noise(1300,.07,.06,.16);break;
  case 'paper':noise(1950,0,.21,.14);noise(3700,.055,.24,.12);break;
  case 'ink':note(180,70,.15,.21);noise(620,0,.22,.23);break;
  case 'end':[148,155,220,294].forEach((h,i)=>note(h,h,4,.11,.39*i));break;
  default:noise(2300,0,.063,.076);note(385,280,.06,.062);
  }
}
