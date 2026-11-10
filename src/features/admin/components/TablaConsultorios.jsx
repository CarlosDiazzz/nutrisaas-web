import { Link } from 'react-router-dom';

import Table from '../../../shared/components/ui/Table';
import { formatearDiaIso } from '../../../shared/suscripcion/situaciones';

import InsigniaSituacion from './InsigniaSituacion';

/**
 * Tabla de consultorios del panel y de la lista: consultorio con su responsable, plan, situación, conteos y «vence».
 * @param {object} props
 * @param {object[]} props.filas `ConsultorioAdminResumen` del servidor.
 * @param {boolean} [props.conConteos] Agrega las columnas de nutriólogos y pacientes (la lista; el panel no las lleva).
 * @param {boolean} [props.cargando]
 * @param {string} [props.textoVacio]
 */
export default function TablaConsultorios({
  filas,
  conConteos = false,
  cargando = false,
  textoVacio,
}) {
  const columnas = [
    {
      clave: 'consultorio',
      encabezado: 'Consultorio',
      render: (fila) => (
        <>
          <b className="block">{fila.nombre}</b>
          {conConteos && <span className="text-[13px] text-texto-suave">{fila.responsable}</span>}
        </>
      ),
    },
    {
      clave: 'plan',
      encabezado: 'Plan',
      render: (fila) => (fila.enPrueba && !conConteos ? `${fila.plan} (prueba)` : fila.plan),
    },
    {
      clave: 'situacion',
      encabezado: 'Situación',
      render: (fila) => <InsigniaSituacion situacion={fila.situacion} />,
    },
    ...(conConteos
      ? [
          { clave: 'nutriologos', encabezado: 'Nutriólogos', render: (fila) => fila.nutriologos },
          { clave: 'pacientes', encabezado: 'Pacientes', render: (fila) => fila.pacientesActivos },
        ]
      : []),
    {
      clave: 'vence',
      encabezado: 'Vence',
      render: (fila) => (fila.vence ? formatearDiaIso(fila.vence) : '—'),
    },
    {
      clave: 'detalle',
      encabezado: '',
      render: (fila) => (
        <Link
          to={`/admin/consultorios/${fila.id}`}
          aria-label={`Ver detalle de ${fila.nombre}`}
          className="whitespace-nowrap text-texto-suave hover:text-primario"
        >
          Ver detalle ›
        </Link>
      ),
    },
  ];
  return (
    <Table
      columnas={columnas}
      filas={filas}
      claveFila={(fila) => fila.id}
      cargando={cargando}
      textoVacio={textoVacio}
    />
  );
}
