import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Adaptive desk only');

async function start(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  const button = page.locator('#boothInterviewCta');
  if (await button.isVisible()) await button.click();
  return errors;
}

async function atEdge(page) {
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect.poll(() => page.locator('#log').evaluate(el =>
    Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThanOrEqual(2);
  await expect(page.locator('#latestReply')).toBeHidden();
}

for (const [width, height, minLog] of [[320,568,135],[390,476,106],[390,844,350],[430,932,400],[768,1024,218],[1024,768,162]]) {
  test('read, expand, ask, read again · ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = await start(page);
    const log = page.locator('#log');
    const list = page.locator('#questions');
    const toggle = page.locator('#expandQuestions');
    const first = list.locator('.qbtn[data-qid=hotel]');
    const collapsed = (await list.boundingBox()).height;
    expect((await log.boundingBox()).height).toBeGreaterThanOrEqual(minLog);
    await atEdge(page);
    await expect(first).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator('#askSend')).toBeInViewport({ ratio: 0.99 });
    await toggle.press('Enter');
    await expect.poll(async () => (await list.boundingBox()).height).toBeGreaterThan(collapsed);
    await first.press('Escape');
    await expect(toggle).toBeFocused();
    await toggle.click();
    await first.click();
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    await expect(page.locator('#log .msg.alien').last()).toContainText('친구');
    await atEdge(page);
    await H.expectNoErrors(errors);
  });
}

test('visual viewport resize during a confirmation keeps the draft, the action and the latest answer in reach', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await start(page);
  await page.locator('#langInterp').click();
  const input = page.locator('#askInput');
  const text = '호텔 예약은 누구 이름으로 했어요?';
  await input.fill(text);
  await input.press('Enter');
  const viewport = (height) => page.evaluate(h => {
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, value: h });
    window.visualViewport.dispatchEvent(new Event('resize'));
  }, height);
  const confirm = page.locator('#askStatus [data-confirm=hotel]');
  // WebKit may present the old layout for a frame after the resize event.
  // The task bar also sits above the keyboard, so merely fitting in 430px isn't enough.
  for (const height of [430, 336, 430]) {
    await viewport(height);
    await expect.poll(() => page.evaluate(() => {
      const bottom = Math.min(visualViewport.height, document.querySelector('#taskNav').getBoundingClientRect().top);
      return ['#askInput', '#askSend', '#askStatus [data-confirm]'].every(sel => {
        const node = document.querySelector(sel), r = node.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= bottom && r.height >= 44 &&
          node.contains(document.elementFromPoint(r.x + r.width / 2, r.bottom - 3));
      });
    }), { timeout: 1500 }).toBe(true);
  }
  await page.locator('#askStatus .dismiss-offer').click();
  await expect(confirm).toHaveCount(0);
  await expect(input).toHaveValue(text);
  expect((await H.getState(page)).asked).toEqual([]);
  await input.press('Enter');
  await confirm.click();
  await expect(input).toHaveValue(text);
  await atEdge(page);
  await input.press('Enter');
  await expect(page.locator('#log .msg.alien').last()).toContainText('동반');
  await atEdge(page);
  await viewport(844);
  await atEdge(page);
  await H.expectNoErrors(errors);
});

test('closing and reopening the prompt within one frame keeps the latest answer in view', async ({page}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await start(page);
  await page.locator('#langInterp').click();
  const input = page.locator('#askInput');
  await input.fill('호텔 예약은 누구 이름으로 했어요?');
  await input.press('Enter');
  const confirm = page.locator('#askStatus [data-confirm=hotel]');
  await expect(confirm).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, value: 430 });
    window.visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect.poll(() => page.locator('#log').evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await atEdge(page);
  const expanded = await page.evaluate(() => {
    const log = document.querySelector('#log');
    const before = log.clientHeight;
    document.querySelector('.dismiss-offer').click();
    // Read between actions so the browser applies the intermediate scroll clamp.
    const grew = log.clientHeight > before;
    document.querySelector('#askForm').requestSubmit();
    return grew;
  });
  expect(expanded).toBe(true);
  await expect(confirm).toBeVisible();
  await atEdge(page);
  await confirm.click();
  await expect(page.locator('#log .msg.alien').last()).toContainText('친구');
  await atEdge(page);
  await H.expectNoErrors(errors);
});

test('a pinned answer travels to Evidence and a suggested follow-up waits for an explicit choice', async ({page}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await start(page);
  await page.locator('#langInterp').click();
  await H.ask(page, 'hotel');
  const reply = page.locator('#log .msg.alien').last();
  const words = await reply.locator('.msgtext').innerText();
  await reply.locator('.msg-lock-btn').click();
  await page.locator('.lock-jump').click();
  const pin = page.locator('#pinnedReply');
  await pin.locator('summary').click();
  await expect(pin.locator('blockquote')).toContainText(words);
  await page.locator('#doclist .docitem', {hasText:'호텔'}).click();
  await page.locator('#docview [data-field-name="예약자"] .doc-compare-btn').click();
  await expect(pin).toBeHidden();
  await expect(page.locator('#flowchips')).toContainText('서류 열람 · 호텔 바우처');
  await expect(page.locator('#flowchips')).not.toContainText('READ_');
  await page.locator('#docview .lock-follow').click();
  const q = page.locator('#questions [data-qid=bookingName]');
  await expect(q).toBeFocused();
  await expect(page.locator('#statementLockDock')).toBeHidden();
  expect((await H.getState(page)).asked).toEqual(['hotel']);
  await q.press('Enter');
  expect((await H.getState(page)).asked).toEqual(['hotel','bookingName']);
  await atEdge(page);
  await H.expectNoErrors(errors);
});
