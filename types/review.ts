export type Category = 'film' | 'tv' | 'book' | 'comic' | 'game' | 'music';

export interface Review {
  id: string;
  category: Category;
  title: string;
  /** Director, author, artist, creator: whatever fits the category. */
  creator?: string;
  /** Cover art as a data URL, downscaled before it is stored. */
  cover?: string;
  /** Portrait (2:3) or square (1:1). Unset means automatic: square for music, portrait otherwise. */
  coverShape?: CoverShape;
  /** Whole stars, 1 to 5. */
  rating: number;
  /** Stopped before the end. */
  abandoned?: boolean;
  /** How far through it you got, 0 to 100. Only set when abandoned. */
  progress?: number;
  comment?: string;
  /** Date consumed or finished, as yyyy-mm-dd. */
  consumedOn: string;
  createdAt: string;
  updatedAt: string;
}

export type StoryVariant = 'light' | 'dark' | 'cover';

export type CoverShape = 'portrait' | 'square';
