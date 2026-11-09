import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import { formatearDiaIso, formatearPesos } from '../../../shared/suscripcion/situaciones';
import { useCambiarPlan } from '../hooks/useAdmin';

const ID_FORMULARIO = 'formulario-cambiar-plan';

/**
 * «Cambiar plan»: inmediato y sin prorrateo. Si el plan nuevo es menor que los pacientes activos, el servidor responde
 * 409 y el mensaje se muestra aquí.
 * @param {object} props
 * @param {object} props.consultorio `ConsultorioAdminDetalle` del servidor.
 * @param {object[]} props.planes Planes activos del catálogo.
 * @param {() => void} props.onCambiado
 * @param {() => void} props.onCerrar
 */
export default function CambiarPlanModal({ consultorio, planes, onCambiado, onCerrar }) {
  const cambiar = useCambiarPlan(consultorio.id);
  const planActual = consultorio.suscripcion.plan;
  const disponibles = planes.filter((p) => p.id !== planActual?.id);
  const [planId, setPlanId] = useState(String(disponibles[0]?.id ?? ''));
  const vence = consultorio.suscripcion.periodo?.vence;

  const enviar = (evento) => {
    evento.preventDefault();
    if (planId) cambiar.mutate(Number(planId), { onSuccess: onCambiado });
  };

  return (
    <Modal
      titulo="Cambiar plan"
      subtitulo={`${consultorio.nombre} · ${planActual?.nombre ?? 'Sin plan'}`}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={ID_FORMULARIO}
            cargando={cambiar.isPending}
            disabled={!planId}
          >
            Cambiar plan
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={enviar}>
        {cambiar.isError && <Alert className="mb-3">{cambiar.error.message}</Alert>}
        <Select
          etiqueta="Plan nuevo"
          value={planId}
          onChange={(evento) => setPlanId(evento.target.value)}
        >
          {disponibles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} · {formatearPesos(p.precioMensual)} / mes
            </option>
          ))}
        </Select>
        <Alert variante="aviso" className="mt-3.5">
          El cambio es inmediato y dura hasta el{' '}
          {vence ? formatearDiaIso(vence) : 'fin del periodo'}. Si el nuevo plan cuesta más,
          registra la diferencia como pago.
        </Alert>
      </form>
    </Modal>
  );
}
