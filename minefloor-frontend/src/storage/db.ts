/**
 * IndexedDB local (kb/12-persistencia-local.md): histórico de partidas, moedas, diário.
 * Se o navegador bloquear o IndexedDB (ex.: modo privado antigo), cai para memória e o jogo segue.
 */
import type { GameResult } from '../progress/ranking';

const DB_NAME = 'minefloor';
const DB_VERSION = 1;
const RESULTS = 'results';
const KV = 'kv';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function open(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        // Migrações por versão: cada versão nova acrescenta, nunca apaga dados.
        if (!db.objectStoreNames.contains(RESULTS)) {
          const store = db.createObjectStore(RESULTS, { keyPath: 'id', autoIncrement: true });
          store.createIndex('byKey', 'key');
          store.createIndex('byAt', 'at');
        }
        if (!db.objectStoreNames.contains(KV)) db.createObjectStore(KV, { keyPath: 'k' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

const memResults: GameResult[] = [];
const memKv = new Map<string, unknown>();

function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function addResult(result: GameResult): Promise<GameResult> {
  const db = await open();
  if (!db) {
    const saved = { ...result, id: memResults.length + 1 };
    memResults.push(saved);
    return saved;
  }
  const id = await done(db.transaction(RESULTS, 'readwrite').objectStore(RESULTS).add(result));
  return { ...result, id: id as number };
}

export async function resultsByKey(key: string): Promise<GameResult[]> {
  const db = await open();
  if (!db) return memResults.filter((r) => r.key === key);
  return done(db.transaction(RESULTS).objectStore(RESULTS).index('byKey').getAll(key)) as Promise<GameResult[]>;
}

export async function allResults(): Promise<GameResult[]> {
  const db = await open();
  if (!db) return [...memResults];
  return done(db.transaction(RESULTS).objectStore(RESULTS).getAll()) as Promise<GameResult[]>;
}

export async function kvGet<T>(k: string): Promise<T | undefined> {
  const db = await open();
  if (!db) return memKv.get(k) as T | undefined;
  const row = (await done(db.transaction(KV).objectStore(KV).get(k))) as { k: string; v: T } | undefined;
  return row?.v;
}

export async function kvSet<T>(k: string, v: T): Promise<void> {
  const db = await open();
  if (!db) {
    memKv.set(k, v);
    return;
  }
  await done(db.transaction(KV, 'readwrite').objectStore(KV).put({ k, v }));
}
