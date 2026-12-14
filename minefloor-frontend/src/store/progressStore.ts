/**
 * Progresso local do jogador: moedas, itens comprados, conquistas, Desafio Diário.
 * Fase A: tudo no aparelho (IndexedDB). Fase B migra para a conta (kb/13).
 */
import { create } from 'zustand';
import { DAILY_WIN_BONUS_COINS, coinsFor, computeScore, type Game, type Score } from '../engine';
import { newlyUnlocked } from '../progress/achievements';
import { rankingKey, recordFlags, type GameResult, type RecordFlags } from '../progress/ranking';
import { addResult, allResults, kvGet, kvSet, resultsByKey } from '../storage/db';
import { isOwned, itemById } from '../shop/catalog';

export interface DailyRecord {
  date: string;
  /** A primeira tentativa começou (primeiro clique). As seguintes são treino. */
  started: boolean;
  /** Tentativa que conta (GameMeta.attemptId). */
  attemptId: string;
  finished: boolean;
  won: boolean;
  timeMs: number;
  score: number;
}

export interface FinishedSummary {
  result: GameResult;
  score: Score;
  coins: number;
  dailyBonus: number;
  flags: RecordFlags;
  /** Partida que não conta (seed repetível ou treino do diário). */
  practice: boolean;
  /** Conquistas desbloqueadas por esta partida. */
  newAchievements: string[];
}

interface ProgressState {
  loaded: boolean;
  coins: number;
  /** IDs de itens comprados (ver shop/catalog.ts). */
  owned: string[];
  /** IDs de conquistas desbloqueadas. */
  achievements: string[];
  /** Registro do diário de hoje (ou da data consultada). */
  daily: DailyRecord | null;
  load: (dailyDate: string | null) => Promise<void>;
  loadDaily: (date: string) => Promise<void>;
  markDailyStarted: (date: string, attemptId: string) => Promise<void>;
  recordFinished: (game: Game) => Promise<FinishedSummary>;
  /** Compra um item com moedas. Retorna false se não há saldo ou já é dono. */
  buy: (itemId: string) => Promise<boolean>;
}

const dailyKey = (date: string) => `daily:${date}`;

export const useProgress = create<ProgressState>((set, get) => ({
  loaded: false,
  coins: 0,
  owned: [],
  achievements: [],
  daily: null,

  load: async (dailyDate) => {
    const coins = (await kvGet<number>('coins')) ?? 0;
    const owned = (await kvGet<string[]>('owned')) ?? [];
    const achievements = (await kvGet<string[]>('achievements')) ?? [];
    set({ coins, owned, achievements, loaded: true });
    if (dailyDate) await get().loadDaily(dailyDate);
  },

  loadDaily: async (date) => {
    set({ daily: (await kvGet<DailyRecord>(dailyKey(date))) ?? null });
  },

  /** Marca o início da 1ª tentativa do dia; as tentativas seguintes viram treino. */
  markDailyStarted: async (date, attemptId) => {
    const existing = await kvGet<DailyRecord>(dailyKey(date));
    if (existing?.started) return;
    const rec: DailyRecord = { date, started: true, attemptId, finished: false, won: false, timeMs: 0, score: 0 };
    await kvSet(dailyKey(date), rec);
    set({ daily: rec });
  },

  buy: async (itemId) => {
    const item = itemById(itemId);
    const { coins, owned } = get();
    if (!item || isOwned(owned, itemId) || coins < item.price) return false;
    const nextOwned = [...owned, itemId];
    const nextCoins = coins - item.price;
    await kvSet('owned', nextOwned);
    await kvSet('coins', nextCoins);
    set({ owned: nextOwned, coins: nextCoins });
    return true;
  },

  recordFinished: async (game) => {
    const now = performance.now();
    let practice = game.meta.kind === 'seed';
    if (game.meta.kind === 'daily' && game.meta.dailyDate) {
      const rec = await kvGet<DailyRecord>(dailyKey(game.meta.dailyDate));
      practice = !rec || rec.finished || rec.attemptId !== game.meta.attemptId;
    }

    const won = game.status === 'won';
    const timeMs = Math.round(game.elapsed(now));
    const score = computeScore({ config: game.config, won, revealed: game.openedCount, elapsedMs: timeMs });
    const coins = practice ? 0 : coinsFor(score, won);
    const dailyBonus = !practice && won && game.meta.kind === 'daily' ? DAILY_WIN_BONUS_COINS : 0;

    const key = rankingKey(game.config);
    const result: GameResult = {
      at: Date.now(),
      kind: game.meta.kind,
      key,
      config: game.config,
      won,
      timeMs,
      score: score.total,
      revealed: game.openedCount,
      actions: game.actions,
      coins: coins + dailyBonus,
      ranked: !practice,
      seedCode: game.seedCode,
      dailyDate: game.meta.dailyDate,
      flags: game.flagsPlaced,
      chords: game.chordsUsed,
      exploded: game.exploded !== null,
    };

    const previous = await resultsByKey(key);
    const flags = recordFlags(previous, result);
    await addResult(result);

    // Conquistas: avaliadas com o histórico completo (inclui esta partida).
    const history = [...(await allResults())];
    const already = get().achievements;
    const newAchievements = practice ? [] : newlyUnlocked({ current: result, history }, already);
    if (newAchievements.length) {
      const next = [...already, ...newAchievements];
      await kvSet('achievements', next);
      set({ achievements: next });
    }

    if (coins + dailyBonus > 0) {
      const total = get().coins + coins + dailyBonus;
      await kvSet('coins', total);
      set({ coins: total });
    }

    if (game.meta.kind === 'daily' && game.meta.dailyDate && !practice) {
      const rec: DailyRecord = {
        date: game.meta.dailyDate,
        started: true,
        attemptId: game.meta.attemptId ?? '',
        finished: true,
        won,
        timeMs,
        score: score.total,
      };
      await kvSet(dailyKey(rec.date), rec);
      set({ daily: rec });
    }

    return { result, score, coins, dailyBonus, flags, practice, newAchievements };
  },
}));
