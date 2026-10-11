import { Check } from 'lucide-react';

/**
 * Casilla verde con ✓ y texto a la derecha. Compatible con `register` de react-hook-form.
 * @param {object} props
 * @param {import('react').ReactNode} props.etiqueta Texto a la derecha de la casilla.
 * @param {string} [props.error] Mensaje de error debajo.
 */
export default function Checkbox({ etiqueta, error, className = '', ref, ...resto }) {
  return (
    <div className={`mb-[14px] ${className}`}>
      <label className="flex cursor-pointer items-start gap-2.5 text-[14px] text-texto">
        <input ref={ref} type="checkbox" className="peer sr-only" {...resto} />
        <span className="mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border border-borde-input bg-superficie text-transparent peer-checked:border-primario peer-checked:bg-primario peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primario/40">
          <Check size={13} strokeWidth={3} aria-hidden="true" />
        </span>
        <span>{etiqueta}</span>
      </label>
      {error && (
        <p role="alert" className="mt-[5px] text-[12.5px] text-peligro">
          {error}
        </p>
      )}
    </div>
  );
}
