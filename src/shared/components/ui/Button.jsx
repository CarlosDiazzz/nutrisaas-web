const VARIANTES = {
  primario: 'bg-emerald-600 text-white hover:bg-emerald-700',
  secundario: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
};

/**
 * Botón genérico.
 * @param {object} props
 * @param {'primario'|'secundario'} [props.variante] Estilo visual.
 * @param {boolean} [props.cargando] Deshabilita el botón mientras hay una operación en curso.
 * @param {'button'|'submit'} [props.type]
 * @param {import('react').ReactNode} props.children Texto o contenido del botón.
 */
export default function Button({
  variante = 'primario',
  cargando = false,
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...resto
}) {
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      className={`rounded-md px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${className}`}
      {...resto}
    >
      {children}
    </button>
  );
}
