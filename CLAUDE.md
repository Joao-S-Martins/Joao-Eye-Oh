# Notes for Claude

- Guides: `docs/posts.md` (writing posts), `docs/deployment.md` (beta and release).
- **Children in photos: warn before anything is committed.** This repo is public, and git keeps every version of a photo, so a later blur doesn't hide the first one. For every new or changed photo or clip under `src/content/posts/`:
  1. Look at the photo itself, and at stills from all through a clip.
  2. List each one where a child can be recognized, with who is where ("left, in the red shirt"). Never guess who a child is or whether they're family; ask Joao.
  3. Wait for Joao's answer: keep, blur, crop or drop. Commit only after that, with the blurred version in place of the original.

  The photos in `2022-09-cardoso-50th` and `2022-10-sabbatical` are approved (December 2026). Those in `2024-06-coronation` are approved for beta without blurs (December 2026); ask Joao again before it's released.

- `docs/photos/events/2024/` holds Joao's originals. Never commit it.
- Before pushing: `npm run verify` and `npm run test:layout`.
