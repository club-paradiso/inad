// Release lab. Run from repository root after npm run build.
// node scripts/measure-performance.js [--dir dist] [--runs 5] [--cpu-throttle 4] [--chromium /path]
// --source is the checkout corresponding to --dir for the separate Node roster probe.
// Each run uses a new browser context. The local server has no HTTP cache and no content encoding.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import { createStaticServer } from './static-server.js';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const throttle = Number(arg('--cpu-throttle', '1'));
const exe = arg('--chromium', process.env.INAD_CHROMIUM_PATH);
const dir = arg('--dir', 'dist'), source = arg('--source', '.');
const runs = Number(arg('--runs', '5'));
assert(Number.isInteger(runs) && runs > 0 && Number.isFinite(throttle) && throttle >= 1);
for (const key of ['DATA_GO_KR_SERVICE_KEY', 'AIRPORT_DATA_API_KEY', 'PUBLIC_DATA_API_KEY', 'INAD_LLM_BASE_URL']) delete process.env[key];

const round = n => +n.toFixed(3);
function stats(values) {
  assert(values.length && values.every(Number.isFinite));
  const n = values.length, mean = values.reduce((s, v) => s + v, 0) / n;
  const sorted = [...values].sort((a, b) => a - b);
  return { n, median: round((sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2),
    p95: round(sorted[Math.ceil(.95 * n) - 1]), sd: round(Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / n)) };
}
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const files = ['index.html', html.match(/href="(assets\/style\.[a-f0-9]+\.css)"/)[1], html.match(/src="(assets\/app\.[a-f0-9]+\.js)"/)[1]];
const assets = files.map(file => {
  const bytes = fs.readFileSync(path.join(dir, file));
  return { file, raw: bytes.length, gzip: gzipSync(bytes).length };
});
const { buildSession } = await import(pathToFileURL(path.resolve(source, 'src/js/engines/queue-engine.js')));
const roster = [];
for (let i = -20; i < 200; i++) {
  const start = performance.now();
  const session = buildSession(271828 + i);
  const elapsed = performance.now() - start;
  assert.equal(session.queue.length, 36);
  if (i >= 0) roster.push(elapsed);
}
const browser = await chromium.launch({ executablePath: exe });
const server = await createStaticServer(dir, 0, { quiet: true });
const url = 'http://127.0.0.1:' + server.address().port + '/';
const viewport = { width: 1440, height: 1000 };
const out = {
  time: new Date().toISOString(), browser: browser.version(), node: process.version, viewport, throttle, runs,
  assets, gzipBytes: assets.reduce((s, x) => s + x.gzip, 0), nodeRosterMs: stats(roster),
  sessions: [], summary: {}
};
const samples = {};
const add = (key, value) => (samples[key] ||= []).push(value);
const errors = [];

