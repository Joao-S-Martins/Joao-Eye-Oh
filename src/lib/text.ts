// Markdown in a post's settings (captions and text blocks). It's our own text, so it isn't sanitized.
import { marked } from 'marked';

export const inline = (text: string) => marked.parseInline(text, { async: false });
export const block = (text: string) => marked.parse(text, { async: false });

/** "2022-10" → "October 2022"; "2022-09-17" → "September 17, 2022" */
export function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: day ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(Date.UTC(year!, month! - 1, day ?? 1));
}
