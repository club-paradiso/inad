// Release-only, local scripted exercise. No real provider, no production storage.
// INAD_CHROMIUM_PATH=/path node scripts/measure-lifecycle.js [dist]
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createStaticServer } from './static-server.js';
import { revealStartMore, startShift } from '../tests/e2e/helpers.js';
for (const key of ['DATA_GO_KR_SERVICE_KEY', 'AIRPORT_DATA_API_KEY', 'PUBLIC_DATA_API_KEY', 'INAD_LLM_BASE_URL']) delete process.env[key];
const browser = await chromium.launch({ executablePath: process.env.INAD_CHROMIUM_PATH });
const server = await createStaticServer(process.argv[2] || 'dist', 0, { quiet: true });
const url = 'http://127.0.0.1:' + server.address().port + '/';
const errors = [];
const out = { browser: browser.version(), seed: 271828, viewport: { width: 1440, height: 1000 }, time: new Date().toISOString() };
async function open() {
  const p = await browser.newPage({ viewport: out.viewport, reducedMotion: 'reduce', locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
    window.frame = () => new Promise(r => requestAnimationFrame(() => r(performance.now())));
    window.clickControl = selector => {
      const el = document.querySelector(selector);
      if (!el?.getClientRects().length || el.disabled) throw new Error('Cannot activate ' + selector + ' on ' + INADTest.current()?.id);
      el.click();
    };
    window.measure = async selector => {
      const t = performance.now(); clickControl(selector); await frame(); return Math.round((await frame() - t) * 10) / 10;
    };
  });
  await p.goto(url);
  const cdp = await p.context().newCDPSession(p);
  const snapshot = async () => {
    await p.waitForTimeout(1300);
    await cdp.send('HeapProfiler.collectGarbage');
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    return { heapBytes: usedSize, ...await cdp.send('Memory.getDOMCounters'), audio: await p.evaluate(() => INADTest.ambience()) };
  };
  return { p, snapshot, cdp };
}

// A seeded, complete three-shift run. Read authored prerequisites via the test hook;
// activate actual controls synchronously and wait a frame between commands. Never jump cases.
async function completeShift() {
  const { p, snapshot } = await open();
  await revealStartMore(p);
  await p.evaluate(seed => INADTest.regenerate(seed), out.seed);
  await startShift(p);
  const started = Date.now();
  const samples = [];
  for (let i = 0; i < 36; i++) {
    const row = await p.evaluate(async i => {
      const current = INADTest.current(), state = () => INADTest.state();
      if (state().caseIndex !== i) throw new Error('Incorrect case index ' + state().caseIndex);
      const run = async selector => { clickControl(selector); await frame(); };
      const proc = name => run('#procBody [data-proc-act="' + name + '"]');
      if (document.querySelector('#callout.on')) await run('#skipCall');
      if (current.special !== 'forgery') await run('#langInterp');
      const requireStep = async id => {
        if (state().performed.includes(id)) return;
        if (id.startsWith('LOOKUP_')) await run('.lookup-tabs button[data-lu="' + id.slice(7) + '"]');
        else if (id.startsWith('QUESTION_')) {
          const q = current.questions.find(x => x.id === id.slice(9));
          for (const dep of q.requires) await requireStep(dep);
          await run('#qtabs [data-cat="' + q.cat + '"]');
          await run('#questions [data-qid="' + q.id + '"]');
        } else if (id === 'SECONDARY') { await run('#secondaryBtn'); await proc('back'); }
        if (!state().performed.includes(id)) throw new Error('Unmet ' + id + ' for ' + current.id);
      };
      if (current.special === 'refugee') {
        await requireStep('QUESTION_refugee'); await run('#specialBtn'); await proc('refugee');
        await proc('start-referral'); await proc('non-referral'); await run('#docContinue'); await proc('secondary');
      } else if (current.special === 'forgery') {
        await run('#secondaryBtn'); await proc('sjp'); await proc('forensic'); await proc('interpreter'); await proc('investigate'); await proc('back');
        await requireStep('QUESTION_trueName'); await requireStep('QUESTION_purchase');
        await run('#specialBtn'); await proc('arrest-review');
        for (const el of document.querySelectorAll('#procBody .proc-ar')) if (!el.checked) el.click();
        await proc('execute-arrest'); await run('#docContinue');
      }
      for (const req of current.required) await requireStep(req);
      if (current.resolution.type === 'CLEAR') {
        await run('#clearBtn'); await run('#docContinue');
      } else if (current.resolution.type === 'REFUSE') {
        await run('#refuseBtn'); await run('.reason[data-code="' + current.resolution.reason + '"]');
        await run('#docContinue');
        const carrier = document.querySelector('#procBody .proc-repat-to[value="carrier"]');
        if (carrier && !carrier.checked) carrier.click();
        await proc('repat-order'); await run('#docContinue'); await proc('waiting-room'); await proc('finish-refusal');
      }
      if (state().stats.processed !== i + 1 || state().strikes !== 0) throw new Error('Outcome mismatch ' + current.id);
      const nextMs = await measure('#nextCase');
      if (document.querySelector('#beginShift')) await run('#beginShift');
      return { id: current.id, nextMs };
    }, i);
    samples.push(row);
    if (i === 0) {
      await p.reload();
      await p.waitForSelector('#resumeBtn');
      out.resumeMs = await p.evaluate(() => measure('#resumeBtn'));
      assert.deepEqual(await p.evaluate(() => [INADTest.seed(), INADTest.state().caseIndex, INADTest.state().stats.processed]), [out.seed, 1, 1]);
    }
  }
  const summary = await p.evaluate(() => {
    const { stats, strikes, reports } = INADTest.state();
    return { stats, strikes, reports: reports.length, title: document.querySelector('#modalTitle').textContent };
  });
  assert.equal(summary.reports, 36);
  assert.match(summary.title, /근무 종료/);
  out.shift = { ...summary, samples, scriptedMs: Date.now() - started, post: await snapshot() };
  await p.close();
}

