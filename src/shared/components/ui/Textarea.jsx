import { useId } from 'react';

import Campo, { clasesControl, idsDescripcion } from './Campo';

/**
 * Área de texto con etiqueta, ayuda y error accesibles.
 * @param {object} props
 * @param {string} props.etiqueta Texto de la etiqueta.
 * @param {string} [props.error] Mensaje de error.
 * @param {string} [props.ayuda] Texto de ayuda.
 * @param {boolean} [props.soloLectura] Fondo gris, no editable.
 */
export default function Textarea({
  etiqueta,
  error,
  ayuda,
  soloLectura = false,
  id,
  className = '',
  ref,
  ...resto
}) {
  const idGenerado = useId();
  const idCampo = id ?? idGenerado;

  return (
    <Campo idCampo={idCampo} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <textarea
        id={idCampo}
        ref={ref}
        rows={3}
        readOnly={soloLectura}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={idsDescripcion(idCampo, { error, ayuda })}
        className={`resize-y py-2.5 ${clasesControl({ error, soloLectura })} ${className}`}
        {...resto}
      />
    </Campo>
  );
}
