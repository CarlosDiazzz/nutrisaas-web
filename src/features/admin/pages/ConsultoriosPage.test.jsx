import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { CONSULTORIOS, NUTRISALUD, PLANES_ADMIN, pagina } from '../../../test/adminDePrueba';

import ConsultoriosPage from './ConsultoriosPage';

let consultas;
let respuesta;

const servidor = setupServer(
  http.get('*/api/admin/planes', () => HttpResponse.json(PLANES_ADMIN)),
  http.get('*/api/admin/consultorios', ({ request }) => {
    consultas.push(new URL(request.url).searchParams);
    return typeof respuesta === 'function' ? respuesta() : HttpResponse.json(respuesta);
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => {
  consultas = [];
  respuesta = pagina(CONSULTORIOS);
});
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());

function Ubicacion() {
  const { pathname, search } = useLocation();
  return <p data-testid="ubicacion">{pathname + search}</p>;
}

function renderizar(ruta = '/admin/consultorios') {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={[ruta]}>
        <ConsultoriosPage />
        <Ubicacion />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const ultima = () => consultas[consultas.length - 1];

describe('ConsultoriosPage', () => {
  it('lista los consultorios con su responsable, plan, situación, conteos y vencimiento', async () => {
    renderizar();

    const tabla = await screen.findByRole('table');
    const fila = within(tabla).getByText('NutriSalud').closest('tr');
    expect(within(fila).getByText('Laura Méndez Torres')).toBeInTheDocument();
    expect(within(fila).getByText('Profesional')).toBeInTheDocument();
    expect(within(fila).getByText('Al corriente')).toBeInTheDocument();
    expect(within(fila).getByText('3')).toBeInTheDocument();
    expect(within(fila).getByText('142')).toBeInTheDocument();
    expect(within(fila).getByText('30/11/2026')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–6 de 6 consultorios')).toBeInTheDocument();
  });

  it('un consultorio suspendido muestra «—» en «Vence»', async () => {
    renderizar();

    const fila = (await screen.findByText('Bienestar Etla')).closest('tr');
    expect(within(fila).getByText('Suspendido')).toBeInTheDocument();
    expect(within(fila).getByText('—')).toBeInTheDocument();
  });

  it('en la prueba la insignia dice «Prueba por vencer» y la lista no rotula el plan como prueba', async () => {
    renderizar();

    const fila = (await screen.findByText('Nutrición Integral Mitla')).closest('tr');
    expect(within(fila).getByText('Prueba por vencer')).toBeInTheDocument();
    expect(within(fila).getByText('Profesional')).toBeInTheDocument();
  });

  it('cada fila lleva a su detalle', async () => {
    renderizar();

    expect(await screen.findByRole('link', { name: 'Ver detalle de NutriSalud' })).toHaveAttribute(
      'href',
      '/admin/consultorios/1',
    );
  });

  it('la primera consulta pide la página 0 de 10 sin filtros', async () => {
    renderizar();
    await screen.findByRole('table');

    expect(ultima().get('page')).toBe('0');
    expect(ultima().get('size')).toBe('10');
    expect(ultima().has('q')).toBe(false);
    expect(ultima().has('situacion')).toBe(false);
    expect(ultima().has('planId')).toBe(false);
  });

  // ---------- filtros en la URL ----------

  it('el filtro de situación se escribe en la URL y se manda al servidor', async () => {
    renderizar();
    await screen.findByRole('table');

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por situación'), 'VENCIDA');

    await waitFor(() =>
      expect(screen.getByTestId('ubicacion')).toHaveTextContent(
        '/admin/consultorios?situacion=VENCIDA',
      ),
    );
    await waitFor(() => expect(ultima().get('situacion')).toBe('VENCIDA'));
  });

  it('el filtro de plan usa los planes del catálogo y viaja como planId', async () => {
    renderizar();
    await screen.findByRole('table');
    await screen.findByRole('option', { name: 'Clínica' });

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por plan'), 'Clínica');

    await waitFor(() => expect(screen.getByTestId('ubicacion')).toHaveTextContent('plan=3'));
    await waitFor(() => expect(ultima().get('planId')).toBe('3'));
  });

  it('volver a «todas» quita el filtro de la URL', async () => {
    renderizar('/admin/consultorios?situacion=VENCIDA');
    await screen.findByRole('table');
    expect(screen.getByLabelText('Filtrar por situación')).toHaveValue('VENCIDA');

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por situación'), '');

    await waitFor(() =>
      expect(screen.getByTestId('ubicacion')).toHaveTextContent(/^\/admin\/consultorios$/),
    );
  });

  it('abre con los filtros que trae la URL (se pueden compartir y recargar)', async () => {
    renderizar('/admin/consultorios?situacion=POR_VENCER&plan=1&q=vida&pagina=2');

    await screen.findByRole('table');
    expect(screen.getByLabelText('Filtrar por situación')).toHaveValue('POR_VENCER');
    expect(screen.getByLabelText('Buscar consultorio o responsable')).toHaveValue('vida');
    expect(ultima().get('situacion')).toBe('POR_VENCER');
    expect(ultima().get('planId')).toBe('1');
    expect(ultima().get('q')).toBe('vida');
    expect(ultima().get('page')).toBe('1');
    await waitFor(() => expect(screen.getByLabelText('Filtrar por plan')).toHaveValue('1'));
  });

  it('cambiar un filtro vuelve a la primera página', async () => {
    respuesta = pagina(CONSULTORIOS, { total: 25, pagina: 1 });
    renderizar('/admin/consultorios?pagina=2');
    await screen.findByRole('table');

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por situación'), 'AL_CORRIENTE');

    await waitFor(() => expect(screen.getByTestId('ubicacion')).not.toHaveTextContent('pagina='));
    await waitFor(() => expect(ultima().get('page')).toBe('0'));
  });

  // ---------- búsqueda con debounce ----------

  it('la búsqueda espera a que se deje de escribir: una sola consulta con el texto completo', async () => {
    renderizar();
    await screen.findByRole('table');
    const antes = consultas.length;

    await userEvent.type(screen.getByLabelText('Buscar consultorio o responsable'), 'mitla');

    await waitFor(() => expect(ultima().get('q')).toBe('mitla'));
    expect(consultas.slice(antes).filter((c) => c.has('q'))).toHaveLength(1);
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('q=mitla');
  });

  it('borrar la búsqueda la quita de la URL', async () => {
    renderizar('/admin/consultorios?q=mitla');
    await screen.findByRole('table');

    await userEvent.clear(screen.getByLabelText('Buscar consultorio o responsable'));

    await waitFor(() =>
      expect(screen.getByTestId('ubicacion')).toHaveTextContent(/^\/admin\/consultorios$/),
    );
  });

  // ---------- paginación ----------

  it('la paginación pide la página siguiente y la deja en la URL', async () => {
    respuesta = pagina(CONSULTORIOS, { total: 15 });
    renderizar();
    expect(await screen.findByText('Mostrando 1–6 de 15 consultorios')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));

    await waitFor(() => expect(screen.getByTestId('ubicacion')).toHaveTextContent('pagina=2'));
    await waitFor(() => expect(ultima().get('page')).toBe('1'));
  });

  it('sin resultados no hay paginación', async () => {
    respuesta = pagina([]);
    renderizar();

    expect(await screen.findByText('No hay consultorios con esos filtros.')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Paginación' })).not.toBeInTheDocument();
  });

  // ---------- requieren atención ----------

  it('con ?atencion=1 manda el filtro y muestra una etiqueta que se puede quitar', async () => {
    renderizar('/admin/consultorios?atencion=1');
    await screen.findByRole('table');

    expect(ultima().get('atencion')).toBe('true');
    expect(screen.getByText('Solo los que requieren atención')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Quitar el filtro de atención' }));

    await waitFor(() =>
      expect(screen.queryByText('Solo los que requieren atención')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(consultas.some((c) => !c.has('atencion'))).toBe(true));
  });

  // ---------- error ----------

  it('si el servidor falla muestra su mensaje', async () => {
    respuesta = () =>
      HttpResponse.json(
        { title: 'Error', detail: 'No pudimos cargar los consultorios.' },
        { status: 500 },
      );
    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos cargar los consultorios.',
    );
  });

  it('con un solo resultado muestra solo esa fila', async () => {
    respuesta = pagina([NUTRISALUD]);
    renderizar();

    expect(await screen.findByText('Mostrando 1–1 de 1 consultorios')).toBeInTheDocument();
    expect(screen.queryByText('Bienestar Etla')).not.toBeInTheDocument();
  });
});
