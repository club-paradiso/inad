import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Live interview belongs to the modern app.');

async function start(page) {
  await H.openGame(page);
  await H.startLiveCase(page); // ICN-S2-005 vertical slice
  await expect(page.locator('body')).toHaveClass(/mode-case/);
}

test('one-click live start has no blocking callout, and a language barrier suggests an interpreter', async ({ page }) => {
  await start(page);
  await expect(page.locator('#callout')).not.toHaveClass(/\bon\b/);
  await expect(page.locator('#liveNextButton')).toContainText(/이 질문하기|Ask/);
  // This fixed live case has language level L2: basic questions can be understood,
  // but financial questions require L3 until an interpreter joins.
  await page.locator('#questions .qbtn[data-qid="funds"]').click();
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(page.locator('#liveNextButton')).toContainText(/통역 연결|Call interpreter/);
  await page.locator('#liveNextButton').click();
  expect((await H.getState(page)).language.interpreterActive).toBe(true);
  await expect(page.locator('#liveNextButton')).toContainText(/이 질문하기|Ask/);
});

test('beginner next step offers one safe question, then moves to evidence without an automatic decision', async ({ page }) => {
  await start(page);
  await expect(page.locator('#liveNextStep')).toBeVisible();
  await expect(page.locator('#liveNextButton')).toContainText(/이 질문하기|Ask/);
  await expect(page.locator('#liveInputScope')).toContainText(/사건|scenario/);
  await page.locator('#langInterp').click();
  await page.locator('#liveNextButton').click();
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(page.locator('#liveNextButton')).toContainText(/자료 화면|Open evidence/);
  await page.locator('#liveNextButton').click();
  await expect(page.locator('body')).toHaveAttribute('data-task', 'evidence');
  expect((await H.getState(page)).ended).toBe(false);
});

test('unrecognised text stays editable and the next question can still be asked', async ({ page }) => {
  await start(page);
  await page.locator('#langInterp').click();
  const input = page.locator('#askInput');
  await input.fill('좋아하는 음식이 뭐예요?');
  await input.press('Enter');
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(input).toHaveValue('좋아하는 음식이 뭐예요?');
  await expect(page.locator('#askStatus')).toContainText('다른 말로 다시 질문');
  await input.fill('방문 목적이 무엇입니까');
  await input.press('Enter');
  if (await page.locator('#askStatus [data-confirm]').count()) await page.locator('#askStatus [data-confirm]').click();
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  expect((await H.getState(page)).asked).toContain('purpose');
  await expect(input).toHaveValue('');
});

test('optional model only proposes a question; examiner must explicitly confirm', async ({ page }) => {
  await page.route('**/api/npc', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: route.request().method() === 'GET'
      ? JSON.stringify({ available: true, tasks: ['classify'] })
      : JSON.stringify({ ok: true, questionId: 'purpose', reason: 'model' }) // /api/npc contract (docs/npc-intelligence)
  }));
  await start(page);
  await page.locator('#langInterp').click();
  const input = page.locator('#askInput');
  await input.fill('what did the purple cloud say');
  await input.press('Enter');
  await expect(page.locator('#askStatus [data-confirm]')).toHaveCount(1);
  await expect(input).toHaveValue('what did the purple cloud say');
  expect((await H.getState(page)).asked).not.toContain('purpose');
  await page.locator('#askStatus [data-confirm]').click();
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  expect((await H.getState(page)).asked).toContain('purpose');
  await expect(input).toHaveValue('');
});

test('the mic recognition language follows interview language, not English UI', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('inad-locale', 'en');
    class FakeRecognition {
      start() { window.__heardLang = this.lang; }
      stop() { this.onend?.(); }
      abort() {}
    }
    window.SpeechRecognition = FakeRecognition;
    window.webkitSpeechRecognition = FakeRecognition;
  });
  await start(page);
  await page.locator('#micBtn').click();
  await expect(page.locator('#voiceBrowser')).toBeVisible();
  await page.locator('#voiceBrowser').click();
  await expect.poll(() => page.evaluate(() => window.__heardLang)).toBe('ko-KR');
});

test('on a phone, the passenger portrait exposes an immediate interview entry action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const cta = page.locator('#boothInterviewCta');
  await expect(cta).toBeVisible();
  await expect(cta).toContainText(/질문하러 가기|Go to questions/);
  await cta.click();
  await expect(page.locator('body')).toHaveAttribute('data-task', 'interview');
  await expect(page.locator('#askInput')).toBeVisible();
  // The suggested question itself replaces a duplicate guided action on the phone.
  const first = page.locator('#questions .qbtn[data-qid]').first();
  await expect(first).toBeInViewport({ ratio: 0.95 });
  const id = await first.getAttribute('data-qid');
  await first.click();
  await expect.poll(async () => (await H.getState(page)).asked).toContain(id);
});

test('mobile interview keeps the intended question through interpretation, a prerequisite and a corrected follow-up', async ({page}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await H.openGame(page);
  await H.startLiveCase(page, 'ICN-S2-006');
  await page.locator('#taskNav [data-task=interview]').click();
  const input = page.locator('#askInput');
  const ask = async text => { await input.fill(text); await input.press('Enter'); };
  const status = page.locator('#askStatus');
  await ask('그 친구분 성함이 어떻게 되세요?');
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  const retry = status.locator('[data-retry-interpreter]');
  await expect(retry).toBeVisible();
  expect((await H.getState(page)).asked).toEqual([]);
  await retry.click();
  await expect(input).toHaveValue('');
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  expect((await H.getState(page)).asked).toEqual(['friend']);
  const text = '호텔 예약은 누구 이름으로 했어요?';
  await ask(text);
  await expect(status.locator('[data-confirm=hotel]')).toBeVisible();
  await expect(status).not.toContainText(/대표 예약자|Nadia|동반 투숙객/);
  await input.press('Enter');
  await expect(input).toHaveValue(text);
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  expect((await H.getState(page)).asked).toEqual(['friend','hotel']);
  await expect(page.locator('#log .msg.officer').last()).not.toContainText(text);
  await ask('그럼 본인 이름도 거기 있어요?');
  await expect(status.locator('[data-confirm=bookingName]')).toBeVisible();
  await input.fill(text);
  await expect(status.locator('[data-confirm]')).toHaveCount(0);
  await input.press('Enter');
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(page.locator('#log .msg.alien').last()).toContainText('동반 투숙객');
  expect((await H.getState(page)).asked).toEqual(['friend','hotel','bookingName']);
  await H.expectNoErrors(errors);
});

test('registration expiry works in English without first asking it as a residence question', async ({page}) => {
  const errors = await H.openGame(page);
  await H.startLiveCase(page, 'ICN-S1-003');
  await page.locator('#uiLanguageBtn').click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  const input = page.locator('#askInput');
  const status = page.locator('#askStatus');
  const text = 'When does your registration card expire?';
  await input.fill(text);
  await input.press('Enter');
  const pre = status.locator('[data-confirm=residence]');
  await expect(pre).toContainText('registration card');
  await expect(status).not.toContainText(/2027|expiry|[가-힣]/);
  expect((await H.getState(page)).asked).toEqual([]);
  await pre.click();
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  await expect(input).toHaveValue(text);
  expect((await H.getState(page)).asked).toEqual(['residence']);
  await input.press('Enter');
  await expect(page.locator('#log .msg.pending')).toHaveCount(0);
  expect((await H.getState(page)).asked).toEqual(['residence','expiry']);
  await expect(page.locator('#log .msg.alien').last()).toContainText('2027');
  await expect(input).toHaveValue('');
  await H.expectNoErrors(errors);
});
