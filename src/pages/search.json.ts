// What the search looks through: all the words of each post, simplified.
import type { APIRoute } from 'astro';
import { getPosts, type Post } from '../lib/posts';
import { simplify } from '../lib/search';
import { formatDate } from '../lib/text';
import { tagName } from '../lib/topics';

/** Every piece of text in a post's flow, wherever it is. */
function words(value: unknown): string[] {
  if (typeof value === 'string') return /\.(jpe?g|png|webp|mp4)$/.test(value) ? [] : [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(words);
  return [];
}

function searchable({ data, body }: Post) {
  const alts = Object.values(data.photos).map((photo) => photo.alt);
  const tags = data.tags.map(tagName);
  return simplify(
    [data.title, formatDate(data.date), data.summary, ...tags, body, ...words(data.flow), ...alts]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' '),
  );
}

export const GET: APIRoute = async () =>
  Response.json(Object.fromEntries((await getPosts()).map((post) => [post.id, searchable(post)])));
