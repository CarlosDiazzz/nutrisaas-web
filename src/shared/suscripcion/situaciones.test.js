import { describe, expect, it } from 'vitest';

import { formatearDiaIso, formatearPesos, SITUACIONES } from './situaciones';

describe('situaciones', () => {
  it('cada situación tiene su insignia', () => {
    expect(SITUACIONES.AL_CORRIENTE).toEqual({ etiqueta: 'Al corriente', variante: 'ok' });
    expect(SITUACIONES.PRUEBA).toEqual({ etiqueta: 'Prueba', variante: 'info' });
    expect(SITUACIONES.PRUEBA_POR_VENCER).toEqual({
      etiqueta: 'Prueba por vencer',
      variante: 'aviso',
    });
    expect(SITUACIONES.POR_VENCER).toEqual({ etiqueta: 'Por vencer', variante: 'aviso' });
    expect(SITUACIONES.VENCIDA).toEqual({ etiqueta: 'Vencida', variante: 'error' });
    expect(SITUACIONES.SUSPENDIDO).toEqual({ etiqueta: 'Suspendido', variante: 'neutro' });
  });

  it('formatea los días del servidor sin pasarlos por una zona horaria', () => {
    expect(formatearDiaIso('2026-11-30')).toBe('30/11/2026');
    expect(formatearDiaIso('2026-01-05')).toBe('05/01/2026');
    expect(formatearDiaIso(null)).toBe('—');
  });

  it('formatea pesos con dos decimales y separador de miles', () => {
    expect(formatearPesos(499)).toBe('$499.00');
    expect(formatearPesos(1697)).toBe('$1,697.00');
  });
});
