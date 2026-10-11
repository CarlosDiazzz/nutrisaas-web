import Badge from '../../../shared/components/ui/Badge';
import { CLASIFICACIONES_IMC } from '../utils/imc';

/**
 * Insignia con la clasificación del IMC (colores del sistema de diseño).
 * @param {object} props
 * @param {string} props.clasificacion Código: BAJO_PESO, NORMAL, PREOBESIDAD, OBESIDAD_I, II o III.
 */
export default function ImcBadge({ clasificacion }) {
  const { etiqueta, variante } = CLASIFICACIONES_IMC[clasificacion];
  return <Badge variante={variante}>{etiqueta}</Badge>;
}
