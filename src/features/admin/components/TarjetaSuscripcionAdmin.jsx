import Alert from '../../../shared/components/ui/Alert';
import BarraUso from '../../../shared/components/ui/BarraUso';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import FilaDato from '../../../shared/components/ui/FilaDato';
import { formatearDiaIso } from '../../../shared/suscripcion/situaciones';
import { limiteEnPalabras } from '../utils/formatos';

import InsigniaSituacion from './InsigniaSituacion';

const UMBRAL_CERCA_PCT = 90;

function avisoDeUso(activos, maximo) {
  if (!maximo) return null;
  const porcentaje = (activos / maximo) * 100;
  if (porcentaje >= 100) return 'Llegó al límite de su plan.';
  if (porcentaje >= UMBRAL_CERCA_PCT) return 'Está cerca del límite de su plan.';
  return null;
}

/**
 * Tarjeta «Suscripción» del detalle: plan, periodo, pacientes con su barra y las acciones del administrador.
 * @param {object} props
 * @param {object} props.consultorio `ConsultorioAdminDetalle` del servidor.
 * @param {() => void} props.onRegistrarPago
 * @param {() => void} props.onCambiarPlan
 * @param {() => void} props.onSuspender
 * @param {() => void} props.onReactivar
 * @param {boolean} [props.reactivando]
 */
export default function TarjetaSuscripcionAdmin({
  consultorio,
  onRegistrarPago,
  onCambiarPlan,
  onSuspender,
  onReactivar,
  reactivando = false,
}) {
  const { suscripcion, situacion } = consultorio;
  const { plan, periodo, pacientes } = suscripcion;
  const suspendido = situacion === 'SUSPENDIDO';
  const aviso = avisoDeUso(pacientes.activos, pacientes.maximo);

  return (
    <Card className="flex-1">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold">Suscripción</h2>
        <InsigniaSituacion situacion={situacion} />
      </div>
      {suspendido && (
        <Alert variante="aviso" className="my-2">
          Consultorio suspendido
          {consultorio.motivoSuspension ? `: ${consultorio.motivoSuspension}` : '.'}
        </Alert>
      )}
      <dl>
        <FilaDato etiqueta="Plan">
          {plan
            ? `${plan.nombre} · ${limiteEnPalabras(plan.maxPacientes, 'pacientes')}`
            : 'Sin plan'}
        </FilaDato>
        <FilaDato etiqueta="Periodo actual">
          {periodo
            ? `${formatearDiaIso(periodo.inicio)} – ${formatearDiaIso(periodo.vence)}`
            : `Venció el ${formatearDiaIso(suscripcion.vence)}`}
        </FilaDato>
        <FilaDato etiqueta="Pacientes activos">
          {pacientes.maximo ? `${pacientes.activos} de ${pacientes.maximo}` : pacientes.activos}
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
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button onClick={onRegistrarPago}>Registrar pago</Button>
        <Button variante="secundario" onClick={onCambiarPlan} disabled={suspendido}>
          Cambiar plan
        </Button>
        {suspendido ? (
          <Button variante="secundario" onClick={onReactivar} cargando={reactivando}>
            Reactivar
          </Button>
        ) : (
          <Button variante="peligro" onClick={onSuspender}>
            Suspender consultorio
          </Button>
        )}
      </div>
    </Card>
  );
}