async function probe(i) {
  const page = await browser.newPage({ viewport, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  async function busy(fn) {
    const a = await metrics(); await fn(); const b = await metrics();
    const diff = key => round((b[key] - a[key]) * 1000);
    return { wallMs: diff('Timestamp'), taskMs: diff('TaskDuration'), scriptMs: diff('ScriptDuration'),
      layoutMs: diff('LayoutDuration'), busyPct: round(100 * diff('TaskDuration') / diff('Timestamp')) };
  }
  // Timing is in the renderer, excluding Playwright's click/actionability waits. The second
  // animation frame gives a paint opportunity, not a claim about physical display latency.
  await page.addInitScript(() => {
    window.timings = { longTasks: [], gaps: [], start: 0 };
    const t = window.timings;
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) t.longTasks.push([Math.round(e.startTime), e.duration]);
    }).observe({ type: 'longtask', buffered: true });
    requestAnimationFrame(function ready() {
      const b = document.getElementById('liveStartBtn');
      if (window.INADTest && b?.onclick && !b.disabled && b.offsetWidth) t.start = performance.now();
      else requestAnimationFrame(ready);
    });
    window.paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now()))));
    window.action = async el => {
      if (!el?.offsetWidth || el.disabled) throw new Error('unavailable action ' + el?.id);
      const start = performance.now(); el.click(); return (await window.paint()) - start;
    };
  });
  await page.goto(url);
  await page.waitForFunction(() => timings.start > 0);
  await page.waitForTimeout(600); // include automatic requests, before any action
  const s = await page.evaluate(() => {
    const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
    return { ctaMs: timings.start, requests: entries.length, transferBytes: entries.reduce((n, e) => n + e.transferSize, 0),
      portraitCount: entries.filter(e => e.name.includes('/portraits/')).length,
      bodyBytes: entries.reduce((n, e) => n + e.encodedBodySize, 0) };
  });
  out.sessions.push(s);
  for (const key in s) add(key, s[key]);
  s.liveMs = await page.evaluate(() => action(document.querySelector('#liveStartBtn')));
  await page.waitForFunction(() => INADTest.current()?.id === 'ICN-S2-006' && document.querySelector('#askInput')?.offsetWidth);
  add('liveMs', s.liveMs);
  await page.waitForTimeout(1200);
  if (!i) out.idle10s = await busy(() => page.waitForTimeout(10000));
  await page.click('#langInterp');
  await page.evaluate(() => {
    timings.begin = performance.now(); timings.active = true;
    requestAnimationFrame(function sample(last) {
      if (timings.active) requestAnimationFrame(now => { timings.gaps.push(now - last); sample(now); });
    });
  });
  s.turns = [];
  s.answering = await busy(async () => {
    for (const id of ['hotel', 'bookingName', 'return']) {
      const result = await page.evaluate(async id => {
        // Use the same player utterance before and after the catalogue wording changed.
        const q = INADTest.current().questions.find(q => q.id === id);
        const input = document.querySelector('#askInput');
        input.value = id === 'hotel' ? '호텔 예약자가 본인이 아닌 이유는 무엇입니까?' : q.q;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        const before = document.querySelectorAll('#log .msg.alien').length;
        const observer = new MutationObserver(() => {});
        observer.observe(document.body, { childList: true, subtree: true });
        const start = performance.now();
        input.form.requestSubmit();
        const sync = performance.now() - start;
        const mutations = observer.takeRecords(); observer.disconnect();
        if (!INADTest.state().asked.includes(id)) throw new Error('Wrong or missing answer: ' + id);
        const painted = paint();
        const ready = () => document.querySelectorAll('#log .msg.alien:not(.pending)').length > before;
        const deadline = start + 5000;
        while (!ready() && performance.now() < deadline) await new Promise(r => requestAnimationFrame(r));
        if (!ready()) throw new Error('No canonical line for ' + id);
        const shown = performance.now() - start;
        return { id, dispatchMs: sync, feedbackMs: (await painted) - start, transcriptMs: shown,
          mutations: mutations.length, countWrites: mutations.filter(m => m.target.id === 'logCount').length };
      }, id);
      for (const key of Object.keys(result)) if (key !== 'id') { add(key, result[key]); result[key] = round(result[key]); }
      s.turns.push(result);
    }
  });
  const actions = await page.evaluate(async () => {
    const $ = sel => document.querySelector(sel);
    const doc = i => action($('#doclist .docitem[data-i="' + i + '"]'));
    const switchMs = [];
    for (const i of [1, 2, 3, 0, 2]) switchMs.push(await doc(i));
    const zoomMs = await action($('#docZoom'));
    if (!$('.doc-modal-wrap')) throw new Error('No enlarged document');
    await action($('#modalClose'));
    const pinMs = await action([...document.querySelectorAll('#log .msg.alien')].find(el => el.innerText.includes('Nadia Putri')).querySelector('.msg-lock-btn'));
    const compareMs = await action($('#docview [data-doc-key="HOTEL"][data-field-name="투숙객"] .doc-compare-btn'));
    if (!$('#statementLockDock.lock-matched')) throw new Error('Hotel comparison did not succeed');
    timings.active = false;
    return { switchMs, zoomMs, pinMs, compareMs, long: timings.longTasks.filter(([start]) => start >= timings.begin),
      intervals: timings.gaps.length, over25ms: timings.gaps.filter(x => x > 25).length };
  });
  for (const key of ['zoomMs', 'pinMs', 'compareMs']) add(key, actions[key]);
  actions.switchMs.forEach(v => add('switchMs', v));
  s.actions = actions;
  if (!i) {
    // Visibility is synthetic. Exercise event listeners in both directions, then
    // restore native accessors. Measure reduced motion only after returning visible.
    const visibility = async hidden => page.evaluate(hidden => {
      if (hidden) {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      } else { delete document.hidden; delete document.visibilityState; }
      let delivered = 0;
      document.addEventListener('visibilitychange', () => delivered++, { once: true });
      document.dispatchEvent(new Event('visibilitychange'));
      return { delivered, hidden: document.hidden, wanted: INADTest.ambience().wanted };
    }, hidden);
    out.hidden = await visibility(true);
    assert.deepEqual(out.hidden, { delivered: 1, hidden: true, wanted: false });
    await page.waitForFunction(() => INADTest.ambience().paused);
    out.hidden2s = await busy(() => page.waitForTimeout(2000));
    out.visible = await visibility(false);
    assert.deepEqual(out.visible, { delivered: 1, hidden: false, wanted: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => document.dispatchEvent(new CustomEvent('inad:prefs')));
    await page.waitForTimeout(1200);
    out.reducedMotionIdle5s = await busy(() => page.waitForTimeout(5000));
    out.jsHeapMB = round((await metrics()).JSHeapUsedSize / 1048576);
  }
  await page.close();
}

try {
  for (let i = 0; i < runs; i++) await probe(i);
  assert.deepEqual(errors, []);
  for (const [key, values] of Object.entries(samples)) out.summary[key] = stats(values);
  console.log(JSON.stringify(out, null, 2));
} finally {
  await browser.close(); server.close();
}
