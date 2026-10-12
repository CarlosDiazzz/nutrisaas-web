import { ChevronLeft, ChevronRight } from 'lucide-react';

import Button from '../../../shared/components/ui/Button';

const VISTAS = [
  { id: 'timeGridDay', etiqueta: 'Día' },
  { id: 'timeGridWeek', etiqueta: 'Semana' },
  { id: 'dayGridMonth', etiqueta: 'Mes' },
];

/**
 * Barra de la agenda: navegación, título del rango, nutriólogo y vista (presentacional).
 * @param {object} props
 * @param {string} props.titulo Título del rango visible, por ejemplo "15 – 19 de febrero de 2027".
 * @param {string} props.vista Vista activa de FullCalendar.
 * @param {{id: number, nombreCompleto: string}[]} props.nutriologos
 * @param {number} props.nutriologoId
 * @param {boolean} props.conFinDeSemana Si se muestran sábado y domingo.
 * @param {(valor: boolean) => void} props.onCambiarFinDeSemana
 * @param {() => void} props.onAnterior
 * @param {() => void} props.onHoy
 * @param {() => void} props.onSiguiente
 * @param {(vista: string) => void} props.onCambiarVista
 * @param {(id: number) => void} props.onCambiarNutriologo
 */
export default function AgendaToolbar({
  titulo,
  vista,
  nutriologos,
  nutriologoId,
  conFinDeSemana,
  onCambiarFinDeSemana,
  onAnterior,
  onHoy,
  onSiguiente,
  onCambiarVista,
  onCambiarNutriologo,
}) {
  return (
    <div className="mb-3.5 flex items-center gap-2.5">
      <Button variante="secundario" aria-label="Anterior" onClick={onAnterior} className="!px-3.5">
        <ChevronLeft size={16} aria-hidden="true" />
      </Button>
      <Button variante="secundario" onClick={onHoy}>
        Hoy
      </Button>
      <Button
        variante="secundario"
        aria-label="Siguiente"
        onClick={onSiguiente}
        className="!px-3.5"
      >
        <ChevronRight size={16} aria-hidden="true" />
      </Button>
      <h2 className="ml-2 flex-1 text-[17px] font-bold">{titulo}</h2>
      <label className="flex h-[38px] items-center gap-1.5 rounded-[9px] border border-borde bg-superficie px-3 text-[14px] font-semibold">
        Agenda de:
        <select
          value={nutriologoId}
          onChange={(evento) => onCambiarNutriologo(Number(evento.target.value))}
          className="cursor-pointer bg-transparent font-semibold outline-none"
        >
          {nutriologos.map(({ id, nombreCompleto }) => (
            <option key={id} value={id}>
              {nombreCompleto}
            </option>
          ))}
        </select>
      </label>
      <label className="flex h-[38px] cursor-pointer items-center gap-2 rounded-[9px] border border-borde bg-superficie px-3 text-[14px] font-semibold">
        <input
          type="checkbox"
          checked={conFinDeSemana}
          onChange={(evento) => onCambiarFinDeSemana(evento.target.checked)}
          className="h-4 w-4 cursor-pointer accent-primario"
        />
        Fin de semana
      </label>
      {VISTAS.map(({ id, etiqueta }) => (
        <Button
          key={id}
          variante={vista === id ? 'primario' : 'secundario'}
          aria-pressed={vista === id}
          onClick={() => onCambiarVista(id)}
        >
          {etiqueta}
        </Button>
      ))}
    </div>
  );
}
