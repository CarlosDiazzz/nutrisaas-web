/**
 * Envoltura común de los campos de formulario: etiqueta, ayuda y error.
 * @param {object} props
 * @param {string} props.idCampo Id del control (para `htmlFor`).
 * @param {string} props.etiqueta Texto de la etiqueta (obligatorio por accesibilidad).
 * @param {string} [props.error] Mensaje de error, se muestra bajo el campo.
 * @param {string} [props.ayuda] Texto de ayuda gris, se muestra bajo el campo.
 * @param {import('react').ReactNode} props.children Control del formulario.
 */
export default function Campo({ idCampo, etiqueta, error, ayuda, children }) {
  return (
    <div className="mb-[14px]">
      <label htmlFor={idCampo} className="mb-1.5 block text-[13px] font-semibold text-etiqueta">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`${idCampo}-error`} role="alert" className="mt-[5px] text-[12.5px] text-peligro">
          {error}
        </p>
      )}
      {!error && ayuda && (
        <p id={`${idCampo}-ayuda`} className="mt-[5px] text-[12.5px] text-texto-suave">
          {ayuda}
        </p>
      )}
    </div>
  );
}

/** Clases base de los controles de texto (campo de 40 px, radio 9 px). */
export function clasesControl({ error, soloLectura }) {
  const borde = error
    ? 'border-peligro focus:border-peligro focus:ring-peligro/25'
    : 'border-borde-input focus:border-primario focus:ring-primario/25';
  const fondo = soloLectura ? 'bg-tabla-encabezado' : 'bg-superficie';
  return `w-full rounded-[9px] border px-3 text-[14px] text-texto outline-none placeholder:text-texto-placeholder focus:ring-2 ${borde} ${fondo}`;
}

export function idsDescripcion(idCampo, { error, ayuda }) {
  if (error) return `${idCampo}-error`;
  return ayuda ? `${idCampo}-ayuda` : undefined;
}
