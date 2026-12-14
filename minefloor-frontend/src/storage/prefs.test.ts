import { describe, expect, it } from 'vitest';
import { DEFAULT_KEYS, migratePrefs } from './prefs';

describe('migração de preferências', () => {
  it('dado da versão 2 ganha os campos novos com valores padrão', () => {
    const p = migratePrefs({ schemaVersion: 2, language: 'en', invertButtons: true, lastConfig: null });
    expect(p.schemaVersion).toBe(4);
    expect(p.language).toBe('en');
    expect(p.invertButtons).toBe(true);
    expect(p.theme).toBe('classic');
    expect(p.keys).toEqual(DEFAULT_KEYS);
  });

  it('valor de tema inválido volta ao padrão', () => {
    expect(migratePrefs({ theme: 'lixo' }).theme).toBe('classic');
  });

  it('volumes são limitados entre 0 e 1', () => {
    const p = migratePrefs({ musicVolume: 3, sfxVolume: -2 });
    expect(p.musicVolume).toBe(1);
    expect(p.sfxVolume).toBe(0);
  });

  it('atalhos salvos substituem só o que foi salvo; o resto fica padrão', () => {
    const p = migratePrefs({ keys: { zen: 'X' } });
    expect(p.keys.zen).toBe('x');
    expect(p.keys.restart).toBe('r');
  });

  it('atalho de ação desconhecida é ignorado', () => {
    const p = migratePrefs({ keys: { foo: 'x' } });
    expect(Object.keys(p.keys).sort()).toEqual(Object.keys(DEFAULT_KEYS).sort());
  });

  it('dado totalmente inválido (ou ausente) vira preferências padrão', () => {
    expect(migratePrefs(null).theme).toBe('classic');
    expect(migratePrefs('texto').haptics).toBe(true);
  });
});
