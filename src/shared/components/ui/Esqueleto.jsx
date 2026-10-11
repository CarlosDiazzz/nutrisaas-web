/**
 * Esqueleto gris mientras carga el contenido.
 * @param {object} props
 * @param {number} [props.filas] Cantidad de barras.
 */
export default function Esqueleto({ filas = 3 }) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-2.5">
      <span className="sr-only">Cargando…</span>
      {Array.from({ length: filas }, (_, indice) => (
        <div key={indice} className="h-[18px] animate-pulse rounded-md bg-tabla-encabezado" />
      ))}
    </div>
  );
}
