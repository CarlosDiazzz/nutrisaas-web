import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import Tabs from '../../../shared/components/ui/Tabs';
import PlanesPacienteTab from '../../planes/components/PlanesPacienteTab';
import { formatearDiaYHora } from '../../../shared/utils/fechas';
import { useSession } from '../../auth/hooks/useSession';
import AntecedentesTab from '../components/AntecedentesTab';
import ConsultasTab from '../components/ConsultasTab';
import DatosGeneralesTab from '../components/DatosGeneralesTab';
import EncabezadoPaciente from '../components/EncabezadoPaciente';
import NuevaConsultaModal from '../components/NuevaConsultaModal';
import ProgresoTab from '../components/ProgresoTab';
import { useExpediente } from '../hooks/useExpediente';
import { useRegistrarConsulta } from '../hooks/useConsultas';
import { useDarDeBajaPaciente, usePaciente } from '../hooks/usePacientes';

const PESTANAS = [
  { id: 'datos', etiqueta: 'Datos generales' },
  { id: 'antecedentes', etiqueta: 'Antecedentes' },
  { id: 'consultas', etiqueta: 'Consultas y mediciones' },
  { id: 'planes', etiqueta: 'Planes' },
  { id: 'progreso', etiqueta: 'Progreso' },
];
const PESTANA_INICIAL = 'consultas';
const HTTP_NO_ENCONTRADO = 404;

export default function ExpedientePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { usuario } = useSession();
  const paciente = usePaciente(id);
  const expediente = useExpediente(id);
  const baja = useDarDeBajaPaciente();
  const registrarConsulta = useRegistrarConsulta(id);
  const [consultaAbierta, setConsultaAbierta] = useState(parametros.get('consulta') === '1');
  const pestana = parametros.get('tab') ?? PESTANA_INICIAL;
  const zona = usuario.consultorio.zonaHoraria;

  const cambiarPestana = (nueva) => setParametros({ tab: nueva }, { replace: true });
  const darDeBaja = (datos) =>
    baja.mutate(datos.id, { onSuccess: () => navigate('/nutriologo/pacientes') });

  if (paciente.isError) {
    const noExiste = paciente.error.status === HTTP_NO_ENCONTRADO;
    return (
      <div>
        <Alert className="mb-4">
          {noExiste ? 'No encontramos a este paciente.' : paciente.error.message}
        </Alert>
        <Link to="/nutriologo/pacientes" className="font-semibold text-primario">
          Volver a pacientes
        </Link>
      </div>
    );
  }
  if (paciente.isPending) {
    return (
      <Card>
        <Esqueleto filas={3} />
      </Card>
    );
  }

  const citaInicio = parametros.get('citaInicio');
  const subtituloConsulta = citaInicio
    ? `${paciente.data.nombreCompleto} · Cita del ${formatearDiaYHora(citaInicio, zona)}`
    : paciente.data.nombreCompleto;

  const guardarConsulta = (datos) =>
    registrarConsulta.mutate(datos, {
      onSuccess: () => {
        setConsultaAbierta(false);
        setParametros({ tab: 'consultas' }, { replace: true });
      },
    });

  return (
    <div>
      <EncabezadoPaciente
        paciente={paciente.data}
        expediente={expediente.data}
        onEditar={() => cambiarPestana('datos')}
        onNuevaConsulta={() => setConsultaAbierta(true)}
      />
      <Tabs pestanas={PESTANAS} activa={pestana} onCambiar={cambiarPestana} />
      {pestana === 'datos' && (
        <DatosGeneralesTab
          paciente={paciente.data}
          onDarDeBaja={darDeBaja}
          dandoDeBaja={baja.isPending}
        />
      )}
      {pestana === 'antecedentes' && <AntecedentesTab pacienteId={id} />}
      {pestana === 'consultas' && (
        <ConsultasTab
          pacienteId={id}
          zonaHoraria={zona}
          nombrePaciente={paciente.data.nombre}
          puedeInvitar={paciente.data.activo}
        />
      )}
      {pestana === 'planes' && (
        <PlanesPacienteTab pacienteId={id} puedeCrear={paciente.data.activo} />
      )}
      {pestana === 'progreso' && (
        <ProgresoTab
          pacienteId={id}
          nombrePaciente={paciente.data.nombre}
          zonaHoraria={zona}
          puedeInvitar={paciente.data.activo}
        />
      )}
      {consultaAbierta && (
        <NuevaConsultaModal
          subtitulo={subtituloConsulta}
          citaId={parametros.get('citaId') ? Number(parametros.get('citaId')) : undefined}
          onGuardar={guardarConsulta}
          onCerrar={() => setConsultaAbierta(false)}
          cargando={registrarConsulta.isPending}
          errorServidor={registrarConsulta.error?.message}
        />
      )}
    </div>
  );
}
