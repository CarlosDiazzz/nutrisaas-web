import Badge from '../../../shared/components/ui/Badge';
import Table from '../../../shared/components/ui/Table';
import { formatearFechaCorta } from '../../../shared/utils/fechas';
import { formatearTelefono } from '../../../shared/utils/telefono';

const accion = 'cursor-pointer hover:text-primario hover:underline';

/**
 * Tabla del listado de pacientes (presentacional).
 * @param {object} props
 * @param {object[]} props.pacientes
 * @param {string} props.zonaHoraria Zona del consultorio, para la fecha de la última consulta.
 * @param {boolean} [props.cargando]
 * @param {boolean} [props.dadosDeBaja] Listado de dados de baja (sin la acción de baja).
 * @param {(id: number) => void} props.onVer
 * @param {(id: number) => void} props.onEditar
 * @param {(paciente: object) => void} props.onDarDeBaja
 */
export default function PacientesTabla({
  pacientes,
  zonaHoraria,
  cargando,
  dadosDeBaja = false,
  onVer,
  onEditar,
  onDarDeBaja,
}) {
  const columnas = [
    { clave: 'nombre', encabezado: 'Paciente', render: (p) => <b>{p.nombreCompleto}</b> },
    { clave: 'edad', encabezado: 'Edad' },
    { clave: 'sexo', encabezado: 'Sexo' },
    {
      clave: 'telefono',
      encabezado: 'Teléfono',
      render: (p) => formatearTelefono(p.telefono) || '—',
    },
    {
      clave: 'ultimaConsulta',
      encabezado: 'Última consulta',
      render: (p) => (p.ultimaConsulta ? formatearFechaCorta(p.ultimaConsulta, zonaHoraria) : '—'),
    },
    {
      clave: 'estado',
      encabezado: 'Estado',
      render: (p) => (
        <Badge variante={p.activo ? 'ok' : 'neutro'}>{p.activo ? 'Activo' : 'Baja'}</Badge>
      ),
    },
    {
      clave: 'acciones',
      encabezado: 'Acciones',
      render: (p) => (
        <span className="text-texto-suave">
          <button type="button" className={accion} onClick={() => onVer(p.id)}>
            Ver
          </button>
          {' · '}
          <button type="button" className={accion} onClick={() => onEditar(p.id)}>
            Editar
          </button>
          {!dadosDeBaja && (
            <>
              {' · '}
              <button type="button" className={accion} onClick={() => onDarDeBaja(p)}>
                Dar de baja
              </button>
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <Table
      columnas={columnas}
      filas={pacientes}
      claveFila={(p) => p.id}
      cargando={cargando}
      textoVacio={dadosDeBaja ? 'No hay pacientes dados de baja' : 'No se encontraron pacientes'}
    />
  );
}
