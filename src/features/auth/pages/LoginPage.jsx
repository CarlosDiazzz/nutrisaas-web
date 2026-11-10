import { Link, useNavigate } from 'react-router-dom';

import { rutaInicialDelRol } from '../../../routes/rutaInicial';
import Marca from '../../../shared/components/Marca';
import LoginForm from '../components/LoginForm';
import { useLogin } from '../hooks/useLogin';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();

  // Cada rol entra a lo suyo: el administrador a su panel y el personal del consultorio al inicio.
  const manejarEnvio = (credenciales) =>
    login.mutate(credenciales, {
      onSuccess: (respuesta) => navigate(rutaInicialDelRol(respuesta.usuario)),
    });

  return (
    <div className="grid min-h-screen place-items-center">
      <div className="w-[420px] max-w-full rounded-[12px] border border-borde bg-superficie px-9 py-[34px] shadow-[0_10px_30px_rgba(0,0,0,.08)]">
        <div className="flex justify-center">
          <Marca />
        </div>
        <h1 className="mb-1 mt-[22px] text-center text-[20px] font-bold">Iniciar sesión</h1>
        <p className="mb-[22px] text-center text-texto-suave">
          Accede a la gestión de tu consultorio
        </p>
        <LoginForm
          onSubmit={manejarEnvio}
          cargando={login.isPending}
          errorMensaje={login.error?.message}
        />
        <p className="mt-4 text-center text-texto-suave">
          ¿Aún no tienes cuenta?{' '}
          <Link to="/registro" className="font-bold text-primario">
            Registra tu consultorio
          </Link>
        </p>
      </div>
    </div>
  );
}
