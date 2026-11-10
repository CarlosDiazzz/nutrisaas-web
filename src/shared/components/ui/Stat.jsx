const TONOS = {
  aviso: 'text-aviso-texto',
  peligro: 'text-peligro',
};

/**
 * Indicador: etiqueta gris y número grande.
 * @param {object} props
 * @param {string} props.etiqueta
 * @param {string|number} props.valor
 * @param {string} [props.detalle] Línea gris bajo el número.
 * @param {'aviso'|'peligro'} [props.tono] Color del número (por ejemplo, un conteo que pide atención).
 * @param {boolean} [props.grande] Número de 34 px (el panel del administrador).
 */
export default function Stat({ etiqueta, valor, detalle, tono, grande = false }) {
  return (
    <div className="flex-1 rounded-[12px] border border-borde bg-superficie px-[18px] py-4">
      <span className="text-texto-suave">{etiqueta}</span>
      <b
        className={`mt-1.5 block font-bold ${grande ? 'text-[34px] font-extrabold leading-tight' : 'text-[26px]'} ${tono ? TONOS[tono] : ''}`}
      >
        {valor}
      </b>
      {detalle && <span className="mt-0.5 block text-texto-suave">{detalle}</span>}
    </div>
  );
}
