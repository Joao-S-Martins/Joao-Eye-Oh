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
| `npm run story -- <originals> <YYYY-MM-name>` | Turns a folder of photos into a story: [guide](docs/photo-stories.md) |
| `npm run verify` | Type check, lint, format check, unit tests and build |
| `npm run test:layout` | Checks the stories in `dist/` on seven screen shapes (first time: `npx playwright install`) |

## Where things live

| Path | What |
|---|---|
| `src/content/stories/` | One folder per photo story |
| `src/components/story/`, `src/styles/story.css` | The scroll effects |
| `src/pages/` | Routes (file path = URL) |
| `public/_redirects`, `public/_headers` | Cloudflare rules, including links from the old site |

The conventions follow the [FAASL v3 site](https://github.com/Joao-S-Martins/faasl/tree/v3).

## Inspirations

- [jack.ventures](http://jack.ventures/) and [its Inner Mongolia story](http://jack.ventures/sample/inner-mongolia/)
- [Photorama](https://sunbliss.github.io/photorama/)
- [Adobe Express Pages](https://www.adobe.com/express/) (formerly Spark Pages)
