import { describe, expect, it } from 'vitest';

import {
  aFechaIso,
  formatearDiaYHora,
  formatearFechaCorta,
  formatearFechaLarga,
  formatearHora,
  saludoSegunHora,
} from './fechas';

const ZONA = 'America/Mexico_City';
// 16:00 UTC = 10:00 en Ciudad de México (UTC−6, sin horario de verano).
const MEDIO_DIA_LOCAL = '2027-02-15T16:00:00Z';

describe('fechas en la zona del consultorio', () => {
  it('muestra la fecha larga en español', () => {
    expect(formatearFechaLarga(MEDIO_DIA_LOCAL, ZONA)).toBe('lunes 15 de febrero de 2027');
  });

  it('muestra la fecha corta y la hora de 24 horas', () => {
    expect(formatearFechaCorta(MEDIO_DIA_LOCAL, ZONA)).toBe('15/02/2027');
    expect(formatearHora(MEDIO_DIA_LOCAL, ZONA)).toBe('10:00');
    expect(formatearDiaYHora(MEDIO_DIA_LOCAL, ZONA)).toBe('lunes 15 de febrero, 10:00');
  });

  it('usa el día local y no el de UTC cuando difieren', () => {
    const tardeEnUtc = '2027-02-16T03:00:00Z'; // 21:00 del día 15 en México
    expect(formatearFechaCorta(tardeEnUtc, ZONA)).toBe('15/02/2027');
    expect(aFechaIso(tardeEnUtc, ZONA)).toBe('2027-02-15');
  });

  it('respeta otra zona horaria', () => {
    expect(formatearHora(MEDIO_DIA_LOCAL, 'America/Tijuana')).toBe('08:00');
  });

  it('elige el saludo según la hora local', () => {
    expect(saludoSegunHora('2027-02-15T14:00:00Z', ZONA)).toBe('Buenos días');
    expect(saludoSegunHora('2027-02-15T20:00:00Z', ZONA)).toBe('Buenas tardes');
    expect(saludoSegunHora('2027-02-16T03:00:00Z', ZONA)).toBe('Buenas noches');
  });
});
