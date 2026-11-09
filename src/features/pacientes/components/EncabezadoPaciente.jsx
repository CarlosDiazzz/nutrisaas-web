import { Plus } from 'lucide-react';

import Avatar from '../../../shared/components/ui/Avatar';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import { nombreDelSexo } from '../utils/textos';

const AVATAR_PX = 54;

/**
 * Tarjeta superior del expediente: avatar, resumen del paciente y acciones.
 * @param {object} props
 * @param {object} props.paciente
 * @param {object} [props.expediente] Aporta el nivel de actividad y el objetivo.
 * @param {() => void} props.onEditar
 * @param {() => void} props.onNuevaConsulta
 */
export default function EncabezadoPaciente({ paciente, expediente, onEditar, onNuevaConsulta }) {
  const resumen = [
    `${paciente.edad} años`,
    nombreDelSexo(paciente.sexo),
    expediente?.nivelActividadDescripcion,
    expediente?.objetivo && `Objetivo: ${expediente.objetivo}`,
  ].filter(Boolean);

  return (
    <Card className="mb-4 flex items-center gap-4">
      <div className="text-[20px]">
        <Avatar nombre={paciente.nombreCompleto} tamano={AVATAR_PX} />
      </div>
      <div className="flex-1">
        <h2 className="text-[20px] font-bold">{paciente.nombreCompleto}</h2>
        <p className="text-texto-suave">{resumen.join(' · ')}</p>
      </div>
      <BotonEscritura variante="secundario" onClick={onEditar}>
        Editar datos
      </BotonEscritura>
      <BotonEscritura icono={Plus} onClick={onNuevaConsulta} disabled={!paciente.activo}>
        Nueva consulta
      </BotonEscritura>
    </Card>
  );
}
