// Finds a story's photos and clips by file name.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('/src/content/stories/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const clips = import.meta.glob<string>('/src/content/stories/*/*.mp4', {
  eager: true,
  import: 'default',
  query: '?url',
});

const path = (story: string, file: string) => `/src/content/stories/${story}/${file}`;

export interface Media {
  /** The photo, or the still shown before a clip plays. */
  image: ImageMetadata;
  clip?: string;
  ratio: number;
}

export function findMedia(story: string, file: string): Media {
  const clip = clips[path(story, file)];
  const image = images[path(story, clip ? file.replace(/\.mp4$/, '.poster.jpg') : file)];
  if (!image) {
    throw new Error(
      `${story}/story.yaml mentions ${file}, but it isn't in the folder. Files there: ${filesOf(story).join(', ')}`,
    );
  }
  return { image, clip, ratio: image.width / image.height };
}

/** Every photo and clip in a story's folder, in natural order (2 before 10). */
export function filesOf(story: string): string[] {
  return [...Object.keys(images), ...Object.keys(clips)]
    .filter((key) => key.startsWith(path(story, '')) && !key.endsWith('.poster.jpg'))
    .map((key) => key.slice(path(story, '').length))
    .sort(new Intl.Collator('en', { numeric: true }).compare);
}
