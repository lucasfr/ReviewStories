// Native stub. Story export is wired up for the web app (exportStory.web.ts); Metro picks
// that file on web and this one on iOS and Android.

export type ShareResult = 'shared' | 'downloaded' | 'cancelled';

const UNSUPPORTED = 'Story export is only available in the web app for now.';

export async function renderStoryPng(_node: unknown): Promise<Blob> {
  throw new Error(UNSUPPORTED);
}

export function canShareFiles(): boolean {
  return false;
}

export function downloadBlob(_blob: Blob, _filename: string): void {
  throw new Error(UNSUPPORTED);
}

export async function shareBlob(_blob: Blob, _filename: string): Promise<ShareResult> {
  throw new Error(UNSUPPORTED);
}
