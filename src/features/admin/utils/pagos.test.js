import { describe, expect, it } from 'vitest';

import { hoyIso, montoPropuesto, periodoDelPago } from './pagos';

describe('periodoDelPago', () => {
  it('un mes: del primero de diciembre al 31 de diciembre (la fecha de fin es el primer día sin servicio)', () => {
    expect(periodoDelPago('2026-12-01', 1)).toEqual({ inicio: '2026-12-01', vence: '2026-12-31' });
  });

  it('el pago de NutriFit empieza hoy y dura un mes: 08/11 – 07/12', () => {
    expect(periodoDelPago('2026-11-08', 1)).toEqual({ inicio: '2026-11-08', vence: '2026-12-07' });
  });

  it('varios meses, cruzando el año', () => {
    expect(periodoDelPago('2026-12-01', 3)).toEqual({ inicio: '2026-12-01', vence: '2027-02-28' });
    expect(periodoDelPago('2026-11-01', 12)).toEqual({ inicio: '2026-11-01', vence: '2027-10-31' });
    expect(periodoDelPago('2026-12-15', 2)).toEqual({ inicio: '2026-12-15', vence: '2027-02-14' });
  });

  it('un día 31 se ajusta al último día del mes siguiente, como plusMonths del servidor', () => {
    expect(periodoDelPago('2026-01-31', 1)).toEqual({ inicio: '2026-01-31', vence: '2026-02-27' });
    expect(periodoDelPago('2026-03-31', 1)).toEqual({ inicio: '2026-03-31', vence: '2026-04-29' });
    expect(periodoDelPago('2027-12-31', 2)).toEqual({ inicio: '2027-12-31', vence: '2028-02-28' });
  });

  it('un año bisiesto da febrero de 29 días', () => {
    expect(periodoDelPago('2028-01-31', 1)).toEqual({ inicio: '2028-01-31', vence: '2028-02-28' });
    expect(periodoDelPago('2028-02-01', 1)).toEqual({ inicio: '2028-02-01', vence: '2028-02-29' });
  });
});

describe('montoPropuesto', () => {
  it('es el precio mensual por los meses, con dos decimales', () => {
    expect(montoPropuesto(499, 1)).toBe('499.00');
    expect(montoPropuesto(499, 3)).toBe('1497.00');
    expect(montoPropuesto('299.00', 12)).toBe('3588.00');
    expect(montoPropuesto(0.1, 3)).toBe('0.30');
  });
});

describe('hoyIso', () => {
  it('da la fecha del navegador como AAAA-MM-DD con ceros', () => {
    expect(hoyIso(new Date(2026, 10, 8, 10, 0))).toBe('2026-11-08');
    expect(hoyIso(new Date(2027, 0, 5))).toBe('2027-01-05');
  });
});
