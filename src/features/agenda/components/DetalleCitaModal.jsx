import { useEffect } from 'react';

import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Input from '../../../shared/components/ui/Input';
import { formatearFechaLarga, formatearHora } from '../../../shared/utils/fechas';
import { ESTADOS_CITA, estaPendiente } from '../../../shared/utils/estadosCita';

const ANCHO_MODAL = 460;

const primeraEnMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * Detalle de una cita con las acciones válidas según su estado.
 * @param {object} props
 * @param {object} props.cita
 * @param {string} props.nutriologo Nombre del nutriólogo de la cita.
 * @param {string} props.zonaHoraria
 * @param {boolean} [props.procesando] Hay un cambio de estado en curso.
 * @param {string} [props.error] Error del servidor al cambiar el estado.
 * @param {() => void} props.onIniciarConsulta
 * @param {() => void} props.onReprogramar
 * @param {() => void} props.onConfirmar
 * @param {() => void} props.onNoAsistio
 * @param {() => void} props.onCancelar Pide confirmar la cancelación.
 * @param {() => void} props.onCerrar
 */
export default function DetalleCitaModal({
  cita,
  nutriologo,
  zonaHoraria,
  procesando = false,
  error,
  onIniciarConsulta,
  onReprogramar,
  onConfirmar,
  onNoAsistio,
  onCancelar,
  onCerrar,
}) {
  const { etiqueta, variante } = ESTADOS_CITA[cita.estado];
  const pendiente = estaPendiente(cita.estado);

  // Con Escape se cierra, igual que el resto de los modales.
  useEffect(() => {
    const alPresionar = (evento) => evento.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [onCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(16,30,24,.45)] p-4"
      onMouseDown={(evento) => evento.target === evento.currentTarget && onCerrar()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cita"
        style={{ width: ANCHO_MODAL }}
        className="max-w-full rounded-[14px] bg-superficie px-6 py-[22px] shadow-modal"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold">Cita</h3>
          <Badge variante={variante}>{etiqueta}</Badge>
        </div>
        <p className="mb-4 mt-1 text-texto-suave">
          {primeraEnMayuscula(formatearFechaLarga(cita.inicio, zonaHoraria))} ·{' '}
          {formatearHora(cita.inicio, zonaHoraria)} – {formatearHora(cita.fin, zonaHoraria)}
        </p>
        <Input etiqueta="Paciente" soloLectura value={cita.pacienteNombre} />
        <Input etiqueta="Nutriólogo" soloLectura value={nutriologo ?? ''} />
        <Input etiqueta="Motivo" soloLectura value={cita.motivo ?? ''} />
        {error && (
          <p role="alert" className="mb-3 text-[12.5px] text-peligro">
            {error}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2.5">
          {pendiente ? (
            <>
              <BotonEscritura onClick={onIniciarConsulta} disabled={procesando}>
                Iniciar consulta
              </BotonEscritura>
              {cita.estado === 'PROGRAMADA' && (
                <BotonEscritura variante="secundario" onClick={onConfirmar} disabled={procesando}>
                  Confirmar
                </BotonEscritura>
              )}
              <BotonEscritura variante="secundario" onClick={onReprogramar} disabled={procesando}>
                Reprogramar
              </BotonEscritura>
              <BotonEscritura variante="secundario" onClick={onNoAsistio} disabled={procesando}>
                No asistió
              </BotonEscritura>
              <BotonEscritura variante="peligro" onClick={onCancelar} disabled={procesando}>
                Cancelar cita
              </BotonEscritura>
            </>
          ) : (
            <Button variante="secundario" onClick={onCerrar}>
              Cerrar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
