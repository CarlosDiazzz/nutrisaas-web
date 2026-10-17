import { useId } from 'react';

import Campo, { clasesControl, idsDescripcion } from './Campo';

/**
 * Lista desplegable con etiqueta, ayuda y error accesibles.
 * @param {object} props
 * @param {string} props.etiqueta Texto de la etiqueta.
 * @param {string} [props.error] Mensaje de error.
 * @param {string} [props.ayuda] Texto de ayuda.
 * @param {import('react').ReactNode} props.children Elementos `<option>`.
 */
export default function Select({
  etiqueta,
  error,
  ayuda,
  id,
  className = '',
  ref,
  children,
  ...resto
}) {
  const idGenerado = useId();
  const idCampo = id ?? idGenerado;

  return (
    <Campo idCampo={idCampo} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <select
        id={idCampo}
        ref={ref}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={idsDescripcion(idCampo, { error, ayuda })}
        className={`h-[40px] ${clasesControl({ error })} ${className}`}
        {...resto}
      >
        {children}
      </select>
    </Campo>
  );
}
