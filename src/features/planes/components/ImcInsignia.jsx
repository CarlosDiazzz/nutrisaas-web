import Badge from '../../../shared/components/ui/Badge';

/**
 * Insignia de la clasificación del IMC. El servidor ya manda la etiqueta y la variante.
 * @param {object} props
 * @param {{etiqueta: string, variante: string}} props.imc
 */
export default function ImcInsignia({ imc }) {
  return <Badge variante={imc.variante}>{imc.etiqueta}</Badge>;
}
