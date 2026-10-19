import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import { useConsultas } from '../hooks/useConsultas';

import ConsultasTabla from './ConsultasTabla';
import AplicacionMovilCard from './AplicacionMovilCard';
import NotasUltimaConsultaCard from './NotasUltimaConsultaCard';

/**
 * Pestaña "Consultas y mediciones".
 * @param {object} props
 * @param {number|string} props.pacienteId
 * @param {string} props.zonaHoraria
 * @param {string} props.nombrePaciente Nombre de pila, para la tarjeta de la app móvil.
 * @param {boolean} [props.puedeInvitar] Falso si el paciente está dado de baja.
 * @param {import('react').ReactNode} [props.proximaCita] Bloque con la próxima cita del paciente.
 */
export default function ConsultasTab({
  pacienteId,
  zonaHoraria,
  nombrePaciente,
  puedeInvitar,
  proximaCita,
}) {
  const consultas = useConsultas(pacienteId);

  if (consultas.isError) return <Alert>{consultas.error.message}</Alert>;
  const historial = consultas.data?.contenido ?? [];

  return (
    <div className="flex items-start gap-[18px]">
      <Card className="min-w-0 flex-1 !p-0">
        <ConsultasTabla
          consultas={historial}
          zonaHoraria={zonaHoraria}
          cargando={consultas.isPending}
        />
      </Card>
      <div className="flex flex-col gap-[18px]">
        <AplicacionMovilCard
          pacienteId={pacienteId}
          nombre={nombrePaciente}
          zonaHoraria={zonaHoraria}
          puedeInvitar={puedeInvitar}
        />
        <NotasUltimaConsultaCard notas={historial[0]?.notas} proximaCita={proximaCita} />
      </div>
    </div>
  );
}
