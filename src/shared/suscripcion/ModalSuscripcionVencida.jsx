import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { registrarManejadorDeSuscripcionVencida } from '../../api/httpClient';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';

import { describirAccion } from './acciones';
import { RUTA_SUSCRIPCION } from './situaciones';
import { suscripcionKeys } from './suscripcionKeys';

/**
 * «No se puede {acción}»: se abre solo cuando el servidor rechaza una escritura con `SUSCRIPCION_VENCIDA`, desde
 * cualquier pantalla. Es la red de seguridad de los botones desactivados: cubre lo que se haya escapado.
 */
export default function ModalSuscripcionVencida() {
  const [rechazo, setRechazo] = useState(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    registrarManejadorDeSuscripcionVencida(({ mensaje, metodo, url }) => {
      setRechazo({ mensaje, accion: describirAccion(metodo, url) });
      // La situación cambió desde la última consulta: que el banner y los botones se actualicen.
      queryClient.invalidateQueries({ queryKey: suscripcionKeys.actual });
    });
    return () => registrarManejadorDeSuscripcionVencida(null);
  }, [queryClient]);

  if (!rechazo) return null;

  const cerrar = () => setRechazo(null);
  const verSuscripcion = () => {
    cerrar();
    navigate(RUTA_SUSCRIPCION);
  };

  return (
    <Modal
      titulo={`No se puede ${rechazo.accion}`}
      onCerrar={cerrar}
      ancho={500}
      acciones={
        <>
          <Button variante="secundario" onClick={cerrar}>
            Cerrar
          </Button>
          <Button onClick={verSuscripcion}>Ver mi suscripción</Button>
        </>
      }
    >
      <Alert>{rechazo.mensaje}</Alert>
      <p className="mt-3.5 text-texto-suave">
        Tus pacientes siguen viendo su plan en la aplicación móvil. Ningún dato se borra.
      </p>
    </Modal>
  );
}
