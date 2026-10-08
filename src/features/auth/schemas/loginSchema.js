import { z } from 'zod';

export const loginSchema = z.object({
  correo: z.string().min(1, 'El correo es obligatorio').email('Escribe un correo válido'),
  contrasena: z.string().min(1, 'La contraseña es obligatoria'),
});
