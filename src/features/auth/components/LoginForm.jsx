import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {errorMensaje && <Alert className="mb-4">{errorMensaje}</Alert>}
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
      <Button type="submit" bloque grande cargando={cargando}>
        Iniciar sesión
      </Button>
    </form>
  );
}
