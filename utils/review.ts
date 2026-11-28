import type { Category, CoverShape, Review } from '../types/review';

export const COMMENT_MAX = 280;

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** yyyy-mm-dd in local time. */
export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export const todayISO = () => toISO(new Date());

export function formatDate(iso: string): string {
  return parseISO(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(iso: string): string {
  return parseISO(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'review'
  );
}

/** Album art is square and most other covers are portrait; an entry can override either. */
export function defaultCoverShape(category: Category): CoverShape {
  return category === 'music' ? 'square' : 'portrait';
}

export function coverShapeOf(review: Pick<Review, 'category' | 'coverShape'>): CoverShape {
  return review.coverShape ?? defaultCoverShape(review.category);
}

/** Height of a cover of the given width: 2:3 for portrait, 1:1 for square. */
export function coverHeight(shape: CoverShape, width: number): number {
  return shape === 'square' ? width : Math.round(width * 1.5);
}
