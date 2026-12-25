// Everything about a story that needs JavaScript while scrolling. Without it,
// photos still pin and slide over one another (that's CSS); this adds the fade
// and zoom, fetches photos ahead and plays clips only while they're on screen.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Gliding photos: tell each one how far it has come in (--in), and the one
// underneath how far it is covered (--out). Only runs for glides on screen.
// They pin just under the bar.
const barTop = () => document.querySelector<HTMLElement>('.strip')?.offsetHeight ?? 0;
const active = new Set<HTMLElement>();
let queued = false;

function update() {
  queued = false;
  const start = barTop();
  const screen = innerHeight - start;
  for (const glide of active) {
    const slides = [...glide.querySelectorAll<HTMLElement>('.slide')];
    // Read everything first, then write, so the browser lays out once.
    const progress = slides.map((slide) =>
      Math.min(1, Math.max(0, 1 - (slide.getBoundingClientRect().top - start) / screen)),
    );
    slides.forEach((slide, i) => {
      slide.style.setProperty('--in', i === 0 ? '1' : progress[i]!.toFixed(3));
      slide.style.setProperty('--out', (progress[i + 1] ?? 0).toFixed(3));
    });
  }
}
function queue() {
  if (queued || !active.size) return;
  queued = true;
  requestAnimationFrame(update);
}

const glides = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) active.add(target as HTMLElement);
      else active.delete(target as HTMLElement);
    }
    queue();
  },
  { rootMargin: '25% 0px' },
);
document.querySelectorAll<HTMLElement>('[data-glide]').forEach((glide) => glides.observe(glide));
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);

// Fetch photos three screens ahead. Browsers left to themselves can wait until
// a photo is almost showing, which leaves holes on a phone connection.
const ahead = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      ahead.unobserve(target);
      for (const photo of target.querySelectorAll('img')) photo.loading = 'eager';
    }
  },
  { rootMargin: '300% 0px' },
);
document.querySelectorAll('[data-story] > *').forEach((step) => ahead.observe(step));

// Clips. People who ask for less motion keep the normal video controls instead.
const watcher = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const video = target.querySelector('video')!;
      // play() is refused in some battery-saving modes; the still stays up.
      if (isIntersecting) video.play().catch(() => (video.controls = true));
      else video.pause();
    }
  },
  { threshold: 0.25 },
);
if (!calm.matches) {
  for (const clip of document.querySelectorAll<HTMLElement>('[data-clip]')) {
    const video = clip.querySelector('video')!;
    const sound = clip.querySelector<HTMLButtonElement>('.sound')!;
    video.controls = false;
    sound.hidden = false;
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      sound.setAttribute('aria-pressed', String(!video.muted));
    });
    watcher.observe(clip);
  }
}
