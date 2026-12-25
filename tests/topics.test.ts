import assert from 'node:assert/strict';
import test from 'node:test';
import { matches, simplify } from '../src/lib/search.ts';
import { countTopics, newestFirst, tagUrl, withTag, type Tag } from '../src/lib/topics.ts';

const post = (id: string, date: string, ...tags: Tag[]) => ({ id, data: { date, tags } });
const ids = (posts: { id: string }[]) => posts.map(({ id }) => id);

const posts = newestFirst([
  post('renewal', '2022-09-17', 'stories', 'family'),
  post('concert', '2024-06-15', 'music', 'faasl'),
  post('sabbatical', '2022-10', 'stories', 'family'),
  post('parade', '2024-06-15', 'stories', 'music', 'faasl'),
  post('why-we-play', '2025-01-02', 'thoughts', 'faasl'),
]);

test('posts go from newest to oldest, with or without a day', () => {
  assert.deepEqual(ids(posts), ['why-we-play', 'parade', 'concert', 'sabbatical', 'renewal']);
});

test('a topic gathers posts from every section, still newest first', () => {
  assert.deepEqual(ids(withTag(posts, 'faasl')), ['why-we-play', 'parade', 'concert']);
});

test('a post can be in two sections', () => {
  assert.deepEqual(ids(withTag(posts, 'music')), ['parade', 'concert']);
  assert.deepEqual(ids(withTag(posts, 'stories')), ['parade', 'sabbatical', 'renewal']);
});

test('the cloud counts topics in use and leaves the four sections out', () => {
  assert.deepEqual(countTopics(posts), [
    { tag: 'faasl', count: 3 },
    { tag: 'family', count: 2 },
  ]);
});

test('sections have their own page, topics share a plainer one', () => {
  assert.equal(tagUrl('music'), '/music');
  assert.equal(tagUrl('faasl'), '/topics/faasl');
});

test('search ignores accents and capitals and needs every word', () => {
  const text = simplify('João plays the Viola da Terra');
  assert.ok(matches(text, 'joao VIOLA'));
  assert.ok(matches(text, 'terr'));
  assert.ok(!matches(text, 'joao trumpet'));
  assert.ok(matches(text, ''));
});
