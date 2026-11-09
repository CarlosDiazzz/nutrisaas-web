import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { invitacionSchema } from '../schemas/invitacionSchema';

const ID_FORMULARIO = 'formulario-invitacion';
const HTTP_CONFLICTO = 409;

/**
 * Ventana "Invitar a la aplicación móvil".
 * @param {object} props
 * @param {string} props.nombre Nombre de pila del paciente.
 * @param {string} [props.correoInicial] Correo propuesto (el de contacto o el de la invitación vigente).
 * @param {boolean} [props.esDeContacto] Si el correo propuesto viene del correo de contacto.
 * @param {(email: string) => void} props.onEnviar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {Error & { status?: number }} [props.error] Error del servidor; un 409 se muestra bajo el campo.
 */
export default function InvitarAppModal({
  nombre,
  correoInicial = '',
  esDeContacto = false,
  onEnviar,
  onCerrar,
  cargando,
  error,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(invitacionSchema),
    defaultValues: { email: correoInicial },
  });
  const esConflicto = error?.status === HTTP_CONFLICTO;

  return (
    <Modal
      titulo="Invitar a la aplicación móvil"
      subtitulo={`${nombre} recibirá un correo con un código para activar su cuenta.`}
      ancho={520}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={cargando}>
            Enviar invitación
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={handleSubmit(({ email }) => onEnviar(email))} noValidate>
        {error && !esConflicto && <Alert className="mb-4">{error.message}</Alert>}
        <Input
          etiqueta="Correo de acceso"
          type="email"
          autoComplete="off"
          error={errors.email?.message ?? (esConflicto ? error.message : undefined)}
          ayuda={esDeContacto ? 'Tomado del correo de contacto; puede cambiarse.' : undefined}
          {...register('email')}
        />
        <Alert variante="exito">
          El código vence en 7 días. Si reenvías la invitación, el código anterior deja de
          funcionar.
        </Alert>
      </form>
    </Modal>
  );
}
