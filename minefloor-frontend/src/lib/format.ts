/** mm:ss (ou h:mm:ss a partir de 1 hora). */
export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

/** Tempo restante arredondado para cima, para o cronômetro só mostrar 00:00 quando acabar de fato. */
export function formatCountdown(ms: number): string {
  return formatTime(Math.ceil(ms / 1000) * 1000);
}
