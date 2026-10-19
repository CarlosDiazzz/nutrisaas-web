import Badge from '../../../shared/components/ui/Badge';
import Table from '../../../shared/components/ui/Table';
import { formatearDia } from '../utils/progreso';

const decimal = (valor) => (valor == null ? '—' : Number(valor).toFixed(1));
const ORIGENES = {
  PACIENTE: { etiqueta: 'Paciente', variante: 'info' },
  CONSULTA: { etiqueta: 'Consulta', variante: 'ok' },
};

/**
 * Todos los puntos de la serie, del más reciente al más antiguo, con su origen.
 * @param {object} props
 * @param {object[]} props.puntos
 */
export default function RegistrosPesoTabla({ puntos }) {
  const columnas = [
    { clave: 'fecha', encabezado: 'Fecha', render: (p) => formatearDia(p.fecha) },
    { clave: 'peso', encabezado: 'Peso (kg)', render: (p) => decimal(p.pesoKg) },
    { clave: 'cintura', encabezado: 'Cintura (cm)', render: (p) => decimal(p.cinturaCm) },
    {
      clave: 'origen',
      encabezado: 'Origen',
      render: (p) => (
        <Badge variante={ORIGENES[p.origen].variante}>{ORIGENES[p.origen].etiqueta}</Badge>
      ),
    },
    {
      clave: 'notas',
      encabezado: 'Notas',
      render: (p) => (p.oculto ? 'Mismo día de una consulta (no se grafica)' : (p.notas ?? '—')),
    },
  ];
  const masRecientePrimero = [...puntos].reverse();

  return (
    <Table
      columnas={columnas}
      filas={masRecientePrimero}
      claveFila={(p) => `${p.fecha}-${p.origen}`}
      textoVacio="Aún no hay registros de peso"
    />
  );
}
