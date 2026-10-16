import Badge from '../../../shared/components/ui/Badge';
import { FUENTES } from '../utils/alimentoExterno';

/**
 * Insignia del origen de un alimento: SMAE, USDA, OFF o Propio.
 * @param {object} props
 * @param {'SMAE'|'USDA_FDC'|'OPEN_FOOD_FACTS'|'PROPIO'} props.fuente
 */
export default function FuenteBadge({ fuente }) {
  const { etiqueta, variante } = FUENTES[fuente] ?? FUENTES.SMAE;
  return <Badge variante={variante}>{etiqueta}</Badge>;
}
