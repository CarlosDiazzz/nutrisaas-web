import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { formatearFechaLarga } from '../../../shared/utils/fechas';
import { useInvitacion, useInvitar, useRevocarInvitacion } from '../hooks/useInvitacion';

import InvitarAppModal from './InvitarAppModal';

const INSIGNIAS = {
  SIN_CUENTA: { variante: 'neutro', etiqueta: 'Sin cuenta' },
  PENDIENTE: { variante: 'aviso', etiqueta: 'Invitación pendiente' },
  VENCIDA: { variante: 'neutro', etiqueta: 'Invitación vencida' },
  ACTIVA: { variante: 'ok', etiqueta: 'Cuenta activa' },
};

/**
 * Tarjeta "Aplicación móvil" del expediente: estado de la cuenta del paciente y sus acciones.
 * @param {object} props
 * @param {number|string} props.pacienteId
 * @param {string} props.nombre Nombre de pila del paciente.
 * @param {string} props.zonaHoraria Zona horaria del consultorio, para el vencimiento.
 * @param {boolean} [props.puedeInvitar] Falso si el paciente está dado de baja.
 */
export default function AplicacionMovilCard({
  pacienteId,
  nombre,
  zonaHoraria,
  puedeInvitar = true,
}) {
  const invitacion = useInvitacion(pacienteId);
  const invitar = useInvitar(pacienteId);
  const revocar = useRevocarInvitacion(pacienteId);
  const [dialogo, setDialogo] = useState(null);

  const reiniciarErrores = () => {
    invitar.reset();
    revocar.reset();
  };
  const abrir = (nuevo) => {
    reiniciarErrores();
    setDialogo(nuevo);
  };
  const cerrar = () => setDialogo(null);
  // Un error de una confirmación se muestra en la tarjeta: el diálogo se cierra para que se vea.
  const enviar = (email) => invitar.mutate(email, { onSuccess: cerrar, onError: cerrarSiConfirma });
  const confirmarRevocar = () =>
    revocar.mutate(undefined, { onSuccess: cerrar, onError: cerrarSiConfirma });
  function cerrarSiConfirma() {
    if (dialogo !== 'invitar') cerrar();
  }
  const errorDeLaTarjeta = dialogo === 'invitar' ? null : (invitar.error ?? revocar.error);

  return (
    <Card titulo="Aplicación móvil" className="w-[330px] max-w-full">
      {invitacion.isPending && <Esqueleto filas={2} />}
      {invitacion.isError && <Alert>{invitacion.error.message}</Alert>}
      {errorDeLaTarjeta && <Alert className="mb-3">{errorDeLaTarjeta.message}</Alert>}
      {invitacion.data && (
        <Contenido
          estado={invitacion.data}
          nombre={nombre}
          zonaHoraria={zonaHoraria}
          puedeInvitar={puedeInvitar}
          onAbrir={abrir}
        />
      )}
      {dialogo === 'invitar' && (
        <InvitarAppModal
          nombre={nombre}
          correoInicial={invitacion.data.email ?? invitacion.data.emailSugerido ?? ''}
          esDeContacto={!invitacion.data.email && Boolean(invitacion.data.emailSugerido)}
          onEnviar={enviar}
          onCerrar={cerrar}
          cargando={invitar.isPending}
          error={invitar.error}
        />
      )}
      {dialogo === 'revocar' && (
        <ConfirmDialog
          titulo="Revocar la invitación"
          mensaje={`El código enviado a ${invitacion.data.email} dejará de funcionar. Podrás enviar una invitación nueva cuando quieras.`}
          textoConfirmar="Revocar invitación"
          cargando={revocar.isPending}
          onConfirmar={confirmarRevocar}
          onCancelar={cerrar}
        />
      )}
      {dialogo === 'restablecer' && (
        <ConfirmDialog
          titulo="Restablecer el acceso"
          mensaje={`Enviaremos un código nuevo a ${invitacion.data.email}. Cuando ${nombre} lo use, su contraseña actual dejará de funcionar y se cerrarán sus sesiones en la app.`}
          textoConfirmar="Enviar código"
          cargando={invitar.isPending}
          onConfirmar={() => enviar(invitacion.data.email)}
          onCancelar={cerrar}
        />
      )}
    </Card>
  );
}

function Contenido({ estado, nombre, zonaHoraria, puedeInvitar, onAbrir }) {
  const insignia = INSIGNIAS[estado.estado];
  const vence = estado.venceEn && formatearFechaLarga(estado.venceEn, zonaHoraria);

  return (
    <>
      <Badge variante={insignia.variante}>{insignia.etiqueta}</Badge>
      <p className="mb-3 mt-3 leading-relaxed text-texto-suave">
        {descripcion(estado, nombre, vence)}
      </p>
      {puedeInvitar && (
        <div className="flex flex-wrap gap-2">
          {estado.estado === 'SIN_CUENTA' && (
            <BotonEscritura onClick={() => onAbrir('invitar')}>Invitar a la app</BotonEscritura>
          )}
          {(estado.estado === 'PENDIENTE' || estado.estado === 'VENCIDA') && (
            <BotonEscritura onClick={() => onAbrir('invitar')}>Reenviar</BotonEscritura>
          )}
          {estado.estado === 'PENDIENTE' && (
            <BotonEscritura variante="peligro" onClick={() => onAbrir('revocar')}>
              Revocar
            </BotonEscritura>
          )}
          {estado.estado === 'ACTIVA' && (
            <BotonEscritura variante="secundario" onClick={() => onAbrir('restablecer')}>
              Restablecer acceso
            </BotonEscritura>
          )}
        </div>
      )}
    </>
  );
}

function descripcion(estado, nombre, vence) {
  if (estado.estado === 'PENDIENTE')
    return `Invitación enviada a ${estado.email}. Vence el ${vence}.`;
  if (estado.estado === 'VENCIDA')
    return `La invitación enviada a ${estado.email} venció el ${vence}.`;
  if (estado.estado === 'ACTIVA') return `${nombre} usa la app con ${estado.email}.`;
  return `Invita a ${nombre} para que consulte su plan y registre su peso desde su teléfono.`;
}
