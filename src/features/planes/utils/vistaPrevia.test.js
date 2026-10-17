import { describe, expect, it } from 'vitest';

import { CELDAS_DE_ANA, GRUPOS, MENU_DE_ANA, PLAN_DE_ANA, TIEMPOS } from '../../../test/datosAna';
import { diaAnterior } from '../components/ActivarPlanModal';

import { armarVistaPrevia, describirEnergia, fechaLarga } from './vistaPrevia';

const DISTRIBUCION = {
  celdas: CELDAS_DE_ANA,
  filas: GRUPOS.flatMap((g) => g.subgrupos).map((s) => ({
    subgrupoId: s.id,
    equivalentes: CELDAS_DE_ANA.filter((c) => c.subgrupoId === s.id).reduce(
      (a, c) => a + c.equivalentes,
      0,
    ),
    kcal: 0,
  })),
};

describe('describirEnergia', () => {
  it('da la energía y el reparto como en el PDF', () => {
    expect(
      describirEnergia({
        ...PLAN_DE_ANA,
        kcalObjetivo: 1600,
        proteinaPct: 20,
        lipidosPct: 30,
        hidratosPct: 50,
      }),
    ).toBe('1,600 kcal · P 20 % · L 30 % · HC 50 %');
  });
});

describe('fechaLarga', () => {
  it('escribe la fecha en español en la zona del consultorio', () => {
    expect(fechaLarga(new Date('2027-02-16T03:00:00Z'), 'America/Mexico_City')).toBe(
      '15 de febrero de 2027',
    );
    expect(fechaLarga(new Date('2027-02-16T15:00:00Z'), 'America/Mexico_City')).toBe(
      '16 de febrero de 2027',
    );
  });
});

describe('armarVistaPrevia', () => {
  const vista = armarVistaPrevia({
    distribucion: DISTRIBUCION,
    menu: MENU_DE_ANA,
    grupos: GRUPOS,
    tiempos: TIEMPOS,
  });

  it('arma los encabezados cortos y una fila por subgrupo usado, con – en las celdas vacías', () => {
    expect(vista.encabezados).toEqual(['Desayuno', 'Col. mat.', 'Comida', 'Col. vesp.', 'Cena']);
    expect(vista.filas).toHaveLength(9);
    expect(vista.filas.find((f) => f.subgrupo === 'Leche descremada')).toEqual({
      subgrupo: 'Leche descremada',
      celdas: ['1', '–', '–', '0.5', '–'],
      total: '1.5',
    });
    expect(vista.filas.find((f) => f.subgrupo === 'AOA moderado aporte de grasa')).toBeDefined();
  });

  it('muestra solo los días con alimentos, con las porciones que manda el servidor', () => {
    expect(vista.dias.map((d) => d.nombre)).toEqual(['lunes']);
    expect(vista.dias[0].tiempos).toEqual([
      { nombre: 'Desayuno', alimentos: 'leche descremada (1 taza).' },
      { nombre: 'Comida', alimentos: 'tortilla de maíz (3 piezas).' },
    ]);
  });
});

describe('diaAnterior', () => {
  it('resta un día sin depender de la zona del navegador', () => {
    expect(diaAnterior('2027-02-16')).toBe('2027-02-15');
    expect(diaAnterior('2027-03-01')).toBe('2027-02-28');
    expect(diaAnterior('2028-03-01')).toBe('2028-02-29');
    expect(diaAnterior('2027-01-01')).toBe('2026-12-31');
  });
});
