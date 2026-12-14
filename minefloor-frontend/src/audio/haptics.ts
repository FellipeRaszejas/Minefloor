/**
 * Vibração (Sprint 4). A API existe no Android; no iPhone (Safari) é ignorada sem erro.
 */
export function vibrate(pattern: number | number[], enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  navigator.vibrate(pattern);
}
