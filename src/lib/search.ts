// Search that ignores capitals and accents: "joao" finds "João".
export const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Whether every word of the query is somewhere in the text (already simplified). */
export const matches = (text: string, query: string) =>
  simplify(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
