// All inputs operate on the same record. No synthetic entries or new state hooks.
import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Adaptive workstation only');

async function start(page) {
  const errors = await H.openGame(page);
  await H.startLiveCase(page);
  const tab = page.locator('#taskNav [data-task=interview]');
  if (await tab.isVisible()) await tab.click();
  await page.locator('#langInterp').click();
  return errors;
}

async function touchSize(el) {
  const box = await el.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

test('the old reply, field, draft and scroll survive a round trip and a new answer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await start(page);
  for (const id of ['purpose', 'occupation', 'funds', 'contact']) await H.ask(page, id);
  const log = page.locator('#log');
  const y = () => log.evaluate((el) => el.scrollTop);
  await log.evaluate((el) => { el.scrollTop = 38; });
  await H.ask(page, 'addressOwner');
  await expect(page.locator('#latestReply')).toBeVisible();
  expect(await y()).toBe(38);
  const lock = log.locator('.msg-lock-btn').first();
  await touchSize(lock);
  await lock.click();
  await touchSize(page.locator('#lockCancelBtn'));
  await page.locator('#askInput').fill('숙소를 다시');
  const where = await y();
  await page.locator('#taskNav [data-task=evidence]').click();
  const zone = page.locator('.zone-evidence');
  await zone.evaluate((el) => { el.scrollTop = 160; });
  const docY = await zone.evaluate((el) => el.scrollTop);
  expect(docY).toBeGreaterThan(0);
  await page.locator('#taskNav [data-task=interview]').click();
  await expect(lock).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#askInput')).toHaveValue('숙소를 다시');
  expect(await y()).toBe(where);
  await page.locator('#taskNav [data-task=evidence]').click();
  expect(await zone.evaluate((el) => el.scrollTop)).toBe(docY);
  await H.expectNoErrors(errors);
});

test('document-first keyboard picker reaches the first of ten replies and returns focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await start(page);
  for (const id of ['purpose', 'return', 'funds', 'contact', 'phone', 'occupation', 'addressOwner', 'returnMoney', 'host']) await H.ask(page, id);
  const field = page.locator('#docview .doc-compare-btn').first();
  await touchSize(field);
  await field.press('Enter');
  const picker = page.locator('#docStatementPicker');
  const answers = picker.locator('.doc-compare-statement');
  await expect(answers).toHaveCount(10);
  await expect(answers.last()).toContainText('명동에서 쇼핑');
  await touchSize(picker.locator('.doc-compare-cancel'));
  await answers.last().press('Escape');
  await expect(field).toBeFocused();
  await field.press('Enter');
  await answers.last().press('Enter');
  const result = page.locator('#docview .doc-lock-feedback');
  await expect(result).toBeFocused();
  await expect(result).toHaveAttribute('data-status', 'unassessed');
  await expect(result.locator('.lock-pair')).toHaveJSProperty('open', true);
  await expect(result.locator('blockquote').first()).toContainText('명동에서 쇼핑');
  await expect(result.locator('blockquote').last()).toContainText('TRAN VAN MINH');
  await touchSize(result.locator('.lock-close-btn'));
  await result.locator('.lock-close-btn').press('Enter');
  await expect(field).toBeFocused();
  await H.expectNoErrors(errors);
});

test('Korean composition cannot submit, and repeated sends while waiting consume one turn', async ({ page }) => {
  const errors = await start(page);
  const input = page.locator('#askInput');
  await input.fill('한국에서 30일 동안 뭐 할 거예요?');
  await input.dispatchEvent('compositionstart');
  await input.press('Enter');
  await expect(page.locator('#log .msg.alien')).toHaveCount(1);
  await input.dispatchEvent('compositionend');
  await page.locator('#askForm').evaluate((form) => {
    const text = form.elements.askInput.value;
    form.requestSubmit();
    form.elements.askInput.value = text;
    form.requestSubmit();
  });
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(page.locator('#log .msg.alien')).toHaveCount(2);
  expect((await H.getState(page)).asked).toEqual(['purpose']);
  await H.expectNoErrors(errors);
});

test.describe('mixed input', () => {
  test.use({ hasTouch: true });
  test('a keyboard activation after a tap executes once, the next touch still arms', async ({ page }) => {
    const errors = await start(page);
    const secondary = page.locator('#secondaryBtn');
    await page.locator('#refuseBtn').tap();
    await expect(page.locator('#refuseBtn')).toHaveClass(/armed/);
    await secondary.press('Enter');
    await expect(page.locator('#procedureScreen')).toHaveClass(/on/);
    await H.procAct(page, 'back');
    await page.locator('#refuseBtn').tap();
    await expect(page.locator('#refuseBtn')).toHaveClass(/armed/);
    await expect(page.locator('#modal')).not.toHaveClass(/on/);
    await H.expectNoErrors(errors);
  });
});

test('keyboard lookup comparison offers a follow-up without asking it automatically', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await start(page);
  await H.ask(page, 'contact');
  await page.locator('#log .msg-lock-btn').last().press('Enter');
  await H.lookup(page, 'contact');
  const line = page.locator('#terminal .line[data-lookup-kind=contact]');
  await expect(line).toHaveAttribute('tabindex', '0');
  await line.press('Enter');
  await expect(line.locator('.lock-tag')).toHaveText('추가 자료 필요');
  await line.locator('.lock-follow').press('Enter');
  await expect(page.locator('#questions [data-qid=addressOwner]')).toBeFocused();
  expect((await H.getState(page)).asked).toEqual(['contact']);
  await page.keyboard.press('Enter');
  expect((await H.getState(page)).asked).toEqual(['contact', 'addressOwner']);
  await H.expectNoErrors(errors);
});
