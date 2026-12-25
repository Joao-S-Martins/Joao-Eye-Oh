// Finds a post's photos and clips by file name.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('/src/content/posts/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const clips = import.meta.glob<string>('/src/content/posts/*/*.mp4', {
  eager: true,
  import: 'default',
  query: '?url',
});

const path = (post: string, file: string) => `/src/content/posts/${post}/${file}`;

export interface Media {
  /** The photo, or the still shown before a clip plays. */
  image: ImageMetadata;
  clip?: string;
  ratio: number;
}

export function findMedia(post: string, file: string): Media {
  const clip = clips[path(post, file)];
  const image = images[path(post, clip ? file.replace(/\.mp4$/, '.poster.jpg') : file)];
  if (!image) {
    throw new Error(
      `${post}/post.md mentions ${file}, but it isn't in the folder. Files there: ${filesOf(post).join(', ')}`,
    );
  }
  return { image, clip, ratio: image.width / image.height };
}

/** Every photo and clip in a post's folder, in natural order (2 before 10). */
export function filesOf(post: string): string[] {
  return [...Object.keys(images), ...Object.keys(clips)]
    .filter((key) => key.startsWith(path(post, '')) && !key.endsWith('.poster.jpg'))
    .map((key) => key.slice(path(post, '').length))
    .sort(new Intl.Collator('en', { numeric: true }).compare);
}
