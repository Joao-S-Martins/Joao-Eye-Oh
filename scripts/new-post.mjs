// Turns a folder of originals into a post folder.
//
//   npm run post -- <folder of originals> <YYYY-MM-name>
//   npm run post -- inbox/coronation 2024-06-coronation
//
// - Photos: turned upright, 2560 px on the long side, and all metadata removed
//   (including where the photo was taken).
// - Clips: H.264 MP4, which every phone plays, plus a still to show first.
// - post.md: a starter file. Without a `flow` the site lays the photos out
//   itself. See docs/posts.md.
//
// Safe to run again after adding photos: existing files are left alone.
import { execFile } from 'node:child_process';
import { access, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { basename, extname, join } from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const run = promisify(execFile);
const LONG_SIDE = 2560;
const MAX_BYTES = 25 * 1024 * 1024; // Cloudflare refuses bigger files
const PHOTO = /\.(jpe?g|png|webp|tiff?)$/i;
const CLIP = /\.(mp4|mov|m4v|webm)$/i;
const UNREADABLE = /\.(heic|heif|dng|cr2|cr3|rw2|arw|nef)$/i;

const [source, name] = process.argv.slice(2);
if (!source || !/^\d{4}-\d{2}(-\d{2})?-[a-z0-9-]+$/.test(name ?? '')) {
  console.error('Usage: npm run post -- <folder of originals> <YYYY-MM-name>');
  console.error('The name is lowercase with dashes, e.g. 2024-06-coronation');
  process.exit(1);
}

const target = join('src/content/posts', name);
const exists = (path) =>
  access(path).then(
    () => true,
    () => false,
  );
const slug = (file) =>
  basename(file, extname(file))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const found = (await readdir(source, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort(new Intl.Collator('en', { numeric: true }).compare);

const jobs = new Map();
for (const file of found) {
  if (UNREADABLE.test(file)) console.warn(`skipped ${file}: export it as JPEG first`);
  const type = PHOTO.test(file) ? 'jpg' : CLIP.test(file) ? 'mp4' : undefined;
  if (!type) continue;
  const output = `${slug(file)}.${type}`;
  if (jobs.has(output)) {
    console.error(`${file} and ${jobs.get(output)} would both become ${output}. Rename one.`);
    process.exit(1);
  }
  jobs.set(output, file);
}
if (!jobs.size) {
  console.error(`No photos or clips in ${source}`);
  process.exit(1);
}

async function photo(from, to) {
  await sharp(from)
    .rotate()
    .resize({ width: LONG_SIDE, height: LONG_SIDE, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(to);
}

async function clip(from, to) {
  const quiet = ['-v', 'error', '-n'];
  await run('ffmpeg', [
    ...quiet,
    '-i',
    from,
    '-map_metadata',
    '-1',
    '-vf',
    "scale='if(gte(iw,ih),-2,min(720,trunc(iw/2)*2))':'if(gte(iw,ih),min(720,trunc(ih/2)*2),-2)'",
    '-c:v',
    'libx264',
    '-crf',
    '25',
    '-preset',
    'medium',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '96k',
    '-movflags',
    '+faststart',
    to,
  ]);
  const still = to.replace(/\.mp4$/, '.poster.jpg');
  await run('ffmpeg', [...quiet, '-i', to, '-frames:v', '1', '-q:v', '3', still]);
}

await mkdir(target, { recursive: true });
const queue = [...jobs];
let made = 0;
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [output, from] = job;
    const to = join(target, output);
    if (await exists(to)) continue;
    await (output.endsWith('.jpg') ? photo : clip)(from, to);
    made += 1;
    const { size } = await stat(to);
    if (size > MAX_BYTES) console.warn(`${output} is over 25 MB; shorten it or it can't deploy`);
  }
}
// Half the processor, so the computer stays usable.
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, worker));

const post = join(target, 'post.md');
if (!(await exists(post))) {
  const files = [...jobs.keys()];
  await writeFile(
    post,
    [
      '---',
      `title: ${name.replace(/^[\d-]+/, '').replaceAll('-', ' ')}`,
      `date: "${name.match(/^\d{4}-\d{2}(-\d{2}(?=-))?/)[0]}"`,
      'draft: true # delete this line when it can go online',
      'tags: [stories]',
      `cover: ${files.find((file) => file.endsWith('.jpg')) ?? files[0]}`,
      '',
      '# What each photo shows, for people who cannot see it.',
      'photos:',
      ...files.map((file) => `  ${file}: { alt: "" }`),
      '',
      '# No flow yet, so the site lays the photos out itself (docs/posts.md).',
      '---',
      '',
    ].join('\n'),
  );
}
console.log(`${target}: ${made} new files, ${jobs.size} in total`);
if (made) {
  console.warn(
    [
      '',
      'BEFORE COMMITTING: look for children who are not family in the new photos and clips.',
      'Everything pushed is public, drafts included, and git keeps the unblurred version.',
      'Claude can list them and blur the ones you choose.',
    ].join('\n'),
  );
}
