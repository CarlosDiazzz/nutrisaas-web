import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Stat from '../../../shared/components/ui/Stat';
import { formatearFechaLarga, saludoSegunHora } from '../../../shared/utils/fechas';
import { useSession } from '../../auth/hooks/useSession';
import CitasDeHoyTabla from '../components/CitasDeHoyTabla';
import { useResumenInicio } from '../hooks/useResumenInicio';

const primeraEnMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export default function InicioPage() {
  const navigate = useNavigate();
  const { usuario } = useSession();
  const resumen = useResumenInicio();
  const zona = usuario.consultorio.zonaHoraria;
  const ahora = new Date();
  const datos = resumen.data;

  return (
    <div>
      <div className="mb-[18px] flex items-end justify-between">
        <div>
          <h2 className="text-[22px] font-bold">
            {saludoSegunHora(ahora, zona)}, {usuario.nombre}
          </h2>
          <p className="text-texto-suave">{primeraEnMayuscula(formatearFechaLarga(ahora, zona))}</p>
        </div>
        <div className="flex gap-2.5">
          <Button
            variante="secundario"
            icono={Plus}
            onClick={() => navigate('/nutriologo/pacientes?nuevo=1')}
          >
            Nuevo paciente
          </Button>
          <BotonEscritura icono={Plus} onClick={() => navigate('/nutriologo/agenda?nueva=1')}>
            Nueva cita
          </BotonEscritura>
        </div>
      </div>
      {resumen.isError && <Alert className="mb-4">{resumen.error.message}</Alert>}
      <div className="mb-[18px] flex gap-[18px]">
        <Stat etiqueta="Citas de hoy" valor={datos?.citasDeHoy ?? '—'} />
        <Stat etiqueta="Pacientes activos" valor={datos?.pacientesActivos ?? '—'} />
        <Stat etiqueta="Consultas este mes" valor={datos?.consultasEsteMes ?? '—'} />
        <Stat
          etiqueta="Recordatorios enviados hoy"
          valor={datos?.recordatoriosEnviadosHoy ?? '—'}
        />
      </div>
      <Card titulo="Citas de hoy">
        <CitasDeHoyTabla
          citas={datos?.citas ?? []}
          zonaHoraria={zona}
          cargando={resumen.isPending}
        />
      </Card>
    </div>
  );
}
