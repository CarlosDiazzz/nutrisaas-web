import Esqueleto from './Esqueleto';

/**
 * Tabla con el encabezado y los separadores del sistema de diseño.
 * @param {object} props
 * @param {{clave: string, encabezado: string, render?: (fila: object) => import('react').ReactNode}[]} props.columnas
 * @param {object[]} props.filas
 * @param {(fila: object) => string|number} props.claveFila
 * @param {boolean} [props.cargando] Muestra un esqueleto mientras carga.
 * @param {string} [props.textoVacio] Texto cuando no hay filas.
 */
export default function Table({
  columnas,
  filas,
  claveFila,
  cargando = false,
  textoVacio = 'No hay datos',
}) {
  if (cargando) {
    return <Esqueleto filas={4} />;
  }
  if (filas.length === 0) {
    return <p className="py-6 text-center text-texto-suave">{textoVacio}</p>;
  }
  return (
    <table className="w-full border-collapse text-[13.5px]">
      <thead>
        <tr>
          {columnas.map(({ clave, encabezado }) => (
            <th
              key={clave}
              scope="col"
              className="whitespace-nowrap border-b border-borde bg-tabla-encabezado px-3 py-2.5 text-left text-[12px] font-semibold uppercase tracking-[.04em] text-texto-suave"
            >
              {encabezado}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={claveFila(fila)}>
            {columnas.map(({ clave, render }) => (
              <td key={clave} className="border-b border-tabla-linea px-3 py-[11px]">
                {render ? render(fila) : fila[clave]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
