import { Check } from 'lucide-react';

/**
 * Pasos del editor en fila, de igual ancho. El activo lleva borde primario; los anteriores, ✓.
 * @param {object} props
 * @param {{id: number, etiqueta: string}[]} props.pasos
 * @param {number} props.activo Id del paso activo.
 * @param {(id: number) => void} [props.onCambiar] Si se omite, los pasos no son botones.
 */
export default function Stepper({ pasos, activo, onCambiar }) {
  return (
    <ol className="mb-4 flex gap-3.5">
      {pasos.map(({ id, etiqueta }) => {
        const esActivo = id === activo;
        const completado = id < activo;
        const circulo = esActivo
          ? 'bg-primario text-white'
          : completado
            ? 'bg-paso-completado text-[#1e6b47]'
            : 'bg-paso-pendiente text-texto-suave';
        const contenido = (
          <>
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12.5px] font-bold ${circulo}`}
            >
              {completado ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : id}
            </span>
            <span className={esActivo ? 'text-texto' : 'text-texto-suave'}>{etiqueta}</span>
          </>
        );
        const clases = `flex w-full items-center gap-2.5 rounded-[10px] border bg-superficie px-3.5 py-2.5 text-left text-[13.5px] font-semibold ${esActivo ? 'border-primario' : 'border-borde'}`;
        return (
          <li key={id} className="flex-1" aria-current={esActivo ? 'step' : undefined}>
            {onCambiar ? (
              <button
                type="button"
                className={`${clases} cursor-pointer`}
                onClick={() => onCambiar(id)}
              >
                {contenido}
              </button>
            ) : (
              <div className={clases}>{contenido}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
