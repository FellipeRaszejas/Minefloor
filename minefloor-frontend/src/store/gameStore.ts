/**
 * Estado da tela de jogo. O motor (Game) é mutável; `version` avisa o React que algo mudou.
 */
import { create } from 'zustand';
import {
  Game,
  STATE_OPEN,
  randomSeed,
  type ActionResult,
  type CellId,
  type GameConfig,
  type GameMeta,
  type LossReport,
  type SeedCode,
} from '../engine';
import { clearSave, readSave, writeSave } from '../storage/savegame';
import { savePrefs } from '../storage/prefs';
import { onFlag, onOpened, onWon } from '../features/feedback';
import { useProgress, type FinishedSummary } from './progressStore';

export type Screen = 'home' | 'game' | 'hub';
/** Abas do painel: loja, conquistas e estatísticas (Sprint 6). */
export type HubTab = 'shop' | 'achievements' | 'stats';
/** Ferramenta ativa: cavar (abrir) ou bandeira. No celular é a barra; no computador, a tecla F. */
export type InputMode = 'dig' | 'flag';

const now = () => performance.now();

interface GameState {
  screen: Screen;
  game: Game | null;
  version: number;
  /** Células abertas na última ação → distância do clique (animação em onda). */
  lastOpened: Map<CellId, number>;
  loss: LossReport | null;
  /** Pontos, moedas e recordes da partida que acabou de terminar. */
  summary: FinishedSummary | null;
  inputMode: InputMode;
  /** Modo Zen: esconde cabeçalho e dicas, deixa só o tabuleiro. */
  zen: boolean;
  /** Há partida salva para continuar? */
  hasSave: boolean;

  newGame: (config: GameConfig) => void;
  /** Mapa por código de seed (igual para todos) ou Desafio Diário. */
  playCode: (code: SeedCode, dailyDate?: string | null) => void;
  restart: () => void;
  continueSaved: () => void;
  goHome: () => void;
  dig: (cell: CellId) => void;
  flag: (cell: CellId) => void;
  tick: () => void;
  pause: () => void;
  resume: () => void;
  persist: () => void;
  setInputMode: (mode: InputMode) => void;
  toggleTool: () => void;
  toggleZen: () => void;
  hubTab: HubTab;
  openHub: (tab?: HubTab) => void;
  closeHub: () => void;
}

/** Fila para gravações de progresso não se atropelarem (início do diário antes do fim da partida). */
let progressQueue: Promise<unknown> = Promise.resolve();
const enqueue = <T>(job: () => Promise<T>): Promise<T> => {
  const p = progressQueue.then(job, job);
  progressQueue = p.catch(() => undefined);
  return p;
};

export const useGameStore = create<GameState>((set, get) => {
  const start = (game: Game) => {
    set((s) => ({
      game,
      screen: 'game',
      version: s.version + 1,
      lastOpened: new Map(),
      loss: game.lossReport(),
      summary: null,
      inputMode: 'dig',
    }));
  };

  /** Depois de qualquer mudança no motor: atualiza a tela, salva e, se acabou, registra o resultado. */
  const refresh = (game: Game, opened: { cell: CellId; dist: number }[], wasReady: boolean) => {
    const lastOpened = new Map<CellId, number>();
    for (const o of opened) lastOpened.set(o.cell, o.dist);
    set((s) => ({ version: s.version + 1, lastOpened, loss: game.lossReport() }));
    writeSave(game, now());

    const { meta } = game;
    if (wasReady && game.status !== 'ready' && meta.kind === 'daily' && meta.dailyDate && meta.attemptId) {
      const { dailyDate, attemptId } = meta;
      void enqueue(() => useProgress.getState().markDailyStarted(dailyDate, attemptId));
    }
    if (game.finished) {
      set({ hasSave: false });
      if (game.status === 'won') onWon();
      void enqueue(() => useProgress.getState().recordFinished(game)).then((summary) => {
        // Só mostra se o jogador ainda está nesta partida.
        if (get().game === game) set({ summary });
      });
    }
  };

  /** Uma ação do jogador: aplica no motor e, se mudou algo, atualiza e toca o efeito. */
  const act = (kind: 'dig' | 'flag', fn: (g: Game) => ActionResult) => {
    const { game } = get();
    if (!game || game.finished) return;
    const wasReady = game.status === 'ready';
    const r = fn(game);
    if (!r.changed) return;
    refresh(game, r.opened, wasReady);
    if (kind === 'flag') onFlag();
    else if (game.status !== 'won') onOpened(r.opened.length, r.exploded);
  };

  return {
    screen: 'home',
    game: null,
    version: 0,
    lastOpened: new Map(),
    loss: null,
    summary: null,
    inputMode: 'dig',
    zen: false,
    hasSave: readSave() !== null,

    newGame: (config) => {
      savePrefs({ lastConfig: config });
      clearSave();
      set({ hasSave: false });
      start(Game.create(config));
    },

    playCode: (code, dailyDate = null) => {
      clearSave();
      set({ hasSave: false });
      const meta: GameMeta = dailyDate
        ? { kind: 'daily', dailyDate, attemptId: randomSeed() }
        : { kind: 'seed', dailyDate: null };
      start(Game.seeded(code, meta));
    },

    /** Reinício rápido (R): partida livre ganha mapa novo; seed e diário repetem o mesmo mapa. */
    restart: () => {
      const { game } = get();
      if (!game) return;
      if (game.meta.kind === 'free') get().newGame(game.config);
      else get().playCode({ config: game.config, seed: game.seed }, game.meta.dailyDate);
    },

    continueSaved: () => {
      const game = readSave();
      if (!game) {
        set({ hasSave: false });
        return;
      }
      game.resume(now());
      start(game);
    },

    goHome: () => {
      const { game } = get();
      if (game) {
        game.pause(now());
        writeSave(game, now());
      }
      set({ screen: 'home', game: null, summary: null, hasSave: readSave() !== null });
    },

    dig: (cell) => act('dig', (game) => game.reveal(cell, now())),

    flag: (cell) => {
      const { game } = get();
      if (!game) return;
      // Bandeira em número aberto faz chording (útil no modo Bandeira do celular).
      const wasOpen = game.board.state[cell] === STATE_OPEN;
      act(wasOpen ? 'dig' : 'flag', (g) => (wasOpen ? g.chord(cell, now()) : g.toggleFlag(cell, now())));
    },

    tick: () => {
      const { game } = get();
      if (game?.tick(now())) refresh(game, [], false);
    },

    pause: () => {
      const { game } = get();
      if (!game) return;
      game.pause(now());
      writeSave(game, now());
    },

    resume: () => get().game?.resume(now()),

    persist: () => {
      const { game } = get();
      if (game) writeSave(game, now());
    },

    setInputMode: (inputMode) => set({ inputMode }),
    toggleTool: () => set((s) => ({ inputMode: s.inputMode === 'dig' ? 'flag' : 'dig' })),
    toggleZen: () => set((s) => ({ zen: !s.zen })),
    hubTab: 'shop',
    openHub: (tab) => set((s) => ({ screen: 'hub', hubTab: tab ?? s.hubTab })),
    closeHub: () => set({ screen: 'home' }),
  };
});
