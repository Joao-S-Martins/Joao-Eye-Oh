# Beta and release

Cloudflare Pages is connected to this GitHub repo and builds every push by itself. There are no deploy scripts and no Cloudflare keys in GitHub.

| | Beta | Real site |
|---|---|---|
| Comes from | Any branch except `main` | `main` |
| Address | `https://<branch>.joao-eye-oh.pages.dev` | https://joao.io |
| Drafts and samples | Shown, so they can be reviewed | Never |
| Search engines | Kept out by Cloudflare | Welcome |
| Tests | Run alongside; beta doesn't wait for them | Should be green before merging |

## The flow

1. Push a branch. Its beta address updates once Cloudflare has built it. Characters other than letters and digits become hyphens in the address, so `post/coronation` is at `post-coronation.joao-eye-oh.pages.dev`.
2. Meanwhile GitHub runs the checks (`.github/workflows/checks.yml`): types, lint, unit tests, and the layout tests on seven screen shapes.
3. Look at beta on a phone and a laptop, then open a pull request into `main`. It shows the beta link and the test results.
4. **Merging it is the release.** Only `main` reaches joao.io, so never push to it directly.

To undo a release: Cloudflare dashboard → the project → Deployments → an earlier one → Rollback.

Beta addresses are public to anyone who has or guesses the link, and so is everything pushed to this repo, drafts and their photos included. Decide about photos of children **before pushing**, not before merging.

## Cloudflare settings

Workers & Pages → `joao-eye-oh` → Settings → Build:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Build output directory | `dist`, set by `wrangler.jsonc` in this repo |
| Build cache | On (keeps resized photos between builds) |
| Production branch | `main` |

Node's version comes from `.nvmrc`. Delete a `NODE_VERSION` variable if there is one.

## Photos

Astro makes every photo size while building, and Cloudflare serves them as plain files. That's free, works the same on beta and locally, and never runs out of a monthly allowance. On an ordinary laptop the first two stories (274 image files) take 27 seconds to build from nothing and 7 seconds with the cache.

Limits of the free plan to keep in mind: 500 builds a month, 20 minutes a build, 20,000 files a site, 25 MiB a file. If the photos ever outgrow this repo, the originals can move to Cloudflare R2.

## Why it's simpler than FAASL

FAASL needs an approval before a release, so GitHub does its deploying, with keys, environments and tagged releases. Here one person reviews and merges, and the merge itself is the approval.
