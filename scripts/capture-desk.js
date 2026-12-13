// Capture the same first-run case in the release build, at the same point in the dialogue.
// Usage: INAD_CHROMIUM_PATH=/path node scripts/capture-desk.js dist test-results/desk [--video]
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { PORTRAIT_RIGS } from '../src/data/portrait-rigs.js';
import { documentPhotoFrame } from '../src/js/services/portraits.js';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createStaticServer } from './static-server.js';
const [dir = 'dist', out = 'test-results/desk'] = process.argv.slice(2);
for (const key of ['DATA_GO_KR_SERVICE_KEY', 'AIRPORT_DATA_API_KEY', 'PUBLIC_DATA_API_KEY', 'INAD_LLM_BASE_URL']) delete process.env[key];
fs.mkdirSync(out, { recursive: true });
const portraits = dir + '/assets/portraits/';
const files = fs.readdirSync(portraits).filter(n => n.endsWith('.webp'));
assert.equal(files.length, Object.keys(PORTRAIT_RIGS).length);
const hashes = new Set(files.map(name => createHash('sha256').update(fs.readFileSync(portraits + name)).digest('hex')));
assert.equal(hashes.size, files.length, 'repeated portrait bytes');
const report = { distinctWebP: hashes.size, viewport: {}, croppedBrows: [] };
for (const [id, rig] of Object.entries(PORTRAIT_RIGS)) {
  const f = documentPhotoFrame(rig);
  const left = f.x + f.tx + (rig.eyeL.x0 - f.x) * f.zoom;
  const right = f.x + f.tx + (rig.eyeR.x1 - f.x) * f.zoom;
  assert(left >= 0 && right <= 1, 'Document crops an eye ' + id);
  // Only the brow y anchor is consumed by drawEye. Report extrapolated ends
  // of brows on cropped photos separately from the coordinates used at runtime.
  for (const side of ['browL', 'browR']) {
    const { x0, x1 } = rig[side];
    if (x0 < 0 || x1 > 1) report.croppedBrows.push({ id, side, x0, x1, left, right });
  }
}
const browser = await chromium.launch({ executablePath: process.env.INAD_CHROMIUM_PATH });
const server = await createStaticServer(dir, 0, { quiet: true });
try {
  for (const [width, height] of [[1440, 1000], [390, 844], [1024, 768], [768, 1024]]) {
    const video = process.argv.includes('--video') && width === 1440;
    const page = await browser.newPage({ recordVideo: video ? { dir: out, size: { width, height } } : undefined,
      viewport: { width, height }, hasTouch: width < 1024, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
    page.setDefaultTimeout(10000);
    const capture = async (label) => {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: out + '/' + width + '-' + label + '.png', animations: 'disabled' });
    };
    await page.goto('http://127.0.0.1:' + server.address().port + '/');
    await page.waitForSelector('#liveStartBtn');
    await page.evaluate(() => INADTest.regenerate(271828));
    await capture('start');
    await page.click('#liveStartBtn');
    assert.equal(await page.evaluate(() => INADTest.current().id), 'ICN-S2-006');
    await page.waitForFunction(() => document.querySelector('#pPortrait').naturalWidth > 0);
    report.viewport[width] = await page.evaluate(() => {
      const img = document.querySelector('#pPortrait');
      const host = document.querySelector('#stagePortrait');
      return { src: img.getAttribute('src'), width: host.offsetWidth, height: host.offsetHeight };
    });
    if (width < 1024) await page.click('#taskNav [data-task="interview"]');
    await page.click('#langInterp');
    const hotel = '호텔 예약자가 본인이 아닌 이유는 무엇입니까?'; // fixed utterance across revisions
    await page.fill('#askInput', hotel);
    await page.press('#askInput', 'Enter');
    await page.waitForFunction(() => INADTest.state().asked.includes('hotel') && !document.querySelector('#log .pending'));
    await page.waitForTimeout(1000);
    await capture('interview');
    if (video) {
      await page.waitForTimeout(5200);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.evaluate(() => document.dispatchEvent(new CustomEvent('inad:prefs')));
      await page.waitForTimeout(1500);
      await capture('static');
    }
    if (width === 390) {
      report.dimensions = await page.evaluate(async rigs => {
        const sizes = {};
        for (const [id, rig] of Object.entries(rigs)) {
          const img = new Image(); img.src = 'assets/portraits/' + id + '.webp'; await img.decode();
          if (img.naturalWidth !== rig.w || img.naturalHeight !== rig.h) throw new Error('Rig size mismatch ' + id);
          const { eyeL: l, eyeR: r, mouth: m, chin } = rig;
          for (const region of [l, r, m, chin, { l: rig.browL.y, r: rig.browR.y }]) {
            if (!Object.values(region).every(n => n >= 0 && n <= 1)) throw new Error('Anchor out of bounds ' + id);
          }
          if (!(l.x0 < l.x1 && l.x1 < r.x0 && r.x0 < r.x1 && l.top <= l.cy && l.cy <= l.bottom &&
            r.top <= r.cy && r.cy <= r.bottom && l.bottom < m.y && r.bottom < m.y && m.x0 < m.x1 &&
            m.upper <= m.y && m.y <= m.lower && m.y < chin.y)) throw new Error('Inconsistent landmarks ' + id);
          const key = rig.w + '×' + rig.h; sizes[key] = (sizes[key] || 0) + 1;
        }
        return sizes;
      }, PORTRAIT_RIGS);
    }
    const recording = page.video();
    await page.close();
    if (recording) { await recording.saveAs(out + '/1440-motion.webm'); await recording.delete(); }
  }
  fs.writeFileSync(out + '/portrait-audit.json', JSON.stringify(report, null, 2));
} finally {
  await browser.close(); server.close();
}
