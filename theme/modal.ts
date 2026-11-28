// ─── Shared bottom-sheet tokens (pattern from Bear with Me) ───────────────────
import type { Palette } from './colours';

export const MODAL_SHEET = {
  borderTopLeftRadius: 28,
  borderTopRightRadius: 28,
  borderTopWidth: 1.5,
  paddingHorizontal: 20,
  paddingTop: 14,
  maxHeight: '92%',
  overflow: 'hidden',
} as const;

export function modalHandle(c: Palette) {
  return {
    width: 40,
    height: 5,
    borderRadius: 99,
    alignSelf: 'center' as const,
    marginBottom: 20,
    backgroundColor: c.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(44,57,71,0.18)',
  };
}
