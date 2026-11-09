import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { ToastProvider } from '../../../shared/components/ui/Toast';
import {
  DETALLE_ETLA,
  DETALLE_NUTRIFIT,
  DETALLE_NUTRISALUD,
  PERIODOS_NUTRISALUD,
  PLANES_ADMIN,
} from '../../../test/adminDePrueba';

import ConsultorioDetallePage from './ConsultorioDetallePage';

let detalle;
let cuerpos;
let respuestas;

const servidor = setupServer(
  http.get('*/api/admin/planes', () => HttpResponse.json(PLANES_ADMIN)),
  http.get('*/api/admin/consultorios/:id/periodos', () => HttpResponse.json(PERIODOS_NUTRISALUD)),
  http.get('*/api/admin/consultorios/:id', () =>
    detalle
      ? HttpResponse.json(detalle)
      : HttpResponse.json(
          { title: 'No encontrado', detail: 'Consultorio no encontrado.' },
          { status: 404 },
        ),
  ),
  http.post('*/api/admin/consultorios/:id/:accion', async ({ params, request }) => {
    const cuerpo = request.headers.get('content-type')?.includes('json')
      ? await request.json()
      : null;
    cuerpos.push({ accion: params.accion, cuerpo });
    return respuestas[params.accion]();
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
beforeEach(() => {
  detalle = DETALLE_NUTRISALUD;
  cuerpos = [];
  respuestas = {
    pagos: () =>
      HttpResponse.json(
        { id: 9, inicio: '2026-12-01', vence: '2026-12-31', plan: 'Profesional' },
        { status: 201 },
      ),
    'cambio-plan': () => HttpResponse.json(DETALLE_NUTRISALUD),
    suspender: () => HttpResponse.json(DETALLE_ETLA),
    reactivar: () => HttpResponse.json(DETALLE_NUTRISALUD),
  };
});

function renderizar(id = 1) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <MemoryRouter initialEntries={[`/admin/consultorios/${id}`]}>
          <Routes>
            <Route path="/admin/consultorios/:id" element={<ConsultorioDetallePage />} />
            <Route path="/admin/consultorios" element={<p>Lista de consultorios</p>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('ConsultorioDetallePage', () => {
  it('muestra la suscripción: plan con su límite, periodo y pacientes activos con su barra', async () => {
    renderizar();

    const tarjeta = (await screen.findByRole('heading', { name: 'Suscripción' })).closest(
      'section',
    );
    expect(within(tarjeta).getByText('Al corriente')).toBeInTheDocument();
    expect(within(tarjeta).getByText('Profesional · hasta 150 pacientes')).toBeInTheDocument();
    expect(within(tarjeta).getByText('01/11/2026 – 30/11/2026')).toBeInTheDocument();
    expect(within(tarjeta).getByText('142 de 150')).toBeInTheDocument();
    expect(within(tarjeta).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '142');
    expect(within(tarjeta).getByText('Está cerca del límite de su plan.')).toBeInTheDocument();
  });

  it('muestra el consultorio: responsable, correo, alta, nutriólogos, zona y la nota de que no ve expedientes', async () => {
    renderizar();

    const tarjeta = (await screen.findByRole('heading', { name: 'Consultorio' })).closest(
      'section',
    );
    expect(within(tarjeta).getByText('Laura Méndez Torres')).toBeInTheDocument();
    expect(within(tarjeta).getByText('laura@nutrisalud.mx')).toBeInTheDocument();
    expect(within(tarjeta).getByText('01/09/2026')).toBeInTheDocument();
    expect(within(tarjeta).getByText('3')).toBeInTheDocument();
    expect(within(tarjeta).getByText('America/Mexico_City')).toBeInTheDocument();
    expect(tarjeta).toHaveTextContent(
      'El administrador no puede abrir expedientes ni planes de los pacientes.',
    );
  });

  it('el historial muestra cada periodo con su plan, precio y de dónde salió', async () => {
    renderizar();

    const historial = (
      await screen.findByRole('heading', { name: 'Historial de periodos' })
    ).closest('section');
    await within(historial).findByText('01/11/2026 – 30/11/2026');
    const filas = within(historial).getAllByRole('row').slice(1);
    expect(filas).toHaveLength(4);
    expect(filas[0]).toHaveTextContent('Transferencia · SPEI 8827331');
    expect(filas[0]).toHaveTextContent('$499.00');
    expect(filas[2]).toHaveTextContent('Prueba');
    expect(filas[2]).toHaveTextContent('$0.00');
    expect(filas[3]).toHaveTextContent('Cancelado (cambio de plan)');
  });

  it('un consultorio al corriente ofrece registrar pago, cambiar plan y suspender (no reactivar)', async () => {
    renderizar();

    expect(await screen.findByRole('button', { name: 'Registrar pago' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar plan' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Suspender consultorio' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reactivar' })).not.toBeInTheDocument();
  });

  it('un consultorio vencido muestra «Venció el …» y sin periodo vigente', async () => {
    detalle = DETALLE_NUTRIFIT;
    renderizar(5);

    expect(await screen.findByText('Venció el 31/10/2026')).toBeInTheDocument();
    expect(screen.getByText('Vencida')).toBeInTheDocument();
  });

  // ---------- registrar pago ----------

  it('registrar un pago abre el modal, lo envía y confirma con el periodo creado', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Registrar pago' }));
    const modal = await screen.findByRole('dialog', {
      name: 'Registrar pago y extender suscripción',
    });
    await userEvent.type(within(modal).getByLabelText('Referencia'), 'SPEI 8827331');
    await userEvent.click(within(modal).getByRole('button', { name: 'Registrar pago' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(cuerpos[0].accion).toBe('pagos');
    expect(cuerpos[0].cuerpo).toMatchObject({
      planId: 2,
      meses: 1,
      monto: 499,
      metodo: 'TRANSFERENCIA',
    });
    expect(
      screen.getByText('Pago registrado: el periodo va del 01/12/2026 al 31/12/2026.'),
    ).toBeInTheDocument();
  });

  // ---------- cambiar plan ----------

  it('cambiar plan ofrece los demás planes y explica que es inmediato', async () => {
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Cambiar plan' }));

    const modal = await screen.findByRole('dialog', { name: 'Cambiar plan' });
    expect(within(modal).queryByRole('option', { name: /^Profesional/ })).not.toBeInTheDocument();
    expect(
      within(modal).getByRole('option', { name: 'Básico · $299.00 / mes' }),
    ).toBeInTheDocument();
    expect(
      within(modal).getByRole('option', { name: 'Clínica · $899.00 / mes' }),
    ).toBeInTheDocument();
    expect(modal).toHaveTextContent(
      'El cambio es inmediato y dura hasta el 30/11/2026. Si el nuevo plan cuesta más, registra la diferencia como pago.',
    );
  });

  it('cambiar de plan envía el plan elegido y confirma', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Cambiar plan' }));
    const modal = await screen.findByRole('dialog', { name: 'Cambiar plan' });

    await userEvent.selectOptions(
      within(modal).getByLabelText('Plan nuevo'),
      'Clínica · $899.00 / mes',
    );
    await userEvent.click(within(modal).getByRole('button', { name: 'Cambiar plan' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(cuerpos[0]).toEqual({ accion: 'cambio-plan', cuerpo: { planId: 3 } });
    expect(screen.getByText('El plan se cambió.')).toBeInTheDocument();
  });

  it('si el plan nuevo es menor que los pacientes activos muestra el 409 del servidor y no cierra', async () => {
    respuestas['cambio-plan'] = () =>
      HttpResponse.json(
        {
          title: 'Límite de pacientes',
          codigo: 'LIMITE_PACIENTES',
          detail:
            'Llegaste al límite de 30 pacientes activos de tu plan Básico. Cambia de plan o da de baja pacientes que ya no atiendes.',
        },
        { status: 409 },
      );
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Cambiar plan' }));
    const modal = await screen.findByRole('dialog', { name: 'Cambiar plan' });

    await userEvent.selectOptions(
      within(modal).getByLabelText('Plan nuevo'),
      'Básico · $299.00 / mes',
    );
    await userEvent.click(within(modal).getByRole('button', { name: 'Cambiar plan' }));

    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      'Llegaste al límite de 30 pacientes activos',
    );
    expect(screen.getByRole('dialog', { name: 'Cambiar plan' })).toBeInTheDocument();
  });

  // ---------- suspender y reactivar ----------

  it('suspender exige un motivo: sin motivo no envía y muestra el error', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Suspender consultorio' }));
    const modal = await screen.findByRole('dialog', { name: 'Suspender consultorio' });

    await userEvent.click(within(modal).getByRole('button', { name: 'Suspender' }));

    expect(await within(modal).findByText('El motivo es obligatorio')).toBeInTheDocument();
    expect(cuerpos).toHaveLength(0);
    expect(modal).toHaveTextContent(
      'Los nutriólogos no podrán iniciar sesión. Los pacientes seguirán usando la app. No se borra ningún dato.',
    );
  });

  it('un motivo de solo espacios tampoco vale', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Suspender consultorio' }));
    const modal = await screen.findByRole('dialog', { name: 'Suspender consultorio' });

    await userEvent.type(within(modal).getByLabelText('Motivo'), '   ');
    await userEvent.click(within(modal).getByRole('button', { name: 'Suspender' }));

    expect(await within(modal).findByText('El motivo es obligatorio')).toBeInTheDocument();
    expect(cuerpos).toHaveLength(0);
  });

  it('suspender con motivo lo envía recortado y confirma', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Suspender consultorio' }));
    const modal = await screen.findByRole('dialog', { name: 'Suspender consultorio' });

    await userEvent.type(within(modal).getByLabelText('Motivo'), '  Falta de pago  ');
    await userEvent.click(within(modal).getByRole('button', { name: 'Suspender' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(cuerpos[0]).toEqual({ accion: 'suspender', cuerpo: { motivo: 'Falta de pago' } });
    expect(screen.getByText('Consultorio suspendido.')).toBeInTheDocument();
  });

  it('un consultorio suspendido muestra su motivo, ofrece «Reactivar» y no «Suspender»', async () => {
    detalle = DETALLE_ETLA;
    renderizar(6);

    expect(await screen.findByText('Consultorio suspendido: Falta de pago')).toBeInTheDocument();
    expect(screen.getByText('Suspendido')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reactivar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Suspender consultorio' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar plan' })).toBeDisabled();
  });

  it('reactivar llama al servidor y avisa', async () => {
    detalle = DETALLE_ETLA;
    renderizar(6);

    await userEvent.click(await screen.findByRole('button', { name: 'Reactivar' }));

    await waitFor(() => expect(cuerpos[0].accion).toBe('reactivar'));
    expect(await screen.findByText('Consultorio reactivado.')).toBeInTheDocument();
  });

  it('un consultorio que no existe muestra el error y un enlace para volver', async () => {
    detalle = null;
    renderizar(999);

    expect(await screen.findByRole('alert')).toHaveTextContent('Consultorio no encontrado.');
    expect(screen.getByRole('link', { name: /Consultorios/ })).toHaveAttribute(
      'href',
      '/admin/consultorios',
    );
  });
});
