/**
 * Lun … Dom. El activo va en color primario.
 * @param {object} props
 * @param {{numero: number, corto: string, nombre: string}[]} props.dias
 * @param {number} props.activo
 * @param {(numero: number) => void} props.onCambiar
 */
export default function SelectorDia({ dias, activo, onCambiar }) {
  return (
    <div role="group" aria-label="Día de la semana" className="flex gap-1.5">
      {dias.map(({ numero, corto, nombre }) => (
        <button
          key={numero}
          type="button"
          aria-pressed={numero === activo}
          aria-label={nombre}
          onClick={() => onCambiar(numero)}
          className={`cursor-pointer rounded-[8px] border px-3 py-1.5 text-[13px] font-semibold ${numero === activo ? 'border-primario bg-primario text-white' : 'border-transparent bg-transparent text-texto-suave hover:bg-tabla-encabezado'}`}
        >
          {corto}
        </button>
      ))}
    </div>
  );
}
