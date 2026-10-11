import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import { LARGO_MINIMO_CONTRASENA, registroSchema } from '../schemas/registroSchema';

/**
 * Formulario de registro de consultorio (presentacional).
 * @param {object} props
 * @param {(datos: object) => void} props.onSubmit
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorCorreo] Error del servidor para el campo correo (cuenta ya existente).
 * @param {string} [props.errorGeneral] Cualquier otro error del servidor.
 */
export default function RegistroForm({ onSubmit, cargando = false, errorCorreo, errorGeneral }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registroSchema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {errorGeneral && <Alert className="mb-4">{errorGeneral}</Alert>}
      <Input
        etiqueta="Nombre del consultorio"
        autoComplete="organization"
        error={errors.consultorio?.message}
        {...register('consultorio')}
      />
      <Input
        etiqueta="Nombre(s)"
        autoComplete="given-name"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <div className="grid grid-cols-2 gap-x-3.5">
        <Input
          etiqueta="Primer apellido"
          autoComplete="family-name"
          error={errors.primerApellido?.message}
          {...register('primerApellido')}
        />
        <Input
          etiqueta="Segundo apellido"
          placeholder="Torres (opcional)"
          error={errors.segundoApellido?.message}
          {...register('segundoApellido')}
        />
      </div>
      <Input
        etiqueta="Correo electrónico"
        type="email"
        autoComplete="username"
        error={errors.correo?.message ?? errorCorreo}
        {...register('correo')}
      />
      <Input
        etiqueta="Contraseña"
        type="password"
        autoComplete="new-password"
        ayuda={`Mínimo ${LARGO_MINIMO_CONTRASENA} caracteres.`}
        error={errors.contrasena?.message}
        {...register('contrasena')}
      />
      <Button type="submit" bloque grande cargando={cargando} className="mt-[11px]">
        Crear cuenta
      </Button>
    </form>
  );
}
