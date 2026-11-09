import { Link } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import { RUTA_SUSCRIPCION } from '../../../shared/suscripcion/situaciones';
import { limpiarTelefono } from '../../../shared/utils/telefono';
import { useCrearPaciente } from '../hooks/usePacientes';
import { vacioANulo } from '../utils/textos';

import PacienteForm from './PacienteForm';

const ID_FORMULARIO = 'formulario-nuevo-paciente';
const CODIGO_LIMITE_PACIENTES = 'LIMITE_PACIENTES';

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
  const limiteAlcanzado = crear.error?.codigo === CODIGO_LIMITE_PACIENTES;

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
      {limiteAlcanzado && (
        <Alert className="mb-3">
          {crear.error.message}{' '}
          <Link to={RUTA_SUSCRIPCION} className="font-bold underline">
            Ver mi suscripción
          </Link>
        </Alert>
      )}
      <PacienteForm
        idFormulario={ID_FORMULARIO}
        conConsentimiento
        errorServidor={limiteAlcanzado ? undefined : crear.error?.message}
        onSubmit={guardar}
      />
    </Modal>
  );
}
