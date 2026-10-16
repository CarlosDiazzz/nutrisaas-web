import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import { formatearNumero } from '../utils/formato';

const resumenNutrientes = (a) =>
  [
    a.energiaKcal100g != null && `${formatearNumero(a.energiaKcal100g)} kcal`,
    a.hidratosG100g != null && `HC ${formatearNumero(a.hidratosG100g)} g`,
    a.proteinaG100g != null && `P ${formatearNumero(a.proteinaG100g)} g`,
    a.lipidosG100g != null && `L ${formatearNumero(a.lipidosG100g)} g`,
  ]
    .filter(Boolean)
    .join(' · ');

/**
 * Lista de resultados de una base abierta, con sus nutrientes por 100 g.
 * @param {object} props
 * @param {object[]} props.resultados
 * @param {(alimento: object) => void} props.onElegir
 */
export default function ResultadosExternos({ resultados, onElegir }) {
  return (
    <ul className="max-h-[300px] divide-y divide-borde overflow-y-auto rounded-[9px] border border-borde">
      {resultados.map((alimento) => (
        <li
          key={alimento.idExterno}
          className="flex items-center justify-between gap-3 px-3 py-2.5"
        >
          <div className="min-w-0">
            <p className="truncate font-semibold">{alimento.nombre}</p>
            <p className="text-[12.5px] text-texto-suave">
              {[alimento.marca, resumenNutrientes(alimento)].filter(Boolean).join(' · ') ||
                'Sin datos de nutrientes'}
              <span className="ml-1">por 100 g</span>
            </p>
          </div>
          {alimento.yaImportado ? (
            <Badge variante="ok">Ya importado</Badge>
          ) : (
            <Button
              variante="secundario"
              aria-label={`Elegir ${alimento.nombre}`}
              onClick={() => onElegir(alimento)}
            >
              Elegir
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
