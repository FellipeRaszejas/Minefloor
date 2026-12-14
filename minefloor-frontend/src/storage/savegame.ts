/**
 * Salvamento automático da partida em andamento (kb/12-persistencia-local.md).
 * Só localmente, nada de banco.
 */
import { Game, type SavedGame } from '../engine';

const KEY = 'mf:save';

interface Envelope {
  schemaVersion: 1;
  savedAt: number;
  game: SavedGame;
}

export function writeSave(game: Game, now: number): void {
  try {
    // Partida terminada ou que nem começou não precisa de "Continuar".
    if (game.finished || game.status === 'ready') {
      localStorage.removeItem(KEY);
      return;
    }
    const env: Envelope = { schemaVersion: 1, savedAt: Date.now(), game: game.serialize(now) };
    localStorage.setItem(KEY, JSON.stringify(env));
  } catch {
    // armazenamento cheio ou bloqueado
  }
}

export function readSave(): Game | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const env = JSON.parse(raw) as Envelope;
    if (env.schemaVersion !== 1 || env.game?.v !== 1) return null;
    const game = Game.deserialize(env.game);
    return game.finished ? null : game;
  } catch {
    clearSave();
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignora
  }
}
