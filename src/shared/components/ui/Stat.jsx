/**
 * Indicador: etiqueta gris y número grande.
 * @param {object} props
 * @param {string} props.etiqueta
 * @param {string|number} props.valor
 */
export default function Stat({ etiqueta, valor }) {
  return (
    <div className="flex-1 rounded-[12px] border border-borde bg-superficie px-[18px] py-4">
      <span className="text-texto-suave">{etiqueta}</span>
      <b className="mt-1.5 block text-[26px] font-bold">{valor}</b>
    </div>
  );
}
