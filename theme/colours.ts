// ─── Review Stories: colour tokens ────────────────────────────────────────────
// Palette taken from TallyApp: pink #FE9EC7, yellow #F9F6C4, light blue #89D4FF, blue #44ACFF,
// page #EEF4FA, text #2C3947, muted #7A90A0, dim #B0C0CC, glass at 0.55 white.
// TallyApp has no dark mode, so the dark palette is its inverse: the text colour becomes the page,
// the page becomes the text, and muted and dim swap places.
// Read colours through useColours(), never as module-level constants.

import type { TextStyle } from 'react-native';
import type { Category } from '../types/review';

export interface Palette {
  isDark: boolean;
  bg: string;
  text: string;
  textMuted: string;
  /** Placeholders and hints only; too faint for text people need to read. */
  textDim: string;
  /** Solid blue, for cursors and other places a gradient cannot go. */
  primary: string;
  onPrimary: string;
  /** Text on a category fill. */
  onFill: string;
  glass: string;
  glassBorder: string;
  glassShadow: string;
  glassShadowMd: string;
  inputBg: string;
  sheet: string;
  backdrop: string;
  dot: string;
  blobPink: string;
  blobBlue: string;
  blobAqua: string;
  blobAlpha: number;
  star: string;
  starStroke: string;
  starEmpty: string;
  /** Unfilled part of a slider. */
  track: string;
  danger: string;
}

export const LIGHT: Palette = {
  isDark: false,
  bg: '#EEF4FA',
  text: '#2C3947',
  textMuted: '#7A90A0',
  textDim: '#B0C0CC',
  primary: '#44ACFF',
  onPrimary: '#FFFFFF',
  onFill: '#2C3947',
  glass: 'rgba(255,255,255,0.55)',
  glassBorder: 'rgba(255,255,255,0.70)',
  glassShadow: 'rgba(44,100,160,0.08)',
  glassShadowMd: 'rgba(44,100,160,0.13)',
  inputBg: 'rgba(255,255,255,0.65)',
  sheet: 'rgba(238,244,250,0.82)',
  backdrop: 'rgba(44,57,71,0.45)',
  dot: 'rgba(68,172,255,0.18)',
  blobPink: '#FE9EC7',
  blobBlue: '#44ACFF',
  blobAqua: '#89D4FF',
  blobAlpha: 0.36,
  star: '#FFD02E',
  starStroke: '#E0A800',
  starEmpty: 'rgba(44,57,71,0.12)',
  track: 'rgba(44,57,71,0.12)',
  danger: '#C2185B',
};

export const DARK: Palette = {
  isDark: true,
  bg: '#2C3947',
  text: '#EEF4FA',
  textMuted: '#B0C0CC',
  textDim: '#7A90A0',
  primary: '#44ACFF',
  onPrimary: '#FFFFFF',
  onFill: '#2C3947',
  glass: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.14)',
  glassShadow: 'rgba(0,0,0,0.20)',
  glassShadowMd: 'rgba(0,0,0,0.30)',
  inputBg: 'rgba(255,255,255,0.10)',
  sheet: 'rgba(62,78,96,0.88)',
  backdrop: 'rgba(0,0,0,0.55)',
  dot: 'rgba(137,212,255,0.14)',
  blobPink: '#FE9EC7',
  blobBlue: '#44ACFF',
  blobAqua: '#89D4FF',
  blobAlpha: 0.22,
  star: '#FFD54A',
  starStroke: '#E6B000',
  starEmpty: 'rgba(238,244,250,0.16)',
  track: 'rgba(238,244,250,0.16)',
  danger: '#FE9EC7',
};

/** The app is light only, like TallyApp. DARK is kept for the optional dark story style. */
export function useColours(): Palette {
  return LIGHT;
}

// TallyApp's primary button and active tab: a blue to light blue gradient with white text.
export const BLUE_GRADIENT = [
  'rgba(68,172,255,0.85)',
  'rgba(137,212,255,0.75)',
  'rgba(68,172,255,0.85)',
] as const;
export const BLUE_BORDER = 'rgba(68,172,255,0.5)';
export const BLUE_GLOW = 'rgba(68,172,255,0.25)';

/** White text with TallyApp's soft shadow, for anything sitting on the blue gradient. */
export const ON_BLUE_TEXT: TextStyle = {
  color: '#FFFFFF',
  textShadowColor: 'rgba(30,90,140,0.25)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 2,
};

// ─── Categories ───────────────────────────────────────────────────────────────
// One TallyApp colour each: film blue, TV pink, books yellow, music light blue. Comics and games
// are blends of two of them, since the palette only has four hues: comics mint (light blue and
// yellow) and games periwinkle (pink and blue).

export interface CategoryMeta {
  label: string;
  /** Solid fill, with Palette.onFill text on top. */
  fill: string;
  /** Hairline around the fill, so the pale ones hold their edge on the pale page. */
  border: string;
  /** Darker tint of the hue for small text on the light page. On the dark page the fill itself reads well. */
  textLight: string;
  /** "Watched", "Finished"... used as "<verb> on <date>". */
  verb: string;
  creatorLabel: string;
}

export const CATEGORY_ORDER: Category[] = ['film', 'tv', 'book', 'comic', 'game', 'music'];

export const CATEGORIES: Record<Category, CategoryMeta> = {
  film:  { label: 'Film',  fill: '#44ACFF', border: 'rgba(68,172,255,0.50)',  textLight: '#1769AE', verb: 'Watched',  creatorLabel: 'Director' },
  tv:    { label: 'TV',    fill: '#FE9EC7', border: 'rgba(254,158,199,0.50)', textLight: '#C2185B', verb: 'Watched',  creatorLabel: 'Creator' },
  book:  { label: 'Book',  fill: '#F9F6C4', border: 'rgba(200,190,80,0.45)',  textLight: '#7A6E10', verb: 'Finished', creatorLabel: 'Author' },
  comic: { label: 'Comic', fill: '#C1E5E2', border: 'rgba(80,170,160,0.40)',  textLight: '#1F7A6B', verb: 'Read',     creatorLabel: 'Creator' },
  game:  { label: 'Game',  fill: '#A1A5E3', border: 'rgba(120,125,210,0.45)', textLight: '#4A4FB0', verb: 'Played',   creatorLabel: 'Developer' },
  music: { label: 'Music', fill: '#89D4FF', border: 'rgba(68,172,255,0.35)',  textLight: '#1B6F91', verb: 'Listened', creatorLabel: 'Artist' },
};

export function categoryText(category: Category, c: Palette): string {
  return c.isDark ? CATEGORIES[category].fill : CATEGORIES[category].textLight;
}
