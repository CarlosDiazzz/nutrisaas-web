import { useDraggable, useDroppable } from '@dnd-kit/core';

import Contador from '../../../shared/components/ui/Contador';
import ElementoMenu from '../../../shared/components/ui/ElementoMenu';
import ZonaTiempoComida from '../../../shared/components/ui/ZonaTiempoComida';
import { formatearPorcion } from '../utils/menu';

function ElementoArrastrable({ elemento, soloLectura, alCambiar, alQuitar }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `menu-${elemento.tiempo}-${elemento.alimentoId}`,
    data: { tipo: 'menu', elemento },
    disabled: soloLectura,
  });
  return (
    <ElementoMenu
      ref={setNodeRef}
      nombre={elemento.nombre}
      porcion={formatearPorcion(
        elemento.cantidadPorEquivalente,
        elemento.equivalentes,
        elemento.unidad,
      )}
      equivalentes={elemento.equivalentes}
      avisos={elemento.avisos}
      asaProps={{ ...attributes, ...listeners }}
      arrastrando={isDragging}
      soloLectura={soloLectura}
      onCambiarEquivalentes={alCambiar}
      onQuitar={alQuitar}
    />
  );
}

/**
 * Un tiempo de comida del día activo: zona de destino con sus contadores y sus alimentos.
 * @param {object} props
 * @param {{codigo: string, nombre: string}} props.tiempo
 * @param {object[]} props.elementos Los del día activo en este tiempo.
 * @param {{subgrupoId: number, etiqueta: string, usados: number, distribuidos: number}[]} props.contadores
 * @param {boolean} props.soloLectura
 */
export default function TiempoDelMenu({
  tiempo,
  elementos,
  contadores,
  soloLectura,
  onCambiarEquivalentes,
  onQuitar,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `zona-${tiempo.codigo}`,
    disabled: soloLectura,
  });
  return (
    <ZonaTiempoComida
      ref={setNodeRef}
      titulo={tiempo.nombre}
      estaSobre={isOver}
      contadores={contadores.map((contador) => (
        <Contador key={contador.subgrupoId} {...contador} />
      ))}
    >
      {elementos.length === 0 ? (
        <p className="py-2 text-[13px] text-texto-placeholder">
          {soloLectura ? 'Sin alimentos' : 'Sin alimentos · suelta aquí para agregar'}
        </p>
      ) : (
        elementos.map((elemento) => (
          <ElementoArrastrable
            key={elemento.alimentoId}
            elemento={elemento}
            soloLectura={soloLectura}
            alCambiar={(equivalentes) => onCambiarEquivalentes(elemento, equivalentes)}
            alQuitar={() => onQuitar(elemento)}
          />
        ))
      )}
    </ZonaTiempoComida>
  );
}
