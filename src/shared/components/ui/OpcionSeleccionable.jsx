/**
 * Tarjeta para elegir una opción (la fórmula del GEB): nombre, detalle en gris y resultado a la derecha.
 * @param {object} props
 * @param {string} props.nombre
 * @param {string} [props.detalle]
 * @param {import('react').ReactNode} [props.resultado]
 * @param {boolean} props.seleccionada
 * @param {() => void} props.onSeleccionar
 * @param {boolean} [props.deshabilitada]
 */
export default function OpcionSeleccionable({
  nombre,
  detalle,
  resultado,
  seleccionada,
  onSeleccionar,
  deshabilitada = false,
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={seleccionada}
      disabled={deshabilitada}
      onClick={onSeleccionar}
      className={`mb-2.5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3.5 py-3 text-left disabled:cursor-not-allowed ${seleccionada ? 'border-2 border-primario bg-seleccion' : 'border border-borde bg-superficie'}`}
    >
      <span>
        <b className="block text-[14px]">{nombre}</b>
        {detalle && <span className="text-[12.5px] text-texto-suave">{detalle}</span>}
      </span>
      {resultado && <b className="shrink-0 text-[14px]">{resultado}</b>}
    </button>
  );
}
