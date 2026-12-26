import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { KINDS } from './lib/flow';
import { allTags } from './lib/topics';

const file = z
  .string()
  .regex(/\.(jpg|jpeg|png|webp|mp4)$/, 'must be a photo or .mp4 in the folder');

const caption = z.union([
  z.string(),
  z.strictObject({
    text: z.string(),
    /** bar: a band across the photo. card: a rounded note on top of it. */
    style: z.enum(['bar', 'card']).optional(),
    /** Where it sits: "bottom", "top left", "middle right"… or "below" a whole photo. */
    at: z
      .string()
      .regex(
        /^(below|(top|middle|bottom)( (left|center|right))?)$/,
        'e.g. "bottom", "top left" or "below"',
      )
      .optional(),
  }),
]);

const block = z
  .strictObject({
    text: z.string().optional(),
    fill: file.optional(),
    full: file.optional(),
    fixed: file.optional(),
    window: file.optional(),
    glide: z
      .array(z.union([file, z.strictObject({ photo: file, caption: caption.optional() })]))
      .min(2)
      .optional(),
    grid: z.array(file).min(2).optional(),
    side: file.optional(),
    beside: z
      .array(
        z.union([
          z.strictObject({
            text: z.string(),
            /** brackets: thick square brackets. moving: a thin border whose gaps wander. */
            frame: z.enum(['brackets', 'moving']).optional(),
          }),
          z.strictObject({ photo: file }),
        ]),
      )
      .optional(),
    place: z.enum(['left', 'right']).optional(),
    caption: caption.optional(),
  })
  .refine((value) => KINDS.filter((kind) => value[kind] !== undefined).length === 1, {
    message: `needs exactly one of: ${KINDS.join(', ')}`,
  })
  .refine((value) => (value.side === undefined) === (value.beside === undefined), {
    message: '`side` and `beside` go together',
  });

// Every post: one folder each, with post.md next to its photos and clips. Tags
// decide where a post shows up. Guide: docs/posts.md.
const posts = defineCollection({
  loader: glob({
    pattern: '*/post.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.split('/')[0]!,
  }),
  schema: z.strictObject({
    title: z.string(),
    date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'YYYY-MM or YYYY-MM-DD, in quotes'),
    summary: z.string().optional(),
    tags: z
      .array(
        z.enum(allTags, {
          error: ({ input }) =>
            `"${input}" isn't a tag in src/lib/topics.ts: ${allTags.join(', ')}`,
        }),
      )
      .min(1),
    /** Drafts only show while working on the site, never online. */
    draft: z.boolean().default(false),
    cover: file.optional(),
    /** Shown on the home page instead of the cover while this is the newest story. */
    hero: file.optional(),
    photos: z
      .record(
        file,
        z.strictObject({
          alt: z.string(),
          /** The point to keep in view when the photo is cropped: "x% y%". */
          focus: z
            .string()
            .regex(/^\d{1,3}% \d{1,3}%$/, 'two percentages, e.g. "50% 30%"')
            .optional(),
        }),
      )
      .default({}),
    flow: z.array(block).optional(),
  }),
});

export const collections = { posts };
