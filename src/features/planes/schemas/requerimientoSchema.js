import { z } from 'zod';

const numero = (mensaje) =>
  z
    .string()
    .min(1, mensaje)
    .refine((valor) => !Number.isNaN(Number(valor)), 'Captura un número');

// Mismas reglas duras que la base y el backend: factor 1.00–2.50, kcal 600–6000, proteínas y lípidos > 0 y suma < 100.
export const requerimientoSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es obligatorio')
      .max(120, 'El nombre puede tener hasta 120 caracteres'),
    consultaId: z.string(),
    formulaGeb: z.string().min(1, 'Elige una fórmula'),
    factorActividad: numero('Indica el factor').refine(
      (valor) => Number(valor) >= 1 && Number(valor) <= 2.5,
      'El factor debe estar entre 1.00 y 2.50',
    ),
    kcalObjetivo: numero('Indica las kcal').refine(
      (valor) => Number(valor) >= 600 && Number(valor) <= 6000,
      'Las kcal deben estar entre 600 y 6000',
    ),
    proteinaPct: numero('Indica el %').refine((valor) => Number(valor) > 0, 'Debe ser mayor a 0'),
    lipidosPct: numero('Indica el %').refine((valor) => Number(valor) > 0, 'Debe ser mayor a 0'),
  })
  .refine((datos) => Number(datos.proteinaPct) + Number(datos.lipidosPct) < 100, {
    message: 'Proteínas y lípidos deben sumar menos de 100 %',
    path: ['lipidosPct'],
  });
