import { describe, expect, it } from 'vitest';
import { DEFAULT_KEYS } from '../storage/prefs';
import { actionForKey, findConflict, isReserved, keyLabel } from './keys';

describe('atalhos de teclado', () => {
  it('reconhece a tecla com maiúscula ou minúscula', () => {
    expect(actionForKey('R', DEFAULT_KEYS)).toBe('restart');
    expect(actionForKey('r', DEFAULT_KEYS)).toBe('restart');
  });

  it('Escape dispara o menu', () => {
    expect(actionForKey('Escape', DEFAULT_KEYS)).toBe('menu');
  });

  it('tecla sem ação devolve null', () => {
    expect(actionForKey('q', DEFAULT_KEYS)).toBeNull();
  });

  it('detecta quando a tecla já é de outra ação', () => {
    expect(findConflict(DEFAULT_KEYS, 'zen', 'R')).toBe('restart');
  });

  it('a própria ação não conflita consigo mesma', () => {
    expect(findConflict(DEFAULT_KEYS, 'restart', 'r')).toBeNull();
  });

  it('teclas do navegador são reservadas', () => {
    expect(isReserved('Tab')).toBe(true);
    expect(isReserved('x')).toBe(false);
  });

  it('rótulos amigáveis', () => {
    expect(keyLabel('escape')).toBe('Escape');
    expect(keyLabel('r')).toBe('R');
    expect(keyLabel(' ')).toBe('Espaço');
  });
});
