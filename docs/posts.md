# Posts

Every post is a folder in `src/content/posts/` holding one `post.md` and its photos and clips. Photo stories, music, workshop projects and thoughts all work the same way; **tags** decide where a post shows up.

## Tags

```yaml
tags: [stories, music, faasl]
```

- `stories`, `music`, `workshop` and `thoughts` are the four sections. Each has its own landing page and a place on the home page, which shows its newest post and the three before it. A post can be in more than one.
- Every other tag is a topic, with a plainer page at `/topics/<tag>` listing everything that has it, whichever section it's in.
- `/topics` has the tag cloud and a search through the words of every post.
- Lists always go from newest to oldest. A section joins the menu and the home page with its first post.
- All tags are listed in `src/lib/topics.ts`, with the introductions of the four sections. Add new ones there first; a tag that isn't listed stops the build, which catches typos.

## Write one

Make a folder named `YYYY-MM-name` with a `post.md`. Settings go between the `---` lines, and the words below them in [Markdown](https://www.markdownguide.org/basic-syntax/):

```markdown
---
title: A new bench
date: "2025-03-08"
tags: [workshop, woodwork]
cover: bench.jpg
---

It started with a **very** wobbly stool.

![The finished bench](bench-2.jpg)
```

A post needs no photos at all. Photos in the folder that the words don't show are laid out below them, with the scroll effects described further down.

`draft: true` keeps a post off the real site while it still shows in `npm run dev` and on [beta](deployment.md). The three `sample-` posts are drafts, so there's something in every section while working on the site; the layout tests use them.

## Make a photo story

1. Put the originals (JPEG exports and videos) in a folder, e.g. `inbox/coronation/`. `inbox/` is never committed.
2. Run:
   ```sh
   npm run post -- inbox/coronation 2024-06-coronation
   ```
   It makes web-sized photos, removes all metadata (including location), converts clips to MP4 and writes a starter `post.md`, marked as a draft. Run it again after adding photos; it leaves existing files alone. Clips need [ffmpeg](https://ffmpeg.org).
3. `npm run dev` and open `/posts/2024-06-coronation`. Without a `flow`, the site lays the photos out itself.
4. Add the words, the tags and a `flow` (below), then delete the `draft` line.

## Working on one with Claude

Ask Claude to look at every photo, then to:

- **Curate:** suggest which to keep, dropping blurry shots and near-duplicates. Delete the rest from the post folder.
- **Flag children:** list every photo or clip where a child can be recognized, and let Joao decide on each: keep, blur, crop or drop. This comes **before the first commit**, because the repo is public and keeps old versions. `npm run post` gives a reminder.
- **Describe:** write `alt` for each photo, and `focus` for any that gets cropped.
- **Tell the story:** ask Joao what happened rather than inventing it, then propose the `flow`.
- **Tag** it from the list in `src/lib/topics.ts`, suggesting new topics only when several posts would share them.
- **Check** it at phone, tablet (both ways) and laptop sizes: `npm run test:layout`.

## Settings of a post

```yaml
title: Coronation
date: "2024-06"            # or "2024-06-15"; keep the quotes
summary: One sentence for search results.
tags: [stories, family]
draft: true                # delete when it can go online
cover: img-01.jpg          # fills the screen behind the title
hero: img-07.jpg           # optional: used on the home page while this is the newest story

photos:
  img-01.jpg: { alt: What it shows, focus: "50% 30%" }

flow:
  - fill: img-02.jpg
    caption: Words on the photo
  - text: A paragraph in **Markdown**.
```

`focus` is the point to keep in view when a photo is cropped: across, then down. A wide photo on a phone loses most of its sides, so it matters most for people.

### Steps of a flow

| Step | What it does | Good for |
|---|---|---|
| `fill: photo` | Fills the screen, cropped around `focus` | Scenery, details, one clear subject |
| `full: photo` | Shows the whole photo, never taller than the screen | Groups, charts, anything that can't be cropped |
| `fixed: photo` | Fills the screen and stays still while the page slides past | A pause between chapters |
| `window: photo` | A shorter opening onto a photo that stays still | Texture, places |
| `glide: [photos]` | Photos pin and slide over one another | One place or moment from several angles |
| `grid: [photos]` | Rows of whole photos that always end flush | Many small moments, tall photos |
| `side: photo` with `beside:` | The photo stays while words and photos scroll beside it. On tall screens they slide over it. `place: right` swaps sides | Longer writing |
| `text: words` | Markdown | Chapters |

Clips (`.mp4`) work anywhere a photo does. They play silently while on screen, with a Sound button.

### Captions

Any step except `text` and `side` takes a `caption`, and so does each photo in a `glide`:

```yaml
- fill: img-03.jpg
  caption: { text: Look up, style: card, at: top left }
- glide:
    - photo: img-04.jpg
      caption: Scrolls up over this photo
    - img-05.jpg
```

`style` is `bar` (a band across the photo) or `card` (a rounded note). `at` is `top`, `middle` or `bottom`, plus `left`, `center` or `right` for cards. For a `full` photo, `at: below` keeps the band off it on tall screens, for charts and groups where it would hide something. In a `glide`, captions scroll, so `at` has no effect.

### Frames

Words beside a photo can have a frame: `brackets` (thick square brackets) or `moving` (a thin border whose gaps wander).

```yaml
- side: img-06.jpg
  beside:
    - frame: brackets
      text: Words in **Markdown**.
```

## How it works

- `src/content.config.ts` checks every `post.md`; a typo or missing photo stops the build and says what's wrong. Missing `alt` text and unused photos are only noted in the build log.
- `src/lib/flow.ts` holds the automatic layout, `src/components/story/` the markup, `src/styles/story.css` the effects.
- `src/lib/bar.ts` moves the name and the marker and blends the bar's colour; `src/styles/bar.css` draws them. Colours are picked from the photos when the site is built (`src/lib/colour.ts`): each section's newest cover on the home page, and each photo inside a post. Until a photo has loaded, its colour fills its place.
- Pinning and sliding are plain CSS. `src/lib/story-scroll.ts` adds the fade and zoom. Visitors who ask their device for less motion get the slides without the zoom.
- Photos that stay still use `position: fixed` inside a `clip-path`, not `background-attachment: fixed`, which iPhones and iPads ignore.
