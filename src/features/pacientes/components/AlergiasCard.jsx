import { Plus, X } from 'lucide-react';

import Badge from '../../../shared/components/ui/Badge';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Table from '../../../shared/components/ui/Table';
import { TIPOS_ALERGIA } from '../utils/textos';

/**
 * Tarjeta "Alergias e intolerancias" (presentacional).
 * @param {object} props
 * @param {object[]} props.alergias
 * @param {boolean} [props.cargando]
 * @param {(alergia: object) => void} props.onQuitar
 * @param {() => void} props.onAgregar
 */
export default function AlergiasCard({ alergias, cargando, onQuitar, onAgregar }) {
  const columnas = [
    { clave: 'sustancia', encabezado: 'Sustancia' },
    {
      clave: 'tipo',
      encabezado: 'Tipo',
      render: (a) => (
        <Badge variante={TIPOS_ALERGIA[a.tipo].variante}>{TIPOS_ALERGIA[a.tipo].etiqueta}</Badge>
      ),
    },
    {
      clave: 'acciones',
      encabezado: '',
      render: (a) => (
        <button
          type="button"
          aria-label={`Quitar ${a.sustancia}`}
          onClick={() => onQuitar(a)}
          className="flex cursor-pointer text-texto-suave hover:text-peligro"
        >
          <X size={15} aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <Card titulo="Alergias e intolerancias" className="w-[340px] max-w-full">
      <Table
        columnas={columnas}
        filas={alergias}
        claveFila={(a) => a.id}
        cargando={cargando}
        textoVacio="Sin alergias registradas"
      />
      <BotonEscritura variante="secundario" icono={Plus} onClick={onAgregar} className="mt-3">
        Agregar
      </BotonEscritura>
    </Card>
  );
}
