// Every tag a post can have. A tag that isn't listed here stops the build, so
// "wood" and "woodwork" can't become two topics. Guide: docs/posts.md.

/** The four tags with their own landing page and a place on the home page, in menu order. */
export const SECTIONS = {
  stories: {
    name: 'Stories',
    intro: 'Trips, parties and ordinary days, told mostly in photos.',
  },
  music: {
    name: 'Music',
    intro: 'Folk tunes, performances and free arrangements to print and play along with.',
  },
  workshop: {
    name: 'Workshop',
    intro: 'Woodwork, gadgets and other things made in the shed.',
  },
  thoughts: {
    name: 'Thoughts',
    intro: 'Things on my mind, written down.',
  },
} as const;

/** All other tags, and how to write them. */
export const TOPICS = {
  camping: 'Camping',
  faasl: 'FAASL',
  family: 'Family',
  'san-francisco': 'San Francisco',
  'viola-da-terra': 'Viola da terra',
  woodwork: 'Woodwork',
} as const;

export type Section = keyof typeof SECTIONS;
export type Topic = keyof typeof TOPICS;
export type Tag = Section | Topic;

export const isSection = (tag: string): tag is Section => tag in SECTIONS;
export const sectionTags = Object.keys(SECTIONS) as Section[];
export const allTags = [...sectionTags, ...Object.keys(TOPICS)] as [Tag, ...Tag[]];

export const tagName = (tag: Tag): string => (isSection(tag) ? SECTIONS[tag].name : TOPICS[tag]);
export const tagUrl = (tag: Tag): string => (isSection(tag) ? `/${tag}` : `/topics/${tag}`);

interface Sortable {
  id: string;
  data: { date: string; tags: readonly Tag[] };
}

/** Newest first. Posts from the same day go by folder name, so the order never changes by itself. */
export const newestFirst = <T extends Sortable>(posts: readonly T[]): T[] =>
  [...posts].sort((a, b) => compare(b.data.date, a.data.date) || compare(b.id, a.id));
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export const withTag = <T extends Sortable>(posts: readonly T[], tag: Tag): T[] =>
  posts.filter((post) => post.data.tags.includes(tag));

/** The topics in use, A to Z, with how many posts each has. Sections aren't topics. */
export function countTopics(posts: readonly Sortable[]): { tag: Topic; count: number }[] {
  return (Object.keys(TOPICS) as Topic[])
    .map((tag) => ({ tag, count: withTag(posts, tag).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => TOPICS[a.tag].localeCompare(TOPICS[b.tag], 'en'));
}
