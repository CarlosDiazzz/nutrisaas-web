import { describe, expect, it } from 'vitest';

import { calcularImc } from './imc';

describe('calcularImc', () => {
  it('calcula el IMC con un decimal y lo clasifica', () => {
    expect(calcularImc('68.5', '162')).toEqual({ valor: 26.1, clasificacion: 'PREOBESIDAD' });
  });

  it.each([
    ['45', '170', 'BAJO_PESO'],
    ['65', '170', 'NORMAL'],
    ['80', '170', 'PREOBESIDAD'],
    ['95', '170', 'OBESIDAD_I'],
    ['110', '170', 'OBESIDAD_II'],
    ['130', '170', 'OBESIDAD_III'],
  ])('peso %s kg y talla %s cm → %s', (peso, talla, esperada) => {
    expect(calcularImc(peso, talla).clasificacion).toBe(esperada);
  });

  it('respeta los límites de la OMS con el valor ya redondeado', () => {
    expect(calcularImc('24.95', '100').clasificacion).toBe('PREOBESIDAD');
    expect(calcularImc('25', '100').valor).toBe(25);
  });

  it('devuelve null cuando falta el peso o la talla, o no son válidos', () => {
    expect(calcularImc('', '162')).toBeNull();
    expect(calcularImc('68.5', '')).toBeNull();
    expect(calcularImc('abc', '162')).toBeNull();
    expect(calcularImc('0', '162')).toBeNull();
  });
});
