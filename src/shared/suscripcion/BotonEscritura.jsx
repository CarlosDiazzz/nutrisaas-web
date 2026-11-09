import Button from '../components/ui/Button';

import { useSoloLectura } from './useSoloLectura';

/**
 * Botón de una acción que crea o modifica datos: con la suscripción vencida se desactiva y el motivo aparece
 * como ayuda al pasar el cursor (el `title` va en un contenedor porque un botón desactivado no recibe el cursor).
 * Acepta las mismas propiedades que `Button`.
 */
export default function BotonEscritura({ disabled = false, ...resto }) {
  const { soloLectura, motivo } = useSoloLectura();
  const boton = <Button {...resto} disabled={disabled || soloLectura} />;
  if (!soloLectura) return boton;
  return (
    <span title={motivo} className="inline-flex">
      {boton}
    </span>
  );
}
