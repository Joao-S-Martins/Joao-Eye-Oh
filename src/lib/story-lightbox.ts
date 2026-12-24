// Tap a photo to see all of it: swipe between photos, pinch to zoom.
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

for (const story of document.querySelectorAll<HTMLElement>('[data-story]')) {
  const lightbox = new PhotoSwipeLightbox({
    gallery: story,
    children: 'a[data-pswp-width]',
    // Only downloads when someone opens a photo.
    pswpModule: () => import('photoswipe'),
    bgOpacity: 1,
    // Pinned photos have no fixed place on the page to zoom out of.
    showHideAnimationType: 'fade',
  });

  // The back button closes the photo instead of leaving the story.
  let closedByBack = false;
  const onPopState = () => {
    closedByBack = true;
    const { pswp } = lightbox;
    // PhotoSwipe ignores close() while a photo is still fading in.
    if (pswp?.opener.isOpen) pswp.close();
    else pswp?.on('openingAnimationEnd', () => pswp.close());
  };
  lightbox.on('afterInit', () => {
    closedByBack = false;
    history.pushState({ lightbox: true }, '');
    addEventListener('popstate', onPopState);
  });
  lightbox.on('destroy', () => {
    removeEventListener('popstate', onPopState);
    if (!closedByBack) history.back();
  });
  lightbox.init();
}
