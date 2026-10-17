import { useEffect, useId } from 'react';

/**
 * Ventana modal. Se cierra con Escape o al hacer clic en el fondo.
 * @param {object} props
 * @param {string} props.titulo
 * @param {string} [props.subtitulo]
 * @param {number} [props.ancho] Ancho en px (560 por defecto; consulta 640; detalle de cita 460).
 * @param {() => void} props.onCerrar
 * @param {import('react').ReactNode} [props.acciones] Pie con botones, alineados a la derecha.
 * @param {import('react').ReactNode} props.children
 */
export default function Modal({ titulo, subtitulo, ancho = 560, onCerrar, acciones, children }) {
  const idTitulo = useId();

  useEffect(() => {
    const alPresionarTecla = (evento) => {
      if (evento.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', alPresionarTecla);
    return () => document.removeEventListener('keydown', alPresionarTecla);
  }, [onCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(16,30,24,.45)] p-4"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        style={{ width: ancho }}
        className="max-w-full rounded-[14px] bg-superficie px-6 py-[22px] shadow-modal"
      >
        <h3 id={idTitulo} className="mb-1 text-[18px] font-bold">
          {titulo}
        </h3>
        {subtitulo && <p className="mb-4 text-texto-suave">{subtitulo}</p>}
        <div className={subtitulo ? '' : 'mt-4'}>{children}</div>
        {acciones && <div className="mt-4 flex justify-end gap-2.5">{acciones}</div>}
      </div>
    </div>
  );
}
