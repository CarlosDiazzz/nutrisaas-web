import { describe, expect, it } from 'vitest';

import { escalarSerie, etiquetaCorta, formatearDia, puntosVisibles } from './progreso';

const AREA = { ancho: 1000, alto: 300, izquierda: 50, derecha: 20, arriba: 10, abajo: 30 };
const punto = (fecha, pesoKg, origen = 'PACIENTE', oculto = false) => ({
  fecha,
  pesoKg,
  origen,
  oculto,
});

describe('formatos de fecha de la gráfica', () => {
  it('escribe un día como dd/mm/aaaa sin pasar por una zona horaria', () => {
    expect(formatearDia('2027-03-15')).toBe('15/03/2027');
    expect(formatearDia('2026-12-04')).toBe('04/12/2026');
  });

  it('abrevia día y mes para el eje', () => {
    expect(etiquetaCorta('2026-12-14')).toBe('14 dic');
    expect(etiquetaCorta('2027-02-15')).toBe('15 feb');
  });
});

describe('puntosVisibles', () => {
  it('deja fuera el registro que una consulta reemplaza el mismo día', () => {
    const puntos = [
      punto('2027-02-15', 68.5, 'CONSULTA'),
      punto('2027-02-15', 68.7, 'PACIENTE', true),
    ];

    expect(puntosVisibles(puntos)).toHaveLength(1);
    expect(puntosVisibles(puntos)[0].origen).toBe('CONSULTA');
  });
});

describe('escalarSerie', () => {
  const serie = [
    punto('2026-12-14', 72.4, 'CONSULTA'),
    punto('2027-01-18', 70.1, 'CONSULTA'),
    punto('2027-03-15', 67.3),
  ];

  it('el eje Y usa marcas de kilos enteros que cubren la serie (67, 69, 71 y 73)', () => {
    const { marcasY } = escalarSerie(serie, AREA);

    expect(marcasY.map((m) => m.valor)).toEqual([67, 69, 71, 73]);
  });

  it('con una serie casi plana el eje sigue teniendo kilos enteros', () => {
    const plana = [punto('2027-03-01', 68.2), punto('2027-03-08', 68.4)];

    const { marcasY } = escalarSerie(plana, AREA);

    expect(marcasY.map((m) => m.valor)).toEqual([68, 69, 70, 71]);
  });

  it('el peso más alto queda arriba y el más bajo abajo', () => {
    const { puntos } = escalarSerie(serie, AREA);

    expect(puntos[0].y).toBeLessThan(puntos[2].y);
    expect(puntos[0].y).toBeGreaterThanOrEqual(AREA.arriba);
    expect(puntos[2].y).toBeLessThanOrEqual(AREA.alto - AREA.abajo);
  });

  it('el eje X reparte las fechas según los días reales entre ellas', () => {
    const { puntos } = escalarSerie(serie, AREA);

    expect(puntos[0].x).toBe(AREA.izquierda);
    expect(puntos[2].x).toBe(AREA.ancho - AREA.derecha);
    // 35 de 91 días: el segundo punto queda al 38.5 % del recorrido.
    const proporcion = (puntos[1].x - puntos[0].x) / (puntos[2].x - puntos[0].x);
    expect(proporcion).toBeCloseTo(35 / 91, 5);
  });

  it('etiqueta las consultas y el último punto', () => {
    const { etiquetasX } = escalarSerie(serie, AREA);

    expect(etiquetasX.map((e) => e.texto)).toEqual(['14 dic', '18 ene', '15 mar']);
  });

  it('no amontona etiquetas muy cercanas', () => {
    const cercanas = [
      punto('2027-03-10', 68, 'CONSULTA'),
      punto('2027-03-11', 67.9),
      punto('2027-03-15', 67.3),
    ];

    const { etiquetasX } = escalarSerie(cercanas, AREA);

    expect(etiquetasX.length).toBeLessThan(3);
  });

  it('un solo punto queda centrado', () => {
    const { puntos } = escalarSerie([punto('2027-03-15', 67.3)], AREA);

    expect(puntos[0].x).toBe(AREA.izquierda + (AREA.ancho - AREA.izquierda - AREA.derecha) / 2);
  });

  it('sin puntos no hay nada que dibujar', () => {
    expect(escalarSerie([], AREA)).toEqual({ puntos: [], marcasY: [], etiquetasX: [] });
  });
});
