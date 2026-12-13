// Web Audio cue synthesis, plus one bundled room-tone loop for the arrivals hall (src/assets/audio, same-origin
// static file played through an <audio> element — no network API, no external origin). Every cue also has an
// on-screen caption via the PA banner / logs, and the ambience carries no information, so muting loses nothing.
import { state } from '../state.js';
import { bus } from './bus.js';

let ac = null, resuming = false;
function releaseResume() { resuming = false; }
export function ensureAudio() {
  if (!state.audio || typeof window === 'undefined') return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ac = ac || new Ctx();
    // A cue may contain several notes. A single pending resume is enough.
    // Navigation can reject it in Firefox; let the next gesture retry.
    if (ac.state === 'suspended' && !resuming) {
      const pending = ac.resume();
      if (pending?.then) {
        resuming = true;
        pending.then(releaseResume, releaseResume);
      }
    }
    return ac;
  } catch (e) {
    return null;
  }
}
function soundCount() { state.soundCues = (state.soundCues || 0) + 1; }
function toneNode(freq, dur = .08, type = 'sine', gain = .025, when = 0, endFreq = null) { const a = ensureAudio(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(30, freq), t); if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.001, gain), t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .015); }
function noiseBurst(dur = .08, gain = .018, when = 0, filterFreq = 1200) { const a = ensureAudio(); if (!a) return; const sr = a.sampleRate, len = Math.max(1, Math.floor(sr * dur)), buf = a.createBuffer(1, len, sr), data = buf.getChannelData(0); for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len); const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); src.buffer = buf; f.type = 'bandpass'; f.frequency.value = filterFreq; f.Q.value = .8; const t = a.currentTime + when; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); src.connect(f).connect(g).connect(a.destination); src.start(t); }

export const cues = {
  beep({ f = 600, d = .05 } = {}) { if (!ensureAudio()) return; soundCount(); toneNode(f, d, 'sine', .022); },
  click() { if (!ensureAudio()) return; soundCount(); toneNode(620, .035, 'sine', .012); toneNode(880, .025, 'sine', .007, .018); },
  toggle(on = true) { if (!ensureAudio()) return; soundCount(); toneNode(on ? 520 : 410, .055, 'sine', .018); toneNode(on ? 760 : 310, .065, 'sine', .014, .06); },
  documentScan() { if (!ensureAudio()) return; soundCount(); noiseBurst(.045, .012, 0, 1800); toneNode(900, .06, 'sine', .012, .015, 1800); },
  paperOpen() { if (!ensureAudio()) return; soundCount(); noiseBurst(.075, .013, 0, 900); toneNode(420, .04, 'triangle', .006, .015); },
  stampThud() { if (!ensureAudio()) return; soundCount(); noiseBurst(.05, .022, 0, 450); toneNode(130, .14, 'sine', .035, 0, 42); toneNode(85, .18, 'triangle', .025, .01, 35); },
  lockPin() { if (!ensureAudio()) return; soundCount(); toneNode(1250, .022, 'sine', .014); toneNode(1760, .018, 'sine', .01, .012); },
  lockConflict() { if (!ensureAudio()) return; soundCount(); toneNode(587, .12, 'triangle', .022); toneNode(466, .14, 'triangle', .022, .1); toneNode(370, .22, 'sine', .026, .22); noiseBurst(.04, .01, .1, 800); },
  lockConsistent() { if (!ensureAudio()) return; soundCount(); toneNode(523, .09, 'sine', .016); toneNode(659, .14, 'sine', .018, .08); },
  scanner() { if (!ensureAudio()) return; soundCount(); toneNode(740, .05, 'sine', .014, 0, 1540); toneNode(1540, .045, 'sine', .01, .06, 980); },
  lookup(status) { if (!ensureAudio()) return; soundCount(); cues.scanner(); if (status === '정상') { toneNode(660, .055, 'sine', .012, .11); toneNode(880, .075, 'sine', .014, .17); } else if (status === '주의') { toneNode(520, .06, 'triangle', .015, .11); toneNode(390, .08, 'triangle', .014, .18); } else { toneNode(310, .075, 'square', .012, .1); toneNode(220, .11, 'square', .014, .19); } },
  call() { if (!ensureAudio()) return; soundCount(); toneNode(659, .18, 'sine', .024); toneNode(988, .22, 'sine', .021, .2); toneNode(784, .26, 'sine', .018, .43); },
  pa() { if (!ensureAudio()) return; soundCount(); [523, 659, 784, 1046].forEach((f, i) => toneNode(f, .18, 'sine', .017, i * .12)); },
  secondary() { if (!ensureAudio()) return; soundCount(); toneNode(740, .12, 'triangle', .018); toneNode(554, .15, 'triangle', .018, .11); toneNode(440, .19, 'triangle', .015, .25); },
  interpreter() { if (!ensureAudio()) return; soundCount(); toneNode(587, .08, 'sine', .016); toneNode(784, .1, 'sine', .016, .09); toneNode(988, .11, 'sine', .014, .19); },
  clear() { if (!ensureAudio()) return; soundCount(); cues.stampThud(); [523, 659, 784].forEach((f, i) => toneNode(f, .14, 'triangle', .022, i * .11)); noiseBurst(.055, .01, .03, 700); },
  refuse() { if (!ensureAudio()) return; soundCount(); cues.stampThud(); [294, 247, 196].forEach((f, i) => toneNode(f, .18, 'triangle', .021, i * .13)); noiseBurst(.07, .012, .02, 420); },
  buzzer() { if (!ensureAudio()) return; soundCount(); toneNode(142, .2, 'sawtooth', .026); toneNode(116, .2, 'square', .012, .03); noiseBurst(.08, .01, 0, 300); },
  alert() { cues.buzzer(); setTimeout(() => cues.buzzer(), 175); },
  fieldEvent(e) { if (!ensureAudio()) return; if (e?.tone === 'relief') { soundCount(); toneNode(440, .08, 'sine', .012); toneNode(660, .1, 'sine', .014, .09); toneNode(880, .12, 'sine', .012, .19); } else if (e?.tone === 'bad') { cues.alert(); } else { soundCount(); toneNode(392, .08, 'triangle', .015); toneNode(330, .11, 'triangle', .014, .1); } },
  procedure(mode) { if (mode === 'secondary') return cues.secondary(); if (mode === 'sjp') { if (!ensureAudio()) return; soundCount(); toneNode(330, .09, 'triangle', .012); toneNode(220, .12, 'triangle', .013, .1); return; } if (mode === 'refugee') { if (!ensureAudio()) return; soundCount(); toneNode(523, .08, 'sine', .011); toneNode(587, .11, 'sine', .011, .1); return; } if (mode === 'repatriation') return cues.refuse(); }
};

