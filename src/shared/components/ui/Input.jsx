import { useId } from 'react';

/**
 * Campo de texto con etiqueta y mensaje de error accesibles.
 * Compatible con `register` de react-hook-form (recibe `ref` como prop).
 * @param {object} props
 * @param {string} props.etiqueta Texto de la etiqueta (obligatorio por accesibilidad).
 * @param {string} [props.error] Mensaje de error a mostrar.
 */
export default function Input({ etiqueta, error, id, className = '', ref, ...resto }) {
  const idGenerado = useId();
  const idCampo = id ?? idGenerado;
  const idError = `${idCampo}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={idCampo} className="text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      <input
        id={idCampo}
        ref={ref}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? idError : undefined}
        className={`rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${error ? 'border-red-500' : 'border-slate-300'} ${className}`}
        {...resto}
      />
      {error && (
        <p id={idError} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
