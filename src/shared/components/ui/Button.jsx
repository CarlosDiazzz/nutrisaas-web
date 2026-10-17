const VARIANTES = {
  primario: 'border-primario bg-primario text-white hover:bg-primario-oscuro',
  secundario: 'border-borde bg-superficie text-texto hover:bg-tabla-encabezado',
  peligro: 'border-peligro-borde bg-peligro-fondo text-peligro hover:bg-error-fondo',
};

/**
 * Botón genérico.
 * @param {object} props
 * @param {'primario'|'secundario'|'peligro'} [props.variante] Estilo visual.
 * @param {import('react').ElementType} [props.icono] Icono de lucide-react a la izquierda del texto.
 * @param {boolean} [props.bloque] Ocupa todo el ancho disponible.
 * @param {boolean} [props.grande] Altura de 44 px (registro e inicio de sesión).
 * @param {boolean} [props.cargando] Deshabilita el botón mientras hay una operación en curso.
 * @param {'button'|'submit'} [props.type]
 * @param {import('react').ReactNode} props.children Texto o contenido del botón.
 */
export default function Button({
  variante = 'primario',
  icono: Icono,
  bloque = false,
  grande = false,
  cargando = false,
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...resto
}) {
  const altura = grande ? 'h-[44px]' : 'h-[38px]';
  const ancho = bloque ? 'flex w-full' : 'inline-flex';
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      className={`${ancho} ${altura} cursor-pointer items-center justify-center gap-2 rounded-[9px] border px-4 text-[14px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${className}`}
      {...resto}
    >
      {Icono && <Icono size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
