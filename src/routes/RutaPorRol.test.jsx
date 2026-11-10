import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { SessionContext } from '../features/auth/context/SessionContext';

import ProtectedRoute from './ProtectedRoute';
import RedireccionInicial from './RedireccionInicial';
import RutaPorRol from './RutaPorRol';
import RutaPublica from './RutaPublica';
import { rutaInicialDelRol } from './rutaInicial';

const sesion = (rol) => ({
  estaCargando: false,
  estaAutenticado: rol !== null,
  usuario: rol ? { id: 1, rol, nombreCompleto: 'Alguien' } : null,
});

/** Las mismas guardas del router real: sesión, rol y la raíz según el rol. */
function renderizar(rol, ruta) {
  const router = createMemoryRouter(
    [
      {
        element: <RutaPublica />,
        children: [{ path: '/login', element: <p>Pantalla de login</p> }],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <RutaPorRol roles={['NUTRIOLOGO']} />,
            children: [
              { path: '/nutriologo', element: <p>Inicio del consultorio</p> },
              { path: '/nutriologo/pacientes', element: <p>Pacientes del consultorio</p> },
            ],
          },
          {
            element: <RutaPorRol roles={['ADMIN']} />,
            children: [
              { path: '/admin', element: <p>Panel de la plataforma</p> },
              { path: '/admin/consultorios', element: <p>Consultorios de la plataforma</p> },
            ],
          },
          { path: '/', element: <RedireccionInicial /> },
        ],
      },
    ],
    { initialEntries: [ruta] },
  );
  render(
    <SessionContext.Provider value={sesion(rol)}>
      <RouterProvider router={router} />
    </SessionContext.Provider>,
  );
  return router;
}

describe('rutaInicialDelRol', () => {
  it('el administrador va a su panel y los demás al consultorio', () => {
    expect(rutaInicialDelRol({ rol: 'ADMIN' })).toBe('/admin');
    expect(rutaInicialDelRol({ rol: 'NUTRIOLOGO' })).toBe('/nutriologo');
    expect(rutaInicialDelRol(null)).toBe('/nutriologo');
  });
});

describe('RutaPorRol', () => {
  it('un administrador entra a /admin y a sus subrutas', () => {
    renderizar('ADMIN', '/admin');
    expect(screen.getByText('Panel de la plataforma')).toBeInTheDocument();
  });

  it('un administrador en una subruta de /admin se queda ahí', () => {
    renderizar('ADMIN', '/admin/consultorios');
    expect(screen.getByText('Consultorios de la plataforma')).toBeInTheDocument();
  });

  it('un nutriólogo que entra a /admin ve un 404, no un error ni el panel', () => {
    renderizar('NUTRIOLOGO', '/admin');

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.queryByText('Panel de la plataforma')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute(
      'href',
      '/nutriologo',
    );
  });

  it('un nutriólogo tampoco entra a las subrutas de /admin', () => {
    renderizar('NUTRIOLOGO', '/admin/consultorios');

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });

  it('un nutriólogo entra a sus pantallas', () => {
    renderizar('NUTRIOLOGO', '/nutriologo/pacientes');
    expect(screen.getByText('Pacientes del consultorio')).toBeInTheDocument();
  });

  it('un administrador que escribe una pantalla del consultorio vuelve a su panel', () => {
    const router = renderizar('ADMIN', '/nutriologo/pacientes');

    expect(screen.getByText('Panel de la plataforma')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('sin sesión, /admin y /nutriologo mandan al login', () => {
    const router = renderizar(null, '/admin');

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
  });
});

describe('inicio según el rol', () => {
  it('la raíz lleva al administrador a /admin y al nutriólogo a /nutriologo', () => {
    expect(renderizar('ADMIN', '/').state.location.pathname).toBe('/admin');
    expect(renderizar('NUTRIOLOGO', '/').state.location.pathname).toBe('/nutriologo');
  });

  it('con sesión, el login redirige a la pantalla de cada rol', () => {
    expect(renderizar('ADMIN', '/login').state.location.pathname).toBe('/admin');
    expect(renderizar('NUTRIOLOGO', '/login').state.location.pathname).toBe('/nutriologo');
  });
});