async function retries() {
  const { p, snapshot } = await open();
  await p.click('#liveStartBtn');
  out.retries = [];
  for (let i = 0; i <= 12; i++) {
    if (i % 4 === 0) out.retries.push({ retries: i, ...await snapshot() });
    if (i === 12) break;
    await p.evaluate(async () => {
      const run = async selector => { clickControl(selector); await frame(); };
      await run('#langInterp');
      for (const id of ['hotel', 'bookingName', 'friend', 'itinerary']) {
        const q = INADTest.current().questions.find(q => q.id === id);
        await run('#qtabs [data-cat="' + q.cat + '"]'); await run('#questions [data-qid="' + id + '"]');
      }
      await run('.lookup-tabs [data-lu="pnr"]'); await run('.lookup-tabs [data-lu="contact"]');
      await run('#secondaryBtn'); await run('#procBody [data-proc-act="back"]');
      await run('#clearBtn'); await run('#docContinue'); await run('#liveRetry');
      if (INADTest.state().asked.length) throw new Error('Retry kept prior interview');
    });
  }
  await p.close();
}

async function countries() {
  const { p } = await open();
  await revealStartMore(p);
  out.library = [];
  for (const country of ['CA', 'GB', 'CA', 'GB']) {
    await p.click(out.library.length ? '#atlasCountry' : '#atlasStartCountry');
    await p.check('[name="atlas-country"][value="' + country + '"]');
    const selector = out.library.length ? '#atlasSwitch' : '#atlasEnter';
    if (out.library.length) await p.click('#atlasEnter');
    await p.waitForSelector(selector);
    const ms = await p.evaluate(async ({ selector, country }) => {
      const start = performance.now(); clickControl(selector);
      while (document.body.dataset.country !== country && performance.now() - start < 5000) await frame();
      if (document.body.dataset.country !== country) throw new Error('Desk not loaded');
      await frame(); return Math.round((await frame() - start) * 10) / 10;
    }, { selector, country });
    out.library.push({ country, ms });
  }
  await p.close();
}

