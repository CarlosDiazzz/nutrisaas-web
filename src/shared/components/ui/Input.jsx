import { useId } from 'react';

import Campo, { clasesControl, idsDescripcion } from './Campo';

/**
 * Campo de texto con etiqueta, ayuda y error accesibles.
 * Compatible con `register` de react-hook-form (recibe `ref` como prop).
 * @param {object} props
 * @param {string} props.etiqueta Texto de la etiqueta.
 * @param {string} [props.error] Mensaje de error (borde rojo y texto debajo).
 * @param {string} [props.ayuda] Texto de ayuda gris debajo del campo.
 * @param {boolean} [props.invalido] Borde rojo sin mensaje (el motivo se explica en otro lugar, como un error del servidor).
 * @param {boolean} [props.soloLectura] Fondo gris, no editable (campos calculados).
 */
export default function Input({
  etiqueta,
  error,
  ayuda,
  soloLectura = false,
  invalido = false,
  id,
  className = '',
  ref,
  ...resto
}) {
  const idGenerado = useId();
  const idCampo = id ?? idGenerado;

  return (
    <Campo idCampo={idCampo} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <input
        id={idCampo}
        ref={ref}
        readOnly={soloLectura}
        aria-invalid={error || invalido ? 'true' : 'false'}
        aria-describedby={idsDescripcion(idCampo, { error, ayuda })}
        className={`h-[40px] ${clasesControl({ error: error || invalido, soloLectura })} ${className}`}
        {...resto}
      />
    </Campo>
  );
}
