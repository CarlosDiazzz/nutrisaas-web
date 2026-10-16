/**
 * Filtro en forma de píldora (por ejemplo, un grupo de alimentos).
 * @param {object} props
 * @param {boolean} [props.activo] Fondo y borde `primario` con texto blanco.
 * @param {() => void} props.onClick
 * @param {import('react').ReactNode} props.children
 */
export default function Chip({ activo = false, onClick, children }) {
  const estilo = activo
    ? 'border-primario bg-primario text-white'
    : 'border-borde bg-superficie text-texto hover:bg-tabla-encabezado';
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`mb-1.5 mr-1.5 inline-block cursor-pointer rounded-full border px-2.5 py-[5px] text-[12.5px] ${estilo}`}
    >
      {children}
    </button>
  );
}
