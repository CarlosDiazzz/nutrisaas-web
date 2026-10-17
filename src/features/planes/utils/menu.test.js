import { describe, expect, it } from 'vitest';

import { AGUACATE, DISTRIBUCION_DE_ANA, MENU_DE_ANA, TORTILLA } from '../../../test/datosAna';

import {
  agregarAlimento,
  aElementos,
  aSolicitud,
  calcularContadores,
  cambiarEquivalentes,
  distribuidosPorTiempo,
  etiquetaCorta,
  etiquetaDeTarjeta,
  formatearPorcion,
  moverAlimento,
  quitarAlimento,
} from './menu';

describe('formatearPorcion', () => {
  it.each([
    [1, 2, 'pieza', '2 piezas'],
    [1, 1, 'pieza', '1 pieza'],
    [0.5, 1, 'taza', '½ taza'],
    [0.5, 3, 'taza', '1 ½ tazas'],
    [0.33, 1, 'taza', '⅓ taza'],
    [0.33, 2, 'taza', '⅔ taza'],
    [0.33, 3, 'taza', '1 taza'],
    [30, 2, 'gramo', '60 g'],
    [1, 2, 'cucharadita', '2 cucharaditas'],
  ])('%s × %s eq de %s → %s', (cantidad, equivalentes, unidad, esperado) => {
    expect(formatearPorcion(cantidad, equivalentes, unidad)).toBe(esperado);
  });
});

describe('edición del menú', () => {
  const base = aElementos(MENU_DE_ANA);

  it('aplana la respuesta del servidor', () => {
    expect(base).toHaveLength(2);
    expect(base[0]).toMatchObject({ dia: 1, tiempo: 'DESAYUNO', alimentoId: 9, equivalentes: 1 });
  });

  it('agrega 1 equivalente y suma si el alimento ya estaba en ese tiempo', () => {
    const conAguacate = agregarAlimento(base, 1, 'COMIDA', AGUACATE);
    expect(conAguacate).toHaveLength(3);
    expect(conAguacate[2]).toMatchObject({
      alimentoId: 5,
      equivalentes: 1,
      subgrupoId: 14,
      unidad: 'pieza',
    });

    const otraTortilla = agregarAlimento(base, 1, 'COMIDA', TORTILLA);
    expect(otraTortilla).toHaveLength(2);
    expect(otraTortilla[1].equivalentes).toBe(4);
  });

  it('mueve a otro tiempo y suma si el destino ya lo tenía', () => {
    const movido = moverAlimento(base, 1, 'COMIDA', 'CENA', 1);
    expect(movido.find((e) => e.alimentoId === 1).tiempo).toBe('CENA');

    const conAmbos = agregarAlimento(base, 1, 'CENA', TORTILLA);
    const sumado = moverAlimento(conAmbos, 1, 'COMIDA', 'CENA', 1);
    expect(sumado.filter((e) => e.alimentoId === 1)).toHaveLength(1);
    expect(sumado.find((e) => e.alimentoId === 1).equivalentes).toBe(4);
    expect(moverAlimento(base, 1, 'COMIDA', 'COMIDA', 1)).toBe(base);
  });

  it('cambia los equivalentes, quita y arma la solicitud', () => {
    expect(cambiarEquivalentes(base, 1, 'COMIDA', 1, 2)[1].equivalentes).toBe(2);
    expect(quitarAlimento(base, 1, 'COMIDA', 1)).toHaveLength(1);
    expect(aSolicitud(base).elementos[0]).toEqual({
      diaSemana: 1,
      tiempoComida: 'DESAYUNO',
      alimentoId: 9,
      equivalentes: 1,
    });
  });
});

describe('calcularContadores', () => {
  const distribuidos = distribuidosPorTiempo(DISTRIBUCION_DE_ANA.celdas);
  const etiquetas = { 3: 'Cereales', 10: 'Leche', 14: 'Aceites', 15: 'Aceites c/p' };

  it('compara lo usado contra lo distribuido en ese tiempo', () => {
    const elementos = aElementos(MENU_DE_ANA);
    const comida = calcularContadores(elementos, 1, 'COMIDA', distribuidos, etiquetas);

    expect(comida.find((c) => c.etiqueta === 'Cereales')).toMatchObject({
      usados: 3,
      distribuidos: 3,
    });
    expect(comida.find((c) => c.etiqueta === 'Aceites')).toMatchObject({
      usados: 0,
      distribuidos: 2,
    });
  });

  it('un alimento agregado sube el contador (aceites 0/2 → 1/2)', () => {
    const elementos = agregarAlimento(aElementos(MENU_DE_ANA), 1, 'COMIDA', AGUACATE);
    const comida = calcularContadores(elementos, 1, 'COMIDA', distribuidos, etiquetas);

    expect(comida.find((c) => c.etiqueta === 'Aceites')).toMatchObject({
      usados: 1,
      distribuidos: 2,
    });
  });

  it('otro día no cuenta lo del lunes y un tiempo sin distribuir muestra solo lo usado', () => {
    const elementos = aElementos(MENU_DE_ANA);

    expect(
      calcularContadores(elementos, 2, 'COMIDA', distribuidos, etiquetas).every(
        (c) => c.usados === 0,
      ),
    ).toBe(true);
    expect(calcularContadores(elementos, 1, 'CENA', {}, etiquetas)).toEqual([]);
  });
});

describe('etiquetaCorta', () => {
  it('abrevia los subgrupos como en la pantalla', () => {
    expect(etiquetaCorta('Cereales sin grasa', 'Cereales y tubérculos')).toBe('Cereales');
    expect(etiquetaCorta('Moderado aporte de grasa', 'Alimentos de origen animal')).toBe(
      'AOA mod.',
    );
    expect(etiquetaCorta('Aceites y grasas con proteína', 'Aceites y grasas')).toBe('Aceites c/p');
    expect(etiquetaCorta('Aceites y grasas sin proteína', 'Aceites y grasas')).toBe('Aceites');
    expect(etiquetaCorta('Verduras', 'Verduras')).toBe('Verduras');
  });
});

describe('etiquetaDeTarjeta', () => {
  it('usa el nombre del subgrupo y abrevia solo los de origen animal', () => {
    expect(etiquetaDeTarjeta('Cereales sin grasa', 'Cereales y tubérculos')).toBe(
      'Cereales sin grasa',
    );
    expect(etiquetaDeTarjeta('Muy bajo aporte de grasa', 'Alimentos de origen animal')).toBe(
      'AOA muy bajo',
    );
    expect(etiquetaDeTarjeta('Moderado aporte de grasa', 'Alimentos de origen animal')).toBe(
      'AOA moderado',
    );
  });
});
