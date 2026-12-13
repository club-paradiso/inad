import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Interview record review added after v6');

test('read a reply from its original question at no repeat cost, with no second question', async ({ page }) => {
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  await page.locator('#langInterp').click();
  const record = page.locator('#log .msg.alien');
  const suggestions = page.locator('#questions .qbtn[data-qid]');
  await expect(suggestions.first()).toHaveAttribute('data-qid', 'hotel');
  const c = await H.currentCase(page);
  await page.locator('#doclist .docitem').nth(c.docs.indexOf('항공예약')).click();
  await expect(suggestions.first()).toHaveAttribute('data-qid', 'return');
  await expect(suggestions.first().locator('em')).toContainText('항공예약');
  await expect(record).toHaveCount(1);
  await H.ask(page, 'hotel');
  await H.ask(page, 'return');
  const before = await H.getState(page);
  const read = page.locator('#questions .reviewed').filter({ has: page.locator('[data-qid="hotel"]') }).locator('[data-reply]');
  const h = await read.boundingBox();
  expect(h?.height).toBeGreaterThanOrEqual(44);
  expect(h?.width).toBeGreaterThanOrEqual(44);
  await read.press('Enter');
  await expect(record.nth(1).locator('.msg-lock-btn')).toBeFocused();
  await expect(page.locator('#statementLockDock')).toBeHidden();
  await expect(record).toHaveCount(3);
  const after = await H.getState(page);
  expect(after.asked).toEqual(before.asked);
  expect(after.performed).toEqual(before.performed);
  expect(after.score).toEqual(before.score);
  expect(after.caseWorkSeconds).toEqual(before.caseWorkSeconds);
  await H.expectNoErrors(errors);
});
