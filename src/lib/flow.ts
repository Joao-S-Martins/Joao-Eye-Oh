// The building blocks of a photo story, and the automatic layout used when a
// story has no `flow` of its own. Guide: docs/posts.md.

export type Caption = string | { text: string; style?: 'bar' | 'card'; at?: string };
export type Slide = string | { photo: string; caption?: Caption };
export type Beside = { text: string; frame?: 'brackets' | 'moving' } | { photo: string };

export interface Block {
  text?: string;
  fill?: string;
  full?: string;
  fixed?: string;
  window?: string;
  glide?: Slide[];
  grid?: string[];
  side?: string;
  beside?: Beside[];
  place?: 'left' | 'right';
  caption?: Caption;
}

export const KINDS = ['text', 'fill', 'full', 'fixed', 'window', 'glide', 'grid', 'side'] as const;
export type Kind = (typeof KINDS)[number];

/** Which kind of block this is. A block has exactly one kind. */
export function kindOf(block: Block): Kind {
  const kinds = KINDS.filter((kind) => block[kind] !== undefined);
  if (kinds.length !== 1) {
    throw new Error(
      `Each step of a flow needs exactly one of ${KINDS.join(', ')}; found ${kinds.join(' and ') || 'none'}`,
    );
  }
  return kinds[0]!;
}

/** Every photo and clip a flow uses. */
export function filesIn(flow: Block[]): string[] {
  return flow.flatMap((block) => [
    ...[block.fill, block.full, block.fixed, block.window, block.side].filter(
      (file) => file !== undefined,
    ),
    ...(block.grid ?? []),
    ...(block.glide ?? []).map((slide) => (typeof slide === 'string' ? slide : slide.photo)),
    ...(block.beside ?? []).flatMap((item) => ('photo' in item ? [item.photo] : [])),
  ]);
}

/**
 * Lays out photos in the order given. Wide ones take turns filling the screen,
 * gliding and showing through a window; tall ones, which would lose most of
 * themselves on a laptop, are grouped in grids.
 */
export function autoFlow(photos: { file: string; ratio: number }[]): Block[] {
  const flow: Block[] = [];
  let tall: string[] = [];
  const wide: string[] = [];
  let turn = 0;

  const flushTall = () => {
    if (tall.length === 1) flow.push({ full: tall[0]! });
    else if (tall.length) flow.push({ grid: tall });
    tall = [];
  };
  const flushWide = () => {
    while (wide.length) {
      const step = turn++ % 4;
      if (step === 1 && wide.length >= 3) flow.push({ glide: wide.splice(0, 3) });
      else if (step === 3 && wide.length >= 3) flow.push({ grid: wide.splice(0, 4) });
      else if (step === 2) flow.push({ window: wide.shift()! });
      else flow.push({ fill: wide.shift()! });
    }
  };

  for (const { file, ratio } of photos) {
    if (ratio < 1) {
      flushWide();
      tall.push(file);
      if (tall.length === 4) flushTall();
    } else {
      flushTall();
      wide.push(file);
    }
  }
  flushWide();
  flushTall();
  return flow;
}
