import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Textarea from '../../../shared/components/ui/Textarea';
import { useSuspender } from '../hooks/useAdmin';

const ID_FORMULARIO = 'formulario-suspender';
const MAXIMO_MOTIVO = 255;

/**
 * «Suspender consultorio»: el motivo es obligatorio y queda en la bitácora de administración.
 * @param {object} props
 * @param {object} props.consultorio `ConsultorioAdminDetalle` del servidor.
 * @param {() => void} props.onSuspendido
 * @param {() => void} props.onCerrar
 */
export default function SuspenderModal({ consultorio, onSuspendido, onCerrar }) {
  const suspender = useSuspender(consultorio.id);
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');

  const enviar = (evento) => {
    evento.preventDefault();
    const limpio = motivo.trim();
    if (!limpio) return setError('El motivo es obligatorio');
    if (limpio.length > MAXIMO_MOTIVO)
      return setError(`El motivo no puede pasar de ${MAXIMO_MOTIVO} caracteres`);
    setError('');
    return suspender.mutate(limpio, { onSuccess: onSuspendido });
  };

  return (
    <Modal
      titulo="Suspender consultorio"
      subtitulo={consultorio.nombre}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variante="peligro"
            form={ID_FORMULARIO}
            cargando={suspender.isPending}
          >
            Suspender
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={enviar} noValidate>
        {suspender.isError && <Alert className="mb-3">{suspender.error.message}</Alert>}
        <Textarea
          etiqueta="Motivo"
          value={motivo}
          onChange={(evento) => setMotivo(evento.target.value)}
          error={error}
        />
        <p className="mt-3 text-texto-suave">
          Los nutriólogos no podrán iniciar sesión. Los pacientes seguirán usando la app. No se
          borra ningún dato.
        </p>
      </form>
    </Modal>
  );
}
