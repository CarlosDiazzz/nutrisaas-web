import { Plus, X } from 'lucide-react';

import Alert from '../../../shared/components/ui/Alert';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Table from '../../../shared/components/ui/Table';
import { horaCorta, nombreDelDia } from '../constantes';

/**
 * Tarjeta "Horario de atención" (presentacional).
 * @param {object} props
 * @param {{diaSemana: number, horaInicio: string, horaFin: string}[]} props.bloques
 * @param {boolean} [props.cargando]
 * @param {string} [props.error] Error del servidor al guardar los bloques.
 * @param {(indice: number) => void} props.onQuitar
 * @param {() => void} props.onAgregar
 */
export default function HorarioAtencionCard({
  bloques,
  cargando = false,
  error,
  onQuitar,
  onAgregar,
}) {
  const columnas = [
    { clave: 'dia', encabezado: 'Día', render: (bloque) => nombreDelDia(bloque.diaSemana) },
    { clave: 'inicio', encabezado: 'Inicio', render: (bloque) => horaCorta(bloque.horaInicio) },
    { clave: 'fin', encabezado: 'Fin', render: (bloque) => horaCorta(bloque.horaFin) },
    {
      clave: 'acciones',
      encabezado: '',
      render: (bloque) => (
        <button
          type="button"
          aria-label={`Quitar bloque de ${nombreDelDia(bloque.diaSemana)} ${horaCorta(bloque.horaInicio)}`}
          onClick={() => onQuitar(bloque.indice)}
          className="flex cursor-pointer text-texto-suave hover:text-peligro"
        >
          <X size={15} aria-hidden="true" />
        </button>
      ),
    },
  ];
  const filas = bloques.map((bloque, indice) => ({ ...bloque, indice }));

  return (
    <Card titulo="Horario de atención" className="w-[400px] max-w-full">
      {error && <Alert className="mb-3">{error}</Alert>}
      <Table
        columnas={columnas}
        filas={filas}
        claveFila={(fila) => fila.indice}
        cargando={cargando}
        textoVacio="Aún no hay bloques de atención"
      />
      <BotonEscritura variante="secundario" icono={Plus} onClick={onAgregar} className="mt-3">
        Agregar bloque
      </BotonEscritura>
    </Card>
  );
}
