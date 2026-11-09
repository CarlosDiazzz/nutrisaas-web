import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionProvider } from '../context/SessionContext';
import { authService } from '../services/authService';

import LoginPage from './LoginPage';

vi.mock('../services/authService', () => ({
  authService: {
    recuperarSesion: vi.fn(),
    cerrarSesion: vi.fn(),
    login: vi.fn(),
    registrar: vi.fn(),
  },
}));

function iniciarSesionComo(rol) {
  authService.login.mockResolvedValue({
    tokenAcceso: 't',
    usuario: { id: 1, rol, nombreCompleto: 'Alguien' },
  });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
    >
      <SessionProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<p>Panel de la plataforma</p>} />
            <Route path="/nutriologo" element={<p>Inicio del consultorio</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </QueryClientProvider>,
  );
  return (async () => {
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'alguien@nutrisaas.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'una-contrasena-larga');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  })();
}

describe('LoginPage según el rol', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    authService.recuperarSesion.mockRejectedValue(new Error('sin sesión'));
  });

  it('un administrador entra a su panel', async () => {
    await iniciarSesionComo('ADMIN');

    expect(await screen.findByText('Panel de la plataforma')).toBeInTheDocument();
  });

  it('un nutriólogo entra al inicio de su consultorio', async () => {
    await iniciarSesionComo('NUTRIOLOGO');

    expect(await screen.findByText('Inicio del consultorio')).toBeInTheDocument();
  });
});
