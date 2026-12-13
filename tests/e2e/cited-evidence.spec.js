import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Evidence selection introduced after v6');
test('personal grounds are reversible, explain a previously open question and never change the score', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  await page.locator('#langInterp').click();
  const trace = page.locator('#decisionTrace');
  async function pair(q, field) {
    await H.ask(page, q);
    await page.locator('#log .msg.alien .msg-lock-btn').last().click();
    const c = await H.currentCase(page);
    await page.locator('#doclist .docitem').nth(c.docs.indexOf('호텔 바우처')).click();
    await page.locator(`#docview .doc-field[data-field-name="${field}"] .doc-compare-btn`).first().click();
    await page.locator('#lockDismissBtn').click();
  }
  await pair('hotel', '예약자');
  await trace.locator('summary').click();
  await expect(trace.locator('[data-pin=cite]')).toHaveCount(0);
  await trace.locator('[data-pin=open]').press('Enter');
  await expect(trace.locator('[data-pin=open]')).toHaveAttribute('aria-pressed', 'true');
  await pair('bookingName', '투숙객');
  await expect(trace).toContainText('보류 해소');
  const btn = trace.locator('[data-pin=cite]');
  const before = await H.getState(page);
  for (const value of ['true', 'false', 'true']) {
    await btn.press('Enter');
    await expect(btn).toHaveAttribute('aria-pressed', value);
    await expect(btn).toBeFocused();
  }
  await page.locator('#uiLanguageBtn').click();
  await expect(btn).toContainText('Cite');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('#taskNav [data-task=assessment]').click();
  await expect(btn).toBeVisible();
  const box = await btn.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('#uiLanguageBtn').click();
  await expect(btn).toContainText('판단 근거');
  const after = await H.getState(page);
  for (const key of ['caseWorkSeconds', 'performed', 'score']) expect(after[key]).toEqual(before[key]);
  await H.ask(page, 'friend');
  await H.ask(page, 'itinerary');
  await H.lookup(page, 'pnr');
  await page.locator('#secondaryBtn').click();
  await H.procAct(page, 'back');
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#clearBtn').click();
  await H.continueDoc(page);
  const review = page.locator('.debrief .case-trace');
  await expect(review).toContainText('내 근거');
  await expect(review).toContainText('내가 보류한 의문을 해소했습니다.');
  await expect(review.locator('button')).toHaveCount(0);
  await page.locator('#liveRetry').click();
  await page.locator('#langInterp').click();
  await pair('hotel', '예약자');
  await expect(trace.locator('[data-pin=open]')).toHaveAttribute('aria-pressed', 'false');
  await H.expectNoErrors(errors);
});
