/** Estados de una cita: etiqueta y variante de insignia (colores del sistema de diseño). */
export const ESTADOS_CITA = {
  PROGRAMADA: { etiqueta: 'Programada', variante: 'aviso' },
  CONFIRMADA: { etiqueta: 'Confirmada', variante: 'info' },
  ATENDIDA: { etiqueta: 'Atendida', variante: 'ok' },
  CANCELADA: { etiqueta: 'Cancelada', variante: 'error' },
  NO_ASISTIO: { etiqueta: 'No asistió', variante: 'neutro' },
};

/** Las citas pendientes se pueden confirmar, reprogramar, cancelar y atender. */
export const estaPendiente = (estado) => estado === 'PROGRAMADA' || estado === 'CONFIRMADA';