// ---- hall ambience ---------------------------------------------------------------------------
// Plays only while a duty is running (a passenger is at the desk or the next one is due — not on the end-of-duty
// screens; app.js marks this with setDutyActive), the tab is visible and 음향 is on. The file is a palindrome loop mastered
// quiet (mean about -34 dB), so platforms that ignore element volume (iOS) still get a background level.
const AMBIENCE_LEVEL = .55, FADE_MS = 900;
let amb = null, ambFade = 0, ambRetry = false, dutyActive = false;
export function setDutyActive(on) { dutyActive = !!on; syncAmbience(); }
function ambienceEl() {
  if (amb || typeof Audio === 'undefined') return amb;
  const el = new Audio(); const ogg = el.canPlayType('audio/ogg; codecs="opus"');
  el.src = `assets/audio/hall-ambience.${ogg ? 'ogg' : 'm4a'}`; el.loop = true; el.preload = 'auto'; el.volume = 0;
  amb = el; return amb;
}
function fadeAmbience(to, done) {
  clearInterval(ambFade); const el = amb; if (!el) return; const from = el.volume, t0 = Date.now();
  ambFade = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / FADE_MS);
    try { el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (e) { /* read-only volume */ }
    if (k >= 1) { clearInterval(ambFade); done && done(); }
  }, 60);
}
export function ambienceWanted() { return !!(state.audio && state.started && dutyActive && typeof document !== 'undefined' && !document.hidden); }
export function syncAmbience() {
  if (typeof document === 'undefined') return;
  if (document.hidden) { stopAmbience(); return; }
  if (!ambienceWanted()) { if (amb && !amb.paused) fadeAmbience(0, () => { if (!ambienceWanted()) amb.pause(); }); return; }
  const el = ambienceEl(); if (!el) return;
  if (el.paused) {
    const p = el.play();
    // Autoplay can be refused until the first gesture, and a browser may not decode either format: stay silent.
    if (p && p.catch) p.catch(() => { if (ambRetry) return; ambRetry = true; document.addEventListener('pointerdown', () => { ambRetry = false; syncAmbience(); }, { once: true }); });
  }
  fadeAmbience(AMBIENCE_LEVEL);
}
export function ambienceState() { return { wanted: ambienceWanted(), loaded: !!amb, paused: amb ? amb.paused : true, src: amb ? amb.getAttribute('src') : '' }; }

function stopAmbience() {
  clearInterval(ambFade);
  amb?.pause();
}
export function initAudio() {
  bus.on('changed', syncAmbience);
  document.addEventListener('visibilitychange', syncAmbience);
  window.addEventListener('pagehide', stopAmbience);
  window.addEventListener('pageshow', syncAmbience);
  bus.on('sound', ({ cue, arg }) => { const fn = cues[cue]; if (fn) fn(arg); });
  document.addEventListener('pointerdown', () => { if (state.audio) ensureAudio(); }, { once: true });
  document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.matches('#audioBtn') && state.audio) cues.click(); });
}
