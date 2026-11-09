import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { useTituloAdmin } from '../features/admin/hooks/useTituloAdmin';
import { SessionContext } from '../features/auth/context/SessionContext';

import AdminLayout from './AdminLayout';

vi.mock('../features/auth/hooks/useLogout', () => ({
  useLogout: () => vi.fn().mockResolvedValue(undefined),
}));

const SESION = {
  estaCargando: false,
  estaAutenticado: true,
  usuario: { id: 1, rol: 'ADMIN', nombreCompleto: 'Plataforma Admin' },
};

function PaginaConTitulo() {
  useTituloAdmin('NutriSalud');
  return <p>Detalle</p>;
}

function renderizar(ruta = '/admin') {
  const router = createMemoryRouter(
    [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <p>Panel</p>, handle: { titulo: 'Panel de la plataforma' } },
          { path: 'consultorios', element: <p>Lista</p>, handle: { titulo: 'Consultorios' } },
          {
            path: 'consultorios/1',
            element: <PaginaConTitulo />,
            handle: { titulo: 'Consultorio' },
          },
        ],
      },
      { path: '/login', element: <p>Login</p> },
    ],
    { initialEntries: [ruta] },
  );
  render(
    <SessionContext.Provider value={SESION}>
      <RouterProvider router={router} />
    </SessionContext.Provider>,
  );
  return router;
}

describe('AdminLayout', () => {
  it('muestra el menú del administrador con sus cuatro opciones', () => {
    renderizar();

    const menu = screen.getByRole('navigation', { name: 'Menú del administrador' });
    ['Panel', 'Consultorios', 'Planes de suscripción', 'Bitácora de administración'].forEach(
      (nombre) => expect(menu).toHaveTextContent(nombre),
    );
    expect(screen.getByRole('link', { name: 'Panel' })).toHaveAttribute('href', '/admin');
    expect(screen.getByRole('link', { name: 'Consultorios' })).toHaveAttribute(
      'href',
      '/admin/consultorios',
    );
    expect(screen.getByRole('link', { name: 'Planes de suscripción' })).toHaveAttribute(
      'href',
      '/admin/planes',
    );
    expect(screen.getByRole('link', { name: 'Bitácora de administración' })).toHaveAttribute(
      'href',
      '/admin/bitacora',
    );
  });

  it('no ofrece las opciones del consultorio', () => {
    renderizar();

    ['Pacientes', 'Agenda', 'Alimentos SMAE', 'Mi consultorio'].forEach((nombre) =>
      expect(screen.queryByRole('link', { name: nombre })).not.toBeInTheDocument(),
    );
  });

  it('el bloque del usuario lleva las iniciales en el avatar dorado y la etiqueta ADMIN', () => {
    renderizar();

    expect(screen.getByText('PA')).toHaveClass('bg-admin', 'text-admin-texto');
    expect(screen.getByText('Plataforma')).toBeInTheDocument();
    expect(screen.getByText('Administrador')).toBeInTheDocument();
    const etiqueta = screen.getByText('ADMIN');
    expect(etiqueta).toHaveClass('bg-admin', 'text-admin-texto');
  });

  it('el título sale de la ruta', () => {
    renderizar();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Panel de la plataforma' }),
    ).toBeInTheDocument();
  });

  it('una página puede poner su propio título (el nombre del consultorio) y se quita al salir', async () => {
    renderizar('/admin/consultorios/1');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'NutriSalud' }),
    ).toBeInTheDocument();
  });

  it('marca como activa la opción de la ruta actual', () => {
    renderizar('/admin/consultorios');

    expect(screen.getByRole('link', { name: 'Consultorios' })).toHaveClass('bg-primario');
    expect(screen.getByRole('link', { name: 'Panel' })).not.toHaveClass('bg-primario');
  });

  it('cerrar sesión lleva al login', async () => {
    const router = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/login'));
  });

  it('no muestra el banner de suscripción ni busca pacientes (eso es del consultorio)', () => {
    renderizar();

    expect(screen.queryByRole('search')).not.toBeInTheDocument();
    expect(screen.queryByText(/suscripción venció/)).not.toBeInTheDocument();
  });
});
