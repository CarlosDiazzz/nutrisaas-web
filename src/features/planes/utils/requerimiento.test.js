import { describe, expect, it } from 'vitest';

import { requerimientoSchema } from '../schemas/requerimientoSchema';

import { calcularHidratosPct, describirDiferencia, estaFueraDeRango } from './requerimiento';

const BASE = {
  nombre: 'Plan',
  consultaId: '40',
  formulaGeb: 'MIFFLIN_ST_JEOR',
  factorActividad: '1.55',
  kcalObjetivo: '1600',
  proteinaPct: '20',
  lipidosPct: '30',
};

describe('requerimiento', () => {
  it('los hidratos son 100 − proteínas − lípidos', () => {
    expect(calcularHidratosPct('20', '30')).toBe(50);
    expect(calcularHidratosPct(25, 30)).toBe(45);
    expect(calcularHidratosPct('', '30')).toBeNull();
  });

  it('detecta los porcentajes fuera del rango AMDR', () => {
    expect(estaFueraDeRango('proteina', 40)).toBe(true);
    expect(estaFueraDeRango('proteina', 10)).toBe(false);
    expect(estaFueraDeRango('lipidos', 15)).toBe(true);
    expect(estaFueraDeRango('hidratos', 65)).toBe(false);
    expect(estaFueraDeRango('hidratos', 66)).toBe(true);
  });

  it('describe el déficit o el superávit contra el GET', () => {
    expect(describirDiferencia(-541.3)).toBe('Déficit de 541.3 kcal respecto al GET.');
    expect(describirDiferencia(120)).toBe('Superávit de 120.0 kcal respecto al GET.');
    expect(describirDiferencia(0)).toBe('Igual al GET.');
    expect(describirDiferencia(undefined)).toBe('');
  });

  it('el esquema acepta los valores de Ana y aplica las reglas duras', () => {
    expect(requerimientoSchema.safeParse(BASE).success).toBe(true);
    expect(
      requerimientoSchema.safeParse({ ...BASE, proteinaPct: '60', lipidosPct: '40' }).success,
    ).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, kcalObjetivo: '599' }).success).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, kcalObjetivo: '6001' }).success).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, factorActividad: '2.6' }).success).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, factorActividad: '0.9' }).success).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, proteinaPct: '0' }).success).toBe(false);
    expect(requerimientoSchema.safeParse({ ...BASE, nombre: '  ' }).success).toBe(false);
  });
});
