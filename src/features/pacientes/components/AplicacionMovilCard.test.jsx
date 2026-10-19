import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import AplicacionMovilCard from './AplicacionMovilCard';

const ZONA = 'America/Mexico_City';
const CONTACTO = 'ana.lopez@correo.com';
const RUTA = '*/api/pacientes/7/invitacion';

let estadoActual;
const envios = vi.fn();
const revocaciones = vi.fn();

const servidor = setupServer(
  http.get(RUTA, () => HttpResponse.json(estadoActual)),
  http.post(RUTA, async ({ request }) => {
    const { email } = await request.json();
    envios(email);
    if (email === 'laura@nutrisalud.mx') {
      return HttpResponse.json(
        { title: 'Conflicto', detail: 'Este correo ya tiene una cuenta en NutriSaaS.' },
        { status: 409 },
      );
    }
    if (email === 'falla@correo.com') {
      return HttpResponse.json(
        {
          title: 'Servicio externo',
          detail: 'No pudimos enviar el correo de invitación. Intenta de nuevo.',
        },
        { status: 503 },
      );
    }
    estadoActual = {
      estado: 'PENDIENTE',
      email,
      venceEn: '2027-03-22T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    return HttpResponse.json(estadoActual);
  }),
  http.delete(RUTA, () => {
    revocaciones();
    estadoActual = { estado: 'SIN_CUENTA', email: null, venceEn: null, emailSugerido: CONTACTO };
    return new HttpResponse(null, { status: 204 });
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
beforeEach(() => {
  vi.clearAllMocks();
  estadoActual = { estado: 'SIN_CUENTA', email: null, venceEn: null, emailSugerido: CONTACTO };
});

function renderizar(props = {}) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AplicacionMovilCard pacienteId={7} nombre="Ana" zonaHoraria={ZONA} {...props} />
    </QueryClientProvider>,
  );
}

describe('AplicacionMovilCard', () => {
  it('sin cuenta muestra la insignia neutra y el botón para invitar', async () => {
    renderizar();

    expect(await screen.findByText('Sin cuenta')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Invita a Ana para que consulte su plan y registre su peso desde su teléfono.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Invitar a la app' })).toBeInTheDocument();
  });

  it('con invitación pendiente muestra el vencimiento en la zona del consultorio, Reenviar y Revocar', async () => {
    estadoActual = {
      estado: 'PENDIENTE',
      email: CONTACTO,
      venceEn: '2027-03-22T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    renderizar();

    expect(await screen.findByText('Invitación pendiente')).toBeInTheDocument();
    expect(
      screen.getByText(`Invitación enviada a ${CONTACTO}. Vence el lunes 22 de marzo de 2027.`),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reenviar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Revocar' })).toBeInTheDocument();
  });

  it('con invitación vencida solo ofrece Reenviar', async () => {
    estadoActual = {
      estado: 'VENCIDA',
      email: CONTACTO,
      venceEn: '2027-03-01T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    renderizar();

    expect(await screen.findByText('Invitación vencida')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reenviar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Revocar' })).not.toBeInTheDocument();
  });

  it('con cuenta activa muestra el correo de la cuenta y Restablecer acceso', async () => {
    estadoActual = { estado: 'ACTIVA', email: CONTACTO, venceEn: null, emailSugerido: CONTACTO };
    renderizar();

    expect(await screen.findByText('Cuenta activa')).toBeInTheDocument();
    expect(screen.getByText(`Ana usa la app con ${CONTACTO}.`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restablecer acceso' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Invitar a la app' })).not.toBeInTheDocument();
  });

  it('un paciente dado de baja no puede recibir invitaciones', async () => {
    renderizar({ puedeInvitar: false });

    expect(await screen.findByText('Sin cuenta')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Invitar a la app' })).not.toBeInTheDocument();
  });

  it('propone el correo de contacto, envía la invitación y pasa a pendiente', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Invitar a la app' }));
    const dialogo = screen.getByRole('dialog', { name: 'Invitar a la aplicación móvil' });
    expect(within(dialogo).getByLabelText('Correo de acceso')).toHaveValue(CONTACTO);
    expect(
      within(dialogo).getByText('Tomado del correo de contacto; puede cambiarse.'),
    ).toBeInTheDocument();
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Enviar invitación' }));

    expect(await screen.findByText('Invitación pendiente')).toBeInTheDocument();
    expect(envios).toHaveBeenCalledWith(CONTACTO);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('permite cambiar el correo antes de enviar', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Invitar a la app' }));
    const campo = screen.getByLabelText('Correo de acceso');
    await userEvent.clear(campo);
    await userEvent.type(campo, 'otro@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    await waitFor(() => expect(envios).toHaveBeenCalledWith('otro@correo.com'));
  });

  it('valida el correo antes de enviar', async () => {
    estadoActual.emailSugerido = null;
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Invitar a la app' }));
    await userEvent.type(screen.getByLabelText('Correo de acceso'), 'no-es-correo');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    expect(await screen.findByText('Escribe un correo válido')).toBeInTheDocument();
    expect(envios).not.toHaveBeenCalled();
  });

  it('un 409 se muestra bajo el campo y el modal sigue abierto', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Invitar a la app' }));
    const campo = screen.getByLabelText('Correo de acceso');
    await userEvent.clear(campo);
    await userEvent.type(campo, 'laura@nutrisalud.mx');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    const error = await screen.findByText('Este correo ya tiene una cuenta en NutriSaaS.');
    expect(error.id).toBe(`${campo.id}-error`);
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('otro error del servidor se muestra como aviso dentro del modal', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Invitar a la app' }));
    const campo = screen.getByLabelText('Correo de acceso');
    await userEvent.clear(campo);
    await userEvent.type(campo, 'falla@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));

    expect(
      await screen.findByText('No pudimos enviar el correo de invitación. Intenta de nuevo.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('Reenviar abre el modal con el correo de la invitación vigente', async () => {
    estadoActual = {
      estado: 'PENDIENTE',
      email: 'otro@correo.com',
      venceEn: '2027-03-22T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Reenviar' }));

    expect(screen.getByLabelText('Correo de acceso')).toHaveValue('otro@correo.com');
    expect(
      screen.queryByText('Tomado del correo de contacto; puede cambiarse.'),
    ).not.toBeInTheDocument();
  });

  it('revocar pide confirmación y, al confirmar, vuelve a sin cuenta', async () => {
    estadoActual = {
      estado: 'PENDIENTE',
      email: CONTACTO,
      venceEn: '2027-03-22T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Revocar' }));
    expect(revocaciones).not.toHaveBeenCalled();
    const dialogo = screen.getByRole('dialog', { name: 'Revocar la invitación' });
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Revocar invitación' }));

    expect(await screen.findByText('Sin cuenta')).toBeInTheDocument();
    expect(revocaciones).toHaveBeenCalledTimes(1);
  });

  it('cancelar la confirmación no revoca nada', async () => {
    estadoActual = {
      estado: 'PENDIENTE',
      email: CONTACTO,
      venceEn: '2027-03-22T16:00:00Z',
      emailSugerido: CONTACTO,
    };
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Revocar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(revocaciones).not.toHaveBeenCalled();
  });

  it('restablecer el acceso pide confirmación y envía el código al correo de la cuenta', async () => {
    estadoActual = { estado: 'ACTIVA', email: CONTACTO, venceEn: null, emailSugerido: CONTACTO };
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Restablecer acceso' }));
    const dialogo = screen.getByRole('dialog', { name: 'Restablecer el acceso' });
    expect(
      within(dialogo).getByText(/su contraseña actual dejará de funcionar/),
    ).toBeInTheDocument();
    expect(envios).not.toHaveBeenCalled();
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Enviar código' }));

    await waitFor(() => expect(envios).toHaveBeenCalledWith(CONTACTO));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('si falla la lectura del estado muestra el error', async () => {
    servidor.use(
      http.get(RUTA, () =>
        HttpResponse.json({ title: 'Error', detail: 'No se pudo cargar.' }, { status: 500 }),
      ),
    );
    renderizar();

    expect(await screen.findByText('No se pudo cargar.')).toBeInTheDocument();
  });
});
