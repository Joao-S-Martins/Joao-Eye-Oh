// What the bar does while scrolling. Styles: src/styles/bar.css.
const bar = document.querySelector<HTMLElement>('[data-bar]')!;
const find = (selector: string) => bar.querySelector<HTMLElement>(selector)!;

const between = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const blend = (from: string, to: string, share: number) =>
  `color-mix(in oklab, ${to} ${(share * 100).toFixed(1)}%, ${from})`;

/** Runs `update` at most once per frame while the page scrolls or changes size. */
function follow(update: () => void, measure?: () => void) {
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  addEventListener('scroll', queue, { passive: true });
  // Fires at once, and again when photos or the font change the page's size.
  new ResizeObserver(() => {
    measure?.();
    queue();
  }).observe(document.body);
  addEventListener('resize', () => {
    measure?.();
    queue();
  });
  document.fonts.ready.then(() => {
    measure?.();
    queue();
  });
  measure?.();
  update();
}

bar.dataset.live = '';
if (bar.dataset.bar === 'home') followHome();
else followPage();

function followPage() {
  const clearAtTop = 'over' in bar.dataset;
  // In a post, the bar takes the colour of the photo that fills the screen.
  const photos = [...document.querySelectorAll<HTMLElement>('[data-colour]')];
  follow(() => {
    if (clearAtTop) bar.toggleAttribute('data-over', scrollY < 40);
    if (!photos.length) return;
    let colour = photos[0]!.dataset.colour!;
    for (const photo of photos) {
      // 0 as the photo comes in from below, 1 once it has passed the middle.
      const share = between((0.75 - photo.getBoundingClientRect().top / innerHeight) / 0.5);
      if (share === 0) break;
      const next = photo.dataset.colour!;
      // Short photos overlap, so one blend can sit on top of another.
      colour = share === 1 ? next : blend(colour, next, smooth(share));
    }
    bar.style.setProperty('--deep', colour);
  });
}

function followHome() {
  const name = find('.name');
  const strip = find('.strip');
  const marker = find('.marker');
  const items = [...bar.querySelectorAll<HTMLElement>('[data-item]')];
  const hero = document.querySelector<HTMLElement>('[data-hero]')!;
  const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  const colours = [hero, ...sections].map((el) => el.style.getPropertyValue('--deep'));

  const mix = (from: number, to: number, t: number) => from + (to - from) * t;

  let screen = 0;
  let nameTop = 0;
  let nameSize = 1;
  let docked = 0;
  let barTop = 0;
  let tops: number[] = [];
  let spots: { left: number; right: number }[] = [];

  const measure = () => {
    screen = hero.offsetHeight;
    nameTop = name.offsetTop;
    nameSize = parseFloat(getComputedStyle(name).fontSize);
    docked = parseFloat(getComputedStyle(bar).getPropertyValue('--dock'));
    barTop = strip.offsetHeight;
    tops = sections.map((el) => el.getBoundingClientRect().top + scrollY);
    spots = items.map((el) => ({ left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth }));
  };

  follow(() => {
    const y = Math.max(0, scrollY);

    // The name rises quicker than the photo behind it, then settles in the bar.
    const p = between(y / (screen * 0.7));
    const rise = 1 - (1 - p) ** 2;
    const lift = ((barTop - docked) / 2 - nameTop) * rise;
    const size = mix(1, docked / nameSize, rise);
    name.style.transform = `translateY(${lift.toFixed(2)}px) scale(${size.toFixed(4)})`;
    strip.style.opacity = between((p - 0.8) / 0.2).toFixed(3);

    // Which section is coming in, and how far (0 to 1). -1 is the first screen.
    let from = -1;
    let t = 0;
    for (const [n, top] of tops.entries()) {
      const progress = between((0.75 - (top - y) / screen) / 0.5);
      if (progress === 1) from = n;
      else {
        t = smooth(progress);
        break;
      }
    }
    // A short last section never reaches the middle of the screen.
    if (tops.length && y > 0 && y + innerHeight >= document.body.offsetHeight - 2) {
      from = tops.length - 1;
      t = 0;
    }

    if (!spots.length) return;
    const to = Math.min(from + 1, spots.length - 1);
    const a = spots[from] ?? { left: spots[0]!.left, right: spots[0]!.left };
    const b = spots[to]!;
    marker.style.width = `${mix(a.right - a.left, b.right - b.left, t).toFixed(1)}px`;
    marker.style.transform = `translateX(${mix(a.left, b.left, t).toFixed(1)}px)`;
    bar.style.setProperty('--deep', blend(colours[from + 1]!, colours[to + 1]!, t));
    const now = t > 0.5 ? to : from;
    items.forEach((item, n) => {
      if (n === now) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
  }, measure);
}
