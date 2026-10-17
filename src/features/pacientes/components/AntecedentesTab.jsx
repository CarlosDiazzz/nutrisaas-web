import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import {
  useActualizarExpediente,
  useAgregarAlergia,
  useAlergias,
  useExpediente,
  useNivelesActividad,
  useQuitarAlergia,
} from '../hooks/useExpediente';
import { vacioANulo } from '../utils/textos';

import AgregarAlergiaModal from './AgregarAlergiaModal';
import AlergiasCard from './AlergiasCard';
import AntecedentesForm from './AntecedentesForm';

/**
 * Pestaña "Antecedentes": formulario clínico y tarjeta de alergias e intolerancias.
 * @param {object} props
 * @param {number|string} props.pacienteId
 */
export default function AntecedentesTab({ pacienteId }) {
  const expediente = useExpediente(pacienteId);
  const niveles = useNivelesActividad();
  const alergias = useAlergias(pacienteId);
  const actualizar = useActualizarExpediente(pacienteId);
  const agregar = useAgregarAlergia(pacienteId);
  const quitar = useQuitarAlergia(pacienteId);
  const [agregando, setAgregando] = useState(false);

  const guardar = (datos) =>
    actualizar.mutate({
      antecedentesHeredofamiliares: vacioANulo(datos.antecedentesHeredofamiliares),
      antecedentesPatologicos: vacioANulo(datos.antecedentesPatologicos),
      medicamentos: vacioANulo(datos.medicamentos),
      habitosAlimentarios: vacioANulo(datos.habitosAlimentarios),
      nivelActividad: vacioANulo(datos.nivelActividad),
      objetivo: vacioANulo(datos.objetivo),
    });

  const agregarAlergia = (datos) =>
    agregar.mutate(
      {
        sustancia: datos.sustancia,
        tipo: datos.tipo,
        observaciones: vacioANulo(datos.observaciones),
      },
      { onSuccess: () => setAgregando(false) },
    );

  if (expediente.isError) return <Alert>{expediente.error.message}</Alert>;

  return (
    <>
      {actualizar.isSuccess && (
        <Alert variante="exito" className="mb-4">
          Los antecedentes se guardaron correctamente.
        </Alert>
      )}
      {actualizar.isError && <Alert className="mb-4">{actualizar.error.message}</Alert>}
      <div className="flex items-start gap-[18px]">
        {expediente.isPending || niveles.isPending ? (
          <div className="flex-1 rounded-[12px] border border-borde bg-superficie px-5 py-[18px]">
            <Esqueleto filas={6} />
          </div>
        ) : (
          <AntecedentesForm
            expediente={expediente.data}
            niveles={niveles.data}
            onGuardar={guardar}
            guardando={actualizar.isPending}
          />
        )}
        <AlergiasCard
          alergias={alergias.data ?? []}
          cargando={alergias.isPending}
          onQuitar={(alergia) => quitar.mutate(alergia.id)}
          onAgregar={() => {
            agregar.reset();
            setAgregando(true);
          }}
        />
      </div>
      {agregando && (
        <AgregarAlergiaModal
          onAgregar={agregarAlergia}
          onCerrar={() => setAgregando(false)}
          cargando={agregar.isPending}
          errorServidor={agregar.error?.message}
        />
      )}
    </>
  );
}
