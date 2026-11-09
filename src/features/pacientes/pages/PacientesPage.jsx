import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import Paginacion from '../../../shared/components/ui/Paginacion';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { useSession } from '../../auth/hooks/useSession';
import NuevoPacienteModal from '../components/NuevoPacienteModal';
import PacientesTabla from '../components/PacientesTabla';
import { useDarDeBajaPaciente, usePacientes } from '../hooks/usePacientes';

const RETRASO_BUSQUEDA_MS = 300;
const TAMANO_PAGINA = 10;

export default function PacientesPage() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const { usuario } = useSession();
  const [texto, setTexto] = useState(parametros.get('q') ?? '');
  const [estado, setEstado] = useState('ACTIVOS');
  const [pagina, setPagina] = useState(1);
  const [creando, setCreando] = useState(parametros.get('nuevo') === '1');
  const [aDarDeBaja, setADarDeBaja] = useState(null);
  const q = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);
  const baja = useDarDeBajaPaciente();

  // La búsqueda de la barra superior navega aquí con ?q=; al cambiar, se reinicia el filtro.
  const busquedaDeLaBarra = parametros.get('q') ?? '';
  const [busquedaPrevia, setBusquedaPrevia] = useState(busquedaDeLaBarra);
  if (busquedaPrevia !== busquedaDeLaBarra) {
    setBusquedaPrevia(busquedaDeLaBarra);
    setTexto(busquedaDeLaBarra);
    setPagina(1);
  }

  const pacientes = usePacientes({ q, estado, page: pagina - 1, size: TAMANO_PAGINA });
  const dadosDeBaja = estado === 'BAJA';
  const zona = usuario.consultorio.zonaHoraria;

  const confirmarBaja = () => baja.mutate(aDarDeBaja.id, { onSuccess: () => setADarDeBaja(null) });

  return (
    <div>
      <div className="mb-4 flex gap-3">
        <div className="flex h-[40px] flex-1 items-center gap-2 rounded-[9px] border border-borde-input bg-superficie px-3 text-texto-placeholder">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(evento) => {
              setTexto(evento.target.value);
              setPagina(1);
            }}
            placeholder="Buscar por nombre o apellidos"
            aria-label="Buscar por nombre o apellidos"
            className="w-full bg-transparent text-[14px] text-texto outline-none placeholder:text-texto-placeholder"
          />
        </div>
        <select
          aria-label="Filtrar por estado"
          value={estado}
          onChange={(evento) => {
            setEstado(evento.target.value);
            setPagina(1);
          }}
          className="h-[38px] cursor-pointer rounded-[9px] border border-borde bg-superficie px-3 text-[14px] font-semibold"
        >
          <option value="ACTIVOS">Solo activos</option>
          <option value="BAJA">Dados de baja</option>
        </select>
        <BotonEscritura icono={Plus} onClick={() => setCreando(true)}>
          Nuevo paciente
        </BotonEscritura>
      </div>
      {pacientes.isError && <Alert className="mb-4">{pacientes.error.message}</Alert>}
      <Card className="!p-0">
        <PacientesTabla
          pacientes={pacientes.data?.contenido ?? []}
          zonaHoraria={zona}
          cargando={pacientes.isPending}
          dadosDeBaja={dadosDeBaja}
          onVer={(id) => navigate(`/nutriologo/pacientes/${id}`)}
          onEditar={(id) => navigate(`/nutriologo/pacientes/${id}?tab=datos`)}
          onDarDeBaja={setADarDeBaja}
        />
        {pacientes.data && (
          <Paginacion
            pagina={pagina}
            tamano={TAMANO_PAGINA}
            total={pacientes.data.totalElementos}
            nombrePlural="pacientes"
            cantidadEnPagina={pacientes.data.contenido.length}
            onCambiar={setPagina}
            className="px-4 py-3"
          />
        )}
      </Card>
      {creando && (
        <NuevoPacienteModal
          onCerrar={() => setCreando(false)}
          onCreado={(paciente) => navigate(`/nutriologo/pacientes/${paciente.id}?tab=antecedentes`)}
        />
      )}
      {aDarDeBaja && (
        <ConfirmDialog
          titulo="Dar de baja al paciente"
          mensaje={`${aDarDeBaja.nombreCompleto} dejará de aparecer entre los pacientes activos. Su historial clínico se conserva.`}
          textoConfirmar="Dar de baja"
          cargando={baja.isPending}
          onConfirmar={confirmarBaja}
          onCancelar={() => setADarDeBaja(null)}
        />
      )}
    </div>
  );
}
