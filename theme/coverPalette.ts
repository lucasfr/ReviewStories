// ─── Cover-colour story style ─────────────────────────────────────────────────
// Turns the three main colours of a cover into a story palette, in either mode:
//   dark:  a deep tint of the dominant colour for the page, with white text
//   light: a pale tint of the dominant colour for the page, with text in a deep shade of it
// In both, the three colours become the background washes. The page is always dark enough (or
// light enough) for its text to stay readable, whatever the cover looks like.

import { DARK, LIGHT, type Palette } from './colours';

export interface CoverColours {
  dominant: string;
  secondary: string;
  accent: string;
}

/** Used when a cover cannot be read: the TallyApp colours. */
export const DEFAULT_COVER_COLOURS: CoverColours = {
  dominant: '#44ACFF',
  secondary: '#FE9EC7',
  accent: '#89D4FF',
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Keeps greys grey: only boosts saturation when the colour has some to begin with. */
const saturation = (s: number, min: number, max: number) => (s < 0.12 ? s : clamp(s, min, max));

export function coverPalette(colours: CoverColours, mode: 'light' | 'dark' = 'dark'): Palette {
  const [hd, sd] = rgbToHsl(...hexToRgb(colours.dominant));

  const wash = (hex: string, lightness: number) => {
    const [h, s] = rgbToHsl(...hexToRgb(hex));
    return hslToHex(h, saturation(s, 0.45, 0.9), lightness);
  };

  if (mode === 'light') {
    const bg = hslToHex(hd, saturation(sd, 0.25, 0.7), 0.94);
    const ink = (lightness: number, maxSat: number) => hslToHex(hd, saturation(sd, 0.1, maxSat), lightness);
    return {
      ...LIGHT,
      bg,
      text: ink(0.15, 0.4),
      textMuted: ink(0.34, 0.3),
      textDim: ink(0.5, 0.3),
      dot: withAlpha(ink(0.4, 0.5), 0.14),
      // The washes keep the pink / blue / light blue slots of the app background:
      // top left, bottom right and top right.
      blobPink: wash(colours.secondary, 0.68),
      blobBlue: wash(colours.dominant, 0.62),
      blobAqua: wash(colours.accent, 0.72),
      blobAlpha: 0.5,
    };
  }

  return {
    ...DARK,
    bg: hslToHex(hd, saturation(sd, 0.2, 0.6), 0.17),
    text: '#FFFFFF',
    textMuted: 'rgba(255,255,255,0.78)',
    textDim: 'rgba(255,255,255,0.55)',
    dot: 'rgba(255,255,255,0.10)',
    blobPink: wash(colours.secondary, 0.55),
    blobBlue: wash(colours.dominant, 0.5),
    blobAqua: wash(colours.accent, 0.6),
    blobAlpha: 0.55,
    starEmpty: 'rgba(255,255,255,0.22)',
  };
}
