import Badge from '../../../shared/components/ui/Badge';
import { ESTADOS_CITA } from '../../../shared/utils/estadosCita';

/** Leyenda de colores de los estados de una cita. */
export default function LeyendaEstados() {
  return (
    <ul className="mt-2.5 flex gap-3.5 text-[12.5px] text-texto-suave">
      {Object.values(ESTADOS_CITA).map(({ etiqueta, variante }) => (
        <li key={etiqueta} className="flex items-center gap-1.5">
          <Badge variante={variante}>■</Badge> {etiqueta}
        </li>
      ))}
    </ul>
  );
}
