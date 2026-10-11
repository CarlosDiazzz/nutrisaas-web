import { useCallback, useMemo } from 'react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import luxon3Plugin from '@fullcalendar/luxon3';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';

import { formatearHora } from '../../../shared/utils/fechas';
import { citaAEvento, finPorDefecto } from '../utils/eventos';
import '../agenda.css';

const PLUGINS = [dayGridPlugin, timeGridPlugin, interactionPlugin, luxon3Plugin];
const HORA_INICIAL = '09:00:00';
const HORA_FINAL = '19:00:00';
const HORA_POR_DEFECTO_EN_MES = '09:00';

const FORMATO_ETIQUETA_HORA = { hour: '2-digit', minute: '2-digit', hour12: false };
const FORMATO_TITULO = { year: 'numeric', month: 'long', day: 'numeric' };
const FORMATO_DIA = new Intl.DateTimeFormat('es-MX', { weekday: 'short', timeZone: 'UTC' });

const aIso = (cadenaConOffset) => new Date(cadenaConOffset).toISOString();

// Si estas funciones cambiaran en cada render, FullCalendar volvería a calcular todo y entraría en un ciclo.
function contenidoDelEncabezado({ date, view }) {
  const nombre = FORMATO_DIA.format(date).replace('.', '');
  const etiqueta = nombre.charAt(0).toUpperCase() + nombre.slice(1);
  return view.type === 'dayGridMonth' ? etiqueta : `${etiqueta} ${date.getUTCDate()}`;
}

/**
 * Calendario de citas. Muestra y entrega todo en la zona horaria del consultorio.
 * @param {object} props
 * @param {React.Ref} props.referencia Ref de FullCalendar, para que la barra controle la navegación.
 * @param {object[]} props.citas
 * @param {string} props.zonaHoraria Zona del consultorio (por ejemplo "America/Mexico_City").
 * @param {string} [props.fechaInicial] Fecha (YYYY-MM-DD) en la que abre el calendario; por defecto, hoy.
 * @param {number[]} props.diasOcultos Días de la semana a ocultar (0 = domingo).
 * @param {(rango: {desde: string, hasta: string, titulo: string, vista: string}) => void} props.onRangoCambiado
 * @param {(horario: {inicio: string, fin: string}) => void} props.onHorarioLibre Clic en una franja libre.
 * @param {(cita: object) => void} props.onCitaSeleccionada
 * @param {(cambio: {cita: object, inicio: string, fin: string, revertir: () => void}) => void} props.onCitaMovida
 */
export default function AgendaCalendario({
  referencia,
  citas,
  zonaHoraria,
  fechaInicial,
  diasOcultos,
  onRangoCambiado,
  onHorarioLibre,
  onCitaSeleccionada,
  onCitaMovida,
}) {
  const alMover = useCallback(
    ({ event, revert }) =>
      onCitaMovida({
        cita: event.extendedProps.cita,
        inicio: aIso(event.startStr),
        fin: aIso(event.endStr),
        revertir: revert,
      }),
    [onCitaMovida],
  );

  const alHacerClicEnFecha = useCallback(
    ({ dateStr, allDay }) => {
      const inicio = aIso(allDay ? `${dateStr}T${HORA_POR_DEFECTO_EN_MES}:00` : dateStr);
      onHorarioLibre({ inicio, fin: finPorDefecto(inicio) });
    },
    [onHorarioLibre],
  );

  const alCambiarRango = useCallback(
    ({ view, startStr, endStr }) =>
      onRangoCambiado({
        desde: aIso(startStr),
        hasta: aIso(endStr),
        titulo: view.title,
        vista: view.type,
      }),
    [onRangoCambiado],
  );

  const alHacerClicEnCita = useCallback(
    ({ event }) => onCitaSeleccionada(event.extendedProps.cita),
    [onCitaSeleccionada],
  );

  const eventos = useMemo(() => citas.map(citaAEvento), [citas]);

  const contenidoDelEvento = useCallback(
    ({ event }) => (
      <div className="overflow-hidden">
        <div className="agenda-evento-nombre">{event.title}</div>
        <div className="agenda-evento-hora">
          {formatearHora(event.extendedProps.cita.inicio, zonaHoraria)} –{' '}
          {formatearHora(event.extendedProps.cita.fin, zonaHoraria)}
        </div>
      </div>
    ),
    [zonaHoraria],
  );

  return (
    <div className="agenda-calendario">
      <FullCalendar
        ref={referencia}
        plugins={PLUGINS}
        initialView="timeGridWeek"
        initialDate={fechaInicial}
        headerToolbar={false}
        locale="es"
        timeZone={zonaHoraria}
        firstDay={1}
        hiddenDays={diasOcultos}
        allDaySlot={false}
        slotMinTime={HORA_INICIAL}
        slotMaxTime={HORA_FINAL}
        slotDuration="00:15:00"
        slotLabelInterval="01:00"
        slotLabelFormat={FORMATO_ETIQUETA_HORA}
        titleFormat={FORMATO_TITULO}
        dayHeaderContent={contenidoDelEncabezado}
        height="auto"
        expandRows
        nowIndicator
        editable
        eventDurationEditable={false}
        events={eventos}
        eventContent={contenidoDelEvento}
        datesSet={alCambiarRango}
        dateClick={alHacerClicEnFecha}
        eventClick={alHacerClicEnCita}
        eventDrop={alMover}
      />
    </div>
  );
}
