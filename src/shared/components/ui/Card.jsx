import { useId } from 'react';

/**
 * Contenedor con borde, radio de 12 px y padding de 18 × 20 px.
 * Con título se expone como región con nombre, para los lectores de pantalla y las pruebas.
 * @param {object} props
 * @param {string} [props.titulo] Encabezado opcional (16 px, 700).
 * @param {import('react').ReactNode} props.children
 */
export default function Card({ titulo, className = '', children }) {
  const idTitulo = useId();
  return (
    <section
      aria-labelledby={titulo ? idTitulo : undefined}
      className={`rounded-[12px] border border-borde bg-superficie px-5 py-[18px] ${className}`}
    >
      {titulo && (
        <h2 id={idTitulo} className="mb-3 text-[16px] font-bold text-texto">
          {titulo}
        </h2>
      )}
      {children}
    </section>
  );
}
