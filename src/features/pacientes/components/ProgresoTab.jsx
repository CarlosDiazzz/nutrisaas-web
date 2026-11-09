import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { useProgreso } from '../hooks/useProgreso';
import { formatearDia } from '../utils/progreso';

import AplicacionMovilCard from './AplicacionMovilCard';
import GraficaPeso from './GraficaPeso';
import RegistrosPesoTabla from './RegistrosPesoTabla';

const formatearKg = (kg) => `${Number(kg).toFixed(1).replace('-', '−')} kg`;

/**
 * Pestaña "Progreso": la gráfica y la tabla del peso (consultas y registros propios del paciente), el cambio
 * desde la primera medición y la tarjeta de la aplicación móvil.
 * @param {object} props
 * @param {number|string} props.pacienteId
 * @param {string} props.nombrePaciente
 * @param {string} props.zonaHoraria
 * @param {boolean} [props.puedeInvitar]
 */
export default function ProgresoTab({ pacienteId, nombrePaciente, zonaHoraria, puedeInvitar }) {
  const progreso = useProgreso(pacienteId);

  if (progreso.isError) return <Alert>{progreso.error.message}</Alert>;
  const serie = progreso.data;

  return (
    <div className="flex items-start gap-[18px]">
      <div className="flex min-w-0 flex-1 flex-col gap-[18px]">
        <Card>
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="text-[16px] font-bold text-texto">Evolución del peso</h2>
            {serie?.puntos.length > 0 && <Leyenda />}
          </div>
          {progreso.isPending ? (
            <Esqueleto filas={4} />
          ) : serie.puntos.length === 0 ? (
            <p className="py-8 text-center text-texto-suave">
              Aún no hay mediciones ni registros de peso de este paciente.
            </p>
          ) : (
            <GraficaPeso puntos={serie.puntos} />
          )}
        </Card>
        {serie?.puntos.length > 0 && (
          <Card className="!p-0">
            <RegistrosPesoTabla puntos={serie.puntos} />
          </Card>
        )}
      </div>
      <div className="flex w-[330px] max-w-full flex-col gap-[18px]">
        <CambioDePeso
          resumen={serie?.resumen}
          puntos={serie?.puntos}
          cargando={progreso.isPending}
        />
        <AplicacionMovilCard
          pacienteId={pacienteId}
          nombre={nombrePaciente}
          zonaHoraria={zonaHoraria}
          puedeInvitar={puedeInvitar}
        />
      </div>
    </div>
  );
}

function Leyenda() {
  return (
    <ul className="flex gap-4 text-[13px] text-texto-suave">
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-lateral" />{' '}
        Consulta
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-avatar" />{' '}
        Registro del paciente
      </li>
    </ul>
  );
}

function CambioDePeso({ resumen, puntos, cargando }) {
  if (cargando || !resumen) return null;
  const primero = puntos.find((p) => !p.oculto);
  return (
    <Card>
      <span className="text-texto-suave">Cambio desde {formatearDia(primero.fecha)}</span>
      <b
        className={`mt-1.5 block text-[30px] font-bold ${resumen.cambioKg < 0 ? 'text-ok-texto' : 'text-texto'}`}
      >
        {formatearKg(resumen.cambioKg)}
      </b>
    </Card>
  );
}
