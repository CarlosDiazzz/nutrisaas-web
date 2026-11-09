import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SUSCRIPCION_AL_CORRIENTE, SUSCRIPCION_VENCIDA } from '../../test/suscripcionDePrueba';

import BotonEscritura from './BotonEscritura';
import { suscripcionService } from './suscripcionService';

function renderizar(suscripcion, props = {}) {
  suscripcionService.obtener.mockResolvedValue(suscripcion);
  const onClick = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <BotonEscritura onClick={onClick} {...props}>
        Nuevo paciente
      </BotonEscritura>
    </QueryClientProvider>,
  );
  return onClick;
}

describe('BotonEscritura', () => {
  it('con el consultorio al corriente funciona como un botón normal', async () => {
    const onClick = renderizar(SUSCRIPCION_AL_CORRIENTE);

    await userEvent.click(screen.getByRole('button', { name: 'Nuevo paciente' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('con la suscripción vencida se desactiva y da el motivo', async () => {
    const onClick = renderizar(SUSCRIPCION_VENCIDA);

    // Al conocerse la situación el botón se envuelve en un contenedor con el motivo: se vuelve a buscar.
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Nuevo paciente' })).toBeDisabled(),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo paciente' }));

    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByTitle(/Tu suscripción está vencida/)).toBeInTheDocument();
  });

  it('respeta un `disabled` propio aunque la suscripción esté al corriente', () => {
    renderizar(SUSCRIPCION_AL_CORRIENTE, { disabled: true });

    expect(screen.getByRole('button', { name: 'Nuevo paciente' })).toBeDisabled();
  });

  it('mientras no se sabe la situación el botón está habilitado (el servidor decide)', () => {
    suscripcionService.obtener.mockReturnValue(new Promise(() => {}));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <BotonEscritura>Guardar</BotonEscritura>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
  });
});
