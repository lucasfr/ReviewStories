import type { Category } from '../types/review';

export interface RatingInfo {
  /** Short name, shown on the story. */
  name: string;
  /** The rest of the meaning, shown while rating. */
  note?: string;
}

// The two lines of the scale that mention reading change with the type of thing: a film is
// "a comfort watch" and "changed how I watch", an album "a comfort listen", and so on.
const WORDS: Record<Category, { comfort: string; changed: string }> = {
  book: { comfort: 'read', changed: 'read' },
  comic: { comfort: 'read', changed: 'read' },
  film: { comfort: 'watch', changed: 'watch' },
  tv: { comfort: 'watch', changed: 'watch' },
  music: { comfort: 'listen', changed: 'listen' },
  game: { comfort: 'game', changed: 'play' },
};

/** What a star rating means. Returns null for an unrated entry. */
export function ratingInfo(rating: number, category: Category): RatingInfo | null {
  const words = WORDS[category];
  switch (rating) {
    case 1:
      return { name: 'Abandoned or wished I had' };
    case 2:
      return { name: 'Finished, but a slog' };
    case 3:
      return { name: 'Good', note: `Enjoyable and satisfying, a comfort ${words.comfort}` };
    case 4:
      return { name: 'Great', note: 'Rich enough that I thought about it afterward' };
    case 5:
      return { name: 'Wonder', note: `Changed how I ${words.changed}` };
    default:
      return null;
  }
}
