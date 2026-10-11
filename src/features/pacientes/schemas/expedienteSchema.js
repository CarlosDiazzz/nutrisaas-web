import { z } from 'zod';

const MAXIMO_TEXTO = 4000;

export const expedienteSchema = z.object({
  antecedentesHeredofamiliares: z.string().max(MAXIMO_TEXTO),
  antecedentesPatologicos: z.string().max(MAXIMO_TEXTO),
  medicamentos: z.string().max(MAXIMO_TEXTO),
  habitosAlimentarios: z.string().max(MAXIMO_TEXTO),
  nivelActividad: z.string(),
  objetivo: z.string().max(255, 'El objetivo no puede pasar de 255 caracteres'),
});

export const alergiaSchema = z.object({
  sustancia: z.string().trim().min(1, 'La sustancia es obligatoria').max(100),
  tipo: z.enum(['ALERGIA', 'INTOLERANCIA'], { message: 'Elige el tipo' }),
  observaciones: z.string().trim().max(255).optional(),
});
