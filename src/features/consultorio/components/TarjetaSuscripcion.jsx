import Badge from '../../../shared/components/ui/Badge';
import BarraUso from '../../../shared/components/ui/BarraUso';
import Card from '../../../shared/components/ui/Card';
import FilaDato from '../../../shared/components/ui/FilaDato';
import {
  formatearDiaIso,
  formatearPesos,
  SITUACIONES,
} from '../../../shared/suscripcion/situaciones';

const UMBRAL_CERCA_PCT = 90;

function avisoDeUso(usados, maximo) {
  if (!maximo) return null;
  const porcentaje = (usados / maximo) * 100;
  if (porcentaje >= 100) return 'Llegaste al límite de tu plan.';
  if (porcentaje >= UMBRAL_CERCA_PCT) return 'Estás cerca del límite de tu plan.';
  return null;
}

/**
 * Tarjeta del plan actual: periodo, próximo pago y pacientes activos con su barra.
 * @param {object} props
 * @param {object} props.suscripcion Respuesta de `GET /api/suscripcion`.
 */
export default function TarjetaSuscripcion({ suscripcion }) {
  const { plan, periodo, situacion, vence, siguientePago, pacientes } = suscripcion;
  const insignia = SITUACIONES[situacion];
  const aviso = avisoDeUso(pacientes.activos, pacientes.maximo);

  return (
    <Card className="flex-1">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold">{plan ? `Plan ${plan.nombre}` : 'Sin plan'}</h2>
        {insignia && <Badge variante={insignia.variante}>{insignia.etiqueta}</Badge>}
      </div>
      <dl>
        <FilaDato etiqueta="Periodo actual">
          {periodo
            ? `${formatearDiaIso(periodo.inicio)} – ${formatearDiaIso(periodo.vence)}`
            : `Venció el ${formatearDiaIso(vence)}`}
        </FilaDato>
        {siguientePago && (
          <FilaDato etiqueta="Próximo pago">
            {periodo
              ? `${formatearPesos(siguientePago.monto)} antes del ${formatearDiaIso(vence)}`
              : `${formatearPesos(siguientePago.monto)} para volver a escribir`}
          </FilaDato>
        )}
        <FilaDato etiqueta="Pacientes activos">
          {pacientes.maximo
            ? `${pacientes.activos} de ${pacientes.maximo}`
            : `${pacientes.activos}`}
        </FilaDato>
      </dl>
      {pacientes.maximo && (
        <div className="mt-3">
          <BarraUso
            usados={pacientes.activos}
            maximo={pacientes.maximo}
            etiqueta="Pacientes activos contra el límite del plan"
          />
          {aviso && <p className="mt-1.5 text-[13px] text-texto-suave">{aviso}</p>}
        </div>
      )}
    </Card>
  );
}
