import { toPng } from 'html-to-image';
import { STORY_H, STORY_W } from './storySize';

export type ShareResult = 'shared' | 'downloaded' | 'cancelled';

/** Draws the story node to a 1080x1920 PNG. */
export async function renderStoryPng(node: unknown): Promise<Blob> {
  const el = node as HTMLElement | null;
  if (!el) throw new Error('Story node is not mounted');

  if (document.fonts?.ready) await document.fonts.ready;

  const options = { width: STORY_W, height: STORY_H, pixelRatio: 1 };
  // Safari draws images and fonts on the second pass, so render once and discard.
  await toPng(el, options);
  const dataUrl = await toPng(el, options);
  const response = await fetch(dataUrl);
  return response.blob();
}

type ShareNavigator = Navigator & { canShare?: (data: ShareData) => boolean };

/** True when the browser can hand a PNG to the system share sheet. */
export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as ShareNavigator;
  if (!nav.share || !nav.canShare) return false;
  return nav.canShare({ files: [new File([], 'story.png', { type: 'image/png' })] });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Opens the share sheet with the image, falling back to a download. navigator.share needs
 * a fresh tap, so call this straight from a press handler with an already rendered blob.
 */
export function shareBlob(blob: Blob, filename: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as ShareNavigator;

  if (nav.canShare?.({ files: [file] })) {
    return nav
      .share({ files: [file] })
      .then((): ShareResult => 'shared')
      .catch((err: unknown): ShareResult => {
        if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
        downloadBlob(blob, filename);
        return 'downloaded';
      });
  }

  downloadBlob(blob, filename);
  return Promise.resolve('downloaded');
}
