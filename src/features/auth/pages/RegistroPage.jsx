import { Link, useNavigate } from 'react-router-dom';

import Marca from '../../../shared/components/Marca';
import RegistroForm from '../components/RegistroForm';
import { useRegistro } from '../hooks/useRegistro';

const HTTP_CONFLICTO = 409;

export default function RegistroPage() {
  const navigate = useNavigate();
  const registro = useRegistro();

  const manejarEnvio = (datos) =>
    registro.mutate(datos, { onSuccess: () => navigate('/nutriologo') });

  const hayCorreoRepetido = registro.error?.status === HTTP_CONFLICTO;

  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 flex-col justify-center bg-[linear-gradient(160deg,var(--color-lateral),var(--color-primario))] p-[60px] text-white max-[900px]:hidden">
        <div className="mb-[22px]">
          <Marca tema="claro" tamano="grande" />
        </div>
        <h2 className="mb-3.5 mt-5 text-[32px] font-bold leading-tight">
          Tu consulta nutricional,
          <br />
          en un solo lugar.
        </h2>
        <p className="max-w-[420px] text-[16px] leading-relaxed text-[#cfe8db]">
          Agenda, expediente clínico, cálculos y planes de alimentación para tu consultorio.
        </p>
      </div>
      <div className="flex w-[560px] max-w-full flex-col justify-center bg-superficie px-14 py-12 max-[900px]:w-full">
        <h1 className="mb-1.5 text-[24px] font-bold">Crea la cuenta de tu consultorio</h1>
        <p className="mb-[22px] text-texto-suave">
          Prueba gratuita de 30 días. No requiere tarjeta.
        </p>
        <RegistroForm
          onSubmit={manejarEnvio}
          cargando={registro.isPending}
          errorCorreo={hayCorreoRepetido ? 'Ya existe una cuenta con este correo.' : undefined}
          errorGeneral={hayCorreoRepetido ? undefined : registro.error?.message}
        />
        <p className="mt-4 text-center text-texto-suave">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-bold text-primario">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
