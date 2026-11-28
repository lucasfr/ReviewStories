import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Review } from '../types/review';
import { loadReviews, saveReviews } from './storage';

// Newest consumed date first; ties go to whichever was logged last.
const sortReviews = (list: Review[]) =>
  [...list].sort(
    (a, b) => b.consumedOn.localeCompare(a.consumedOn) || b.createdAt.localeCompare(a.createdAt)
  );

interface ReviewsContextValue {
  reviews: Review[];
  loaded: boolean;
  /** Creates the review, or replaces the one with the same id. Resolves false if storage failed. */
  save: (review: Review) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const listRef = useRef<Review[]>([]);

  useEffect(() => {
    loadReviews().then(list => {
      listRef.current = list;
      setReviews(sortReviews(list));
      setLoaded(true);
    });
  }, []);

  const commit = useCallback(async (next: Review[]) => {
    try {
      await saveReviews(next);
      listRef.current = next;
      setReviews(sortReviews(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const save = useCallback(
    (review: Review) => {
      const current = listRef.current;
      const exists = current.some(r => r.id === review.id);
      const next = exists ? current.map(r => (r.id === review.id ? review : r)) : [review, ...current];
      return commit(next);
    },
    [commit]
  );

  const remove = useCallback(
    (id: string) => commit(listRef.current.filter(r => r.id !== id)),
    [commit]
  );

  const value = useMemo(() => ({ reviews, loaded, save, remove }), [reviews, loaded, save, remove]);

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews(): ReviewsContextValue {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error('useReviews must be used inside ReviewsProvider');
  return ctx;
}
