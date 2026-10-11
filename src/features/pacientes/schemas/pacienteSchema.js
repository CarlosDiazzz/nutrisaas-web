import { z } from 'zod';

import { limpiarTelefono } from '../../../shared/utils/telefono';

const DIGITOS_TELEFONO = /^[0-9]{10}$/;

const camposDelPaciente = {
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100),
  primerApellido: z.string().trim().min(1, 'El primer apellido es obligatorio').max(100),
  segundoApellido: z.string().trim().max(100).optional(),
  fechaNacimiento: z
    .string()
    .min(1, 'La fecha de nacimiento es obligatoria')
    .refine(
      (fecha) => fecha < new Date().toISOString().slice(0, 10),
      'La fecha de nacimiento debe ser anterior a hoy',
    ),
  sexo: z.enum(['F', 'M'], { message: 'Elige el sexo' }),
  telefono: z
    .string()
    .transform(limpiarTelefono)
    .refine(
      (valor) => valor === '' || DIGITOS_TELEFONO.test(valor),
      'Captura un teléfono de 10 dígitos.',
    ),
  emailContacto: z.union([z.literal(''), z.string().trim().email('Escribe un correo válido')]),
};

export const pacienteEdicionSchema = z.object(camposDelPaciente);

export const pacienteCreacionSchema = z.object({
  ...camposDelPaciente,
  consentimiento: z.literal(true, { message: 'Confirma el consentimiento del paciente' }),
});
