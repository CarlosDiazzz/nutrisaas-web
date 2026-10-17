import Table from '../../../shared/components/ui/Table';
import { formatearDecimal } from '../../../shared/utils/numeros';
import { formatearReparto } from '../utils/plan';

const accion =
  'cursor-pointer text-primario hover:underline disabled:cursor-not-allowed disabled:opacity-60';

/**
 * Plantillas del consultorio. Todos las usan y las duplican; editar y eliminar solo el autor.
 * @param {object} props
 * @param {object[]} props.plantillas
 * @param {boolean} [props.cargando]
 * @param {(fecha: string) => string} props.formatearFecha
 * @param {(plantilla: object) => void} props.onUsar
 * @param {(plantilla: object) => void} props.onDuplicar
 * @param {(plantilla: object) => void} props.onEditar
 * @param {(plantilla: object) => void} props.onEliminar
 */
export default function PlantillasTabla({
  plantillas,
  cargando,
  formatearFecha,
  onUsar,
  onDuplicar,
  onEditar,
  onEliminar,
}) {
  const columnas = [
    { clave: 'nombre', encabezado: 'Plantilla', render: (p) => <b>{p.nombre}</b> },
    {
      clave: 'energia',
      encabezado: 'Energía',
      render: (p) => `${formatearDecimal(p.kcalObjetivo, 0)} kcal`,
    },
    { clave: 'reparto', encabezado: 'Proteínas / Lípidos / Hidratos', render: formatearReparto },
    { clave: 'autor', encabezado: 'Autor', render: (p) => p.autorNombre ?? '—' },
    {
      clave: 'actualizada',
      encabezado: 'Actualizada',
      render: (p) => (p.actualizadoEn ? formatearFecha(p.actualizadoEn) : '—'),
    },
    {
      clave: 'acciones',
      encabezado: 'Acciones',
      render: (p) => (
        <span className="flex flex-wrap gap-x-2 text-texto-suave">
          <button
            type="button"
            className={accion}
            aria-label={`Usar ${p.nombre} con paciente`}
            onClick={() => onUsar(p)}
          >
            Usar con paciente
          </button>
          ·
          <button
            type="button"
            className={accion}
            aria-label={`Duplicar ${p.nombre}`}
            onClick={() => onDuplicar(p)}
          >
            Duplicar
          </button>
          ·
          <button
            type="button"
            className={accion}
            aria-label={`${p.esMio ? 'Editar' : 'Ver'} ${p.nombre}`}
            onClick={() => onEditar(p)}
          >
            {p.esMio ? 'Editar' : 'Ver'}
          </button>
          {p.esMio && (
            <>
              ·
              <button
                type="button"
                className={accion}
                aria-label={`Eliminar ${p.nombre}`}
                onClick={() => onEliminar(p)}
              >
                Eliminar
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
      filas={plantillas}
      claveFila={(p) => p.id}
      cargando={cargando}
      textoVacio="Aún no hay plantillas. Crea una o guarda un plan como plantilla."
    />
  );
}
