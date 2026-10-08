/**
 * Indicador de carga.
 * @param {object} props
 * @param {string} [props.etiqueta] Texto leído por lectores de pantalla.
 */
export default function Spinner({ etiqueta = 'Cargando…' }) {
  return (
    <div role="status" className="flex items-center justify-center p-4">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      <span className="sr-only">{etiqueta}</span>
    </div>
  );
}
