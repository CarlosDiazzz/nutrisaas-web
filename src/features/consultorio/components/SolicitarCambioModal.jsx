import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Textarea from '../../../shared/components/ui/Textarea';
import { useSolicitarCambioDePlan } from '../../../shared/suscripcion/useSuscripcion';

const MAXIMO_COMENTARIO = 500;
const ID_FORMULARIO = 'formulario-solicitar-cambio';

/**
 * Pide al administrador cambiar de plan. El comentario es opcional.
 * @param {object} props
 * @param {{id: number, nombre: string}} props.plan Plan que se solicita.
 * @param {() => void} props.onEnviada Se llama al confirmarse el envío.
 * @param {() => void} props.onCerrar
 */
export default function SolicitarCambioModal({ plan, onEnviada, onCerrar }) {
  const [comentario, setComentario] = useState('');
  const solicitar = useSolicitarCambioDePlan();
  const demasiadoLargo = comentario.length > MAXIMO_COMENTARIO;

  const enviar = (evento) => {
    evento.preventDefault();
    if (demasiadoLargo) return;
    solicitar.mutate({ planId: plan.id, comentario }, { onSuccess: onEnviada });
  };

  return (
    <Modal
      titulo={`Solicitar cambio al plan ${plan.nombre}`}
      subtitulo="Tu solicitud le llega al administrador, que aplicará el cambio y te contactará."
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={ID_FORMULARIO}
            cargando={solicitar.isPending}
            disabled={demasiadoLargo}
          >
            Enviar solicitud
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={enviar} noValidate>
        {solicitar.isError && <Alert className="mb-3">{solicitar.error.message}</Alert>}
        <Textarea
          etiqueta="Comentario (opcional)"
          value={comentario}
          onChange={(evento) => setComentario(evento.target.value)}
          error={
            demasiadoLargo
              ? `El comentario no puede pasar de ${MAXIMO_COMENTARIO} caracteres`
              : undefined
          }
          ayuda={`${comentario.length} / ${MAXIMO_COMENTARIO}`}
        />
      </form>
    </Modal>
  );
}
