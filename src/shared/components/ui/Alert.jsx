const VARIANTES = {
  error: 'border-alerta-error-borde bg-alerta-error-fondo text-alerta-error-texto',
  exito: 'border-alerta-exito-borde bg-alerta-exito-fondo text-alerta-exito-texto',
  aviso: 'border-alerta-aviso-borde bg-alerta-aviso-fondo text-alerta-aviso-texto',
};

/**
 * Mensaje destacado.
 * @param {object} props
 * @param {'error'|'exito'|'aviso'} [props.variante]
 * @param {import('react').ReactNode} props.children
 */
export default function Alert({ variante = 'error', className = '', children }) {
  return (
    <div
      role={variante === 'error' ? 'alert' : 'status'}
      className={`rounded-[9px] border px-[14px] py-[11px] text-[13.5px] ${VARIANTES[variante]} ${className}`}
    >
      {children}
    </div>
  );
}
