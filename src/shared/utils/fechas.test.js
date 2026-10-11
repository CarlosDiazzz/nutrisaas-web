import { describe, expect, it } from 'vitest';

import {
  aFechaIso,
  aInstanteUtc,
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

describe('aInstanteUtc', () => {
  it('convierte la hora local del consultorio al instante UTC', () => {
    expect(aInstanteUtc('2027-02-15', '10:00', ZONA)).toBe('2027-02-15T16:00:00.000Z');
    expect(aInstanteUtc('2027-02-15', '08:00', 'America/Tijuana')).toBe('2027-02-15T16:00:00.000Z');
  });

  it('es la operación inversa de formatearHora', () => {
    const instante = aInstanteUtc('2027-07-20', '17:30', ZONA);

    expect(formatearHora(instante, ZONA)).toBe('17:30');
    expect(aFechaIso(instante, ZONA)).toBe('2027-07-20');
  });

  it('respeta el horario de verano de otras zonas', () => {
    // Nueva York: UTC−5 en invierno y UTC−4 en verano.
    expect(aInstanteUtc('2027-01-15', '10:00', 'America/New_York')).toBe(
      '2027-01-15T15:00:00.000Z',
    );
    expect(aInstanteUtc('2027-07-15', '10:00', 'America/New_York')).toBe(
      '2027-07-15T14:00:00.000Z',
    );
  });
});
