import { ArrowLeft, Download } from 'lucide-react';
import { useMemo, useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { aFechaIso } from '../../../shared/utils/fechas';
import {
  useActivarPlan,
  useDescargarPdf,
  useDistribucion,
  useGruposSmae,
  useMenu,
  usePlanesDelPaciente,
  useTiemposComida,
} from '../hooks/usePlanes';
import { guardarArchivo } from '../utils/descarga';
import {
  armarVistaPrevia,
  describirEnergia,
  fechaLarga,
  NOTA_INTERCAMBIO,
} from '../utils/vistaPrevia';

import ActivarPlanModal from './ActivarPlanModal';
import HojaPlan from './HojaPlan';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

const dmy = (fechaIso) => fechaIso.split('-').reverse().join('/');

/**
 * Paso 4: vista previa en HTML con la estructura del PDF, descarga del PDF y activación del plan.
 * @param {object} props
 * @param {object} props.plan
 * @param {string} props.pacienteNombre Nombre del paciente; vacío en una plantilla.
 * @param {{nombreCompleto: string, consultorio: {nombre: string, zonaHoraria: string}}} props.usuario
 * @param {() => void} props.onAtras
 */
export default function VistaPreviaPaso({ plan, pacienteNombre, usuario, onAtras }) {
  const zona = usuario.consultorio.zonaHoraria;
  const distribucion = useDistribucion(plan.id);
  const menu = useMenu(plan.id);
  const grupos = useGruposSmae();
  const tiempos = useTiemposComida();
  const planesDelPaciente = usePlanesDelPaciente(plan.pacienteId);
  const activar = useActivarPlan(plan.id);
  const pdf = useDescargarPdf(plan.id);
  const [activando, setActivando] = useState(false);
  // El instante en que se abrió el paso: de ahí salen «hoy» y «mañana» (el valor no cambia entre renders).
  const [ahora] = useState(() => new Date());

  const manana = aFechaIso(new Date(ahora.getTime() + MS_POR_DIA), zona);
  const contenido = useMemo(
    () =>
      distribucion.data && menu.data && grupos.data && tiempos.data
        ? armarVistaPrevia({
            distribucion: distribucion.data,
            menu: menu.data,
            grupos: grupos.data,
            tiempos: tiempos.data,
          })
        : null,
    [distribucion.data, menu.data, grupos.data, tiempos.data],
  );

  const descargar = () =>
    pdf.mutate(undefined, { onSuccess: ({ blob, nombre }) => guardarArchivo(blob, nombre) });
  const planesQueRigen = (planesDelPaciente.data ?? []).filter(
    (otro) => otro.id !== plan.id && otro.vigenteDesde,
  );
  const puedeActivar = plan.pacienteId !== null && plan.editable;
  const error = distribucion.error ?? menu.error ?? grupos.error ?? tiempos.error;

  if (error) return <Alert>{error.message}</Alert>;
  if (!contenido) {
    return (
      <Card>
        <Esqueleto filas={6} />
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <Button variante="secundario" icono={ArrowLeft} onClick={onAtras}>
          Atrás
        </Button>
        <div className="flex gap-2.5">
          {puedeActivar && (
            <Button variante="secundario" onClick={() => setActivando(true)}>
              Activar plan desde {dmy(manana)}
            </Button>
          )}
          <Button icono={Download} cargando={pdf.isPending} onClick={descargar}>
            Descargar PDF
          </Button>
        </div>
      </div>
      {pdf.isError && <Alert className="mb-3">{pdf.error.message}</Alert>}
      {plan.vigenteDesde && (
        <Alert variante="exito" className="mb-3">
          El plan está activo desde el {dmy(plan.vigenteDesde)}
          {plan.vigenteHasta ? ` hasta el ${dmy(plan.vigenteHasta)}` : ''}. Para cambiarlo,
          duplícalo.
        </Alert>
      )}
      <HojaPlan
        consultorio={usuario.consultorio.nombre}
        nutriologo={usuario.nombreCompleto}
        fecha={fechaLarga(ahora, zona)}
        paciente={pacienteNombre || undefined}
        nombrePlan={plan.nombre}
        energia={describirEnergia(plan)}
        contenido={contenido}
        nota={NOTA_INTERCAMBIO}
      />
      {activando && (
        <ActivarPlanModal
          fechaInicial={manana}
          planesQueRigen={planesQueRigen}
          onActivar={(desde) => activar.mutate(desde, { onSuccess: () => setActivando(false) })}
          onCerrar={() => {
            activar.reset();
            setActivando(false);
          }}
          cargando={activar.isPending}
          errorServidor={activar.error?.message}
        />
      )}
    </div>
  );
}
