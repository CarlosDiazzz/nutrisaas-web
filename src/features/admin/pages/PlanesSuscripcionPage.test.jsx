import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { ToastProvider } from '../../../shared/components/ui/Toast';
import { PLANES_ADMIN } from '../../../test/adminDePrueba';

import PlanesSuscripcionPage from './PlanesSuscripcionPage';

let planes;
let envios;
let respuestaDeEdicion;

const servidor = setupServer(
  http.get('*/api/admin/planes', () => HttpResponse.json(planes)),
  http.post('*/api/admin/planes', async ({ request }) => {
    const cuerpo = await request.json();
    envios.push({ metodo: 'POST', cuerpo });
    planes = [...planes, { id: 4, ...cuerpo, activo: true, consultorios: 0 }];
    return HttpResponse.json(planes[planes.length - 1], { status: 201 });
  }),
  http.put('*/api/admin/planes/:id', async ({ request, params }) => {
    const cuerpo = await request.json();
    envios.push({ metodo: 'PUT', id: params.id, cuerpo });
    return (
      respuestaDeEdicion?.() ??
      HttpResponse.json({ id: Number(params.id), ...cuerpo, consultorios: 0 })
    );
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
beforeEach(() => {
  planes = PLANES_ADMIN;
  envios = [];
  respuestaDeEdicion = undefined;
});

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <PlanesSuscripcionPage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('PlanesSuscripcionPage', () => {
  it('muestra el catálogo con precio, límites, estado y cuántos consultorios lo tienen', async () => {
    renderizar();

    const tabla = await screen.findByRole('table');
    const profesional = within(tabla).getByText('Profesional').closest('tr');
    expect(within(profesional).getByText('$499.00')).toBeInTheDocument();
    expect(within(profesional).getByText('150')).toBeInTheDocument();
    expect(within(profesional).getByText('3')).toBeInTheDocument();
    expect(within(profesional).getByText('Activo')).toBeInTheDocument();
    expect(within(profesional).getByText('2')).toBeInTheDocument();
    const clinica = within(tabla).getByText('Clínica').closest('tr');
    expect(within(clinica).getAllByText('Ilimitados')).toHaveLength(2);
  });

  it('un plan desactivado se rotula «Inactivo»', async () => {
    planes = [...PLANES_ADMIN.slice(0, 2), { ...PLANES_ADMIN[2], activo: false }];
    renderizar();

    const fila = (await screen.findByText('Clínica')).closest('tr');
    expect(within(fila).getByText('Inactivo')).toBeInTheDocument();
  });

  it('explica que cambiar el precio no afecta a los periodos ya creados', async () => {
    renderizar();

    expect(await screen.findByText(/no afecta a los periodos ya creados/)).toBeInTheDocument();
  });

  it('crear un plan manda los límites vacíos como nulos (ilimitado) y avisa', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo plan' }));
    const modal = await screen.findByRole('dialog', { name: 'Nuevo plan' });

    await userEvent.type(within(modal).getByLabelText('Nombre'), 'Equipo');
    await userEvent.type(within(modal).getByLabelText('Precio mensual (MXN)'), '649');
    await userEvent.type(within(modal).getByLabelText('Máximo de pacientes'), '300');
    await userEvent.click(within(modal).getByRole('button', { name: 'Crear plan' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(envios[0]).toEqual({
      metodo: 'POST',
      cuerpo: { nombre: 'Equipo', precioMensual: 649, maxPacientes: 300, maxNutriologos: null },
    });
    expect(screen.getByText('Plan creado.')).toBeInTheDocument();
    expect(await screen.findByText('Equipo')).toBeInTheDocument();
  });

  it('al crear no pide el estado (queda activo)', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo plan' }));

    expect(screen.queryByLabelText(/Plan activo/)).not.toBeInTheDocument();
  });

  it('valida el nombre, el precio y los máximos antes de enviar', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo plan' }));
    const modal = await screen.findByRole('dialog', { name: 'Nuevo plan' });

    await userEvent.type(within(modal).getByLabelText('Precio mensual (MXN)'), '-5');
    await userEvent.type(within(modal).getByLabelText('Máximo de pacientes'), '0');
    await userEvent.type(within(modal).getByLabelText('Máximo de nutriólogos'), '1.5');
    await userEvent.click(within(modal).getByRole('button', { name: 'Crear plan' }));

    expect(await within(modal).findByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(within(modal).getByText('El precio no puede ser negativo')).toBeInTheDocument();
    expect(
      within(modal).getByText('El máximo de pacientes debe ser al menos 1'),
    ).toBeInTheDocument();
    expect(
      within(modal).getByText('El máximo de nutriólogos debe ser al menos 1'),
    ).toBeInTheDocument();
    expect(envios).toHaveLength(0);
  });

  it('editar abre el plan con sus valores y manda el cambio con el estado', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Profesional' }));
    const modal = await screen.findByRole('dialog', { name: 'Editar el plan Profesional' });
    expect(within(modal).getByLabelText('Nombre')).toHaveValue('Profesional');
    expect(within(modal).getByLabelText('Precio mensual (MXN)')).toHaveValue(499);
    expect(within(modal).getByLabelText('Máximo de pacientes')).toHaveValue(150);
    expect(within(modal).getByLabelText(/Plan activo/)).toBeChecked();

    await userEvent.clear(within(modal).getByLabelText('Precio mensual (MXN)'));
    await userEvent.type(within(modal).getByLabelText('Precio mensual (MXN)'), '549');
    await userEvent.click(within(modal).getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(envios[0]).toEqual({
      metodo: 'PUT',
      id: '2',
      cuerpo: {
        nombre: 'Profesional',
        precioMensual: 549,
        maxPacientes: 150,
        maxNutriologos: 3,
        activo: true,
      },
    });
    expect(screen.getByText('Plan actualizado.')).toBeInTheDocument();
  });

  it('un máximo vacío al editar vuelve el plan ilimitado', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Básico' }));
    const modal = await screen.findByRole('dialog', { name: 'Editar el plan Básico' });

    await userEvent.clear(within(modal).getByLabelText('Máximo de pacientes'));
    await userEvent.click(within(modal).getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(envios).toHaveLength(1));
    expect(envios[0].cuerpo.maxPacientes).toBeNull();
  });

  it('no se puede desactivar el último plan activo: muestra el 409 y no cierra', async () => {
    respuestaDeEdicion = () =>
      HttpResponse.json(
        { title: 'Conflicto', detail: 'No se puede desactivar el último plan activo.' },
        { status: 409 },
      );
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Profesional' }));
    const modal = await screen.findByRole('dialog', { name: 'Editar el plan Profesional' });

    await userEvent.click(within(modal).getByLabelText(/Plan activo/));
    await userEvent.click(within(modal).getByRole('button', { name: 'Guardar cambios' }));

    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      'No se puede desactivar el último plan activo.',
    );
    expect(envios[0].cuerpo.activo).toBe(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('un nombre repetido muestra el 409 del servidor', async () => {
    respuestaDeEdicion = () =>
      HttpResponse.json(
        { title: 'Conflicto', detail: 'Ya existe un plan con ese nombre.' },
        { status: 409 },
      );
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Básico' }));
    const modal = await screen.findByRole('dialog', { name: 'Editar el plan Básico' });

    await userEvent.clear(within(modal).getByLabelText('Nombre'));
    await userEvent.type(within(modal).getByLabelText('Nombre'), 'Clínica');
    await userEvent.click(within(modal).getByRole('button', { name: 'Guardar cambios' }));

    expect(await within(modal).findByRole('alert')).toHaveTextContent(
      'Ya existe un plan con ese nombre.',
    );
  });

  it('cancelar cierra el modal sin enviar', async () => {
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo plan' }));

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(envios).toHaveLength(0);
  });

  it('si el catálogo no carga muestra el error', async () => {
    servidor.use(
      http.get('*/api/admin/planes', () =>
        HttpResponse.json(
          { title: 'Error', detail: 'No pudimos cargar los planes.' },
          { status: 500 },
        ),
      ),
    );
    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los planes.');
  });
});
