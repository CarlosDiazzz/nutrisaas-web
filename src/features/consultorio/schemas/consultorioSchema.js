import { z } from 'zod';

import { limpiarTelefono } from '../../../shared/utils/telefono';

const DIGITOS_TELEFONO = /^[0-9]{10}$/;
const DIGITOS_CEDULA = /^[0-9]{7,8}$/;
const SIN_TEXTO = '';

const textoOpcional = (maximo) => z.string().trim().max(maximo).optional();

export const consultorioSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre del consultorio es obligatorio').max(150),
  telefono: z
    .string()
    .transform(limpiarTelefono)
    .refine(
      (valor) => valor === SIN_TEXTO || DIGITOS_TELEFONO.test(valor),
      'El teléfono debe tener 10 dígitos',
    ),
  zonaHoraria: z.string().min(1, 'La zona horaria es obligatoria'),
  direccion: textoOpcional(255),
  cedulaProfesional: z
    .string()
    .trim()
    .refine(
      (valor) => valor === SIN_TEXTO || DIGITOS_CEDULA.test(valor),
      'La cédula debe tener 7 u 8 dígitos',
    ),
  especialidad: textoOpcional(100),
});

export const bloqueSchema = z
  .object({
    diaSemana: z.coerce.number().int().min(1).max(7),
    horaInicio: z.string().min(1, 'La hora de inicio es obligatoria'),
    horaFin: z.string().min(1, 'La hora de fin es obligatoria'),
  })
  .refine((bloque) => !bloque.horaInicio || !bloque.horaFin || bloque.horaFin > bloque.horaInicio, {
    message: 'La hora de fin debe ser posterior a la de inicio',
    path: ['horaFin'],
  });
