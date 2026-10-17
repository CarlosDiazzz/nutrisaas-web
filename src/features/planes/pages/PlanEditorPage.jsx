import { useState } from 'react';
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
import NuevoPlanModal from '../components/NuevoPlanModal';
import VistaPreviaPaso from '../components/VistaPreviaPaso';
import RequerimientoPaso from '../components/RequerimientoPaso';
import { useDuplicarPlan, usePacienteDelPlan, usePlan } from '../hooks/usePlanes';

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
  const { planId } = useParams();
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { usuario } = useSession();
  const plan = usePlan(planId);
  const duplicar = useDuplicarPlan();
  const [guardandoPlantilla, setGuardandoPlantilla] = useState(false);
  const esPlantilla = plan.data?.pacienteId === null;
  const pacienteId = plan.data?.pacienteId;
  const paciente = usePacienteDelPlan(pacienteId);
  const solicitado = Number(parametros.get('paso'));
  const paso = PASOS.some((p) => p.id === solicitado) ? solicitado : PASO_INICIAL;
  const irAlPaso = (nuevo) => setParametros({ paso: String(nuevo) }, { replace: false });
  const alExpediente = () =>
    navigate(esPlantilla ? '/nutriologo/planes' : `/nutriologo/pacientes/${pacienteId}?tab=planes`);

  if (plan.isError || (!esPlantilla && paciente.isError)) {
    return (
      <div>
        <Alert className="mb-4">{(plan.error ?? paciente.error).message}</Alert>
        <Button variante="secundario" onClick={alExpediente}>
          {esPlantilla ? 'Volver a planes' : 'Volver al expediente'}
        </Button>
      </div>
    );
  }
  if (plan.isPending || (!esPlantilla && paciente.isPending)) {
    return (
      <Card>
        <Esqueleto filas={4} />
      </Card>
    );
  }

  const detalle = esPlantilla
    ? 'Plantilla del consultorio'
    : [`${paciente.data.edad} años`, SEXOS[paciente.data.sexo], plan.data.nombre]
        .filter(Boolean)
        .join(' · ');
  const duplicarParaEditar = () =>
    duplicar.mutate(
      { id: plan.data.id, pacienteId: plan.data.pacienteId },
      {
        onSuccess: (copia) =>
          navigate(`/nutriologo/pacientes/${plan.data.pacienteId}/planes/${copia.id}`),
      },
    );
  const guardarComoPlantilla = ({ nombre }) =>
    duplicar.mutate(
      { id: plan.data.id, comoPlantilla: true, nombre },
      { onSuccess: () => navigate('/nutriologo/planes') },
    );

  return (
    <div>
      <FranjaPaciente
        nombre={esPlantilla ? plan.data.nombre : paciente.data.nombreCompleto}
        detalle={detalle}
        insignia={<Badge variante={plan.data.estadoVariante}>{plan.data.estadoEtiqueta}</Badge>}
        acciones={
          esPlantilla ? undefined : (
            <>
              {!plan.data.editable && (
                <Button
                  variante="secundario"
                  cargando={duplicar.isPending}
                  onClick={duplicarParaEditar}
                >
                  Duplicar para editar
                </Button>
              )}
              <Button variante="secundario" onClick={() => setGuardandoPlantilla(true)}>
                Guardar como plantilla
              </Button>
            </>
          )
        }
      />
      {guardandoPlantilla && (
        <NuevoPlanModal
          titulo="Guardar como plantilla"
          subtitulo="Copia la energía, la distribución y el menú; no lleva datos del paciente."
          etiqueta="Nombre de la plantilla *"
          textoConfirmar="Guardar plantilla"
          nombreInicial={plan.data.nombre}
          onCrear={guardarComoPlantilla}
          onCerrar={() => {
            duplicar.reset();
            setGuardandoPlantilla(false);
          }}
          cargando={duplicar.isPending}
          errorServidor={duplicar.error?.message}
        />
      )}
      <Stepper pasos={PASOS} activo={paso} onCambiar={irAlPaso} />
      {paso === 1 && (
        <RequerimientoPaso
          plan={plan.data}
          paciente={paciente.data ?? null}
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
      {paso === 4 && (
        <VistaPreviaPaso
          plan={plan.data}
          pacienteNombre={esPlantilla ? '' : paciente.data.nombreCompleto}
          usuario={usuario}
          onAtras={() => irAlPaso(3)}
        />
      )}
    </div>
  );
}
