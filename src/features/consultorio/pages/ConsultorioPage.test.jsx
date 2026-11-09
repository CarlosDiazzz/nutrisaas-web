import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '../../auth/context/SessionContext';
import { consultorioService } from '../services/consultorioService';

import ConsultorioPage from './ConsultorioPage';

vi.mock('../services/consultorioService', () => ({
  consultorioService: {
    obtener: vi.fn(),
    obtenerHorarios: vi.fn(),
    obtenerPerfilProfesional: vi.fn(),
    actualizar: vi.fn(),
    actualizarPerfilProfesional: vi.fn(),
    reemplazarHorarios: vi.fn(),
  },
}));

const SESION = {
  usuario: { id: 1, nombreCompleto: 'Laura Méndez', consultorio: { id: 1, nombre: 'NutriSalud' } },
  actualizarUsuario: vi.fn(),
};

function Ubicacion() {
  const { search } = useLocation();
  return <p data-testid="busqueda">{search}</p>;
}

function renderizar(ruta = '/nutriologo/consultorio') {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SessionContext.Provider value={SESION}>
        <MemoryRouter initialEntries={[ruta]}>
          <ConsultorioPage />
          <Ubicacion />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

describe('ConsultorioPage', () => {
  beforeEach(() => {
    consultorioService.obtener.mockResolvedValue({
      nombre: 'NutriSalud',
      telefono: '9511002030',
      direccion: 'Calle Macedonio Alcalá 100',
      zonaHoraria: 'America/Mexico_City',
    });
    consultorioService.obtenerHorarios.mockResolvedValue([]);
    consultorioService.obtenerPerfilProfesional.mockResolvedValue({
      nombre: 'Laura',
      primerApellido: 'Méndez',
    });
  });

  it('abre en «Datos del consultorio» y ofrece la pestaña «Suscripción»', async () => {
    renderizar();

    expect(screen.getByRole('tab', { name: 'Datos del consultorio' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Suscripción' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(await screen.findByLabelText('Nombre del consultorio')).toHaveValue('NutriSalud');
  });

  it('con ?tab=suscripcion (el enlace de los correos) abre la suscripción', async () => {
    renderizar('/nutriologo/consultorio?tab=suscripcion');

    expect(screen.getByRole('tab', { name: 'Suscripción' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(await screen.findByRole('heading', { name: 'Plan Profesional' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Nombre del consultorio')).not.toBeInTheDocument();
  });

  it('cambiar de pestaña actualiza la dirección y se puede volver a los datos', async () => {
    renderizar();

    await userEvent.click(screen.getByRole('tab', { name: 'Suscripción' }));
    expect(screen.getByTestId('busqueda')).toHaveTextContent('?tab=suscripcion');
    expect(await screen.findByRole('region', { name: '¿Cómo pagar?' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Datos del consultorio' }));
    expect(await screen.findByLabelText('Nombre del consultorio')).toBeInTheDocument();
  });

  it('una pestaña desconocida cae en «Datos del consultorio»', async () => {
    renderizar('/nutriologo/consultorio?tab=otra');

    expect(screen.getByRole('tab', { name: 'Datos del consultorio' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await screen.findByLabelText('Nombre del consultorio');
  });
});
