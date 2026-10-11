import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import { pacienteCreacionSchema, pacienteEdicionSchema } from '../schemas/pacienteSchema';
import { SEXOS } from '../utils/textos';

const VALORES_VACIOS = {
  nombre: '',
  primerApellido: '',
  segundoApellido: '',
  fechaNacimiento: '',
  sexo: '',
  telefono: '',
  emailContacto: '',
  consentimiento: false,
};

/**
 * Formulario de datos del paciente. Sirve para el alta (con consentimiento) y para la edición.
 * Sus botones van fuera: se envía con `form={idFormulario}`.
 * @param {object} props
 * @param {string} props.idFormulario
 * @param {object} [props.valores] Valores iniciales (edición).
 * @param {boolean} [props.conConsentimiento] Muestra y exige la casilla de consentimiento (alta).
 * @param {string} [props.errorServidor]
 * @param {(datos: object) => void} props.onSubmit
 */
export default function PacienteForm({
  idFormulario,
  valores,
  conConsentimiento = false,
  errorServidor,
  onSubmit,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(conConsentimiento ? pacienteCreacionSchema : pacienteEdicionSchema),
    defaultValues: { ...VALORES_VACIOS, ...valores },
  });

  return (
    <form id={idFormulario} onSubmit={handleSubmit(onSubmit)} noValidate>
      {errorServidor && <Alert className="mb-4">{errorServidor}</Alert>}
      <Input etiqueta="Nombre(s) *" error={errors.nombre?.message} {...register('nombre')} />
      <div className="grid grid-cols-2 gap-x-3.5">
        <Input
          etiqueta="Primer apellido *"
          error={errors.primerApellido?.message}
          {...register('primerApellido')}
        />
        <Input
          etiqueta="Segundo apellido"
          error={errors.segundoApellido?.message}
          {...register('segundoApellido')}
        />
        <Input
          etiqueta="Fecha de nacimiento *"
          type="date"
          error={errors.fechaNacimiento?.message}
          {...register('fechaNacimiento')}
        />
        <Select etiqueta="Sexo *" error={errors.sexo?.message} {...register('sexo')}>
          <option value="">Elige…</option>
          {SEXOS.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </Select>
        <Input
          etiqueta="Teléfono"
          inputMode="tel"
          error={errors.telefono?.message}
          {...register('telefono')}
        />
        <Input
          etiqueta="Correo electrónico"
          type="email"
          error={errors.emailContacto?.message}
          {...register('emailContacto')}
        />
      </div>
      {conConsentimiento && (
        <Checkbox
          etiqueta="El paciente leyó el aviso de privacidad y otorgó su consentimiento para el tratamiento de sus datos de salud."
          error={errors.consentimiento?.message}
          {...register('consentimiento')}
        />
      )}
    </form>
  );
}
