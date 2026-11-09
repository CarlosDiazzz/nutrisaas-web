import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ToastProvider } from '../../../shared/components/ui/Toast';
import { suscripcionService } from '../../../shared/suscripcion/suscripcionService';
import {
  PLANES,
  SUSCRIPCION_AL_CORRIENTE,
  SUSCRIPCION_VENCIDA,
} from '../../../test/suscripcionDePrueba';

import SuscripcionTab from './SuscripcionTab';

function renderizar(suscripcion = SUSCRIPCION_AL_CORRIENTE, planes = PLANES) {
  suscripcionService.obtener.mockResolvedValue(suscripcion);
  suscripcionService.planes.mockResolvedValue(planes);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <SuscripcionTab />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('SuscripcionTab', () => {
  it('muestra el plan, la situación, el periodo, el próximo pago y los pacientes activos', async () => {
    renderizar();

    expect(await screen.findByRole('heading', { name: 'Plan Profesional' })).toBeInTheDocument();
    const tarjeta = screen.getByRole('heading', { name: 'Plan Profesional' }).closest('section');
    expect(within(tarjeta).getByText('Al corriente')).toBeInTheDocument();
    expect(within(tarjeta).getByText('01/11/2026 – 30/11/2026')).toBeInTheDocument();
    expect(within(tarjeta).getByText('$499.00 antes del 30/11/2026')).toBeInTheDocument();
    expect(within(tarjeta).getByText('142 de 150')).toBeInTheDocument();
  });

  it('la barra de pacientes refleja el uso y avisa que se está cerca del límite (142 de 150 = 95 %)', async () => {
    renderizar();

    const barra = await screen.findByRole('progressbar', {
      name: 'Pacientes activos contra el límite del plan',
    });
    expect(barra).toHaveAttribute('aria-valuenow', '142');
    expect(barra).toHaveAttribute('aria-valuemax', '150');
    expect(screen.getByText('Estás cerca del límite de tu plan.')).toBeInTheDocument();
  });

  it('con poco uso no muestra aviso de límite', async () => {
    renderizar({ ...SUSCRIPCION_AL_CORRIENTE, pacientes: { activos: 40, maximo: 150 } });

    await screen.findByRole('progressbar');
    expect(screen.queryByText(/límite de tu plan/)).not.toBeInTheDocument();
  });

  it('al llegar al límite lo dice', async () => {
    renderizar({ ...SUSCRIPCION_AL_CORRIENTE, pacientes: { activos: 150, maximo: 150 } });

    expect(await screen.findByText('Llegaste al límite de tu plan.')).toBeInTheDocument();
  });

  it('con un plan sin límite no hay barra y muestra solo el número', async () => {
    renderizar({
      ...SUSCRIPCION_AL_CORRIENTE,
      plan: {
        id: 3,
        nombre: 'Clínica',
        precioMensual: 899,
        maxPacientes: null,
        maxNutriologos: null,
      },
      pacientes: { activos: 388, maximo: null },
    });

    expect(await screen.findByRole('heading', { name: 'Plan Clínica' })).toBeInTheDocument();
    expect(screen.getByText('388')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('«¿Cómo pagar?» muestra las instrucciones del servidor con el correo en negritas y la nota del pago en línea', async () => {
    renderizar();

    const tarjeta = (await screen.findByRole('region', { name: '¿Cómo pagar?' })).closest(
      'section',
    );
    expect(within(tarjeta).getByText('pagos@nutrisaas.mx').tagName).toBe('STRONG');
    expect(tarjeta).toHaveTextContent('Transfiere a la cuenta CLABE de NutriSaaS');
    expect(within(tarjeta).getByRole('status')).toHaveTextContent(
      'El pago en línea con tarjeta se agregará en una versión posterior.',
    );
  });

  it('muestra los tres planes con su precio y sus límites, y marca el actual', async () => {
    renderizar();

    const basico = await screen.findByRole('article', { name: 'Plan Básico' });
    expect(basico).toHaveTextContent('$299');
    expect(basico).toHaveTextContent('MXN / mes');
    expect(basico).toHaveTextContent('Hasta 30 pacientes activos');
    expect(basico).toHaveTextContent('1 nutriólogo');
    expect(basico).toHaveTextContent('App móvil para pacientes');

    const profesional = screen.getByRole('article', { name: 'Plan Profesional' });
    expect(profesional).toHaveTextContent('Tu plan');
    expect(profesional).toHaveTextContent('Hasta 150 pacientes activos');
    expect(profesional).toHaveTextContent('Hasta 3 nutriólogos');
    expect(profesional).toHaveTextContent('Importación de alimentos');
    expect(within(profesional).getByRole('button', { name: 'Plan actual' })).toBeDisabled();

    const clinica = screen.getByRole('article', { name: 'Plan Clínica' });
    expect(clinica).toHaveTextContent('$899');
    expect(clinica).toHaveTextContent('Pacientes ilimitados');
    expect(clinica).toHaveTextContent('Nutriólogos ilimitados');
    expect(clinica).toHaveTextContent('Soporte prioritario');
    expect(screen.getAllByRole('button', { name: 'Solicitar cambio' })).toHaveLength(2);
  });

  it('solicitar un cambio envía el plan y el comentario, cierra el modal y confirma con un aviso', async () => {
    renderizar();
    const clinica = await screen.findByRole('article', { name: 'Plan Clínica' });

    await userEvent.click(within(clinica).getByRole('button', { name: 'Solicitar cambio' }));
    const modal = await screen.findByRole('dialog', { name: 'Solicitar cambio al plan Clínica' });
    await userEvent.type(
      within(modal).getByLabelText('Comentario (opcional)'),
      'Queremos agregar a una segunda nutrióloga.',
    );
    await userEvent.click(within(modal).getByRole('button', { name: 'Enviar solicitud' }));

    await waitFor(() =>
      expect(suscripcionService.solicitarCambio).toHaveBeenCalledWith({
        planId: 3,
        comentario: 'Queremos agregar a una segunda nutrióloga.',
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(
      screen.getByText('Enviamos tu solicitud. El administrador te contactará.'),
    ).toBeInTheDocument();
  });

  it('el comentario es opcional', async () => {
    renderizar();
    const basico = await screen.findByRole('article', { name: 'Plan Básico' });

    await userEvent.click(within(basico).getByRole('button', { name: 'Solicitar cambio' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar solicitud' }));

    await waitFor(() =>
      expect(suscripcionService.solicitarCambio).toHaveBeenCalledWith({
        planId: 1,
        comentario: '',
      }),
    );
  });

  it('un comentario de más de 500 caracteres no se puede enviar', async () => {
    renderizar();
    const basico = await screen.findByRole('article', { name: 'Plan Básico' });
    suscripcionService.solicitarCambio.mockClear();

    await userEvent.click(within(basico).getByRole('button', { name: 'Solicitar cambio' }));
    const campo = await screen.findByLabelText('Comentario (opcional)');
    await userEvent.click(campo);
    await userEvent.paste('x'.repeat(501));

    expect(screen.getByText('El comentario no puede pasar de 500 caracteres')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar solicitud' })).toBeDisabled();
  });

  it('si el servidor rechaza la solicitud, el modal sigue abierto con el mensaje', async () => {
    renderizar();
    suscripcionService.solicitarCambio.mockRejectedValueOnce(new Error('Plan no encontrado.'));
    const basico = await screen.findByRole('article', { name: 'Plan Básico' });

    await userEvent.click(within(basico).getByRole('button', { name: 'Solicitar cambio' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar solicitud' }));

    expect(await screen.findByText('Plan no encontrado.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('con la suscripción vencida sigue mostrándose y se puede solicitar el cambio', async () => {
    renderizar(SUSCRIPCION_VENCIDA);

    const tarjeta = (await screen.findByRole('heading', { name: 'Plan Profesional' })).closest(
      'section',
    );
    expect(within(tarjeta).getByText('Vencida')).toBeInTheDocument();
    expect(within(tarjeta).getByText('Venció el 31/10/2026')).toBeInTheDocument();
    expect(within(tarjeta).getByText('$499.00 para volver a escribir')).toBeInTheDocument();
    const basico = screen.getByRole('article', { name: 'Plan Básico' });
    expect(within(basico).getByRole('button', { name: 'Solicitar cambio' })).toBeEnabled();
  });

  it('con una prueba en curso la insignia dice «Prueba»', async () => {
    renderizar({ ...SUSCRIPCION_AL_CORRIENTE, situacion: 'PRUEBA' });

    expect(await screen.findByText('Prueba')).toBeInTheDocument();
  });

  it('si no se puede cargar muestra un error', async () => {
    suscripcionService.obtener.mockRejectedValue(new Error('boom'));
    suscripcionService.planes.mockResolvedValue(PLANES);
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <SuscripcionTab />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tu suscripción');
  });
});
