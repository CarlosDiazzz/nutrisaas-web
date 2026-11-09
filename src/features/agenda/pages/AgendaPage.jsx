import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import { aFechaIso } from '../../../shared/utils/fechas';
import { useSoloLectura } from '../../../shared/suscripcion/useSoloLectura';
import { useSession } from '../../auth/hooks/useSession';
import AgendaCalendario from '../components/AgendaCalendario';
import AgendaToolbar from '../components/AgendaToolbar';
import AgendarCitaModal from '../components/AgendarCitaModal';
import DetalleCitaModal from '../components/DetalleCitaModal';
import LeyendaEstados from '../components/LeyendaEstados';
import ReprogramarCitaModal from '../components/ReprogramarCitaModal';
import {
  useCambiarEstadoCita,
  useCitas,
  useCrearCita,
  useHorariosAtencion,
  useNutriologos,
  useReprogramarCita,
} from '../hooks/useAgenda';
import { diasOcultos, finPorDefecto } from '../utils/eventos';

const MS_POR_HORA = 3_600_000;
const SIN_CITAS = [];

/** Primera hora completa siguiente a `ahora`, para el botón "Nueva cita" del inicio. */
const proximaHoraCompleta = () =>
  new Date(Math.ceil(Date.now() / MS_POR_HORA) * MS_POR_HORA).toISOString();

