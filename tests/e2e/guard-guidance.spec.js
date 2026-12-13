import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Contextual coaching was added after v6.');

test('a premature decision offers one lead without revealing the solution or counting an action', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  await page.goto(H.ENTRY);
  await page.locator('#liveStartBtn').click();
  await page.locator('#taskNav [data-task=assessment]').click();
  const before = await H.getState(page);
  await page.locator('#clearBtn').click();
  const body = page.locator('#modalBody');
  await expect(body).not.toContainText(/남은 확인|입국재심|PNR|대표 예약자|동행 친구의 성명|Nadia/);
  await expect(body).toContainText('숙소');
  const more = body.locator('summary');
  await expect(more).toBeVisible();
  const touchHeight = (await more.boundingBox()).height;
  await expect(body.locator('details p')).toBeHidden();
  await expect(page.locator('#modalClose')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(more).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(body.locator('details p')).toBeVisible();
  await expect(body.locator('details p')).toContainText('투숙객');
  await page.keyboard.press('Escape');
  await expect(page.locator('#clearBtn')).toBeFocused();
  const after = await H.getState(page);
  for (const key of ['asked','looked','performed','strikes','score','caseWorkSeconds']) expect(after[key]).toEqual(before[key]);
  expect(touchHeight).toBeGreaterThanOrEqual(44);
});

test('the hint changes with the acquired answers and displays the recorded progress in English', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(H.ENTRY);
  await page.locator('#liveStartBtn').click();
  await H.ensureCommunication(page);
  await H.ask(page, 'hotel');
  await H.ask(page, 'bookingName');
  await page.locator('#uiLanguageBtn').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('#clearBtn').click();
  const body = page.locator('#modalBody');
  await expect(body).toContainText('Who is travelling together?');
  await expect(body).toContainText('Questions 2 · Lookups 0');
  await expect(body).not.toContainText(/Nadia|GA878|secondary|guest list|[가-힣]/i);
});
