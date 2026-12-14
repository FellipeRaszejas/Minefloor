/**
 * Efeitos de partícula em canvas (Sprint 3): explosão e confete.
 * Biblioteca própria e pequena, em vez de canvas-confetti (decisão D23).
 * Respeita prefers-reduced-motion: quem pediu menos movimento não vê partículas.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  rot: number;
  vr: number;
}

export interface Point {
  x: number;
  y: number;
}

const GRAVITY = 0.18;
const parts: Particle[] = [];
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let raf = 0;

export function reducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resize(): void {
  if (canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
}

/** Cria a tela de desenho sob demanda (uma só, fixa sobre a página, sem capturar cliques). */
function ensure(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'mf-fx';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  return ctx;
}

function make(x: number, y: number, vx: number, vy: number, colors: string[], size: number): Particle {
  return {
    x,
    y,
    vx,
    vy,
    life: 0,
    max: 70 + Math.random() * 50,
    color: colors[Math.floor(Math.random() * colors.length)],
    size,
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.3,
  };
}

function kick(): void {
  if (!raf) raf = requestAnimationFrame(step);
}

function step(): void {
  if (!ctx || !canvas) {
    raf = 0;
    return;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life++;
    p.vy += GRAVITY;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    if (p.life > p.max || p.y > canvas.height + 20) {
      parts.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = 1 - p.life / p.max;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(step) : 0;
}

/** Explosão de partículas a partir de um ponto da tela (ex.: a bomba que explodiu). */
export function burst(at: Point | null, colors: string[], count = 40): void {
  if (!at || reducedMotion() || !ensure()) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 3 + Math.random() * 7;
    parts.push(make(at.x, at.y, Math.cos(a) * s, Math.sin(a) * s - 2, colors, 2 + Math.random() * 3));
  }
  kick();
}

const CONFETTI = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];

/** Chuva de confete caindo do topo (vitória). */
export function confetti(count = 150): void {
  if (reducedMotion() || !ensure()) return;
  for (let i = 0; i < count; i++) {
    const x = Math.random() * window.innerWidth;
    const y = -10 - Math.random() * window.innerHeight * 0.3;
    parts.push(make(x, y, (Math.random() - 0.5) * 3, 1 + Math.random() * 3, CONFETTI, 6 + Math.random() * 4));
  }
  kick();
}

/** Centro de uma célula na tela, para ancorar a explosão. */
export function cellCenter(id: number): Point | null {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
