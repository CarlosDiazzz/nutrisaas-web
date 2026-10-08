/**
 * Contenedor con borde y sombra suave.
 * @param {object} props
 * @param {string} [props.titulo] Encabezado opcional.
 * @param {import('react').ReactNode} props.children
 */
export default function Card({ titulo, className = '', children }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white p-6 shadow-sm ${className}`}>
      {titulo && <h2 className="mb-4 text-lg font-semibold text-slate-800">{titulo}</h2>}
      {children}
    </section>
  );
}
