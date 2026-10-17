import { z } from 'zod';

const horaValida = (mensaje) => z.string().min(1, mensaje);

const finPosterior = (datos) =>
  !datos.horaInicio || !datos.horaFin || datos.horaFin > datos.horaInicio;

export const agendarCitaSchema = z
  .object({
    pacienteId: z.number({ message: 'Elige un paciente' }),
    fecha: z.string().min(1, 'La fecha es obligatoria'),
    horaInicio: horaValida('La hora de inicio es obligatoria'),
    horaFin: horaValida('La hora de fin es obligatoria'),
    motivo: z.string().max(255, 'El motivo no puede pasar de 255 caracteres'),
  })
  .refine(finPosterior, {
    message: 'La hora de fin debe ser posterior a la de inicio',
    path: ['horaFin'],
  });

export const reprogramarCitaSchema = z
  .object({
    fecha: z.string().min(1, 'La fecha es obligatoria'),
    horaInicio: horaValida('La hora de inicio es obligatoria'),
    horaFin: horaValida('La hora de fin es obligatoria'),
  })
  .refine(finPosterior, {
    message: 'La hora de fin debe ser posterior a la de inicio',
    path: ['horaFin'],
  });
