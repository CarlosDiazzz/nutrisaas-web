import Badge from '../../../shared/components/ui/Badge';
import Table from '../../../shared/components/ui/Table';
import { formatearDecimal } from '../../../shared/utils/numeros';

const formatearDia = (fecha) => {
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
};

/** Vigencia: "—" (borrador), "Desde 16/02/2027" o "18/01/2027 – 15/02/2027". */
export function formatearVigencia(plan) {
  if (!plan.vigenteDesde) return '—';
  if (!plan.vigenteHasta) return `Desde ${formatearDia(plan.vigenteDesde)}`;
  return `${formatearDia(plan.vigenteDesde)} – ${formatearDia(plan.vigenteHasta)}`;
}

/**
 * Planes de los pacientes del consultorio con su estado; cada fila abre el editor.
 * @param {object} props
 * @param {object[]} props.planes
 * @param {boolean} [props.cargando]
 * @param {(plan: object) => void} props.onAbrir
 */
export default function PlanesDePacientesTabla({ planes, cargando, onAbrir }) {
  const columnas = [
    { clave: 'paciente', encabezado: 'Paciente', render: (p) => p.pacienteNombre ?? '—' },
    {
      clave: 'plan',
      encabezado: 'Plan',
      render: (p) => (
        <button
          type="button"
          aria-label={`Abrir ${p.nombre}`}
          onClick={() => onAbrir(p)}
          className="cursor-pointer text-left font-semibold text-primario hover:underline"
        >
          {p.nombre}
        </button>
      ),
    },
    { clave: 'vigencia', encabezado: 'Vigencia', render: formatearVigencia },
    {
      clave: 'energia',
      encabezado: 'Energía',
      render: (p) => `${formatearDecimal(p.kcalObjetivo, 0)} kcal`,
    },
    {
      clave: 'estado',
      encabezado: 'Estado',
      render: (p) => <Badge variante={p.estadoVariante}>{p.estadoEtiqueta}</Badge>,
    },
  ];
  return (
    <Table
      columnas={columnas}
      filas={planes}
      claveFila={(p) => p.id}
      cargando={cargando}
      textoVacio="Aún no hay planes de pacientes"
    />
  );
}
