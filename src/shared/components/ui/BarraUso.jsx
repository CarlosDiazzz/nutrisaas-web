const UMBRAL_AVISO_PCT = 90;
const LIMITE_PCT = 100;

/**
 * Barra de uso de un límite: verde por debajo del 90 %, ámbar del 90 % al 99 % y roja al llegar al 100 %.
 * @param {object} props
 * @param {number} props.usados
 * @param {number} props.maximo
 * @param {string} props.etiqueta Texto accesible.
 */
export default function BarraUso({ usados, maximo, etiqueta }) {
  const porcentaje = maximo > 0 ? (usados / maximo) * 100 : 0;
  const ancho = Math.max(0, Math.min(LIMITE_PCT, porcentaje));
  let color = 'bg-primario';
  if (porcentaje >= LIMITE_PCT) color = 'bg-peligro';
  else if (porcentaje >= UMBRAL_AVISO_PCT) color = 'bg-advertencia';
  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={maximo}
      aria-valuenow={usados}
      className="h-2 overflow-hidden rounded-full bg-borde"
    >
      <div style={{ width: `${ancho}%` }} className={`h-full rounded-full ${color}`} />
    </div>
  );
}
