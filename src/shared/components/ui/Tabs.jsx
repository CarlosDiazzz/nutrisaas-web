/**
 * Pestañas con la activa en color primario y borde inferior de 2 px.
 * @param {object} props
 * @param {{id: string, etiqueta: string}[]} props.pestanas
 * @param {string} props.activa Id de la pestaña activa.
 * @param {(id: string) => void} props.onCambiar
 */
export default function Tabs({ pestanas, activa, onCambiar }) {
  return (
    <div role="tablist" className="mb-4 flex gap-1 border-b border-borde">
      {pestanas.map(({ id, etiqueta }) => {
        const esActiva = id === activa;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={esActiva}
            onClick={() => onCambiar(id)}
            className={`-mb-px cursor-pointer px-3.5 py-2.5 text-[14px] font-semibold ${esActiva ? 'border-b-2 border-primario text-primario' : 'border-b-2 border-transparent text-texto-suave'}`}
          >
            {etiqueta}
          </button>
        );
      })}
    </div>
  );
}
