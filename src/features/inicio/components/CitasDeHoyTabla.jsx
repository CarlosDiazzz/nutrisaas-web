import { Link } from 'react-router-dom';

import Badge from '../../../shared/components/ui/Badge';
import Table from '../../../shared/components/ui/Table';
import { ESTADOS_CITA } from '../../../shared/utils/estadosCita';
import { formatearHora } from '../../../shared/utils/fechas';

/**
 * Tabla "Citas de hoy" del nutriólogo.
 * @param {object} props
 * @param {object[]} props.citas
 * @param {string} props.zonaHoraria
 * @param {boolean} [props.cargando]
 */
export default function CitasDeHoyTabla({ citas, zonaHoraria, cargando }) {
  const columnas = [
    {
      clave: 'hora',
      encabezado: 'Hora',
      render: (cita) => formatearHora(cita.inicio, zonaHoraria),
    },
    { clave: 'paciente', encabezado: 'Paciente', render: (cita) => cita.pacienteNombre },
    { clave: 'motivo', encabezado: 'Motivo', render: (cita) => cita.motivo ?? '—' },
    {
      clave: 'estado',
      encabezado: 'Estado',
      render: (cita) => (
        <Badge variante={ESTADOS_CITA[cita.estado].variante}>
          {ESTADOS_CITA[cita.estado].etiqueta}
        </Badge>
      ),
    },
    {
      clave: 'acciones',
      encabezado: '',
      render: (cita) => (
        <Link
          to={`/nutriologo/pacientes/${cita.pacienteId}`}
          className="hover:text-primario hover:underline"
        >
          Ver expediente
        </Link>
      ),
    },
  ];

  return (
    <Table
      columnas={columnas}
      filas={citas}
      claveFila={(cita) => cita.id}
      cargando={cargando}
      textoVacio="No tienes citas para hoy"
    />
  );
}
