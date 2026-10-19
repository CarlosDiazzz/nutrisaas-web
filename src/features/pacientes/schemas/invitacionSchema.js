import { z } from 'zod';

const MAXIMO_CORREO = 150;

export const invitacionSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio')
    .email('Escribe un correo válido')
    .max(MAXIMO_CORREO, 'El correo no puede pasar de 150 caracteres'),
});