export default function AgendaPage() {
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const { usuario } = useSession();
  const zona = usuario.consultorio.zonaHoraria;
  const calendario = useRef(null);
  const [rango, setRango] = useState({
    desde: null,
    hasta: null,
    titulo: '',
    vista: 'timeGridWeek',
  });
  const [nutriologoId, setNutriologoId] = useState(usuario.id);
  const { soloLectura } = useSoloLectura();
  const [nuevaCita, setNuevaCita] = useState(() => {
    if (parametros.get('nueva') !== '1') return null;
    const inicio = proximaHoraCompleta();
    return { inicio, fin: finPorDefecto(inicio) };
  });
  const [citaAbierta, setCitaAbierta] = useState(null);
  const [reprogramando, setReprogramando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [errorAlMover, setErrorAlMover] = useState(null);
  const [conFinDeSemana, setConFinDeSemana] = useState(false);

  // FullCalendar avisa el rango en cada render; solo se guarda si de verdad cambió.
  const guardarRango = useCallback(
    (nuevo) =>
      setRango((actual) =>
        actual.desde === nuevo.desde &&
        actual.hasta === nuevo.hasta &&
        actual.titulo === nuevo.titulo &&
        actual.vista === nuevo.vista
          ? actual
          : nuevo,
      ),
    [],
  );

  // "?nueva=1" solo abre el modal una vez: se quita de la URL para que recargar no lo vuelva a abrir.
  useEffect(() => {
    if (parametros.get('nueva')) {
      setParametros(
        (actuales) => {
          const siguientes = new URLSearchParams(actuales);
          siguientes.delete('nueva');
          return siguientes;
        },
        { replace: true },
      );
    }
  }, [parametros, setParametros]);

  const citas = useCitas({ desde: rango.desde, hasta: rango.hasta, nutriologoId });
  const nutriologos = useNutriologos();
  const horarios = useHorariosAtencion();
  const crear = useCrearCita();
  const reprogramar = useReprogramarCita();
  const { mutate: reprogramarCita } = reprogramar;
  const cambiarEstado = useCambiarEstadoCita();

  const api = () => calendario.current.getApi();
  const nombreDelNutriologo = (id) =>
    nutriologos.data?.find((nutriologo) => nutriologo.id === id)?.nombreCompleto;

  const agendar = (datos) =>
    crear.mutate(
      { ...datos, nutriologoId },
      {
        onSuccess: () => {
          setNuevaCita(null);
          // Se muestra la semana de la cita recién creada, aunque sea otro día.
          api().gotoDate(new Date(datos.inicio));
        },
      },
    );

  const ocultos = useMemo(
    () => diasOcultos(horarios.data, conFinDeSemana),
    [horarios.data, conFinDeSemana],
  );

  const moverCita = useCallback(
    ({ cita, inicio, fin, revertir }) => {
      setErrorAlMover(null);
      reprogramarCita(
        { id: cita.id, inicio, fin },
        {
          onError: (error) => {
            revertir();
            setErrorAlMover(error.message);
          },
        },
      );
    },
    [reprogramarCita],
  );

  const abrirNuevaCita = useCallback(
    (horario) => {
      // Con la suscripción vencida no se agendan citas (el banner explica por qué).
      if (soloLectura) return;
      crear.reset();
      setNuevaCita(horario);
    },
    [crear, soloLectura],
  );

  const abrirDetalle = useCallback(
    (cita) => {
      cambiarEstado.reset();
      setCitaAbierta(cita);
    },
    [cambiarEstado],
  );

  const cambiarEstadoDeLaCita = (estado) =>
    cambiarEstado.mutate(
      { id: citaAbierta.id, estado },
      {
        onSuccess: () => {
          setCitaAbierta(null);
          setCancelando(false);
        },
      },
    );

  const iniciarConsulta = () => {
    const { pacienteId, id, inicio } = citaAbierta;
    navigate(
      `/nutriologo/pacientes/${pacienteId}?tab=consultas&consulta=1&citaId=${id}&citaInicio=${encodeURIComponent(inicio)}`,
    );
  };

  const cerrarDetalle = () => {
    cambiarEstado.reset();
    setCitaAbierta(null);
  };

  return (
    <div>
      <AgendaToolbar
        titulo={rango.titulo}
        vista={rango.vista}
        nutriologos={nutriologos.data ?? []}
        nutriologoId={nutriologoId}
        onAnterior={() => api().prev()}
        onHoy={() => api().today()}
        onSiguiente={() => api().next()}
        onCambiarVista={(vista) => api().changeView(vista)}
        onCambiarNutriologo={setNutriologoId}
        conFinDeSemana={conFinDeSemana}
        onCambiarFinDeSemana={setConFinDeSemana}
      />
      {errorAlMover && <Alert className="mb-3">{errorAlMover}</Alert>}
      {citas.isError && <Alert className="mb-3">{citas.error.message}</Alert>}
      <AgendaCalendario
        referencia={calendario}
        citas={citas.data ?? SIN_CITAS}
        zonaHoraria={zona}
        fechaInicial={parametros.get('fecha') ?? undefined}
        diasOcultos={ocultos}
        onRangoCambiado={guardarRango}
        onHorarioLibre={abrirNuevaCita}
        onCitaSeleccionada={abrirDetalle}
        onCitaMovida={moverCita}
      />
      <LeyendaEstados />

      {nuevaCita && (
        <AgendarCitaModal
          inicio={nuevaCita.inicio}
          fin={nuevaCita.fin}
          zonaHoraria={zona}
          onAgendar={agendar}
          onCerrar={() => setNuevaCita(null)}
          cargando={crear.isPending}
          errorServidor={crear.error?.message}
        />
      )}
      {citaAbierta && !reprogramando && !cancelando && (
        <DetalleCitaModal
          cita={citaAbierta}
          nutriologo={nombreDelNutriologo(citaAbierta.nutriologoId)}
          zonaHoraria={zona}
          procesando={cambiarEstado.isPending}
          error={cambiarEstado.error?.message}
          onIniciarConsulta={iniciarConsulta}
          onReprogramar={() => {
            reprogramar.reset();
            setReprogramando(true);
          }}
          onConfirmar={() => cambiarEstadoDeLaCita('CONFIRMADA')}
          onNoAsistio={() => cambiarEstadoDeLaCita('NO_ASISTIO')}
          onCancelar={() => setCancelando(true)}
          onCerrar={cerrarDetalle}
        />
      )}
      {citaAbierta && reprogramando && (
        <ReprogramarCitaModal
          cita={citaAbierta}
          zonaHoraria={zona}
          cargando={reprogramar.isPending}
          errorServidor={reprogramar.error?.message}
          onCerrar={() => setReprogramando(false)}
          onReprogramar={(horario) =>
            reprogramar.mutate(
              { id: citaAbierta.id, ...horario },
              {
                onSuccess: () => {
                  setReprogramando(false);
                  setCitaAbierta(null);
                },
              },
            )
          }
        />
      )}
      {citaAbierta && cancelando && (
        <ConfirmDialog
          titulo="Cancelar cita"
          mensaje={`Se cancelará la cita de ${citaAbierta.pacienteNombre} del ${aFechaIso(citaAbierta.inicio, zona)}. El horario quedará libre.`}
          textoConfirmar="Cancelar cita"
          cargando={cambiarEstado.isPending}
          onConfirmar={() => cambiarEstadoDeLaCita('CANCELADA')}
          onCancelar={() => setCancelando(false)}
        />
      )}
    </div>
  );
}
