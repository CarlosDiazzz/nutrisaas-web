import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { SUSCRIPCION_AL_CORRIENTE } from '../../test/suscripcionDePrueba';

import BannerSuscripcion, { olvidarBannerCerrado } from './BannerSuscripcion';
import { suscripcionService } from './suscripcionService';

function Ubicacion() {
  const { pathname, search } = useLocation();
  return <p data-testid="ubicacion">{pathname + search}</p>;
}

function renderizar(suscripcion) {
  suscripcionService.obtener.mockResolvedValue({ ...SUSCRIPCION_AL_CORRIENTE, ...suscripcion });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <BannerSuscripcion />
        <Ubicacion />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BannerSuscripcion', () => {
  beforeEach(() => olvidarBannerCerrado());

  it('con la prueba en curso informa cuántos días quedan y hasta cuándo', async () => {
    renderizar({ situacion: 'PRUEBA', diasRestantes: 30, vence: '2026-12-07' });

    expect(await screen.findByText('Estás en tu periodo de prueba.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Te quedan 30 días (hasta el 07/12/2026).',
    );
  });

  it('con la prueba por vencer pide elegir un plan', async () => {
    renderizar({ situacion: 'PRUEBA_POR_VENCER', diasRestantes: 5, vence: '2026-11-12' });

    expect(await screen.findByText('Tu prueba termina el 12/11/2026.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Elige un plan para seguir registrando información.',
    );
  });

  it('con la suscripción por vencer pide pagar para no perder la escritura', async () => {
    renderizar({ situacion: 'POR_VENCER', diasRestantes: 7, vence: '2026-11-14' });

    expect(await screen.findByText('Tu suscripción vence el 14/11/2026.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Realiza tu pago para no perder la escritura.',
    );
  });

  it('con la suscripción vencida avisa que solo puede consultar y no se puede cerrar', async () => {
    renderizar({ situacion: 'VENCIDA', soloLectura: true, diasRestantes: 0, vence: '2026-10-31' });

    expect(await screen.findByText('Tu suscripción venció el 31/10/2026.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Puedes consultar tu información, pero no registrar ni modificar datos hasta renovar.',
    );
    expect(screen.queryByRole('button', { name: 'Cerrar aviso' })).not.toBeInTheDocument();
  });

  it('al corriente no muestra nada', async () => {
    renderizar({ situacion: 'AL_CORRIENTE' });

    await screen.findByTestId('ubicacion');
    await new Promise((resolver) => setTimeout(resolver, 20));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('un consultorio suspendido no muestra banner (no puede ni iniciar sesión)', async () => {
    renderizar({ situacion: 'SUSPENDIDO' });

    await screen.findByTestId('ubicacion');
    await new Promise((resolver) => setTimeout(resolver, 20));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('«Ver mi suscripción» lleva a la pestaña de suscripción de Mi consultorio', async () => {
    renderizar({ situacion: 'POR_VENCER', vence: '2026-11-14' });

    await userEvent.click(await screen.findByRole('button', { name: 'Ver mi suscripción' }));

    expect(screen.getByTestId('ubicacion')).toHaveTextContent(
      '/nutriologo/consultorio?tab=suscripcion',
    );
  });

  it('un aviso de prueba o de por vencer se puede cerrar durante la sesión', async () => {
    renderizar({ situacion: 'PRUEBA', diasRestantes: 20, vence: '2026-11-28' });

    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar aviso' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('lo cerrado sigue cerrado al volver a montar el banner, pero reaparece si la situación empeora', async () => {
    renderizar({ situacion: 'POR_VENCER', vence: '2026-11-14' });
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar aviso' }));
    document.body.innerHTML = '';

    renderizar({ situacion: 'POR_VENCER', vence: '2026-11-14' });
    await screen.findByTestId('ubicacion');
    await new Promise((resolver) => setTimeout(resolver, 20));
    expect(screen.queryByText('Tu suscripción vence el 14/11/2026.')).not.toBeInTheDocument();

    document.body.innerHTML = '';
    renderizar({ situacion: 'VENCIDA', soloLectura: true, vence: '2026-10-31' });
    expect(await screen.findByText('Tu suscripción venció el 31/10/2026.')).toBeInTheDocument();
  });
});
