import type { Category } from '../types/review';

/** Longest quote the form accepts. The story shrinks the type in steps to fit up to this. */
export const QUOTE_MAX = 700;

/** What "where in it" means for each type, and an example of what to type. */
export const LOCATION_HINT: Record<Category, { label: string; placeholder: string }> = {
  film:  { label: 'Timestamp',         placeholder: '1:42:10' },
  tv:    { label: 'Episode',           placeholder: 'S2 E4' },
  book:  { label: 'Page',              placeholder: 'p. 142' },
  comic: { label: 'Page',              placeholder: 'p. 18' },
  game:  { label: 'Chapter or level',  placeholder: 'Chapter 3' },
  music: { label: 'Track',             placeholder: 'Track 4' },
};
