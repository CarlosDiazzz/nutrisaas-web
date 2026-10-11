import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import { formatearTelefono } from '../../../shared/utils/telefono';
import { useActualizarPaciente } from '../hooks/usePacientes';

import { aSolicitudDePaciente } from './NuevoPacienteModal';
import PacienteForm from './PacienteForm';

const ID_FORMULARIO = 'formulario-datos-generales';

const aValores = (paciente) => ({
  nombre: paciente.nombre,
  primerApellido: paciente.primerApellido,
  segundoApellido: paciente.segundoApellido ?? '',
  fechaNacimiento: paciente.fechaNacimiento,
  sexo: paciente.sexo,
  telefono: formatearTelefono(paciente.telefono),
  emailContacto: paciente.emailContacto ?? '',
});

/**
 * Pestaña "Datos generales": mismo formulario del alta, dentro de una tarjeta.
 * @param {object} props
 * @param {object} props.paciente
 * @param {(paciente: object) => void} props.onDarDeBaja Se llama tras confirmar la baja.
 * @param {boolean} [props.dandoDeBaja]
 */
export default function DatosGeneralesTab({ paciente, onDarDeBaja, dandoDeBaja }) {
  const actualizar = useActualizarPaciente(paciente.id);
  const [confirmando, setConfirmando] = useState(false);

  return (
    <Card className="max-w-[640px]">
      {actualizar.isSuccess && (
        <Alert variante="exito" className="mb-4">
          Los cambios se guardaron correctamente.
        </Alert>
      )}
      <PacienteForm
        idFormulario={ID_FORMULARIO}
        valores={aValores(paciente)}
        errorServidor={actualizar.error?.message}
        onSubmit={(datos) => actualizar.mutate(aSolicitudDePaciente(datos))}
      />
      <div className="flex gap-2.5">
        <Button type="submit" form={ID_FORMULARIO} cargando={actualizar.isPending}>
          Guardar cambios
        </Button>
        {paciente.activo && (
          <Button variante="peligro" onClick={() => setConfirmando(true)}>
            Dar de baja
          </Button>
        )}
      </div>
      {confirmando && (
        <ConfirmDialog
          titulo="Dar de baja al paciente"
          mensaje={`${paciente.nombreCompleto} dejará de aparecer entre los pacientes activos. Su historial clínico se conserva.`}
          textoConfirmar="Dar de baja"
          cargando={dandoDeBaja}
          onConfirmar={() => onDarDeBaja(paciente)}
          onCancelar={() => setConfirmando(false)}
        />
      )}
    </Card>
  );
}
