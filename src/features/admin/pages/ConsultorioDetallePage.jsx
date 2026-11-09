import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { useToast } from '../../../shared/components/ui/Toast';
import { formatearDiaIso } from '../../../shared/suscripcion/situaciones';
import CambiarPlanModal from '../components/CambiarPlanModal';
import HistorialDePeriodos from '../components/HistorialDePeriodos';
import RegistrarPagoModal from '../components/RegistrarPagoModal';
import SuspenderModal from '../components/SuspenderModal';
import TarjetaConsultorioAdmin from '../components/TarjetaConsultorioAdmin';
import TarjetaSuscripcionAdmin from '../components/TarjetaSuscripcionAdmin';
import { useConsultorio, usePeriodos, usePlanes, useReactivar } from '../hooks/useAdmin';
import { useTituloAdmin } from '../hooks/useTituloAdmin';

/** Detalle de un consultorio: suscripción, historial de periodos y datos del consultorio, con las acciones del administrador. */
export default function ConsultorioDetallePage() {
  const { id } = useParams();
  const consultorio = useConsultorio(id);
  const periodos = usePeriodos(id);
  const planes = usePlanes();
  const reactivar = useReactivar(id);
  const toast = useToast();
  const [modal, setModal] = useState(null);
  useTituloAdmin(consultorio.data?.nombre ?? 'Consultorio');

  const volver = (
    <Link
      to="/admin/consultorios"
      className="mb-4 inline-flex items-center gap-1.5 text-texto-suave hover:text-primario"
    >
      <ArrowLeft size={15} aria-hidden="true" />
      Consultorios
    </Link>
  );

  if (consultorio.isError) {
    return (
      <div>
        {volver}
        <Alert>{consultorio.error.message}</Alert>
      </div>
    );
  }
  if (consultorio.isPending) return <Esqueleto filas={6} />;

  const detalle = consultorio.data;
  const activos = (planes.data ?? []).filter((plan) => plan.activo);
  const cerrar = () => setModal(null);

  const pagoRegistrado = (periodo) => {
    cerrar();
    toast.mostrar(
      `Pago registrado: el periodo va del ${formatearDiaIso(periodo.inicio)} al ${formatearDiaIso(periodo.vence)}.`,
    );
  };
  const planCambiado = () => {
    cerrar();
    toast.mostrar('El plan se cambió.');
  };
  const suspendido = () => {
    cerrar();
    toast.mostrar('Consultorio suspendido.');
  };
  const reactivarConsultorio = () =>
    reactivar.mutate(undefined, { onSuccess: () => toast.mostrar('Consultorio reactivado.') });

  return (
    <div>
      {volver}
      {reactivar.isError && <Alert className="mb-4">{reactivar.error.message}</Alert>}
      <div className="flex items-start gap-[18px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[18px]">
          <TarjetaSuscripcionAdmin
            consultorio={detalle}
            onRegistrarPago={() => setModal('pago')}
            onCambiarPlan={() => setModal('plan')}
            onSuspender={() => setModal('suspender')}
            onReactivar={reactivarConsultorio}
            reactivando={reactivar.isPending}
          />
          <HistorialDePeriodos periodos={periodos.data} cargando={periodos.isPending} />
        </div>
        <TarjetaConsultorioAdmin consultorio={detalle} />
      </div>
      {modal === 'pago' && activos.length > 0 && (
        <RegistrarPagoModal
          consultorio={detalle}
          planes={activos}
          onRegistrado={pagoRegistrado}
          onCerrar={cerrar}
        />
      )}
      {modal === 'plan' && (
        <CambiarPlanModal
          consultorio={detalle}
          planes={activos}
          onCambiado={planCambiado}
          onCerrar={cerrar}
        />
      )}
      {modal === 'suspender' && (
        <SuspenderModal consultorio={detalle} onSuspendido={suspendido} onCerrar={cerrar} />
      )}
    </div>
  );
}
