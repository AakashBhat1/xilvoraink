/** Matches `text` anywhere, with `%` and `_` meaning themselves. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`;
}
