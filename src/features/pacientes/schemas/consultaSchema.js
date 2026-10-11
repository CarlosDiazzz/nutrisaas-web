import { z } from 'zod';

const numeroOpcional = (maximo, mensaje) =>
  z
    .string()
    .refine((valor) => valor === '' || (Number(valor) > 0 && Number(valor) <= maximo), mensaje);

export const consultaSchema = z.object({
  motivo: z.string().max(255, 'El motivo no puede pasar de 255 caracteres'),
  pesoKg: z
    .string()
    .min(1, 'El peso es obligatorio')
    .refine(
      (valor) => Number(valor) > 0 && Number(valor) < 500,
      'El peso debe estar entre 0 y 500 kg',
    ),
  tallaCm: z
    .string()
    .min(1, 'La talla es obligatoria')
    .refine(
      (valor) => Number(valor) >= 30 && Number(valor) <= 250,
      'La talla debe estar entre 30 y 250 cm',
    ),
  porcentajeGrasa: z
    .string()
    .refine(
      (valor) => valor === '' || (Number(valor) >= 0 && Number(valor) <= 100),
      'Debe estar entre 0 y 100',
    ),
  cinturaCm: numeroOpcional(999.9, 'Captura una medida válida'),
  caderaCm: numeroOpcional(999.9, 'Captura una medida válida'),
  notas: z.string().max(4000),
});
