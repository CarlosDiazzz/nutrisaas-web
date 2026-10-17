import Table from '../../../shared/components/ui/Table';
import { formatearFechaCorta } from '../../../shared/utils/fechas';

import ImcBadge from './ImcBadge';

const decimal = (valor) => (valor == null ? '—' : Number(valor).toFixed(1));

/**
 * Historial de consultas con sus mediciones, de la más reciente a la más antigua.
 * @param {object} props
 * @param {object[]} props.consultas
 * @param {string} props.zonaHoraria
 * @param {boolean} [props.cargando]
 */
export default function ConsultasTabla({ consultas, zonaHoraria, cargando }) {
  const columnas = [
    {
      clave: 'fecha',
      encabezado: 'Fecha',
      render: (c) => formatearFechaCorta(c.fecha, zonaHoraria),
    },
    { clave: 'motivo', encabezado: 'Motivo', render: (c) => c.motivo ?? '—' },
    { clave: 'peso', encabezado: 'Peso (kg)', render: (c) => decimal(c.medicion.pesoKg) },
    { clave: 'talla', encabezado: 'Talla (cm)', render: (c) => decimal(c.medicion.tallaCm) },
    { clave: 'cintura', encabezado: 'Cintura (cm)', render: (c) => decimal(c.medicion.cinturaCm) },
    {
      clave: 'imc',
      encabezado: 'IMC',
      render: (c) => (
        <span className="inline-flex items-center gap-1.5">
          {decimal(c.medicion.imc)} <ImcBadge clasificacion={c.medicion.clasificacionImc.codigo} />
        </span>
      ),
    },
  ];

  return (
    <Table
      columnas={columnas}
      filas={consultas}
      claveFila={(c) => c.id}
      cargando={cargando}
      textoVacio="Aún no hay consultas registradas"
    />
  );
}
