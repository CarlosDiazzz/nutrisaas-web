import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { RESUMEN, SERIE } from '../../../test/adminDePrueba';

import PanelPage from './PanelPage';

let resumen;
const servidor = setupServer(
  http.get('*/api/admin/resumen/consultorios-por-mes', () => HttpResponse.json(SERIE)),
  http.get('*/api/admin/resumen', () => HttpResponse.json(resumen)),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());

function renderizar(datos = RESUMEN) {
  resumen = datos;
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <PanelPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PanelPage', () => {
  it('muestra las cuatro estadísticas con su detalle', async () => {
    renderizar();

    expect(await screen.findByText('Consultorios activos')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('3 de pago · 1 en prueba')).toBeInTheDocument();
    expect(screen.getByText('Ingreso mensual recurrente')).toBeInTheDocument();
    expect(screen.getByText('$1,697')).toBeInTheDocument();
    expect(screen.getByText('MXN, suscripciones vigentes')).toBeInTheDocument();
    expect(screen.getByText('Por vencer en 7 días')).toBeInTheDocument();
    expect(screen.getByText('1 periodo de prueba')).toBeInTheDocument();
    expect(screen.getByText('Suspendidos o vencidos')).toBeInTheDocument();
    expect(screen.getByText('sin acceso de escritura')).toBeInTheDocument();
  });

  it('pinta en ámbar lo que está por vencer y en rojo lo suspendido o vencido cuando es mayor que cero', async () => {
    renderizar();
    await screen.findByText('Por vencer en 7 días');

    const porVencer = screen.getByText('Por vencer en 7 días').parentElement.querySelector('b');
    const suspendidos = screen.getByText('Suspendidos o vencidos').parentElement.querySelector('b');
    expect(porVencer).toHaveClass('text-aviso-texto');
    expect(suspendidos).toHaveClass('text-peligro');
  });

  it('en cero esas dos cifras no se destacan', async () => {
    renderizar({ ...RESUMEN, porVencer: { total: 0, enPrueba: 0 }, suspendidosOVencidos: 0 });
    await screen.findByText('Por vencer en 7 días');

    expect(
      screen.getByText('Por vencer en 7 días').parentElement.querySelector('b'),
    ).not.toHaveClass('text-aviso-texto');
    expect(
      screen.getByText('Suspendidos o vencidos').parentElement.querySelector('b'),
    ).not.toHaveClass('text-peligro');
    expect(screen.getByText('0 periodos de prueba')).toBeInTheDocument();
  });

  it('dibuja la gráfica de consultorios por mes con el valor de cada mes', async () => {
    renderizar();

    const grafica = await screen.findByRole('img', { name: /Consultorios activos por mes/ });
    ['may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov']
      .filter((m) => m !== 'may')
      .forEach((mes) => expect(grafica).toHaveTextContent(mes));
    expect(grafica).toHaveTextContent('14');
  });

  it('muestra el uso de la plataforma con la nota de que son solo cifras agregadas', async () => {
    renderizar();

    const uso = (await screen.findByRole('region', { name: 'Uso de la plataforma' })).closest(
      'section',
    );
    expect(within(uso).getByText('13')).toBeInTheDocument();
    expect(within(uso).getByText('1,342')).toBeInTheDocument();
    expect(within(uso).getByText('618')).toBeInTheDocument();
    expect(within(uso).getByText('904')).toBeInTheDocument();
    expect(within(uso).getByText('412')).toBeInTheDocument();
    expect(within(uso).getByText('Pacientes con app móvil')).toBeInTheDocument();
    expect(uso).toHaveTextContent('Solo cifras agregadas: el administrador no ve datos clínicos.');
  });

  it('lista los que requieren atención con su plan, situación y vencimiento, y la prueba se rotula', async () => {
    renderizar();

    const tabla = await screen.findByRole('table');
    expect(within(tabla).getByText('NutriFit Huatulco')).toBeInTheDocument();
    expect(within(tabla).getByText('Vencida')).toBeInTheDocument();
    expect(within(tabla).getByText('31/10/2026')).toBeInTheDocument();
    expect(within(tabla).getByText('Profesional (prueba)')).toBeInTheDocument();
    expect(within(tabla).getByText('Prueba por vencer')).toBeInTheDocument();
    expect(within(tabla).getByText('12/11/2026')).toBeInTheDocument();
    expect(within(tabla).getByText('Por vencer')).toBeInTheDocument();
    expect(within(tabla).getByText('Suspendido')).toBeInTheDocument();
    expect(within(tabla).getAllByText('—')).toHaveLength(1);
    expect(
      within(tabla).getByRole('link', { name: 'Ver detalle de NutriFit Huatulco' }),
    ).toHaveAttribute('href', '/admin/consultorios/5');
  });

  it('con más de cinco que requieren atención ofrece «Ver todos» hacia la lista filtrada', async () => {
    renderizar({ ...RESUMEN, totalRequierenAtencion: 7 });

    expect(await screen.findByRole('link', { name: 'Ver todos (7)' })).toHaveAttribute(
      'href',
      '/admin/consultorios?atencion=1',
    );
  });

  it('con cinco o menos no ofrece «Ver todos»', async () => {
    renderizar();
    await screen.findByRole('table');

    expect(screen.queryByRole('link', { name: /Ver todos/ })).not.toBeInTheDocument();
  });

  it('sin consultorios por atender dice que todo está en orden', async () => {
    renderizar({ ...RESUMEN, requierenAtencion: [], totalRequierenAtencion: 0 });

    expect(
      await screen.findByText('Todo en orden: ningún consultorio requiere atención.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('si el resumen falla muestra el error del servidor', async () => {
    servidor.use(
      http.get('*/api/admin/resumen', () =>
        HttpResponse.json(
          { title: 'Error', detail: 'No pudimos calcular el resumen.' },
          { status: 500 },
        ),
      ),
    );
    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos calcular el resumen.');
  });
});
