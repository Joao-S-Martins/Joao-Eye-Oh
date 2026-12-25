# joao.io

Joao Eye Oh: photo stories, music and making things. A static site built with [Astro](https://astro.build).

## Run it

Needs Node 22.22 or newer (`.nvmrc` has the version to use).

```sh
npm install
npm run dev          # http://localhost:4321
npm run dev -- --host   # also reachable from phones and tablets on your Wi-Fi
```

| Command | What it does |
|---|---|
| `npm run post -- <originals> <YYYY-MM-name>` | Turns a folder of photos into a post: [guide](docs/posts.md) |
| `npm run verify` | Type check, lint, format check, unit tests and build |
| `npm run test:layout` | Builds the site with drafts and checks it on seven screen shapes (first time: `npx playwright install`) |

Every pushed branch gets its own beta address, and merging into `main` puts it online: [how it's deployed](docs/deployment.md).

## Where things live

| Path | What |
|---|---|
| `src/content/posts/` | One folder per post, of any kind |
| `src/lib/topics.ts` | The tags, and the introductions of the four sections |
| `src/components/site/`, `src/styles/bar.css` | The bar, cards and lists |
| `src/components/story/`, `src/styles/story.css` | The scroll effects |
| `src/pages/` | Routes (file path = URL) |
| `public/_redirects`, `public/_headers` | Cloudflare rules, including links from the old site |

The conventions follow the [FAASL v3 site](https://github.com/Joao-S-Martins/faasl/tree/v3).

## Inspirations

- [jack.ventures](http://jack.ventures/) and [its Inner Mongolia story](http://jack.ventures/sample/inner-mongolia/)
- [Photorama](https://sunbliss.github.io/photorama/)
- [Adobe Express Pages](https://www.adobe.com/express/) (formerly Spark Pages)
