/**
 * Som procedural com a Web Audio API (Sprint 4, RNF04). Nenhum arquivo de áudio:
 * cada som é um oscilador ou ruído gerado na hora. Decisão D22: API nativa, sem Tone.js.
 *
 * Política dos navegadores: o contexto de áudio só pode começar após um gesto do usuário.
 * Por isso `unlock()` é chamado no primeiro clique ou tecla.
 */

/** Frequência do degrau `step` do combo, numa escala pentatônica (sempre soa bem). */
export function comboFrequency(step: number, base = 262): number {
  const scale = [0, 2, 4, 7, 9];
  const octave = Math.floor(step / scale.length);
  const semitones = scale[step % scale.length] + 12 * octave;
  return base * Math.pow(2, semitones / 12);
}

export const COMBO_WINDOW_MS = 1200;

/** Abertura dentro da janela do combo sobe um degrau; fora dela, recomeça do zero. */
export function nextComboStep(prevStep: number, lastAt: number, now: number): number {
  return now - lastAt < COMBO_WINDOW_MS ? prevStep + 1 : 0;
}

const CHORDS = [
  [0, 4, 7],
  [5, 9, 12],
  [7, 11, 14],
  [0, 4, 7],
];
const MUSIC_ROOT = 130.81; // C3
const MUSIC_EVERY_MS = 2400;

export interface Volumes {
  music: number;
  sfx: number;
  muted: boolean;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private volumes: Volumes = { music: 0.4, sfx: 0.7, muted: false };
  private combo = { step: 0, last: -Infinity };
  private chordIndex = 0;
  private musicTimer: number | null = null;

  setVolumes(v: Volumes): void {
    this.volumes = v;
    this.applyGains();
  }

  /** Cria o contexto na primeira interação e liga a música de fundo. Pode ser chamada várias vezes. */
  unlock(): void {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.sfxBus = ctx.createGain();
      this.sfxBus.connect(ctx.destination);
      this.musicBus = ctx.createGain();
      this.musicBus.connect(ctx.destination);
      this.applyGains();
    }
    void this.ctx.resume();
    this.startMusic();
  }

  /** Volume final = controle do usuário × nível base. Mudo zera os dois barramentos. */
  private applyGains(): void {
    if (!this.sfxBus || !this.musicBus) return;
    const { music, sfx, muted } = this.volumes;
    this.sfxBus.gain.value = muted ? 0 : sfx * 0.6;
    this.musicBus.gain.value = muted ? 0 : music * 0.18;
  }

  private ready(): boolean {
    return this.ctx !== null && this.sfxBus !== null && this.ctx.state !== 'closed';
  }

  /** Uma nota: oscilador com envelope (sobe rápido, cai devagar), para o som não "estalar". */
  private tone(freq: number, dur: number, type: OscillatorType, vol: number, bus: GainNode, delay = 0): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env);
    env.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  click(): void {
    if (!this.ready()) return;
    this.tone(520, 0.04, 'square', 0.12, this.sfxBus!);
  }

  flag(): void {
    if (!this.ready()) return;
    this.tone(660, 0.09, 'triangle', 0.3, this.sfxBus!);
    this.tone(880, 0.07, 'triangle', 0.25, this.sfxBus!, 0.06);
  }

  /** Abertura em cadeia: cada abertura rápida sobe um degrau musical (o combo). */
  cascade(count: number): void {
    if (!this.ready()) return;
    const now = performance.now();
    this.combo.step = nextComboStep(this.combo.step, this.combo.last, now);
    this.combo.last = now;
    this.tone(comboFrequency(this.combo.step), 0.12, 'sine', 0.35, this.sfxBus!);
    if (count > 6) this.tone(comboFrequency(this.combo.step + 2), 0.14, 'triangle', 0.18, this.sfxBus!, 0.06);
  }

  win(): void {
    if (!this.ready()) return;
    [0, 2, 4, 7].forEach((step, i) => {
      this.tone(comboFrequency(step, 392), 0.5, 'triangle', 0.35, this.sfxBus!, i * 0.1);
    });
  }

  /** Explosão: ruído grave que decai, com um pulso de baixa frequência. */
  explode(): void {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    if (!this.noise) {
      const len = Math.floor(ctx.sampleRate * 0.8);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      this.noise = buf;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.9;
    src.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(this.sfxBus!);
    src.start();
    this.tone(90, 0.4, 'sine', 0.5, this.sfxBus!);
  }

  /** Música de fundo: uma progressão de acordes lenta e baixa, repetida em loop. */
  private startMusic(): void {
    if (this.musicTimer !== null || !this.ctx) return;
    const playChord = () => {
      if (!this.ready() || !this.musicBus) return;
      const chord = CHORDS[this.chordIndex % CHORDS.length];
      for (const semi of chord) {
        this.tone(MUSIC_ROOT * Math.pow(2, semi / 12), MUSIC_EVERY_MS / 1000, 'sine', 0.5, this.musicBus);
      }
      this.chordIndex++;
    };
    playChord();
    this.musicTimer = window.setInterval(playChord, MUSIC_EVERY_MS);
  }
}

export const audio = new AudioEngine();
