import { test, expect } from '@playwright/test';
import * as H from './helpers.js';

test.skip(process.env.INAD_TARGET === 'legacy', 'No casebook in v6.1');
const shot = async (page, id) => {
  if (process.env.ALBUM_SHOTS) await page.screenshot({ path: process.env.ALBUM_SHOTS + '/' + id + '.png', animations:'disabled' });
};
for (const width of [1440,390]) test('casebook · choose focus, complete, reopen and resume at ' + width, async ({page}) => {
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.setViewportSize({width,height:width===390?844:960});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(H.ENTRY);
  await expect(page.locator('#liveStartBtn')).toBeVisible();
  await shot(page, width+'-title');
  await page.locator('#startMoreSummary').click();
  await page.locator('#albumOpen').click();
  await expect(page.locator('.arrival')).toHaveCount(12);
  await page.waitForFunction(()=>[...document.querySelectorAll('.arrival img')].every(el=>el.naturalWidth>0));
  await shot(page, width+'-album');
  await page.locator('[data-episode="0"]').click();
  await page.locator('[data-route="0"]').click();
  expect((await H.currentCase(page)).id).toBe('ICN-S2-006');
  const tab = async (task) => { if (width===390) await page.locator('#taskNav [data-task='+task+']').click(); };
  await tab('interview');
  await page.locator('#langInterp').click();
  await H.ask(page,'hotel');
  await H.ask(page,'bookingName');
  await shot(page,width+'-interview');
  await page.locator('#log .msg.alien .msg-lock-btn').last().click();
  await tab('evidence');
  await page.locator('#doclist .docitem').nth(2).click();
  await page.locator('#docview .doc-field[data-field-name="투숙객"] .doc-compare-btn').first().click();
  await expect(page.locator('#statementLockDock')).toHaveAttribute('data-status','consistent');
  await page.locator('#docview .lock-close-btn').click();
  await tab('assessment');
  await expect(page.locator('#episodeTarget')).toContainText('누구와 이동할까? (1/2)');
  await page.locator('#clearBtn').click();
  if(await page.locator('#modalClose').isVisible()) { await page.locator('#modalClose').click(); await page.locator('#clearBtn').click(); }
  await H.continueDoc(page);
  await expect(page.locator('.arrival-review')).toContainText('대조함');
  await page.locator('.arrival-review').scrollIntoViewIfNeeded();
  await shot(page,width+'-review');
  await page.locator('.arrival-review summary').click();
  await expect(page.locator('.arrival-review details')).toContainText('항공예약');
  await page.locator('#nextPractice').click();
  await expect(page.locator('.album')).toContainText('1/12');
  await page.keyboard.press('Escape');
  await expect(page.locator('#liveRetry')).toBeVisible();
  await page.locator('#nextPractice').click();
  await page.locator('[data-episode="1"]').click();
  await page.locator('[data-route="1"]').click();
  expect((await H.currentCase(page)).id).toBe('ICN-S1-003');
  await page.reload();
  await expect(page.locator('#albumCount')).toHaveText('1 / 12');
  expect(await page.evaluate(()=>localStorage.getItem('inad-progress-v54'))).toBeNull();
  expect(errors).toEqual([]);
});

test('all twelve arrivals can be opened by keyboard on a narrow English screen', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  await page.emulateMedia({reducedMotion:'reduce'});
  const cases=new Set();
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  const enter=async selector=>{
    const el=page.locator(selector);
    await el.focus();
    await expect(el).toBeFocused();
    await page.keyboard.press('Enter');
  };
  for (let i=0;i<12;i++) {
    await page.goto(H.ENTRY);
    if (!i) await enter('#startLanguageBtn');
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    await enter('#startMoreSummary');
    await expect(page.locator('#albumOpen')).toContainText('Twelve arrivals');
    await enter('#albumOpen');
    await enter('[data-episode="'+i+'"]');
    const route=page.locator('[data-route="1"]');
    const question=await route.evaluate(el=>el.firstChild.textContent);
    expect(question).toMatch(/[A-Za-z]/);
    expect(await page.locator('#modalBody').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    await enter('[data-route="1"]');
    await expect(page.locator('#episodeTarget')).toContainText(question);
    cases.add((await H.currentCase(page)).id);
  }
  expect(cases.size).toBe(12);
  expect(errors).toEqual([]);
});
