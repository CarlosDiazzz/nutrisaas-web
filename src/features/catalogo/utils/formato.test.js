import { describe, expect, it } from 'vitest';

import {
  etiquetaDeGrupo,
  etiquetaDeSubgrupo,
  formatearAporte,
  formatearCantidad,
  formatearNumero,
  formatearPorcion,
} from './formato';

describe('formatearCantidad', () => {
  it.each([
    [1, '1'],
    [0.5, '½'],
    [0.33, '⅓'],
    [0.25, '¼'],
    [0.75, '¾'],
    [1.5, '1 ½'],
    [2, '2'],
    [10, '10'],
    [14, '14'],
    [0.2, '0.2'],
  ])('%s → %s', (cantidad, esperado) => {
    expect(formatearCantidad(cantidad)).toBe(esperado);
  });
});

describe('formatearPorcion', () => {
  it('usa singular hasta una unidad y plural después', () => {
    expect(formatearPorcion(1, { nombre: 'pieza' })).toBe('1 pieza');
    expect(formatearPorcion(0.5, { nombre: 'taza' })).toBe('½ taza');
    expect(formatearPorcion(2, { nombre: 'taza' })).toBe('2 tazas');
    expect(formatearPorcion(1, { nombre: 'cucharadita' })).toBe('1 cucharadita');
  });

  it('abrevia gramos y mililitros', () => {
    expect(formatearPorcion(30, { nombre: 'gramo' })).toBe('30 g');
    expect(formatearPorcion(240, { nombre: 'mililitro' })).toBe('240 ml');
  });
});

describe('etiquetas', () => {
  it('abrevia el grupo y los subgrupos de origen animal', () => {
    expect(etiquetaDeGrupo('Alimentos de origen animal')).toBe('Origen animal');
    expect(etiquetaDeGrupo('Frutas')).toBe('Frutas');
    expect(etiquetaDeSubgrupo('Muy bajo aporte de grasa', 'Alimentos de origen animal')).toBe(
      'AOA muy bajo aporte de grasa',
    );
    expect(etiquetaDeSubgrupo('Cereales sin grasa', 'Cereales y tubérculos')).toBe(
      'Cereales sin grasa',
    );
  });
});

describe('aporte', () => {
  it('muestra enteros sin decimales y conserva uno cuando hace falta', () => {
    expect(formatearNumero('70.0')).toBe('70');
    expect(formatearNumero(1.5)).toBe('1.5');
    expect(formatearAporte({ energiaKcal: 70, proteinaG: 2, lipidosG: 0, hidratosG: 15 })).toBe(
      '70 / 2 / 0 / 15',
    );
  });
});
