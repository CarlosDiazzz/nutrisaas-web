import { describe, expect, it } from 'vitest';

import { pacienteCreacionSchema, pacienteEdicionSchema } from './pacienteSchema';

const VALIDO = {
  nombre: 'Jorge',
  primerApellido: 'Santiago',
  segundoApellido: 'Cruz',
  fechaNacimiento: '1984-06-12',
  sexo: 'M',
  telefono: '951 234 5678',
  emailContacto: 'jorge@correo.com',
  consentimiento: true,
};

const mensajes = (resultado) => resultado.error.issues.map((problema) => problema.message);

describe('pacienteCreacionSchema', () => {
  it('acepta un paciente válido y normaliza el teléfono', () => {
    const resultado = pacienteCreacionSchema.parse(VALIDO);

    expect(resultado.telefono).toBe('9512345678');
  });

  it('exige el consentimiento', () => {
    const resultado = pacienteCreacionSchema.safeParse({ ...VALIDO, consentimiento: false });

    expect(mensajes(resultado)).toContain('Confirma el consentimiento del paciente');
  });

  it('rechaza un teléfono de menos de 10 dígitos con el mensaje del diseño', () => {
    const resultado = pacienteCreacionSchema.safeParse({ ...VALIDO, telefono: '95123' });

    expect(mensajes(resultado)).toContain('Captura un teléfono de 10 dígitos.');
  });

  it('acepta teléfono y correo vacíos', () => {
    expect(
      pacienteCreacionSchema.safeParse({ ...VALIDO, telefono: '', emailContacto: '' }).success,
    ).toBe(true);
  });

  it('rechaza una fecha de nacimiento futura y un sexo inválido', () => {
    const futuro = new Date(Date.now() + 86_400_000 * 2).toISOString().slice(0, 10);

    expect(
      mensajes(pacienteCreacionSchema.safeParse({ ...VALIDO, fechaNacimiento: futuro })),
    ).toContain('La fecha de nacimiento debe ser anterior a hoy');
    expect(pacienteCreacionSchema.safeParse({ ...VALIDO, sexo: '' }).success).toBe(false);
  });
});

describe('pacienteEdicionSchema', () => {
  it('no pide el consentimiento', () => {
    const sinConsentimiento = { ...VALIDO };
    delete sinConsentimiento.consentimiento;

    expect(pacienteEdicionSchema.safeParse(sinConsentimiento).success).toBe(true);
  });
});
