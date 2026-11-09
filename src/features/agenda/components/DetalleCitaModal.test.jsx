import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import DetalleCitaModal from './DetalleCitaModal';

const CITA = {
  id: 42,
  pacienteId: 7,
  pacienteNombre: 'Jorge Santiago Cruz',
  nutriologoId: 1,
  inicio: '2027-02-15T16:00:00Z',
  fin: '2027-02-15T16:45:00Z',
  estado: 'CONFIRMADA',
  motivo: 'Primera consulta',
};

function renderizar(cita = CITA, acciones = {}) {
  const manejadores = {
    onIniciarConsulta: vi.fn(),
    onReprogramar: vi.fn(),
    onConfirmar: vi.fn(),
    onNoAsistio: vi.fn(),
    onCancelar: vi.fn(),
    onCerrar: vi.fn(),
    ...acciones,
  };
  // Los botones de acción consultan la suscripción (se desactivan con el consultorio vencido).
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <DetalleCitaModal
        cita={cita}
        nutriologo="Laura Méndez"
        zonaHoraria="America/Mexico_City"
        {...manejadores}
      />
    </QueryClientProvider>,
  );
  return manejadores;
}

describe('DetalleCitaModal', () => {
  it('muestra el paciente, el nutriólogo, el motivo, el estado y el horario en la zona del consultorio', () => {
    renderizar();

    expect(screen.getByText('Lunes 15 de febrero de 2027 · 10:00 – 10:45')).toBeInTheDocument();
    expect(screen.getByText('Confirmada')).toBeInTheDocument();
    expect(screen.getByLabelText('Paciente')).toHaveValue('Jorge Santiago Cruz');
    expect(screen.getByLabelText('Nutriólogo')).toHaveValue('Laura Méndez');
    expect(screen.getByLabelText('Motivo')).toHaveValue('Primera consulta');
  });

  it('en una cita confirmada ofrece iniciar, reprogramar, no asistió y cancelar (sin confirmar)', () => {
    renderizar();

    expect(screen.getByRole('button', { name: 'Iniciar consulta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reprogramar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No asistió' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar cita' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).not.toBeInTheDocument();
  });

  it('en una cita programada también ofrece confirmar', () => {
    renderizar({ ...CITA, estado: 'PROGRAMADA' });

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
  });

  it.each(['ATENDIDA', 'CANCELADA', 'NO_ASISTIO'])(
    'en una cita %s no ofrece ninguna acción de cambio',
    (estado) => {
      renderizar({ ...CITA, estado });

      expect(screen.queryByRole('button', { name: 'Iniciar consulta' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Reprogramar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Cancelar cita' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    },
  );

  it('avisa cada acción elegida', async () => {
    const manejadores = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar consulta' }));
    await userEvent.click(screen.getByRole('button', { name: 'No asistió' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar cita' }));

    expect(manejadores.onIniciarConsulta).toHaveBeenCalledOnce();
    expect(manejadores.onNoAsistio).toHaveBeenCalledOnce();
    expect(manejadores.onCancelar).toHaveBeenCalledOnce();
  });

  it('se cierra con Escape', async () => {
    const manejadores = renderizar();

    await userEvent.keyboard('{Escape}');

    expect(manejadores.onCerrar).toHaveBeenCalledOnce();
  });
});
