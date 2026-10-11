const VARIANTES = {
  ok: 'bg-ok-fondo text-ok-texto',
  aviso: 'bg-aviso-fondo text-aviso-texto',
  info: 'bg-info-fondo text-info-texto',
  neutro: 'bg-neutro-fondo text-neutro-texto',
  error: 'bg-error-fondo text-error-texto',
};

/**
 * Insignia de estado.
 * @param {object} props
 * @param {'ok'|'aviso'|'info'|'neutro'|'error'} [props.variante]
 * @param {import('react').ReactNode} props.children
 */
export default function Badge({ variante = 'neutro', children }) {
  return (
    <span
      className={`inline-block rounded-full px-[9px] py-[3px] text-[12px] font-semibold ${VARIANTES[variante]}`}
    >
      {children}
    </span>
  );
}
