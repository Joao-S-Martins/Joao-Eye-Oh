// Filters the list on the topics page while someone types. /topics?q=viola
// works as a link too.
import { matches } from './search';

const form = document.querySelector<HTMLFormElement>('[data-search]')!;
const input = form.querySelector('input')!;
const cloud = document.querySelector<HTMLElement>('[data-cloud]')!;
const status = document.querySelector<HTMLElement>('[data-status]')!;
const allPosts = status.textContent;
const cards = [...document.querySelectorAll<HTMLElement>('[data-post]')];

const texts: Promise<Record<string, string>> = fetch('/search.json').then((response) => {
  if (!response.ok) throw new Error(`search.json: ${response.status}`);
  return response.json();
});

async function search() {
  const query = input.value.trim();
  let index: Record<string, string>;
  try {
    index = await texts;
  } catch {
    if (query)
      status.textContent = 'Search didn’t load. Check your connection and reload the page.';
    return;
  }
  // Something else was typed while the words were loading.
  if (query !== input.value.trim()) return;

  let found = 0;
  for (const card of cards) {
    const hit = matches(index[card.dataset.post!] ?? '', query);
    card.closest('li')!.hidden = !hit;
    if (hit) found += 1;
  }
  cloud.hidden = query !== '';
  status.textContent = !query
    ? allPosts
    : found
      ? `${found === 1 ? '1 post' : `${found} posts`} with “${query}”`
      : `Nothing with “${query}”. Try fewer words, or clear the search to see every topic.`;
  history.replaceState(
    history.state,
    '',
    query ? `?q=${encodeURIComponent(query)}` : location.pathname,
  );
}

input.value ||= new URLSearchParams(location.search).get('q') ?? '';
input.addEventListener('input', search);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  input.blur(); // puts the phone's keyboard away
});
if (input.value) search();
