import type { Category, CoverShape } from './review';

/** A line worth keeping from a book, film, show, game or album, shared as a story of its own. */
export interface Quote {
  id: string;
  category: Category;
  title: string;
  /** Director, author, artist, creator: whatever fits the category. */
  creator?: string;
  /** Cover art as a data URL, downscaled before it is stored. */
  cover?: string;
  /** Portrait (2:3) or square (1:1). Unset means automatic: square for music, portrait otherwise. */
  coverShape?: CoverShape;
  /** The quote itself. */
  text: string;
  /** Where it is: a page, a timestamp, an episode, a track. Shown as typed. */
  location?: string;
  /** Date read, watched or heard, as yyyy-mm-dd. */
  consumedOn: string;
  createdAt: string;
  updatedAt: string;
}
