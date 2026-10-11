import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import { limpiarTelefono } from '../../../shared/utils/telefono';
import { useCrearPaciente } from '../hooks/usePacientes';
import { vacioANulo } from '../utils/textos';

import PacienteForm from './PacienteForm';

const ID_FORMULARIO = 'formulario-nuevo-paciente';

export const aSolicitudDePaciente = (datos) => ({
  nombre: datos.nombre,
  primerApellido: datos.primerApellido,
  segundoApellido: vacioANulo(datos.segundoApellido),
  fechaNacimiento: datos.fechaNacimiento,
  sexo: datos.sexo,
  telefono: vacioANulo(limpiarTelefono(datos.telefono)),
  emailContacto: vacioANulo(datos.emailContacto),
});

/**
 * Ventana de alta de paciente.
 * @param {object} props
 * @param {(paciente: object) => void} props.onCreado Recibe el paciente creado.
 * @param {() => void} props.onCerrar
 */
export default function NuevoPacienteModal({ onCreado, onCerrar }) {
  const crear = useCrearPaciente();

  const guardar = (datos) =>
    crear.mutate(
      { ...aSolicitudDePaciente(datos), consentimiento: datos.consentimiento },
      { onSuccess: onCreado },
    );

  return (
    <Modal
      titulo="Nuevo paciente"
      subtitulo="Los campos marcados con * son obligatorios."
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={crear.isPending}>
            Guardar paciente
          </Button>
        </>
      }
    >
      <PacienteForm
        idFormulario={ID_FORMULARIO}
        conConsentimiento
        errorServidor={crear.error?.message}
        onSubmit={guardar}
      />
    </Modal>
  );
}
