import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import { formatearDiaIso, formatearPesos } from '../../../shared/suscripcion/situaciones';
import { useRegistrarPago } from '../hooks/useAdmin';
import { METODOS_DE_PAGO } from '../utils/formatos';
import { hoyIso, montoPropuesto, periodoDelPago } from '../utils/pagos';

const ID_FORMULARIO = 'formulario-registrar-pago';
const MAXIMO_REFERENCIA = 80;

/**
 * «Registrar pago y extender suscripción». El nuevo periodo y el monto se calculan al cambiar el plan o los meses; el
 * monto se puede corregir (por ejemplo, con un descuento).
 * @param {object} props
 * @param {object} props.consultorio `ConsultorioAdminDetalle` del servidor.
 * @param {object[]} props.planes Planes activos del catálogo.
 * @param {(periodo: object) => void} props.onRegistrado Recibe el periodo creado.
 * @param {() => void} props.onCerrar
 */
export default function RegistrarPagoModal({ consultorio, planes, onRegistrado, onCerrar }) {
  const registrar = useRegistrarPago(consultorio.id);
  const planActual = consultorio.suscripcion.plan;
  const planInicial = planes.find((p) => p.id === planActual?.id) ?? planes[0];
  const [planId, setPlanId] = useState(String(planInicial?.id ?? ''));
  const [meses, setMeses] = useState('1');
  // `null` = se usa la propuesta (precio × meses); al escribir, el monto es el que puso el administrador.
  const [montoEscrito, setMontoEscrito] = useState(null);
  const [metodo, setMetodo] = useState('TRANSFERENCIA');
  const [referencia, setReferencia] = useState('');
  const [pagadoEl, setPagadoEl] = useState(hoyIso());
  const [errores, setErrores] = useState({});

  const plan = planes.find((p) => String(p.id) === planId);
  const mesesNumero = Number(meses);
  const mesesValidos = Number.isInteger(mesesNumero) && mesesNumero >= 1 && mesesNumero <= 12;
  const periodo = mesesValidos
    ? periodoDelPago(consultorio.suscripcion.nuevoPeriodoInicia, mesesNumero)
    : null;
  const propuesta = plan && mesesValidos ? montoPropuesto(plan.precioMensual, mesesNumero) : '';
  const monto = montoEscrito ?? propuesta;
  const vencida = consultorio.situacion === 'VENCIDA';

  const alCambiarPlan = (evento) => {
    setPlanId(evento.target.value);
    setMontoEscrito(null);
  };
  const alCambiarMeses = (evento) => {
    setMeses(evento.target.value);
    setMontoEscrito(null);
  };

  const validar = () => {
    const nuevos = {};
    if (!plan) nuevos.plan = 'Elige el plan';
    if (!mesesValidos) nuevos.meses = 'Los meses van de 1 a 12';
    if (!(Number(monto) > 0)) nuevos.monto = 'El monto debe ser mayor a 0';
    if (!pagadoEl) nuevos.pagadoEl = 'La fecha de pago es obligatoria';
    else if (pagadoEl > hoyIso()) nuevos.pagadoEl = 'La fecha de pago no puede ser futura';
    if (referencia.length > MAXIMO_REFERENCIA)
      nuevos.referencia = `La referencia no puede pasar de ${MAXIMO_REFERENCIA} caracteres`;
    return nuevos;
  };

  const enviar = (evento) => {
    evento.preventDefault();
    const nuevos = validar();
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    registrar.mutate(
      {
        planId: plan.id,
        meses: mesesNumero,
        monto: Number(monto),
        metodo,
        referencia: referencia.trim() || null,
        pagadoEl,
      },
      { onSuccess: onRegistrado },
    );
  };

  return (
    <Modal
      titulo="Registrar pago y extender suscripción"
      subtitulo={`${consultorio.nombre} · ${planActual?.nombre ?? 'Sin plan'}`}
      ancho={640}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={registrar.isPending}>
            Registrar pago
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={enviar} noValidate>
        {registrar.isError && <Alert className="mb-3">{registrar.error.message}</Alert>}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
          <Select etiqueta="Plan" value={planId} onChange={alCambiarPlan} error={errores.plan}>
            {planes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} · {formatearPesos(p.precioMensual)} / mes
              </option>
            ))}
          </Select>
          <Input
            etiqueta="Meses"
            type="number"
            min={1}
            max={12}
            value={meses}
            onChange={alCambiarMeses}
            error={errores.meses}
          />
          <Input
            etiqueta="Nuevo periodo"
            soloLectura
            value={
              periodo
                ? `${formatearDiaIso(periodo.inicio)} – ${formatearDiaIso(periodo.vence)}`
                : '—'
            }
          />
          <Input
            etiqueta="Monto"
            type="number"
            step="0.01"
            min="0"
            value={monto}
            onChange={(evento) => setMontoEscrito(evento.target.value)}
            error={errores.monto}
            ayuda={plan && mesesValidos ? `Propuesto: ${formatearPesos(propuesta)}` : undefined}
          />
          <Select
            etiqueta="Método"
            value={metodo}
            onChange={(evento) => setMetodo(evento.target.value)}
          >
            {METODOS_DE_PAGO.map(({ valor, etiqueta }) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </Select>
          <Input
            etiqueta="Referencia"
            value={referencia}
            onChange={(evento) => setReferencia(evento.target.value)}
            error={errores.referencia}
          />
          <Input
            etiqueta="Fecha de pago"
            type="date"
            value={pagadoEl}
            max={hoyIso()}
            onChange={(evento) => setPagadoEl(evento.target.value)}
            error={errores.pagadoEl}
          />
        </div>
        <Alert variante="exito" className="mt-3.5">
          {vencida
            ? 'El periodo empieza hoy.'
            : 'El periodo empieza al día siguiente de que termina el actual.'}
        </Alert>
      </form>
    </Modal>
  );
}
