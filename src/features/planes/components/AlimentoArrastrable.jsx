import { useDraggable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useState } from 'react';

import TarjetaAlimento from '../../../shared/components/ui/TarjetaAlimento';
import { etiquetaDeTarjeta, formatearPorcion } from '../utils/menu';

/**
 * Tarjeta del catálogo: se arrastra a un tiempo de comida o, con el botón «Agregar» (alternativa accesible para
 * teclado y lectores de pantalla), se elige el tiempo en un menú.
 * @param {object} props
 * @param {object} props.alimento Alimento del catálogo.
 * @param {{codigo: string, nombre: string}[]} props.tiempos
 * @param {boolean} props.soloLectura
 * @param {(codigoTiempo: string) => void} props.onAgregar
 */
export default function AlimentoArrastrable({ alimento, tiempos, soloLectura, onAgregar }) {
  const [abierto, setAbierto] = useState(false);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `catalogo-${alimento.id}`,
    data: { tipo: 'catalogo', alimento },
    disabled: soloLectura,
  });
  const detalle = `${formatearPorcion(alimento.cantidad, 1, alimento.unidad.nombre)} · ${etiquetaDeTarjeta(alimento.subgrupo.nombre, alimento.grupoNombre)}`;

  return (
    <div className="relative">
      <TarjetaAlimento
        ref={setNodeRef}
        nombre={alimento.nombre}
        detalle={detalle}
        // dnd-kit pone role="button" a la tarjeta, pero contiene el botón «Agregar»: un botón dentro de otro no es válido.
        asaProps={soloLectura ? undefined : { ...attributes, role: 'group', ...listeners }}
        arrastrando={isDragging}
        acciones={
          !soloLectura && (
            <button
              type="button"
              aria-label={`Agregar ${alimento.nombre}`}
              aria-haspopup="menu"
              aria-expanded={abierto}
              onClick={() => setAbierto((valor) => !valor)}
              // Enter/Espacio en este botón no deben iniciar el arrastre por teclado de la tarjeta.
              onKeyDown={(evento) => evento.stopPropagation()}
              className="grid h-[26px] w-[26px] shrink-0 cursor-pointer place-items-center rounded-[7px] border border-borde bg-superficie text-primario hover:bg-primario-claro"
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          )
        }
      />
      {abierto && (
        <ul
          role="menu"
          aria-label={`Agregar ${alimento.nombre} a`}
          className="absolute right-0 z-10 -mt-1 w-[190px] rounded-[9px] border border-borde bg-superficie py-1 shadow-modal"
        >
          {tiempos.map((tiempo) => (
            <li key={tiempo.codigo} role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAgregar(tiempo.codigo);
                  setAbierto(false);
                }}
                className="w-full cursor-pointer px-3 py-1.5 text-left text-[13px] hover:bg-tabla-encabezado"
              >
                {tiempo.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
