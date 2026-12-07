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
import type { Quote } from '../types/quote';
import { loadQuotes, saveQuotes } from './storage';

// Newest date first; ties go to whichever was logged last.
const sortQuotes = (list: Quote[]) =>
  [...list].sort(
    (a, b) => b.consumedOn.localeCompare(a.consumedOn) || b.createdAt.localeCompare(a.createdAt)
  );

interface QuotesContextValue {
  quotes: Quote[];
  loaded: boolean;
  /** Creates the quote, or replaces the one with the same id. Resolves false if storage failed. */
  save: (quote: Quote) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

const QuotesContext = createContext<QuotesContextValue | null>(null);

export function QuotesProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const listRef = useRef<Quote[]>([]);

  useEffect(() => {
    loadQuotes().then(list => {
      listRef.current = list;
      setQuotes(sortQuotes(list));
      setLoaded(true);
    });
  }, []);

  const commit = useCallback(async (next: Quote[]) => {
    try {
      await saveQuotes(next);
      listRef.current = next;
      setQuotes(sortQuotes(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const save = useCallback(
    (quote: Quote) => {
      const current = listRef.current;
      const exists = current.some(q => q.id === quote.id);
      const next = exists ? current.map(q => (q.id === quote.id ? quote : q)) : [quote, ...current];
      return commit(next);
    },
    [commit]
  );

  const remove = useCallback(
    (id: string) => commit(listRef.current.filter(q => q.id !== id)),
    [commit]
  );

  const value = useMemo(() => ({ quotes, loaded, save, remove }), [quotes, loaded, save, remove]);

  return <QuotesContext.Provider value={value}>{children}</QuotesContext.Provider>;
}

export function useQuotes(): QuotesContextValue {
  const ctx = useContext(QuotesContext);
  if (!ctx) throw new Error('useQuotes must be used inside QuotesProvider');
  return ctx;
}
