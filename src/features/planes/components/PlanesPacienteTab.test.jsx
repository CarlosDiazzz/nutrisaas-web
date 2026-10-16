import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planesService } from '../services/planesService';

import PlanesPacienteTab from './PlanesPacienteTab';

vi.mock('../services/planesService', () => ({
  planesService: { listarDelPaciente: vi.fn(), crear: vi.fn() },
}));

const PLAN = {
  id: 7,
  nombre: 'Plan febrero 2027',
  estado: 'BORRADOR',
  estadoEtiqueta: 'Borrador',
  estadoVariante: 'neutro',
  kcalObjetivo: 1600,
  vigenteDesde: null,
  vigenteHasta: null,
};
const VIGENTE = {
  ...PLAN,
  id: 6,
  nombre: 'Plan enero 2027',
  estadoEtiqueta: 'Vigente',
  estadoVariante: 'ok',
  vigenteDesde: '2027-01-04',
  vigenteHasta: null,
};

function renderizar(puedeCrear = true) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={['/nutriologo/pacientes/12']}>
        <Routes>
          <Route
            path="/nutriologo/pacientes/:id"
            element={<PlanesPacienteTab pacienteId="12" puedeCrear={puedeCrear} />}
          />
          <Route path="/nutriologo/pacientes/:id/planes/:planId" element={<p>Editor del plan</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PlanesPacienteTab', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.listarDelPaciente.mockResolvedValue([VIGENTE, PLAN]);
  });

  it('lista los planes con vigencia, energía y estado', async () => {
    renderizar();

    expect(await screen.findByText('Plan enero 2027')).toBeInTheDocument();
    expect(screen.getByText('Desde 04/01/2027')).toBeInTheDocument();
    expect(screen.getAllByText('1,600 kcal')).toHaveLength(2);
    expect(screen.getByText('Vigente')).toBeInTheDocument();
    expect(screen.getByText('Borrador')).toBeInTheDocument();
  });

  it('muestra el texto vacío cuando no hay planes', async () => {
    planesService.listarDelPaciente.mockResolvedValue([]);
    renderizar();

    expect(
      await screen.findByText('Este paciente aún no tiene planes de alimentación'),
    ).toBeInTheDocument();
  });

  it('«Nuevo plan» crea el borrador y abre el editor', async () => {
    planesService.crear.mockResolvedValue(PLAN);
    const usuario = renderizar();
    await screen.findByText('Plan enero 2027');

    await usuario.click(screen.getByRole('button', { name: 'Nuevo plan' }));
    await usuario.type(screen.getByLabelText('Nombre del plan *'), 'Plan marzo 2027');
    await usuario.click(screen.getByRole('button', { name: 'Crear plan' }));

    expect(await screen.findByText('Editor del plan')).toBeInTheDocument();
    expect(planesService.crear).toHaveBeenCalledWith('12', { nombre: 'Plan marzo 2027' });
  });

  it('muestra el 422 cuando el paciente no tiene mediciones', async () => {
    planesService.crear.mockRejectedValue(
      new Error('El paciente no tiene mediciones registradas.'),
    );
    const usuario = renderizar();
    await screen.findByText('Plan enero 2027');

    await usuario.click(screen.getByRole('button', { name: 'Nuevo plan' }));
    await usuario.type(screen.getByLabelText('Nombre del plan *'), 'Plan');
    await usuario.click(screen.getByRole('button', { name: 'Crear plan' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'El paciente no tiene mediciones registradas.',
      ),
    );
  });

  it('un paciente dado de baja no permite crear planes', async () => {
    renderizar(false);

    expect(await screen.findByRole('button', { name: 'Nuevo plan' })).toBeDisabled();
  });

  it('abrir un plan lleva al editor', async () => {
    const usuario = renderizar();

    await usuario.click(await screen.findByRole('button', { name: 'Abrir Plan febrero 2027' }));

    expect(await screen.findByText('Editor del plan')).toBeInTheDocument();
  });
});
