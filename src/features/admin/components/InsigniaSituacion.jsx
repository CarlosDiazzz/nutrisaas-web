import Badge from '../../../shared/components/ui/Badge';
import { SITUACIONES } from '../../../shared/suscripcion/situaciones';

/** Insignia de la situación de un consultorio (al corriente, prueba, por vencer, vencida o suspendido). */
export default function InsigniaSituacion({ situacion }) {
  const insignia = SITUACIONES[situacion];
  if (!insignia) return null;
  return <Badge variante={insignia.variante}>{insignia.etiqueta}</Badge>;
}
