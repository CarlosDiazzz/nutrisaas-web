import { describe, expect, it } from 'vitest';

import { formatearTelefono, limpiarTelefono } from '../../../shared/utils/telefono';

import { bloqueSchema, consultorioSchema } from './consultorioSchema';

const DATOS_VALIDOS = {
  nombre: 'NutriSalud',
  telefono: '951 100 2030',
  zonaHoraria: 'America/Mexico_City',
  direccion: '',
  cedulaProfesional: '',
  especialidad: '',
};

describe('consultorioSchema', () => {
  it('acepta el teléfono con espacios y lo normaliza a 10 dígitos', () => {
    const resultado = consultorioSchema.parse(DATOS_VALIDOS);

    expect(resultado.telefono).toBe('9511002030');
  });

  it('acepta teléfono y cédula vacíos', () => {
    expect(consultorioSchema.safeParse({ ...DATOS_VALIDOS, telefono: '' }).success).toBe(true);
  });

  it('rechaza un teléfono que no tiene 10 dígitos', () => {
    const resultado = consultorioSchema.safeParse({ ...DATOS_VALIDOS, telefono: '951 100' });

    expect(resultado.error.issues[0].message).toBe('El teléfono debe tener 10 dígitos');
  });

  it('rechaza una cédula de 6 dígitos y acepta una de 7 u 8', () => {
    expect(
      consultorioSchema.safeParse({ ...DATOS_VALIDOS, cedulaProfesional: '123456' }).success,
    ).toBe(false);
    expect(
      consultorioSchema.safeParse({ ...DATOS_VALIDOS, cedulaProfesional: '1234567' }).success,
    ).toBe(true);
    expect(
      consultorioSchema.safeParse({ ...DATOS_VALIDOS, cedulaProfesional: '12345678' }).success,
    ).toBe(true);
  });
});

describe('bloqueSchema', () => {
  it('exige que la hora de fin sea posterior a la de inicio', () => {
    const resultado = bloqueSchema.safeParse({
      diaSemana: '1',
      horaInicio: '14:00',
      horaFin: '09:00',
    });

    expect(resultado.error.issues[0].message).toBe(
      'La hora de fin debe ser posterior a la de inicio',
    );
  });

  it('convierte el día a número', () => {
    expect(
      bloqueSchema.parse({ diaSemana: '3', horaInicio: '09:00', horaFin: '14:00' }).diaSemana,
    ).toBe(3);
  });
});

describe('teléfono', () => {
  it('formatea 10 dígitos en grupos de 3-3-4', () => {
    expect(formatearTelefono('9511002030')).toBe('951 100 2030');
    expect(formatearTelefono(null)).toBe('');
  });

  it('limpia espacios y guiones', () => {
    expect(limpiarTelefono('951-100 2030')).toBe('9511002030');
  });
});
