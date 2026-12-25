// All posts, newest first. Drafts show in `npm run dev`, `npm run build:drafts` and
// on beta, never on the real site.
import { getCollection, type CollectionEntry } from 'astro:content';
import { deepColour } from './colour';
import { newestFirst } from './topics';

export type Post = CollectionEntry<'posts'>;

// Cloudflare names the branch it builds: main is the real site, all others are betas.
const branch = process.env.CF_PAGES_BRANCH;
const isBeta = branch !== undefined && branch !== 'main';
const showDrafts = import.meta.env.DEV || import.meta.env.MODE === 'drafts' || isBeta;

export async function getPosts(): Promise<Post[]> {
  return newestFirst(await getCollection('posts', ({ data }) => showDrafts || !data.draft));
}

export const postUrl = (post: Post) => `/posts/${post.id}`;

/** The dark colour that goes with a post's cover (or another of its photos). */
export const postColour = (post?: Post, photo = post?.data.cover) =>
  deepColour(post && photo && `src/content/posts/${post.id}/${photo}`);
