/**
 * Cliente da API Java (kb/03-arquitetura.md — API Fase A).
 * Se a API não responder, o front segue funcionando offline.
 */
import { DAILY_CONFIG, dailySeedCode, utcDate, type GameConfig } from '../engine';

export interface DailyResponse {
  date: string;
  seedCode: string;
  config: GameConfig;
}

export interface Daily extends DailyResponse {
  source: 'server' | 'local';
}

const TIMEOUT_MS = 3000;

async function getJson<T>(path: string): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(path, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`${path} respondeu ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHealth(): Promise<boolean> {
  try {
    const body = await getJson<{ status: string }>('/api/health');
    return body.status === 'UP';
  } catch {
    return false;
  }
}

export function localDaily(now: Date = new Date()): Daily {
  const date = utcDate(now);
  return { date, seedCode: dailySeedCode(date), config: DAILY_CONFIG, source: 'local' };
}

export async function fetchDaily(): Promise<Daily> {
  try {
    const body = await getJson<DailyResponse>('/api/daily');
    return { ...body, source: 'server' };
  } catch {
    return localDaily();
  }
}
