import assert from 'node:assert/strict';
import test from 'node:test';
import { autoFlow, filesIn, kindOf } from '../src/lib/flow.ts';

const wide = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ file: `w${i}.jpg`, ratio: 4 / 3 }));

test('the automatic layout uses every photo once, in order', () => {
  for (let n = 0; n <= 25; n++) {
    const photos = wide(n).map((p, i) => ({ ...p, ratio: i % 5 === 3 ? 3 / 4 : p.ratio }));
    assert.deepEqual(
      filesIn(autoFlow(photos)),
      photos.map((p) => p.file),
    );
  }
});

test('tall photos never fill the screen on their own', () => {
  const tall = wide(9).map((p) => ({ ...p, ratio: 0.75 }));
  const kinds = autoFlow(tall).map(kindOf);
  assert.ok(kinds.every((kind) => kind === 'grid' || kind === 'full'));
});

test('a block needs exactly one kind', () => {
  assert.equal(kindOf({ glide: ['a.jpg'], caption: 'Hi' }), 'glide');
  assert.throws(() => kindOf({ fill: 'a.jpg', full: 'b.jpg' }), /fill and full/);
  assert.throws(() => kindOf({ caption: 'Hi' }), /found none/);
});

test('files are found inside glides and beside a side photo', () => {
  assert.deepEqual(
    filesIn([
      { glide: ['a.jpg', { photo: 'b.jpg', caption: 'B' }] },
      { side: 'c.jpg', beside: [{ text: 'Hi' }, { photo: 'd.jpg' }] },
    ]),
    ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'],
  );
});
