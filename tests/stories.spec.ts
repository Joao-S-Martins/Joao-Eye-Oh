import { expect, test, type Page } from '@playwright/test';

const STORIES = [
  '/posts/2022-09-cardoso-50th',
  '/posts/2022-10-sabbatical',
  '/posts/2024-06-coronation',
];

/** Scrolls so the element's top is `offset` screens below the top of the screen. */
async function scrollToElement(page: Page, selector: string, offset = 0, nth = 0) {
  await page.evaluate(
    ([selector, offset, nth]) => {
      const element = document.querySelectorAll(selector as string)[nth as number]!;
      const top = element.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top - (offset as number) * innerHeight, behavior: 'instant' });
    },
    [selector, offset, nth],
  );
  // Two frames: one for the scroll event, one for the update it asks for.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
}
const top = (page: Page, selector: string, nth = 0) =>
  page
    .locator(selector)
    .nth(nth)
    .evaluate((element) => Math.round(element.getBoundingClientRect().top));

for (const story of STORIES) {
  test(`${story} never scrolls sideways`, async ({ page }) => {
    await page.goto(story);
    const [content, screen] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(content).toBeLessThanOrEqual(screen!);
  });

  test(`${story} has a colour in place of every photo until it loads`, async ({ page }) => {
    await page.route(/\.webp$/, (route) => route.abort());
    await page.goto(story);
    const bare = await page
      .locator('.story .media:not(img)')
      .evaluateAll((all) =>
        all.filter((el) => /, 0\)$|transparent/.test(getComputedStyle(el).backgroundColor)),
      );
    expect(bare.length).toBe(0);
  });

  test(`${story} shows whole photos without exceeding the screen`, async ({ page }) => {
    await page.goto(story);
    const heights = await page
      .locator('.full')
      .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height / innerHeight));
    expect(Math.max(...heights)).toBeLessThanOrEqual(1.01);
  });
}

test('a photo behind a window stays still while the page moves', async ({ page }) => {
  await page.goto(STORIES[1]!);
  await scrollToElement(page, '.window', 0.8);
  const before = await top(page, '.window .pin');
  await scrollToElement(page, '.window', 0.2);
  expect(await top(page, '.window .pin')).toBe(before);
  // …and it really is drawn: something in the window is on top at its middle.
  const hit = await page
    .locator('.window')
    .first()
    .evaluate((el) => {
      const box = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(box.width / 2, box.top + box.height / 3));
    });
  expect(hit).toBe(true);
});

test('words under or beside a photo sit on its colour, in light and dark mode', async ({
  page,
}) => {
  await page.goto(STORIES[1]!);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    const wrong = await page.locator('.beside, .full .caption.below').evaluateAll((all) =>
      all.flatMap((el) => {
        const photo = el.parentElement!.closest<HTMLElement>('.full, .side')!;
        const own =
          photo.dataset.colour ?? photo.querySelector<HTMLElement>('.stay')!.dataset.colour;
        // On wide screens every caption lies on the photo itself.
        const onPhoto = el.matches('.caption') && innerWidth > innerHeight;
        const shown = getComputedStyle(el).backgroundColor;
        return onPhoto || shown === own ? [] : [`${el.textContent!.trim().slice(0, 20)}: ${shown}`];
      }),
    );
    expect(wrong).toEqual([]);
  }
});

test('captions lie see-through on whole photos', async ({ page }) => {
  await page.goto(STORIES[1]!);
  const captions = await page.locator('.full .caption:not(.below)').evaluateAll((all) =>
    all.map((el) => {
      const words = el.getBoundingClientRect();
      const photo = el.parentElement!.querySelector('.media')!.getBoundingClientRect();
      return {
        inside: words.top > photo.top && words.bottom < photo.bottom,
        seeThrough: /0\.\d+\)$/.test(getComputedStyle(el).backgroundColor),
      };
    }),
  );
  expect(captions.length).toBeGreaterThan(3);
  for (const caption of captions) expect(caption).toEqual({ inside: true, seeThrough: true });
});

test('frames around words keep their borders', async ({ page }) => {
  await page.goto(STORIES[1]!);
  for (const [frame, border] of [
    ['moving', '2px'],
    ['brackets', '16px'],
  ]) {
    const words = page.locator(`.frame.${frame}`);
    await expect(words).toHaveCSS('border-top-width', border!);
    await expect(words).toHaveCSS('border-left-style', 'solid');
  }
});

test('photos are fetched before they come into view', async ({ page }) => {
  await page.goto(STORIES[1]!);
  // The last photo of the glide, once the glide starts.
  await scrollToElement(page, '.glide', 0);
  const last = page.locator('.glide img').last();
  await expect(last).toHaveJSProperty('complete', true);
  expect(await last.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('gliding photos pin while the next one slides over', async ({ page }) => {
  await page.goto(STORIES[1]!);
  await scrollToElement(page, '.slide', 0.5, 1);
  // The first one is held just under the bar.
  const bar = await page.locator('.strip').evaluate((el) => el.clientHeight);
  expect(await top(page, '.slide', 0)).toBe(bar);
  expect(await top(page, '.slide', 1)).toBeGreaterThan(0);
  const style = await page
    .locator('.slide')
    .first()
    .evaluate((el) => ({
      out: Number((el as HTMLElement).style.getPropertyValue('--out')),
      zoom: getComputedStyle(el.querySelector('.media')!).transform,
    }));
  expect(style.out).toBeGreaterThan(0.4);
  expect(style.out).toBeLessThan(0.6);
  expect(style.zoom).toMatch(/matrix\(1\.0[4-6]/);
});

test('side photos sit beside the words when wide, above them when tall', async ({ page }) => {
  await page.goto(STORIES[0]!);
  const { photo, words, landscape } = await page.locator('.side').evaluate((el) => {
    const box = (selector: string) => el.querySelector(selector)!.getBoundingClientRect();
    return {
      photo: box('.stay').toJSON(),
      words: box('.beside').toJSON(),
      landscape: innerWidth > innerHeight,
    };
  });
  if (landscape) expect(words.left).toBeGreaterThanOrEqual(photo.right);
  else expect(words.top).toBeGreaterThanOrEqual(photo.bottom);
});

test('a photo opens full screen, and Back returns to the same place', async ({ page }) => {
  await page.goto(STORIES[0]!);
  await scrollToElement(page, '.fill a', 0);
  const before = await page.evaluate(() => scrollY);
  await page.locator('.fill a').first().click();
  await expect(page.locator('.pswp--open')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.pswp')).toHaveCount(0);
  expect(page.url()).toContain(STORIES[0]);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(5);
});

test('with less motion asked for, photos still slide but do not zoom', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(STORIES[1]!);
  await scrollToElement(page, '.slide', 0.5, 1);
  const media = page.locator('.slide .media').first();
  expect(await media.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  await expect(page.locator('[data-clip] video').first()).toHaveJSProperty('controls', true);
});
