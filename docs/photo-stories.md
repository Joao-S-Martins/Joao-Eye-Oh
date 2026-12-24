# Photo stories

A story is a folder in `src/content/stories/` holding its photos, its clips and one `story.yaml`. The page scrolls through them with effects inspired by Adobe Spark Pages, on phones, tablets (either way up) and laptops.

## Make one

1. Put the originals (JPEG exports and videos) in a folder, e.g. `inbox/coronation/`. `inbox/` is never committed.
2. Run:
   ```sh
   npm run story -- inbox/coronation 2024-06-coronation
   ```
   It makes web-sized photos, removes all metadata (including location), converts clips to MP4 and writes a starter `story.yaml`. Run it again after adding photos; it leaves existing files alone. Clips need [ffmpeg](https://ffmpeg.org).
3. `npm run dev` and open `/stories/2024-06-coronation`. Without a `flow`, the site lays the photos out itself.
4. Add the words and a `flow` (below).

## Working on one with Claude

Ask Claude to look at every photo, then to:

- **Curate:** suggest which to keep, dropping blurry shots and near-duplicates. Delete the rest from the story folder.
- **Flag children:** list every photo or clip where a child can be recognized, and let Joao decide on each before it's published.
- **Describe:** write `alt` for each photo, and `focus` for any that gets cropped.
- **Tell the story:** ask Joao what happened rather than inventing it, then propose the `flow`.
- **Check** it at phone, tablet (both ways) and laptop sizes: `npm run build`, then `npm run test:layout`.

## story.yaml

```yaml
title: Coronation
date: "2024-06"            # or "2024-06-15"; keep the quotes
summary: One sentence for search results.
intro: Opening words, in Markdown.
cover: img-01.jpg          # fills the screen behind the title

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

`style` is `bar` (a band across the photo) or `card` (a rounded note). `at` is `top`, `middle` or `bottom`, plus `left`, `center` or `right` for cards. In a `glide`, captions scroll, so `at` has no effect.

## How it works

- `src/content.config.ts` checks every `story.yaml`; a typo or missing photo stops the build and says what's wrong. Missing `alt` text and unused photos are only noted in the build log.
- `src/lib/flow.ts` holds the automatic layout, `src/components/story/` the markup, `src/styles/story.css` the effects.
- Pinning and sliding are plain CSS. `src/lib/story-scroll.ts` adds the fade and zoom. Visitors who ask their device for less motion get the slides without the zoom.
- Photos that stay still use `position: fixed` inside a `clip-path`, not `background-attachment: fixed`, which iPhones and iPads ignore.
