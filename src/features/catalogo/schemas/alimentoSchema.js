import { z } from 'zod';

const opcional = (maximo, mensaje) =>
  z
    .string()
    .refine((valor) => valor === '' || (Number(valor) >= 0 && Number(valor) <= maximo), mensaje);

const MENSAJE_NUTRIENTE = 'Debe estar entre 0 y 100 g';

export const alimentoSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es obligatorio')
      .max(120, 'El nombre puede tener hasta 120 caracteres'),
    subgrupoId: z.string().min(1, 'Elige un subgrupo'),
    gramos: z
      .string()
      .min(1, 'Indica los gramos de un equivalente')
      .refine(
        (valor) => Number(valor) >= 0.1 && Number(valor) <= 9999,
        'Captura unos gramos válidos',
      ),
    medidaCantidad: z
      .string()
      .refine(
        (valor) => valor === '' || (Number(valor) > 0 && Number(valor) <= 9999),
        'Cantidad no válida',
      ),
    medidaUnidadId: z.string(),
    energiaKcal100g: opcional(900, 'Debe estar entre 0 y 900 kcal'),
    proteinaG100g: opcional(100, MENSAJE_NUTRIENTE),
    lipidosG100g: opcional(100, MENSAJE_NUTRIENTE),
    hidratosG100g: opcional(100, MENSAJE_NUTRIENTE),
  })
  .refine((datos) => (datos.medidaCantidad === '') === (datos.medidaUnidadId === ''), {
    message: 'La medida casera necesita cantidad y unidad',
    path: ['medidaCantidad'],
  });
