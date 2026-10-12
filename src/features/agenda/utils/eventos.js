import { estaPendiente } from '../../../shared/utils/estadosCita';

/** Convierte una cita del API en un evento de FullCalendar. Solo las pendientes se pueden arrastrar. */
export function citaAEvento(cita) {
  return {
    id: String(cita.id),
    title: cita.pacienteNombre,
    start: cita.inicio,
    end: cita.fin,
    editable: estaPendiente(cita.estado),
    classNames: [`evento-${cita.estado.toLowerCase()}`],
    extendedProps: { cita },
  };
}

const DURACION_POR_DEFECTO_MINUTOS = 45;
const MS_POR_MINUTO = 60_000;

/** Fin por defecto de una cita que se agenda con un solo clic: 45 minutos después del inicio. */
export function finPorDefecto(inicioIso) {
  return new Date(
    new Date(inicioIso).getTime() + DURACION_POR_DEFECTO_MINUTOS * MS_POR_MINUTO,
  ).toISOString();
}

/**
 * Días de la semana que se ocultan (FullCalendar usa 0 = domingo). Por defecto, lunes a viernes; se agrega
 * cualquier día que tenga un bloque de atención (ISO: 1 = lunes … 7 = domingo). Con `conFinDeSemana` se
 * muestran siempre sábado y domingo.
 *
 * Solo depende del horario y de la opción elegida, nunca de las citas cargadas: si dependiera de ellas,
 * mostrar un día cambiaría el rango visible, que dispararía otra carga de citas y un ciclo de renders.
 */
export function diasOcultos(horarios = [], conFinDeSemana = false) {
  if (conFinDeSemana) return [];
  const conAtencion = new Set(horarios.map((bloque) => bloque.diaSemana % 7));
  const visibles = new Set([1, 2, 3, 4, 5, ...conAtencion]);
  return [0, 1, 2, 3, 4, 5, 6].filter((dia) => !visibles.has(dia));
}
