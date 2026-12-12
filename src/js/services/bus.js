// Tiny synchronous event bus. Engines emit; the UI layer subscribes.
// Engines must never touch the DOM — they describe what happened and the UI decides how to show it.
// This module is shared by engines and runs under node:test, so it must stay free of any
// browser globals. Optional UI enhancements are scheduled from `services/ui-enhancements.js`.

const listeners = new Map();

export const bus = {
  on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
    return () => listeners.get(type)?.delete(fn);
  },
  emit(type, payload) {
    const set = listeners.get(type);
    if (!set) return;
    for (const fn of [...set]) {
      if (type !== 'analytics') fn(payload);
      else {
        // Optional observers cannot interrupt a command or another observer. Domain
        // exceptions still propagate. Never log the payload, even on rejection.
        try { fn(payload)?.catch?.(() => {}); } catch { /* discard this sample */ }
      }
    }
  },
  clear() { listeners.clear(); }
};

// Semantic helpers so call sites read like the v6.1 originals.
export const notify = {
  log: (type, text) => bus.emit('log', { type, text }),
  toast: (text) => bus.emit('toast', text),
  announce: (title, text, tag = 'PA', duration = 2100) => bus.emit('announce', { title, text, tag, duration }),
  sound: (cue, arg) => bus.emit('sound', { cue, arg }),
  pulse: (target, cls, dur) => bus.emit('pulse', { target, cls, dur }),
  a11y: (text) => bus.emit('a11y', text)
};
