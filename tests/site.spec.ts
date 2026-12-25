import { expect, test, type Page } from '@playwright/test';

/** Scrolls straight there and waits for the bar to catch up. */
async function scrollTo(page: Page, y: number) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
}
const box = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().toJSON());

for (const path of [
  '/',
  '/stories',
  '/music',
  '/topics',
  '/topics/faasl',
  '/posts/sample-thoughts',
])
  test(`${path} fits the screen, down to the smallest phone`, async ({ page }, info) => {
    if (info.project.name === 'iphone') await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const { content, menu, screen } = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      menu: Math.max(
        ...[...document.querySelectorAll('.menu a')].map((el) => el.getBoundingClientRect().right),
      ),
      screen: document.documentElement.clientWidth,
    }));
    expect(content).toBeLessThanOrEqual(screen);
    expect(menu).toBeLessThanOrEqual(screen);
  });

test('the name fills the first screen, then docks in the bar', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const start = await box(page, '.name');
  const screen = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: innerHeight,
  }));
  expect(start.width).toBeGreaterThan(screen.width * 0.8);
  expect(start.right).toBeLessThanOrEqual(screen.width);
  expect(start.bottom).toBeLessThanOrEqual(screen.height);

  await scrollTo(page, screen.height);
  const docked = await box(page, '.name');
  const strip = await box(page, '.strip');
  expect(docked.top).toBeGreaterThanOrEqual(0);
  expect(docked.bottom).toBeLessThanOrEqual(strip.bottom);
  await expect(page.locator('.strip')).toHaveCSS('opacity', '1');
});

test('the marker and the colour follow the sections', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const names = await page.locator('[data-item]').allInnerTexts();
  expect(names).toEqual(['Stories', 'Music', 'Workshop', 'Thoughts']);
  const colours = new Set<string>();
  for (const [n, name] of names.entries()) {
    const top = await page
      .locator('[data-section]')
      .nth(n)
      .evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await scrollTo(page, top);
    await expect(page.locator('[data-item][aria-current]')).toHaveText(name);
    const marker = await box(page, '.marker');
    const item = await page
      .locator('[data-item]')
      .nth(n)
      .evaluate((el) => el.getBoundingClientRect().toJSON());
    expect(Math.abs(marker.left - item.left)).toBeLessThan(2);
    expect(Math.abs(marker.right - item.right)).toBeLessThan(2);
    colours.add(
      await page.locator('.strip').evaluate((el) => getComputedStyle(el).backgroundColor),
    );
  }
  expect(colours.size).toBe(4);
});

test('a menu item on the home page goes to its section', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-item]', { hasText: 'Workshop' }).click();
  await expect(page.locator('[data-item][aria-current]')).toHaveText('Workshop');
  await expect(page.locator('#workshop h2')).toBeInViewport();
});

test('inside a post the bar stays and takes the colour of each photo', async ({ page }) => {
  await page.goto('/posts/2022-10-sabbatical');
  const colours = new Set<string>();
  for (const n of [0, 2, 5, 9]) {
    // Fill the screen with that photo.
    const { top, colour } = await page
      .locator('[data-colour]')
      .nth(n)
      .evaluate((el) => ({
        top: el.getBoundingClientRect().top + scrollY,
        colour: (el as HTMLElement).dataset.colour!,
      }));
    await scrollTo(page, top);
    const shown = await page
      .locator('[data-bar]')
      .evaluate((el) => (el as HTMLElement).style.getPropertyValue('--deep'));
    expect(shown).toContain(colour);
    colours.add(
      await page.locator('.strip').evaluate((el) => getComputedStyle(el).backgroundColor),
    );
    await expect(page.locator('.strip')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.menu')).toBeInViewport({ ratio: 1 });
  }
  expect(colours.size).toBeGreaterThan(2);
});

test('a tag in a post leads to everything with that tag, newest first', async ({ page }) => {
  await page.goto('/posts/sample-music');
  await page.locator('.filed').getByRole('link', { name: 'FAASL' }).click();
  await expect(page).toHaveURL('/topics/faasl');
  await expect(page.locator('[data-post] h2')).toHaveText([
    'Sample: a thought without a photo',
    'Sample: a music post',
  ]);
});

test('search answers while typing, and its address can be shared', async ({ page }) => {
  await page.goto('/topics');
  const shown = page.locator('[data-post]:visible h2');
  await expect(shown).toHaveCount(5);
  // Only in a caption of that story.
  await page.getByLabel('Search everything').fill('wagyu');
  await expect(shown).toHaveText(['31 Things I Did with 31 Days Off of Work']);
  await expect(page.locator('[data-cloud]')).toBeHidden();
  await expect(page).toHaveURL('/topics?q=wagyu');
  await page.reload();
  await expect(shown).toHaveCount(1);
  await page.getByLabel('Search everything').fill('zzz');
  await expect(page.getByRole('status')).toContainText('Nothing with');
  await page.getByLabel('Search everything').fill('');
  await expect(shown).toHaveCount(5);
});
