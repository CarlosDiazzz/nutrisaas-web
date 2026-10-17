import { GripVertical } from 'lucide-react';

/**
 * Alimento del catálogo, arrastrable al menú: asa ⠿, nombre y "porción · subgrupo".
 * @param {object} props
 * @param {string} props.nombre
 * @param {string} props.detalle "1 pieza · Cereales sin grasa".
 * @param {object} [props.asaProps] Atributos y escuchas de arrastre (dnd-kit) para la tarjeta completa.
 * @param {boolean} [props.arrastrando] Atenúa la tarjeta mientras se arrastra.
 * @param {import('react').ReactNode} [props.acciones] Botón accesible alternativo ("Agregar").
 */
export default function TarjetaAlimento({
  nombre,
  detalle,
  asaProps,
  arrastrando = false,
  acciones,
  ref,
  ...resto
}) {
  return (
    <div
      ref={ref}
      className={`mb-1.5 flex items-center gap-2 rounded-[9px] border border-borde bg-superficie px-2.5 py-2 ${asaProps ? 'cursor-grab touch-none' : ''} ${arrastrando ? 'opacity-40' : ''}`}
      {...asaProps}
      {...resto}
    >
      <GripVertical size={16} className="shrink-0 text-texto-placeholder" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[13.5px]">{nombre}</b>
        <span className="block truncate text-[12px] text-texto-suave">{detalle}</span>
      </span>
      {acciones}
    </div>
  );
}
