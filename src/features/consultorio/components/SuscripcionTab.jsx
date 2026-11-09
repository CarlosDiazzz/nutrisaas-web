import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { useToast } from '../../../shared/components/ui/Toast';
import { usePlanesSuscripcion, useSuscripcion } from '../../../shared/suscripcion/useSuscripcion';

import ComoPagarCard from './ComoPagarCard';
import PlanCard from './PlanCard';
import SolicitarCambioModal from './SolicitarCambioModal';
import TarjetaSuscripcion from './TarjetaSuscripcion';

const MENSAJE_SOLICITUD_ENVIADA = 'Enviamos tu solicitud. El administrador te contactará.';

/** Pestaña «Suscripción» de Mi consultorio. Sigue disponible con la suscripción vencida. */
export default function SuscripcionTab() {
  const suscripcion = useSuscripcion();
  const planes = usePlanesSuscripcion();
  const toast = useToast();
  const [solicitando, setSolicitando] = useState(null);

  if (suscripcion.isError || planes.isError) {
    return <Alert>No pudimos cargar tu suscripción. Intenta de nuevo más tarde.</Alert>;
  }
  if (suscripcion.isPending || planes.isPending) {
    return (
      <div className="rounded-[12px] border border-borde bg-superficie px-5 py-[18px]">
        <Esqueleto filas={5} />
      </div>
    );
  }

  const enviada = () => {
    setSolicitando(null);
    toast.mostrar(MENSAJE_SOLICITUD_ENVIADA);
  };

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex items-start gap-[18px]">
        <TarjetaSuscripcion suscripcion={suscripcion.data} />
        <ComoPagarCard instrucciones={suscripcion.data.instruccionesPago} />
      </div>
      <div className="flex gap-[18px]">
        {planes.data.map((plan) => (
          <PlanCard key={plan.id} plan={plan} onSolicitar={setSolicitando} />
        ))}
      </div>
      {solicitando && (
        <SolicitarCambioModal
          plan={solicitando}
          onEnviada={enviada}
          onCerrar={() => setSolicitando(null)}
        />
      )}
    </div>
  );
}
