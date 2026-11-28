import { DEFAULT_COVER_COLOURS, type CoverColours } from '../theme/coverPalette';

// Reads the three main colours of a cover by sampling it on a small canvas: pixels are grouped
// into colour bins, vivid pixels count for more than near-black and near-white ones (so a dark
// or white border does not win), and the three heaviest bins that differ enough become the palette.

export const canExtractColours = true;

const SAMPLE = 48;
const MIN_DISTANCE = 80;

type Rgb = [number, number, number];

const clamp = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
const toHex = ([r, g, b]: Rgb) => `#${[r, g, b].map(v => clamp(v).toString(16).padStart(2, '0')).join('')}`;
const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the cover'));
    img.src = src;
  });
}

export async function extractCoverColours(src: string): Promise<CoverColours> {
  try {
    const img = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = SAMPLE;
    canvas.height = SAMPLE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return DEFAULT_COVER_COLOURS;

    ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE);
    const { data } = ctx.getImageData(0, 0, SAMPLE, SAMPLE);

    const bins = new Map<number, { w: number; r: number; g: number; b: number }>();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const lightness = (max + min) / 510;
      const edge = lightness < 0.08 || lightness > 0.95 ? 0.15 : 1;
      const w = edge * (1 + (max - min) / 48);

      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const bin = bins.get(key) ?? { w: 0, r: 0, g: 0, b: 0 };
      bin.w += w;
      bin.r += r * w;
      bin.g += g * w;
      bin.b += b * w;
      bins.set(key, bin);
    }

    const ranked = [...bins.values()]
      .filter(bin => bin.w > 0)
      .map(bin => ({ w: bin.w, rgb: [bin.r / bin.w, bin.g / bin.w, bin.b / bin.w] as Rgb }))
      .sort((a, b) => b.w - a.w);
    if (ranked.length === 0) return DEFAULT_COVER_COLOURS;

    const picked: Rgb[] = [ranked[0].rgb];
    for (const candidate of ranked) {
      if (picked.length >= 3) break;
      if (picked.every(p => distance(p, candidate.rgb) > MIN_DISTANCE)) picked.push(candidate.rgb);
    }
    // A cover of one flat colour: use a lighter and a darker shade of it.
    while (picked.length < 3) {
      const shift = picked.length === 1 ? 45 : -45;
      const [r, g, b] = picked[0];
      picked.push([r + shift, g + shift, b + shift]);
    }

    return { dominant: toHex(picked[0]), secondary: toHex(picked[1]), accent: toHex(picked[2]) };
  } catch {
    return DEFAULT_COVER_COLOURS;
  }
}
