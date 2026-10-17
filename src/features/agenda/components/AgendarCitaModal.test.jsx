import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { agendaService } from '../services/agendaService';

import AgendarCitaModal from './AgendarCitaModal';

vi.mock('../services/agendaService', () => ({
  agendaService: { buscarPacientes: vi.fn() },
}));

// 16:00Z = 10:00 en la Ciudad de México.
const INICIO = '2027-02-16T16:00:00.000Z';
const FIN = '2027-02-16T16:45:00.000Z';

function renderizar(props = {}) {
  const alAgendar = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AgendarCitaModal
        inicio={INICIO}
        fin={FIN}
        zonaHoraria="America/Mexico_City"
        onAgendar={alAgendar}
        onCerrar={() => {}}
        {...props}
      />
    </QueryClientProvider>,
  );
  return alAgendar;
}

describe('AgendarCitaModal', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    agendaService.buscarPacientes.mockResolvedValue([{ id: 15, nombreCompleto: 'Ana López Ruiz' }]);
  });

  it('muestra el día de la franja elegida y sus horas en la zona del consultorio', () => {
    renderizar();

    expect(screen.getByText('Martes 16 de febrero de 2027')).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha *')).toHaveValue('2027-02-16');
    expect(screen.getByLabelText('Hora de inicio *')).toHaveValue('10:00');
    expect(screen.getByLabelText('Hora de fin *')).toHaveValue('10:45');
  });

  it('pide elegir un paciente antes de agendar', async () => {
    const alAgendar = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }));

    expect(await screen.findByText('Elige un paciente')).toBeInTheDocument();
    expect(alAgendar).not.toHaveBeenCalled();
  });

  it('busca al paciente por nombre y envía los horarios convertidos a UTC', async () => {
    const alAgendar = renderizar();

    await userEvent.type(screen.getByRole('combobox', { name: 'Paciente *' }), 'Ana');
    await userEvent.click(await screen.findByRole('button', { name: 'Ana López Ruiz' }));
    await userEvent.clear(screen.getByLabelText('Hora de fin *'));
    await userEvent.type(screen.getByLabelText('Hora de fin *'), '11:00');
    await userEvent.type(screen.getByLabelText('Motivo'), 'Seguimiento');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }));

    expect(alAgendar).toHaveBeenCalledWith({
      pacienteId: 15,
      inicio: '2027-02-16T16:00:00.000Z',
      fin: '2027-02-16T17:00:00.000Z',
      motivo: 'Seguimiento',
    });
  });

  it('permite elegir otra fecha y la usa al convertir los horarios a UTC', async () => {
    const alAgendar = renderizar();
    await userEvent.type(screen.getByRole('combobox', { name: 'Paciente *' }), 'Ana');
    await userEvent.click(await screen.findByRole('button', { name: 'Ana López Ruiz' }));

    await userEvent.clear(screen.getByLabelText('Fecha *'));
    await userEvent.type(screen.getByLabelText('Fecha *'), '2027-03-01');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }));

    expect(alAgendar).toHaveBeenCalledWith(
      expect.objectContaining({
        inicio: '2027-03-01T16:00:00.000Z',
        fin: '2027-03-01T16:45:00.000Z',
      }),
    );
  });

  it('exige la fecha', async () => {
    const alAgendar = renderizar();
    await userEvent.type(screen.getByRole('combobox', { name: 'Paciente *' }), 'Ana');
    await userEvent.click(await screen.findByRole('button', { name: 'Ana López Ruiz' }));

    await userEvent.clear(screen.getByLabelText('Fecha *'));
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }));

    expect(await screen.findByText('La fecha es obligatoria')).toBeInTheDocument();
    expect(alAgendar).not.toHaveBeenCalled();
  });

  it('rechaza una hora de fin que no es posterior a la de inicio', async () => {
    const alAgendar = renderizar();
    await userEvent.type(screen.getByRole('combobox', { name: 'Paciente *' }), 'Ana');
    await userEvent.click(await screen.findByRole('button', { name: 'Ana López Ruiz' }));

    await userEvent.clear(screen.getByLabelText('Hora de fin *'));
    await userEvent.type(screen.getByLabelText('Hora de fin *'), '09:30');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar' }));

    expect(
      await screen.findByText('La hora de fin debe ser posterior a la de inicio'),
    ).toBeInTheDocument();
    expect(alAgendar).not.toHaveBeenCalled();
  });

  it('muestra dentro del modal el error del servidor (empalme)', () => {
    renderizar({
      errorServidor:
        'El horario se empalma con la cita de Daniel Ramírez Vega (10:00 – 10:45). Elige otro horario.',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'El horario se empalma con la cita de Daniel Ramírez Vega',
    );
  });
});
