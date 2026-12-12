import { test } from 'node:test';
import assert from 'node:assert/strict';
import './setup.js';
import { state } from '../../src/js/state.js';
import { ensureAudio } from '../../src/js/services/audio.js';

test('one resume per suspended context, including when navigation rejects the promise', async () => {
  let resumes = 0;
  const oldWindow = globalThis.window, oldAudio = state.audio;
  try {
    state.audio = true;
    globalThis.window = { AudioContext: class {
      state = 'suspended';
      resume() { resumes++; return Promise.reject(new DOMException('Navigated away from page', 'InvalidStateError')); }
    } };
    for (let i = 0; i < 20; i++) ensureAudio();
    assert.equal(resumes, 1);
    await Promise.resolve();
    ensureAudio();
    assert.equal(resumes, 2, 'the next gesture may retry');
  } finally {
    state.audio = oldAudio;
    if (oldWindow === undefined) delete globalThis.window;
    else globalThis.window = oldWindow;
  }
});
