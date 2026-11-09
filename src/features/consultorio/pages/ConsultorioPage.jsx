import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import Tabs from '../../../shared/components/ui/Tabs';
import { limpiarTelefono } from '../../../shared/utils/telefono';
import AgregarBloqueModal from '../components/AgregarBloqueModal';
import DatosConsultorioForm from '../components/DatosConsultorioForm';
import HorarioAtencionCard from '../components/HorarioAtencionCard';
import SuscripcionTab from '../components/SuscripcionTab';
import {
  useConsultorio,
  useGuardarDatosConsultorio,
  useHorarios,
  usePerfilProfesional,
  useReemplazarHorarios,
} from '../hooks/useConsultorio';

const aBloqueDelServidor = ({ diaSemana, horaInicio, horaFin }) => ({
  diaSemana,
  horaInicio,
  horaFin,
});

const vacioANulo = (texto) => (texto ? texto : null);

const PESTANAS = [
  { id: 'datos', etiqueta: 'Datos del consultorio' },
  { id: 'suscripcion', etiqueta: 'Suscripción' },
];
const PESTANA_INICIAL = 'datos';

export default function ConsultorioPage() {
  const consultorio = useConsultorio();
  const perfil = usePerfilProfesional();
  const horarios = useHorarios();
  const guardar = useGuardarDatosConsultorio();
  const reemplazarHorarios = useReemplazarHorarios();
  const [agregando, setAgregando] = useState(false);
  const [parametros, setParametros] = useSearchParams();
  const pedida = parametros.get('tab');
  const pestana = PESTANAS.some(({ id }) => id === pedida) ? pedida : PESTANA_INICIAL;
  const cambiarPestana = (nueva) => setParametros({ tab: nueva }, { replace: true });

  const guardarDatos = (datos) =>
    guardar.mutate({
      perfilActual: perfil.data,
      consultorio: {
        nombre: datos.nombre,
        telefono: vacioANulo(limpiarTelefono(datos.telefono)),
        direccion: vacioANulo(datos.direccion),
        zonaHoraria: datos.zonaHoraria,
      },
      profesional: {
        cedulaProfesional: vacioANulo(datos.cedulaProfesional),
        especialidad: vacioANulo(datos.especialidad),
      },
    });

  const quitarBloque = (indice) =>
    reemplazarHorarios.mutate(
      horarios.data.filter((_, posicion) => posicion !== indice).map(aBloqueDelServidor),
    );

  const agregarBloque = (bloque) => {
    const nuevo = { ...bloque, diaSemana: Number(bloque.diaSemana) };
    reemplazarHorarios.mutate([...horarios.data.map(aBloqueDelServidor), nuevo], {
      onSuccess: () => setAgregando(false),
    });
  };

  const cargandoDatos = consultorio.isPending || perfil.isPending;
  const falloLaCarga = consultorio.isError || perfil.isError;

  return (
    <div>
      <Tabs pestanas={PESTANAS} activa={pestana} onCambiar={cambiarPestana} />
      {pestana === 'suscripcion' ? (
        <SuscripcionTab />
      ) : (
        <>
          {guardar.isSuccess && (
            <Alert variante="exito" className="mb-4">
              Los cambios se guardaron correctamente.
            </Alert>
          )}
          {guardar.isError && <Alert className="mb-4">{guardar.error.message}</Alert>}
          {falloLaCarga && (
            <Alert className="mb-4">No pudimos cargar los datos del consultorio.</Alert>
          )}
          <div className="flex gap-[18px]">
            {cargandoDatos ? (
              <div className="flex-1 rounded-[12px] border border-borde bg-superficie px-5 py-[18px]">
                <Esqueleto filas={6} />
              </div>
            ) : (
              !falloLaCarga && (
                <DatosConsultorioForm
                  consultorio={consultorio.data}
                  perfil={perfil.data}
                  onGuardar={guardarDatos}
                  guardando={guardar.isPending}
                />
              )
            )}
            <HorarioAtencionCard
              bloques={horarios.data ?? []}
              cargando={horarios.isPending}
              error={reemplazarHorarios.error?.message}
              onQuitar={quitarBloque}
              onAgregar={() => {
                reemplazarHorarios.reset();
                setAgregando(true);
              }}
            />
          </div>
          {agregando && (
            <AgregarBloqueModal onAgregar={agregarBloque} onCerrar={() => setAgregando(false)} />
          )}
        </>
      )}
    </div>
  );
}
