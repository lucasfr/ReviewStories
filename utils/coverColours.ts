// Native stub. Reading a cover's colours is wired up for the web app (coverColours.web.ts), like
// story export; Metro picks that file on web and this one on iOS and Android.

import { DEFAULT_COVER_COLOURS, type CoverColours } from '../theme/coverPalette';

export const canExtractColours = false;

export async function extractCoverColours(_src: string): Promise<CoverColours> {
  return DEFAULT_COVER_COLOURS;
}
