/**
 * Etiqueta gris a la izquierda y valor en negritas a la derecha.
 * @param {object} props
 * @param {string} props.etiqueta
 * @param {import('react').ReactNode} props.children Valor.
 */
export default function FilaDato({ etiqueta, children }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-tabla-linea py-[7px] text-[13.5px]">
      <dt className="text-texto-suave">{etiqueta}</dt>
      <dd className="flex items-center gap-2 font-bold">{children}</dd>
    </div>
  );
}
