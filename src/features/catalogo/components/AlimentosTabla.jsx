import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Table from '../../../shared/components/ui/Table';
import {
  etiquetaDeSubgrupo,
  formatearAporte,
  formatearNumero,
  formatearPorcion,
} from '../utils/formato';

import FuenteBadge from './FuenteBadge';

/**
 * Tabla de alimentos del catálogo (solo lectura).
 * @param {object} props
 * @param {object[]} props.alimentos
 * @param {boolean} [props.cargando]
 * @param {(alimento: object) => void} [props.onEditar] Solo para alimentos del consultorio.
 * @param {(alimento: object) => void} [props.onDesactivar] Solo para alimentos del consultorio.
 */
export default function AlimentosTabla({ alimentos, cargando, onEditar, onDesactivar }) {
  const columnas = [
    { clave: 'nombre', encabezado: 'Alimento', render: (a) => <b>{a.nombre}</b> },
    {
      clave: 'subgrupo',
      encabezado: 'Subgrupo',
      render: (a) => etiquetaDeSubgrupo(a.subgrupo.nombre, a.grupoNombre),
    },
    {
      clave: 'porcion',
      encabezado: 'Porción (1 eq.)',
      render: (a) => formatearPorcion(a.cantidad, a.unidad),
    },
    {
      clave: 'pesoNeto',
      encabezado: 'Peso neto (g)',
      render: (a) => (a.pesoNetoG == null ? '—' : formatearNumero(a.pesoNetoG)),
    },
    {
      clave: 'fuente',
      encabezado: 'Fuente',
      render: (a) => <FuenteBadge fuente={a.fuente} />,
    },
    {
      clave: 'aporte',
      encabezado: 'kcal / P / L / HC',
      render: (a) => <span className="text-texto-suave">{formatearAporte(a.subgrupo)}</span>,
    },
    {
      clave: 'acciones',
      encabezado: '',
      render: (a) =>
        a.delConsultorio && (
          <div className="flex justify-end gap-2">
            <BotonEscritura
              variante="secundario"
              aria-label={`Editar ${a.nombre}`}
              onClick={() => onEditar?.(a)}
            >
              Editar
            </BotonEscritura>
            <BotonEscritura
              variante="peligro"
              aria-label={`Desactivar ${a.nombre}`}
              onClick={() => onDesactivar?.(a)}
            >
              Desactivar
            </BotonEscritura>
          </div>
        ),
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
