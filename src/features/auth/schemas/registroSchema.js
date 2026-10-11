import { z } from 'zod';

export const LARGO_MINIMO_CONTRASENA = 10;

export const registroSchema = z.object({
  consultorio: z.string().trim().min(1, 'El nombre del consultorio es obligatorio').max(150),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100),
  primerApellido: z.string().trim().min(1, 'El primer apellido es obligatorio').max(100),
  segundoApellido: z.string().trim().max(100).optional(),
  correo: z.string().trim().min(1, 'El correo es obligatorio').email('Escribe un correo válido'),
  contrasena: z
    .string()
    .min(
      LARGO_MINIMO_CONTRASENA,
      `La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres`,
    ),
});
