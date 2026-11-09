import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { suscripcionKeys } from './suscripcionKeys';

const DETALLE =
  'Tu suscripción está vencida. Renueva tu plan para seguir registrando pacientes, consultas y planes.';
let respuesta;

const { httpClient } = await import('../../api/httpClient');
const { default: ModalSuscripcionVencida } = await import('./ModalSuscripcionVencida');

// Adaptador falso: el servidor siempre responde con `respuesta` (el interceptor solo lee `config` y `response`).
httpClient.defaults.adapter = (config) =>
  Promise.reject({ config, response: { ...respuesta, config, headers: {}, statusText: '' } });

function Ubicacion() {
  const { pathname, search } = useLocation();
  return <p data-testid="ubicacion">{pathname + search}</p>;
}

let queryClient;

function renderizar() {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(suscripcionKeys.actual, {
    situacion: 'AL_CORRIENTE',
    soloLectura: false,
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ModalSuscripcionVencida />
        <Ubicacion />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ModalSuscripcionVencida', () => {
  beforeEach(() => {
    respuesta = {
      status: 403,
      data: { codigo: 'SUSCRIPCION_VENCIDA', title: 'Suscripción vencida', detail: DETALLE },
    };
  });

  it('se abre cuando el servidor rechaza una escritura por suscripción vencida', async () => {
    renderizar();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await httpClient.post('/api/pacientes', {}).catch(() => {});

    const dialogo = await screen.findByRole('dialog', {
      name: 'No se puede registrar el paciente',
    });
    expect(dialogo).toHaveTextContent(DETALLE);
    expect(dialogo).toHaveTextContent(
      'Tus pacientes siguen viendo su plan en la aplicación móvil. Ningún dato se borra.',
    );
  });

  it('nombra la acción según la ruta que se intentó', async () => {
    renderizar();

    await httpClient.post('/api/planes/9/activar', {}).catch(() => {});

    expect(
      await screen.findByRole('dialog', { name: 'No se puede activar el plan' }),
    ).toBeInTheDocument();
  });

  it('«Cerrar» lo cierra sin cambiar de pantalla', async () => {
    renderizar();
    await httpClient.post('/api/pacientes', {}).catch(() => {});

    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/');
  });

  it('«Ver mi suscripción» abre la pestaña de suscripción y cierra el modal', async () => {
    renderizar();
    await httpClient.post('/api/pacientes', {}).catch(() => {});

    await userEvent.click(await screen.findByRole('button', { name: 'Ver mi suscripción' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('ubicacion')).toHaveTextContent(
      '/nutriologo/consultorio?tab=suscripcion',
    );
  });

  it('marca la suscripción como desactualizada para que el banner y los botones se actualicen', async () => {
    renderizar();

    await httpClient.post('/api/pacientes', {}).catch(() => {});

    await waitFor(() =>
      expect(queryClient.getQueryState(suscripcionKeys.actual).isInvalidated).toBe(true),
    );
  });

  it('no se abre con otro error, ni siquiera otro 403', async () => {
    renderizar();
    respuesta = { status: 403, data: { title: 'Acceso denegado', detail: 'No tienes permiso.' } };

    await httpClient.get('/api/consultorio').catch(() => {});

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