async function history() {
  const { p } = await open();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#liveStartBtn');
  await p.click('#taskNav [data-task="interview"]');
  await p.click('#langInterp');
  out.history = await p.evaluate(async () => {
    for (const id of ['hotel', 'friend', 'return', 'funds', 'bookingName', 'separateFunds', 'itinerary', 'work']) {
      const q = INADTest.current().questions.find(q => q.id === id);
      clickControl('#qtabs [data-cat="' + q.cat + '"]'); clickControl('#questions [data-qid="' + id + '"]'); await frame();
    }
    const log = document.querySelector('#log');
    log.scrollTop = 0;
    const pairs = [];
    for (let i = 0; i < 5; i++) {
      const evidence = await measure('#taskNav [data-task="evidence"]');
      const interview = await measure('#taskNav [data-task="interview"]');
      pairs.push({ evidence, interview, top: log.scrollTop });
    }
    return { answers: INADTest.state().asked.length, logRows: log.childElementCount, pairs };
  });
  assert.equal(out.history.answers, 8);
  await p.close();
}

// CDP trace markers are headless compositor diagnostics, distinct from rAF gaps.
// Collect these separately from release timings, which would be perturbed by tracing.
async function frames() {
  const { p, cdp } = await open();
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.click('#liveStartBtn'); await p.click('#langInterp'); await p.waitForTimeout(1200);
  const counts = { BeginFrame: 0, DroppedFrame: 0, DrawFrame: 0, Layout: 0, UpdateLayoutTree: 0, Paint: 0 };
  const long = [];
  cdp.on('Tracing.dataCollected', ({ value }) => {
    for (const e of value) {
      if (Object.hasOwn(counts, e.name)) counts[e.name]++;
      if (e.dur >= 50000 && ['FunctionCall', 'Layout', 'UpdateLayoutTree', 'Paint', 'EventDispatch'].includes(e.name))
        long.push({ name: e.name, ms: Math.round(e.dur / 1000) });
    }
  });
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline.frame', transferMode: 'ReportEvents' });
  for (const id of ['hotel', 'bookingName', 'return']) {
    const q = id === 'hotel' ? '호텔 예약자가 본인이 아닌 이유는 무엇입니까?' : await p.evaluate(id => INADTest.current().questions.find(x => x.id === id).q, id);
    await p.fill('#askInput', q);
    await p.press('#askInput', 'Enter');
    await p.waitForFunction(id => INADTest.state().asked.includes(id) && !document.querySelector('#log .pending'), id);
    await p.waitForTimeout(400);
  }
  const done = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.end'); await done;
  assert(counts.BeginFrame > 0);
  out.trace = { counts, long };
  await p.close();
}

// Stub the same-origin response at the browser boundary. No live model or external API.
async function npcFallback() {
  const { p } = await open();
  let mode = '', calls = 0;
  await p.route('**/api/npc', async route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { available: true, tasks: ['classify'] } });
    calls++;
    if (mode === 'timeout') {
      await new Promise(r => setTimeout(r, 3700));
      if (p.isClosed()) return;
      return route.fulfill({ json: { ok: true, questionId: 'purpose' } });
    }
    return route.fulfill({ status: 500, json: { ok: false } });
  });
  out.mockNpc = [];
  for (mode of ['http500', 'timeout']) {
    const ready = p.waitForResponse(r => r.url().endsWith('/api/npc') && r.request().method() === 'GET');
    await p.reload(); await ready;
    await p.evaluate(() => INADTest.liveCase('ICN-S2-005'));
    await p.click('#langInterp');
    const result = await p.evaluate(async () => {
      const start = performance.now();
      const input = document.querySelector('#askInput');
      input.value = '하루하루 어떻게 보낼 생각이세요?'; input.form.requestSubmit();
      const progress = document.querySelector('#askStatus').textContent.includes('확인하는 중');
      while (!document.querySelector('#askStatus .ask-note') && performance.now() - start < 5500) await frame();
      return { progress, ms: Math.round(performance.now() - start), fallback: !!document.querySelector('#askStatus .ask-note') };
    });
    assert(result.progress && result.fallback, 'No visible progress or deterministic fallback');
    if (mode === 'timeout') await p.waitForTimeout(650);
    assert.deepEqual(await p.evaluate(() => INADTest.state().asked), []);
    await p.click('#questions .qbtn[data-qid="funds"]');
    assert.deepEqual(await p.evaluate(() => INADTest.state().asked), ['funds']);
    out.mockNpc.push({ mode, ...result });
  }
  assert.equal(calls, 2);
  await p.close();
}

try {
  await frames(); await npcFallback();
  await completeShift(); await retries(); await countries(); await history();
  assert.deepEqual(errors, []);
  console.log(JSON.stringify(out, null, 2));
} finally { await browser.close(); server.close(); }
