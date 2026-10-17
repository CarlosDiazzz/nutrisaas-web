/**
 * Contenedor de un tiempo de comida del menú. Mientras se arrastra encima se marca con borde discontinuo.
 * @param {object} props
 * @param {string} props.titulo
 * @param {import('react').ReactNode} [props.contadores]
 * @param {boolean} [props.estaSobre] Hay un alimento arrastrándose encima.
 * @param {import('react').ReactNode} props.children Elementos del menú.
 */
export default function ZonaTiempoComida({ titulo, contadores, estaSobre = false, ref, children }) {
  return (
    <section
      ref={ref}
      aria-label={titulo}
      className={`mb-3 rounded-[12px] px-3.5 py-3 ${estaSobre ? 'border-2 border-dashed border-primario bg-seleccion' : 'border border-borde bg-superficie'}`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-[14px] font-bold">{titulo}</h3>
        <div>{contadores}</div>
      </div>
      {children}
    </section>
  );
}
