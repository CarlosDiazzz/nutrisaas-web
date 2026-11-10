import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { FILAS_DE_BITACORA, pagina } from '../../../test/adminDePrueba';

import BitacoraAdminPage, { etiquetaDeLaAccion } from './BitacoraAdminPage';

let consultas;
let respuesta;
const servidor = setupServer(
  http.get('*/api/admin/bitacora', ({ request }) => {
    consultas.push(new URL(request.url).searchParams);
    return typeof respuesta === 'function' ? respuesta() : HttpResponse.json(respuesta);
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
beforeEach(() => {
  consultas = [];
  respuesta = pagina(FILAS_DE_BITACORA, { tamano: 20 });
});

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <BitacoraAdminPage />
    </QueryClientProvider>,
  );
}

describe('BitacoraAdminPage', () => {
  it('muestra fecha y hora, acción, consultorio y detalle de cada registro', async () => {
    renderizar();

    const tabla = await screen.findByRole('table');
    const pago = within(tabla).getByText('Registró un pago').closest('tr');
    expect(within(pago).getByText('08/11/2026 10:05')).toBeInTheDocument();
    expect(within(pago).getByText('NutriSalud')).toBeInTheDocument();
    expect(
      within(pago).getByText('Profesional · 1 mes · $499.00 · TRANSFERENCIA SPEI 8827331'),
    ).toBeInTheDocument();
    const suspension = within(tabla).getByText('Suspendió el consultorio').closest('tr');
    expect(within(suspension).getByText('Falta de pago')).toBeInTheDocument();
    expect(within(tabla).getByText('Solicitud de cambio de plan')).toBeInTheDocument();
  });

  it('un inicio de sesión fallido se marca y las acciones sin consultorio ni detalle muestran «—»', async () => {
    renderizar();

    const login = (await screen.findByText('Inicio de sesión')).closest('tr');
    expect(within(login).getByText('Fallido')).toBeInTheDocument();
    expect(within(login).getAllByText('—')).toHaveLength(2);
  });

  it('pide 20 por página y pagina', async () => {
    respuesta = pagina(FILAS_DE_BITACORA, { total: 45, tamano: 20 });
    renderizar();
    expect(await screen.findByText('Mostrando 1–4 de 45 acciones')).toBeInTheDocument();
    expect(consultas[0].get('size')).toBe('20');
    expect(consultas[0].get('page')).toBe('0');

    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));

    await waitFor(() => expect(consultas[consultas.length - 1].get('page')).toBe('1'));
  });

  it('sin acciones dice que todavía no hay', async () => {
    respuesta = pagina([], { tamano: 20 });
    renderizar();

    expect(
      await screen.findByText('Todavía no hay acciones de administración.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Paginación' })).not.toBeInTheDocument();
  });

  it('si falla muestra el error del servidor', async () => {
    respuesta = () =>
      HttpResponse.json(
        { title: 'Error', detail: 'No pudimos cargar la bitácora.' },
        { status: 500 },
      );
    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar la bitácora.');
  });

  it('nombra cada acción en español y deja las desconocidas tal cual', () => {
    expect(etiquetaDeLaAccion('ADMIN_REACTIVAR')).toBe('Reactivó el consultorio');
    expect(etiquetaDeLaAccion('ADMIN_CAMBIAR_PLAN')).toBe('Cambió el plan');
    expect(etiquetaDeLaAccion('ADMIN_EDITAR_PLAN')).toBe('Editó un plan');
    expect(etiquetaDeLaAccion('OTRA')).toBe('OTRA');
  });
});
