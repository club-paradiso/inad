import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'Debrief journal introduced after v6');

test('a later answer changes the journal and a fresh interview carries no earlier quote', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await H.openGame(page);
  await page.locator('#liveStartBtn').click();
  const journal = page.locator('.debrief .desk-journal');
  for (const ask of [true, false]) {
    await page.locator('#langInterp').click();
    await H.ask(page, 'hotel');
    await H.ask(page, 'bookingName');
    if (ask) { await H.ask(page, 'funds'); await H.ask(page, 'separateFunds'); }
    await H.ask(page, 'friend');
    await H.ask(page, 'itinerary');
    await H.lookup(page, 'pnr');
    await H.lookup(page, 'contact');
    // The modal keeps its last contents while closed. It must not be visible.
    await expect(journal).toBeHidden();
    await page.locator('#secondaryBtn').click();
    await H.procAct(page, 'back');
    await page.locator('#clearBtn').click();
    await H.continueDoc(page);
    const quote = ask ? '제 카드와 현금이 따로 있습니다.' : '저도 동반 투숙객으로 등록돼 있습니다.';
    await expect(journal.locator('blockquote')).toContainText(quote);
    await expect(page.locator('#log')).toContainText(quote);
    if (ask) await page.locator('#liveRetry').click();
    else await expect(journal).not.toContainText('카드와 현금');
  }
  await H.expectNoErrors(errors);
});
