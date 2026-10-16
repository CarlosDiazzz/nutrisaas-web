import Table from '../../../shared/components/ui/Table';
import {
  etiquetaDeSubgrupo,
  formatearAporte,
  formatearNumero,
  formatearPorcion,
} from '../utils/formato';

/**
 * Tabla de alimentos del catálogo (solo lectura).
 * @param {object} props
 * @param {object[]} props.alimentos
 * @param {boolean} [props.cargando]
 */
export default function AlimentosTabla({ alimentos, cargando }) {
  const columnas = [
    { clave: 'nombre', encabezado: 'Alimento', render: (a) => <b>{a.nombre}</b> },
    {
      clave: 'subgrupo',
      encabezado: 'Subgrupo',
      render: (a) => etiquetaDeSubgrupo(a.subgrupo.nombre, a.grupoNombre),
    },
    {
      clave: 'porcion',
      encabezado: 'Porción (1 equivalente)',
      render: (a) => formatearPorcion(a.cantidad, a.unidad),
    },
    {
      clave: 'pesoNeto',
      encabezado: 'Peso neto (g)',
      render: (a) => (a.pesoNetoG == null ? '—' : formatearNumero(a.pesoNetoG)),
    },
    {
      clave: 'aporte',
      encabezado: 'kcal / P / L / HC por equivalente',
      render: (a) => <span className="text-texto-suave">{formatearAporte(a.subgrupo)}</span>,
    },
  ];

  return (
    <Table
      columnas={columnas}
      filas={alimentos}
      claveFila={(a) => a.id}
      cargando={cargando}
      textoVacio="No se encontraron alimentos con ese nombre"
    />
  );
}
