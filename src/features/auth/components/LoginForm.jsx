import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import { loginSchema } from '../schemas/loginSchema';

/**
 * Formulario de inicio de sesión (presentacional).
 * @param {object} props
 * @param {(datos: {correo: string, contrasena: string}) => void} props.onSubmit
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorMensaje] Error del servidor ya redactado para el usuario.
 */
export default function LoginForm({ onSubmit, cargando = false, errorMensaje }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Input
        etiqueta="Correo electrónico"
        type="email"
        autoComplete="username"
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Input
        etiqueta="Contraseña"
        type="password"
        autoComplete="current-password"
        error={errors.contrasena?.message}
        {...register('contrasena')}
      />
      {errorMensaje && (
        <p role="alert" className="text-sm text-red-600">
          {errorMensaje}
        </p>
      )}
      <Button type="submit" cargando={cargando}>
        Iniciar sesión
      </Button>
    </form>
  );
}
