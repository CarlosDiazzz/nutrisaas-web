import { useSuscripcion } from './useSuscripcion';

export const MOTIVO_SOLO_LECTURA =
  'Tu suscripción está vencida. Renueva tu plan para registrar o modificar datos.';

/**
 * ¿El consultorio está en solo lectura (suscripción vencida)? Mientras se consulta o si la consulta falla, se
 * supone que no: el servidor es quien manda y rechaza la escritura con `SUSCRIPCION_VENCIDA`.
 */
export function useSoloLectura() {
  const { data } = useSuscripcion();
  const soloLectura = data?.soloLectura === true;
  return { soloLectura, motivo: soloLectura ? MOTIVO_SOLO_LECTURA : undefined };
}
