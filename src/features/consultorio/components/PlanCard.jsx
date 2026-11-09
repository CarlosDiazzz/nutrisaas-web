import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import { caracteristicasDelPlan } from '../planesSuscripcion';

/**
 * Tarjeta de un plan del catálogo. El actual lleva borde y fondo de selección.
 * @param {object} props
 * @param {object} props.plan Plan activo de `GET /api/suscripcion/planes`.
 * @param {(plan: object) => void} props.onSolicitar
 */
export default function PlanCard({ plan, onSolicitar }) {
  return (
    <article
      aria-label={`Plan ${plan.nombre}`}
      className={`flex flex-1 flex-col rounded-[12px] px-5 py-[18px] ${plan.actual ? 'border-2 border-primario bg-seleccion' : 'border border-borde bg-superficie'}`}
    >
      <div className="flex items-center gap-2">
        <h3 className="text-[16px] font-bold">{plan.nombre}</h3>
        {plan.actual && <Badge variante="ok">Tu plan</Badge>}
      </div>
      <p className="my-1.5">
        <span className="text-[34px] font-extrabold">
          ${Number(plan.precioMensual).toLocaleString('es-MX')}
        </span>{' '}
        <span className="text-[15px] text-texto-suave">MXN / mes</span>
      </p>
      <ul className="mb-4 flex-1 list-disc pl-5 text-[14.5px] leading-[1.7]">
        {caracteristicasDelPlan(plan).map((linea) => (
          <li key={linea}>{linea}</li>
        ))}
      </ul>
      {plan.actual ? (
        <Button variante="secundario" disabled className="self-start disabled:opacity-100">
          Plan actual
        </Button>
      ) : (
        <Button variante="secundario" onClick={() => onSolicitar(plan)} className="self-start">
          Solicitar cambio
        </Button>
      )}
    </article>
  );
}
