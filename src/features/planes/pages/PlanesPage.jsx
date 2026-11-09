import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import Paginacion from '../../../shared/components/ui/Paginacion';
import Tabs from '../../../shared/components/ui/Tabs';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { formatearFechaCorta } from '../../../shared/utils/fechas';
import { useSession } from '../../auth/hooks/useSession';
import NuevoPlanModal from '../components/NuevoPlanModal';
import PlanesDePacientesTabla from '../components/PlanesDePacientesTabla';
import PlantillasTabla from '../components/PlantillasTabla';
import UsarConPacienteModal from '../components/UsarConPacienteModal';
import {
  useCrearPlantilla,
  useDuplicarPlan,
  useEliminarPlan,
  usePlanesListado,
} from '../hooks/usePlanes';

const PESTANAS = [
  { id: 'plantillas', etiqueta: 'Plantillas' },
  { id: 'pacientes', etiqueta: 'Planes de pacientes' },
];
const RETRASO_BUSQUEDA_MS = 300;
const TAMANO_PAGINA = 20;
const TAMANO_RECIENTES = 5;

/** «Planes de alimentación»: plantillas del consultorio y planes de todos los pacientes. */
export default function PlanesPage() {
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { usuario } = useSession();
  const zona = usuario.consultorio.zonaHoraria;
  const pestana = parametros.get('tab') === 'pacientes' ? 'pacientes' : 'plantillas';
  const [texto, setTexto] = useState('');
  const [pagina, setPagina] = useState(1);
  const [nuevaPlantilla, setNuevaPlantilla] = useState(false);
  const [usando, setUsando] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [aviso, setAviso] = useState(null);
  const q = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);

  const listado = usePlanesListado({
    tipo: pestana === 'plantillas' ? 'PLANTILLA' : 'PACIENTE',
    q,
    page: pagina - 1,
    size: TAMANO_PAGINA,
  });
  const recientes = usePlanesListado({ tipo: 'PACIENTE', q: '', page: 0, size: TAMANO_RECIENTES });
  const crearPlantilla = useCrearPlantilla();
  const duplicar = useDuplicarPlan();
  const eliminar = useEliminarPlan();

  const cambiarPestana = (nueva) => {
    setParametros({ tab: nueva }, { replace: true });
    setTexto('');
    setPagina(1);
    setAviso(null);
  };
  const abrirEditor = (plan) =>
    navigate(
      plan.pacienteId
        ? `/nutriologo/pacientes/${plan.pacienteId}/planes/${plan.id}`
        : `/nutriologo/planes/${plan.id}`,
    );

  const crear = (nombre) =>
    crearPlantilla.mutate(nombre.nombre, {
      onSuccess: (plantilla) => navigate(`/nutriologo/planes/${plantilla.id}`),
    });
  const usar = ({ pacienteId, nombre }) =>
    duplicar.mutate(
      { id: usando.id, pacienteId, nombre },
      { onSuccess: (plan) => navigate(`/nutriologo/pacientes/${pacienteId}/planes/${plan.id}`) },
    );
  const duplicarPlantilla = (plantilla) =>
    duplicar.mutate(
      { id: plantilla.id, comoPlantilla: true },
      { onSuccess: (copia) => setAviso(`Se creó «${copia.nombre}».`) },
    );
  const confirmarEliminar = () =>
    eliminar.mutate(porEliminar.id, { onSettled: () => setPorEliminar(null) });

  const error = listado.error ?? duplicar.error ?? eliminar.error;
  const total = listado.data?.totalElementos ?? 0;

  return (
    <div>
      <Tabs pestanas={PESTANAS} activa={pestana} onCambiar={cambiarPestana} />
      <div className="mb-3.5 flex gap-3">
        <label className="relative block flex-1">
          <span className="sr-only">
            {pestana === 'plantillas' ? 'Buscar plantilla' : 'Buscar plan'}
          </span>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto-placeholder"
          />
          <input
            type="search"
            placeholder={pestana === 'plantillas' ? 'Buscar plantilla' : 'Buscar plan por nombre'}
            value={texto}
            onChange={(evento) => {
              setTexto(evento.target.value);
              setPagina(1);
            }}
            className="h-[42px] w-full rounded-[9px] border border-borde-input bg-superficie pl-9 pr-3 text-[14px] outline-none focus:border-primario focus:ring-2 focus:ring-primario/25"
          />
        </label>
        {pestana === 'plantillas' && (
          <BotonEscritura icono={Plus} onClick={() => setNuevaPlantilla(true)}>
            Nueva plantilla
          </BotonEscritura>
        )}
      </div>
      {error && <Alert className="mb-3">{error.message}</Alert>}
      {aviso && (
        <Alert variante="exito" className="mb-3">
          {aviso}
        </Alert>
      )}
      <Card className="mb-4 !p-0">
        {pestana === 'plantillas' ? (
          <PlantillasTabla
            plantillas={listado.data?.contenido ?? []}
            cargando={listado.isPending}
            formatearFecha={(fecha) => formatearFechaCorta(fecha, zona)}
            onUsar={setUsando}
            onDuplicar={duplicarPlantilla}
            onEditar={abrirEditor}
            onEliminar={setPorEliminar}
          />
        ) : (
          <PlanesDePacientesTabla
            planes={listado.data?.contenido ?? []}
            cargando={listado.isPending}
            onAbrir={abrirEditor}
          />
        )}
        {total > TAMANO_PAGINA && (
          <div className="px-4 py-3">
            <Paginacion
              pagina={pagina}
              tamano={TAMANO_PAGINA}
              total={total}
              nombrePlural={pestana === 'plantillas' ? 'plantillas' : 'planes'}
              cantidadEnPagina={listado.data.contenido.length}
              onCambiar={setPagina}
            />
          </div>
        )}
      </Card>
      {pestana === 'plantillas' && (
        <Card titulo="Planes recientes de pacientes">
          <PlanesDePacientesTabla
            planes={recientes.data?.contenido ?? []}
            cargando={recientes.isPending}
            onAbrir={abrirEditor}
          />
        </Card>
      )}
      {nuevaPlantilla && (
        <NuevoPlanModal
          titulo="Nueva plantilla"
          subtitulo="Empieza con 2,000 kcal; ajusta la energía, la distribución y el menú en el editor."
          etiqueta="Nombre de la plantilla *"
          textoConfirmar="Crear plantilla"
          onCrear={crear}
          onCerrar={() => {
            crearPlantilla.reset();
            setNuevaPlantilla(false);
          }}
          cargando={crearPlantilla.isPending}
          errorServidor={crearPlantilla.error?.message}
        />
      )}
      {usando && (
        <UsarConPacienteModal
          plantilla={usando.nombre}
          onCrear={usar}
          onCerrar={() => {
            duplicar.reset();
            setUsando(null);
          }}
          cargando={duplicar.isPending}
          errorServidor={duplicar.error?.message}
        />
      )}
      {porEliminar && (
        <ConfirmDialog
          titulo="Eliminar plantilla"
          mensaje={`«${porEliminar.nombre}» se eliminará para todo el consultorio. Los planes que ya se crearon con ella no cambian.`}
          textoConfirmar="Eliminar"
          cargando={eliminar.isPending}
          onConfirmar={confirmarEliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}
    </div>
  );
}
