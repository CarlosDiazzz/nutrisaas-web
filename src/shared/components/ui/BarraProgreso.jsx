const MAXIMO_VISIBLE_PCT = 100;

/**
 * Barra de adecuación: verde dentro del rango y ámbar fuera.
 * @param {object} props
 * @param {number} props.porcentaje Valor real ÷ objetivo × 100 (la barra se llena hasta 100 %).
 * @param {boolean} [props.adecuada] Si es false, el relleno es ámbar.
 * @param {string} props.etiqueta Texto accesible.
 */
export default function BarraProgreso({ porcentaje, adecuada = true, etiqueta }) {
  const ancho = Math.max(0, Math.min(MAXIMO_VISIBLE_PCT, porcentaje));
  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={MAXIMO_VISIBLE_PCT}
      aria-valuenow={Math.round(porcentaje)}
      className="h-2 overflow-hidden rounded-full bg-tabla-linea"
    >
      <div
        style={{ width: `${ancho}%` }}
        className={`h-full rounded-full ${adecuada ? 'bg-primario' : 'bg-advertencia'}`}
      />
    </div>
  );
}
