import { useNavigate } from 'react-router-dom';

import Card from '../../../shared/components/ui/Card';
import LoginForm from '../components/LoginForm';
import { useLogin } from '../hooks/useLogin';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();

  // TODO HU-06: redirigir según el rol (nutriólogo o administrador).
  const manejarEnvio = (credenciales) =>
    login.mutate(credenciales, { onSuccess: () => navigate('/nutriologo') });

  return (
    <Card titulo="Iniciar sesión" className="w-full max-w-sm">
      <LoginForm
        onSubmit={manejarEnvio}
        cargando={login.isPending}
        errorMensaje={login.error?.message}
      />
    </Card>
  );
}
