import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '../../auth/context/SessionContext';
import { inicioService } from '../services/inicioService';

import InicioPage from './InicioPage';

vi.mock('../services/inicioService', () => ({ inicioService: { obtenerResumen: vi.fn() } }));

const SESION = {
  usuario: {
    id: 1,
    nombre: 'Laura',
    nombreCompleto: 'Laura Méndez',
    consultorio: { id: 1, nombre: 'NutriSalud', zonaHoraria: 'America/Mexico_City' },
  },
};
const RESUMEN = {
  nombre: 'Laura',
  fecha: '2027-02-15',
  citasDeHoy: 4,
  pacientesActivos: 48,
  consultasEsteMes: 31,
  recordatoriosEnviadosHoy: 5,
  citas: [
    {
      id: 1,
      pacienteId: 7,
      pacienteNombre: 'Ana López Ruiz',
      inicio: '2027-02-15T15:00:00Z',
      fin: '2027-02-15T15:45:00Z',
      estado: 'ATENDIDA',
      motivo: 'Seguimiento',
    },
    {
      id: 2,
      pacienteId: 8,
      pacienteNombre: 'Jorge Santiago Cruz',
      inicio: '2027-02-15T16:00:00Z',
      fin: '2027-02-15T16:45:00Z',
      estado: 'CONFIRMADA',
      motivo: null,
    },
  ],
};

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SessionContext.Provider value={SESION}>
        <MemoryRouter>
          <InicioPage />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

describe('InicioPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    inicioService.obtenerResumen.mockResolvedValue(RESUMEN);
  });

  it('saluda por el nombre y muestra los cuatro indicadores', async () => {
    renderizar();

    expect(await screen.findByText('48')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /^(Buenos días|Buenas tardes|Buenas noches), Laura$/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Citas de hoy', { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText('31')).toBeInTheDocument();
    expect(screen.getByText('Recordatorios enviados hoy')).toBeInTheDocument();
  });

  it('lista las citas del día con hora local, estado y enlace al expediente', async () => {
    renderizar();

    expect(await screen.findByText('Ana López Ruiz')).toBeInTheDocument();
    expect(screen.getByText('09:00')).toBeInTheDocument();
    expect(screen.getByText('Atendida')).toBeInTheDocument();
    expect(screen.getByText('Confirmada')).toBeInTheDocument();
    const enlaces = screen.getAllByRole('link', { name: 'Ver expediente' });
    expect(enlaces[1]).toHaveAttribute('href', '/nutriologo/pacientes/8');
  });

  it('muestra un texto cuando no hay citas hoy', async () => {
    inicioService.obtenerResumen.mockResolvedValue({ ...RESUMEN, citasDeHoy: 0, citas: [] });
    renderizar();

    expect(await screen.findByText('No tienes citas para hoy')).toBeInTheDocument();
  });
});
