import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Comparison exercises introduced after v6');
test('three different claims • document, follow-up, decision, review and restart', async ({ page }) => {
  page.setDefaultTimeout(6000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  const dock = page.locator('#statementLockDock');
  async function pair(id, key, name, status) {
    const c = await H.currentCase(page);
    await H.ask(page, id);
    await page.locator('#log .msg.alien .msg-lock-btn').last().click();
    await page.locator('#doclist .docitem').nth(c.docs.indexOf(key)).click();
    await page.locator(`#docview .doc-field[data-field-name="${name}"] .doc-compare-btn`).first().click();
    await expect(dock).toHaveAttribute('data-status', status);
    await expect(page.locator('#decisionTrace')).toContainText(name);
    await dock.locator('.lock-close-btn').click();
  }
  async function finish(name, next) {
    await page.locator('#clearBtn').click();
    await H.continueDoc(page);
    await expect(page.locator('.debrief .case-trace')).toContainText(name);
    await page.locator(next).click();
    await expect(page.locator('#decisionTrace')).toBeEmpty();
    expect((await H.getState(page)).asked).toEqual([]);
  }

  await page.locator('#langInterp').click();
  await pair('hotel', '호텔 바우처', '예약자', 'discrepancy');
  const record = page.locator('#decisionTrace');
  await expect(record).not.toContainText('차이 해소');
  await pair('bookingName', '호텔 바우처', '투숙객', 'consistent');
  await expect(record).toContainText('차이 해소');
  await expect(record).toContainText('확인한 자료 · 호텔 바우처 · 투숙객');
  await expect(record).not.toContainText('누구를 올렸는지 물어보세요');
  await H.ask(page, 'friend');
  await H.ask(page, 'itinerary');
  await H.lookup(page, 'pnr');
  await page.locator('#secondaryBtn').click();
  await H.procAct(page, 'back');
  await finish('공동 숙박', '#nextPractice');

  expect((await H.currentCase(page)).id).toBe('ICN-S1-003');
  await page.locator('#langInterp').click();
  await H.ask(page, 'residence');
  await pair('expiry', '외국인등록증', '체류기간', 'conflict');
  await H.lookup(page, 'visa');
  await H.ask(page, 'trip');
  await finish('4월 14일', '#nextPractice');

  expect((await H.currentCase(page)).id).toBe('ICN-S1-001');
  await page.locator('#langInterp').click();
  await pair('purpose', '전자입국신고', '입국목적', 'consistent');
  await H.ask(page, 'agenda');
  await pair('return', '항공예약', '귀국편', 'discrepancy');
  await H.lookup(page, 'pnr');
  await finish('항공 예약', '#liveRetry');
  expect((await H.currentCase(page)).id).toBe('ICN-S1-001');
  await H.expectNoErrors(errors);
});
