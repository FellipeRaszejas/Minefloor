import { describe, expect, it } from 'vitest';
import { COMBO_WINDOW_MS, comboFrequency, nextComboStep } from './audio';

describe('combo musical', () => {
  it('o degrau 0 é a nota base', () => {
    expect(comboFrequency(0, 262)).toBeCloseTo(262, 3);
  });

  it('cada degrau soa mais agudo que o anterior', () => {
    for (let i = 0; i < 12; i++) expect(comboFrequency(i + 1)).toBeGreaterThan(comboFrequency(i));
  });

  it('cinco degraus de escala formam uma oitava', () => {
    expect(comboFrequency(5, 262)).toBeCloseTo(524, 3);
  });

  it('aberturas dentro da janela sobem o combo; fora dela, recomeçam', () => {
    expect(nextComboStep(2, 1000, 1000 + COMBO_WINDOW_MS - 1)).toBe(3);
    expect(nextComboStep(2, 1000, 1000 + COMBO_WINDOW_MS)).toBe(0);
  });
});
