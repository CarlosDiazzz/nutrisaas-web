import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionProvider } from '../features/auth/context/SessionContext';
import { authService } from '../features/auth/services/authService';

import ProtectedRoute from './ProtectedRoute';

vi.mock('../features/auth/services/authService', () => ({
  authService: { recuperarSesion: vi.fn(), cerrarSesion: vi.fn() },
}));

const SESION = { tokenAcceso: 'token', usuario: { id: 1, nombreCompleto: 'Laura Méndez' } };

function renderizar() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <SessionProvider>
        <MemoryRouter initialEntries={['/nutriologo']}>
          <Routes>
            <Route path="/login" element={<p>Pantalla de login</p>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/nutriologo" element={<p>Contenido protegido</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </QueryClientProvider>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => vi.resetAllMocks());

  it('muestra un indicador mientras intenta recuperar la sesión', () => {
    authService.recuperarSesion.mockReturnValue(new Promise(() => {}));

    renderizar();

    expect(screen.getByRole('status')).toHaveTextContent('Recuperando tu sesión…');
    expect(screen.queryByText('Contenido protegido')).not.toBeInTheDocument();
  });

  it('muestra el contenido cuando la cookie de renovación recupera la sesión', async () => {
    authService.recuperarSesion.mockResolvedValue(SESION);

    renderizar();

    expect(await screen.findByText('Contenido protegido')).toBeInTheDocument();
  });

  it('envía a /login cuando no hay sesión que recuperar', async () => {
    authService.recuperarSesion.mockRejectedValue(new Error('sin sesión'));

    renderizar();

    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument();
  });
});
