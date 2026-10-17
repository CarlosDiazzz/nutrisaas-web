import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import FranjaPaciente from '../../../shared/components/ui/FranjaPaciente';
import Stepper from '../../../shared/components/ui/Stepper';
import { useSession } from '../../auth/hooks/useSession';
import DistribucionPaso from '../components/DistribucionPaso';
import MenuPaso from '../components/MenuPaso';
import RequerimientoPaso from '../components/RequerimientoPaso';
import { usePacienteDelPlan, usePlan } from '../hooks/usePlanes';

const PASOS = [
  { id: 1, etiqueta: 'Requerimiento' },
  { id: 2, etiqueta: 'Distribución de equivalentes' },
  { id: 3, etiqueta: 'Menú' },
  { id: 4, etiqueta: 'Vista previa y PDF' },
];
const SEXOS = { F: 'Femenino', M: 'Masculino' };
const PASO_INICIAL = 1;

/** Editor del plan: el paso vive en la URL (`?paso=1..4`) para poder recargar o compartir el enlace. */
export default function PlanEditorPage() {
  const { id: pacienteId, planId } = useParams();
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { usuario } = useSession();
  const plan = usePlan(planId);
  const paciente = usePacienteDelPlan(pacienteId);
  const solicitado = Number(parametros.get('paso'));
  const paso = PASOS.some((p) => p.id === solicitado) ? solicitado : PASO_INICIAL;
  const irAlPaso = (nuevo) => setParametros({ paso: String(nuevo) }, { replace: false });
  const alExpediente = () => navigate(`/nutriologo/pacientes/${pacienteId}?tab=planes`);

  if (plan.isError || paciente.isError) {
    return (
      <div>
        <Alert className="mb-4">{(plan.error ?? paciente.error).message}</Alert>
        <Button variante="secundario" onClick={alExpediente}>
          Volver al expediente
        </Button>
      </div>
    );
  }
  if (plan.isPending || paciente.isPending) {
    return (
      <Card>
        <Esqueleto filas={4} />
      </Card>
    );
  }

  const detalle = [`${paciente.data.edad} años`, SEXOS[paciente.data.sexo], plan.data.nombre]
    .filter(Boolean)
    .join(' · ');

  return (
    <div>
      <FranjaPaciente
        nombre={paciente.data.nombreCompleto}
        detalle={detalle}
        insignia={<Badge variante={plan.data.estadoVariante}>{plan.data.estadoEtiqueta}</Badge>}
        acciones={
          <Button variante="secundario" disabled title="Disponible próximamente">
            Guardar como plantilla
          </Button>
        }
      />
      <Stepper pasos={PASOS} activo={paso} onCambiar={irAlPaso} />
      {paso === 1 && (
        <RequerimientoPaso
          plan={plan.data}
          paciente={paciente.data}
          zonaHoraria={usuario.consultorio.zonaHoraria}
          onGuardado={() => irAlPaso(2)}
        />
      )}
      {paso === 2 && (
        <DistribucionPaso
          plan={plan.data}
          onAtras={() => irAlPaso(1)}
          onContinuar={() => irAlPaso(3)}
        />
      )}
      {paso === 3 && (
        <MenuPaso plan={plan.data} onAtras={() => irAlPaso(2)} onContinuar={() => irAlPaso(4)} />
      )}
      {paso > 3 && (
        <Card>
          <p className="py-6 text-center text-texto-suave">Disponible próximamente.</p>
        </Card>
      )}
    </div>
  );
}
