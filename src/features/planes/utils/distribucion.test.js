import { describe, expect, it } from 'vitest';

import { CELDAS_DE_ANA, GRUPOS, PLAN_DE_ANA } from '../../../test/datosAna';

import {
  aCeldas,
  aValores,
  calcularDistribucion,
  clave,
  hayValoresInvalidos,
} from './distribucion';

const SUBGRUPOS = GRUPOS.flatMap((grupo) => grupo.subgrupos);
const decimal = (n) => Math.round(n * 10) / 10;

describe('calcularDistribucion', () => {
  const resultado = calcularDistribucion(aValores(CELDAS_DE_ANA), SUBGRUPOS, PLAN_DE_ANA);

  it('suma los totales de Ana: 1,607.5 kcal; P 84.5 g; L 52 g; HC 195 g', () => {
    expect(resultado.total.energiaKcal).toBe(1607.5);
    expect(resultado.total.proteinaG).toBe(84.5);
    expect(resultado.total.lipidosG).toBe(52);
    expect(resultado.total.hidratosG).toBe(195);
  });

  it('calcula la adecuación 100.5 / 105.6 / 97.5 / 97.5 %', () => {
    const { energia, proteina, lipidos, hidratos } = resultado.adecuacion;
    expect(decimal(energia.porcentaje)).toBe(100.5);
    expect(decimal(proteina.porcentaje)).toBe(105.6);
    expect(decimal(lipidos.porcentaje)).toBe(97.5);
    expect(decimal(hidratos.porcentaje)).toBe(97.5);
    expect([energia, proteina, lipidos, hidratos].every((a) => a.adecuada)).toBe(true);
  });

  it('la meta de lípidos conserva los decimales (53.33 g, no 53.3)', () => {
    expect(resultado.adecuacion.lipidos.objetivo).toBeCloseTo(53.3333, 3);
  });

  it('calcula la energía por tiempo y por subgrupo', () => {
    expect(resultado.porTiempo).toEqual({
      DESAYUNO: 440,
      COLACION_MATUTINA: 130,
      COMIDA: 550,
      COLACION_VESPERTINA: 117.5,
      CENA: 370,
    });
    expect(resultado.porSubgrupo[10]).toEqual({ equivalentes: 1.5, kcal: 142.5 });
    expect(resultado.porSubgrupo[3]).toEqual({ equivalentes: 7, kcal: 490 });
  });

  it('marca como no adecuado lo que queda fuera de 90–110 %', () => {
    const mitad = calcularDistribucion({ [clave('COMIDA', 3)]: '5' }, SUBGRUPOS, PLAN_DE_ANA);
    expect(mitad.adecuacion.energia.adecuada).toBe(false);
  });

  it('una cuadrícula vacía da 0 % y no divide entre cero', () => {
    const vacia = calcularDistribucion({}, SUBGRUPOS, PLAN_DE_ANA);
    expect(vacia.total.energiaKcal).toBe(0);
    expect(vacia.adecuacion.energia.porcentaje).toBe(0);
  });
});

describe('conversión de la cuadrícula', () => {
  it('ida y vuelta: las celdas en 0 no se envían', () => {
    const valores = {
      ...aValores(CELDAS_DE_ANA),
      [clave('CENA', 15)]: '0',
      [clave('CENA', 5)]: '',
    };

    expect(aCeldas(valores)).toHaveLength(CELDAS_DE_ANA.length);
    expect(aCeldas(valores)).toContainEqual({
      tiempoComida: 'DESAYUNO',
      subgrupoId: 1,
      equivalentes: 1,
    });
  });

  it('detecta valores que no son múltiplos de 0.5 o están fuera de 0–20', () => {
    expect(hayValoresInvalidos({ a: '0.5', b: '2', c: '' })).toBe(false);
    expect(hayValoresInvalidos({ a: '0.3' })).toBe(true);
    expect(hayValoresInvalidos({ a: '-1' })).toBe(true);
    expect(hayValoresInvalidos({ a: '21' })).toBe(true);
    expect(hayValoresInvalidos({ a: 'x' })).toBe(true);
  });
});
