import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../../../api/httpClient';
import { useCrearPaciente } from '../hooks/usePacientes';

import NuevoPacienteModal from './NuevoPacienteModal';

vi.mock('../hooks/usePacientes', () => ({ useCrearPaciente: vi.fn() }));

const MENSAJE_LIMITE =
  'Llegaste al límite de 30 pacientes activos de tu plan Básico. Cambia de plan o da de baja pacientes que ya no atiendes.';

function renderizar(error) {
  useCrearPaciente.mockReturnValue({ mutate: vi.fn(), isPending: false, error });
  render(
    <MemoryRouter>
      <NuevoPacienteModal onCreado={vi.fn()} onCerrar={vi.fn()} />
    </MemoryRouter>,
  );
}

describe('NuevoPacienteModal', () => {
  beforeEach(() => vi.resetAllMocks());

  it('al llegar al límite de pacientes muestra el mensaje del servidor y un enlace a la suscripción', () => {
    renderizar(new ApiError({ status: 409, mensaje: MENSAJE_LIMITE, codigo: 'LIMITE_PACIENTES' }));

    expect(screen.getByRole('alert')).toHaveTextContent(MENSAJE_LIMITE);
    expect(screen.getByRole('link', { name: 'Ver mi suscripción' })).toHaveAttribute(
      'href',
      '/nutriologo/consultorio?tab=suscripcion',
    );
  });

  it('otro error del servidor no lleva el enlace', () => {
    renderizar(new ApiError({ status: 409, mensaje: 'Ya existe un paciente así.' }));

    expect(screen.queryByRole('link', { name: 'Ver mi suscripción' })).not.toBeInTheDocument();
    expect(screen.getByText('Ya existe un paciente así.')).toBeInTheDocument();
  });

  it('sin error no muestra alertas', () => {
    renderizar(undefined);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
