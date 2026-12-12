import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'v6.1 predates local analytics');
const snap = (page) => page.evaluate(() => window.INADSystem.analytics());

test('a broken aggregate cannot interrupt the first interview, verdict, debrief or retry', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('inad-analytics-v11', '{"version":1,"totals":null}'));
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  await H.solveClearDebrief(page);
  const s = await snap(page);
  expect(s.totals).toMatchObject({ sessionsStarted: 1, sessionsCompleted: 1, casesStarted: 1, casesCompleted: 1, modesPlayed: { live: 1 } });
  expect(s.totals.questionsAsked).toBeGreaterThan(0);
  expect(s.cases['ICN-S2-006']).toMatchObject({ starts: 1, completions: 1, questions: s.totals.questionsAsked });
  await page.locator('#liveRetry').click();
  expect((await snap(page)).rates).toMatchObject({ caseCompletionRate: 50, sessionCompletionRate: 50 });
  await H.expectNoErrors(errors);
});

for (const [mode, button] of [['quick', '#quickStartBtn'], ['daily', '#dailyCaseBtn'], ['shift', '#startBtn']]) {
  test(`the ${mode} entry emits one session and one case`, async ({ page }) => {
    const errors = await H.openGame(page);
    if (mode === 'shift') await H.startShift(page);
    else await page.locator(button).click();
    expect((await snap(page)).totals).toMatchObject({ sessionsStarted: 1, casesStarted: 1, modesPlayed: { [mode]: 1 } });
    await H.expectNoErrors(errors);
  });
}
