import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../../../api/httpClient';
import { SessionProvider } from '../context/SessionContext';
import { authService } from '../services/authService';

import LoginPage from './LoginPage';
import RegistroPage from './RegistroPage';

vi.mock('../services/authService', () => ({
  authService: {
    recuperarSesion: vi.fn(),
    cerrarSesion: vi.fn(),
    login: vi.fn(),
    registrar: vi.fn(),
  },
}));

function renderizar(pagina) {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
    >
      <SessionProvider>
        <MemoryRouter>{pagina}</MemoryRouter>
      </SessionProvider>
    </QueryClientProvider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    authService.recuperarSesion.mockRejectedValue(new Error('sin sesión'));
  });

  it('muestra el mensaje genérico del servidor cuando las credenciales son incorrectas', async () => {
    authService.login.mockRejectedValue(
      new ApiError({ status: 401, mensaje: 'Correo o contraseña incorrectos.' }),
    );
    renderizar(<LoginPage />);

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'laura@nutrisalud.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta-123');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');
  });

  it('no llama al servidor si el formulario está vacío', async () => {
    renderizar(<LoginPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByText('El correo es obligatorio')).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });
});

describe('RegistroPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    authService.recuperarSesion.mockRejectedValue(new Error('sin sesión'));
  });

  async function llenarFormulario(contrasena = 'una-contrasena-larga') {
    await userEvent.type(screen.getByLabelText('Nombre del consultorio'), 'NutriSalud');
    await userEvent.type(screen.getByLabelText('Nombre(s)'), 'Laura');
    await userEvent.type(screen.getByLabelText('Primer apellido'), 'Méndez');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'nutriologa@nutrisalud.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), contrasena);
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  }

  it('muestra bajo el campo de correo que ya existe una cuenta cuando el servidor responde 409', async () => {
    authService.registrar.mockRejectedValue(
      new ApiError({ status: 409, mensaje: 'Ya existe una cuenta con este correo.' }),
    );
    renderizar(<RegistroPage />);

    await llenarFormulario();

    expect(await screen.findByText('Ya existe una cuenta con este correo.')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid', 'true');
  });

  it('pide al menos 10 caracteres de contraseña antes de llamar al servidor', async () => {
    renderizar(<RegistroPage />);

    await llenarFormulario('corta');

    expect(
      await screen.findByText('La contraseña debe tener al menos 10 caracteres'),
    ).toBeInTheDocument();
    expect(authService.registrar).not.toHaveBeenCalled();
  });

  it('envía los datos del formulario con el segundo apellido vacío', async () => {
    authService.registrar.mockResolvedValue({ tokenAcceso: 't', usuario: { id: 1 } });
    renderizar(<RegistroPage />);

    await llenarFormulario();

    expect(authService.registrar).toHaveBeenCalledOnce();
    expect(authService.registrar.mock.calls[0][0]).toMatchObject({
      consultorio: 'NutriSalud',
      nombre: 'Laura',
      primerApellido: 'Méndez',
      correo: 'nutriologa@nutrisalud.mx',
    });
  });
});
