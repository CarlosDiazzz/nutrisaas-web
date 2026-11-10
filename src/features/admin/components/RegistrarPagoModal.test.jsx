import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { DETALLE_NUTRIFIT, DETALLE_NUTRISALUD, PLANES_ADMIN } from '../../../test/adminDePrueba';

import RegistrarPagoModal from './RegistrarPagoModal';

let cuerpos;
let respuesta;
const servidor = setupServer(
  http.post('*/api/admin/consultorios/:id/pagos', async ({ request }) => {
    cuerpos.push(await request.json());
    return respuesta();
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
beforeEach(() => {
  cuerpos = [];
  respuesta = () =>
    HttpResponse.json(
      { id: 9, inicio: '2026-12-01', vence: '2026-12-31', plan: 'Profesional' },
      { status: 201 },
    );
  vi.useRealTimers();
});

function renderizar(consultorio = DETALLE_NUTRISALUD, props = {}) {
  const onRegistrado = vi.fn();
  const onCerrar = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RegistrarPagoModal
        consultorio={consultorio}
        planes={PLANES_ADMIN}
        onRegistrado={onRegistrado}
        onCerrar={onCerrar}
        {...props}
      />
    </QueryClientProvider>,
  );
  return { onRegistrado, onCerrar };
}

const campo = (nombre) => screen.getByLabelText(nombre);

describe('RegistrarPagoModal', () => {
  it('abre con el plan actual, un mes, el periodo siguiente y el monto propuesto (NutriSalud: 01/12 – 31/12, $499.00)', () => {
    renderizar();

    expect(
      screen.getByRole('dialog', { name: 'Registrar pago y extender suscripción' }),
    ).toBeInTheDocument();
    expect(screen.getByText('NutriSalud · Profesional')).toBeInTheDocument();
    expect(campo('Plan')).toHaveDisplayValue('Profesional · $499.00 / mes');
    expect(campo('Meses')).toHaveValue(1);
    expect(campo('Nuevo periodo')).toHaveValue('01/12/2026 – 31/12/2026');
    expect(campo('Monto')).toHaveValue(499);
    expect(campo('Método')).toHaveDisplayValue('Transferencia');
    expect(screen.getByText('Propuesto: $499.00')).toBeInTheDocument();
  });

  it('muestra el plan y el precio de cada plan activo', () => {
    renderizar();

    ['Básico · $299.00 / mes', 'Profesional · $499.00 / mes', 'Clínica · $899.00 / mes'].forEach(
      (texto) => expect(screen.getByRole('option', { name: texto })).toBeInTheDocument(),
    );
  });

  it('al cambiar los meses recalcula el periodo y el monto propuesto', async () => {
    renderizar();

    await userEvent.clear(campo('Meses'));
    await userEvent.type(campo('Meses'), '3');

    expect(campo('Nuevo periodo')).toHaveValue('01/12/2026 – 28/02/2027');
    expect(campo('Monto')).toHaveValue(1497);
    expect(screen.getByText('Propuesto: $1,497.00')).toBeInTheDocument();
  });

  it('al cambiar el plan recalcula el monto con el precio de ese plan', async () => {
    renderizar();

    await userEvent.selectOptions(campo('Plan'), 'Clínica · $899.00 / mes');

    expect(campo('Monto')).toHaveValue(899);
  });

  it('el monto se puede corregir (descuento) y se conserva hasta que cambien el plan o los meses', async () => {
    renderizar();

    await userEvent.clear(campo('Monto'));
    await userEvent.type(campo('Monto'), '450');
    expect(campo('Monto')).toHaveValue(450);
    expect(screen.getByText('Propuesto: $499.00')).toBeInTheDocument();

    await userEvent.clear(campo('Meses'));
    await userEvent.type(campo('Meses'), '2');

    expect(campo('Monto')).toHaveValue(998);
  });

  it('con una referencia que no se toca, el cálculo sigue el plan y los meses', async () => {
    renderizar();

    await userEvent.type(campo('Referencia'), 'SPEI 8827331');
    await userEvent.selectOptions(campo('Plan'), 'Básico · $299.00 / mes');

    expect(campo('Monto')).toHaveValue(299);
    expect(campo('Referencia')).toHaveValue('SPEI 8827331');
  });

  it('con el consultorio vencido el periodo empieza hoy y la nota lo dice', () => {
    renderizar(DETALLE_NUTRIFIT);

    expect(campo('Nuevo periodo')).toHaveValue('08/11/2026 – 07/12/2026');
    expect(screen.getByText('El periodo empieza hoy.')).toBeInTheDocument();
  });

  it('con el consultorio al corriente la nota dice que empieza al día siguiente de que termina el actual', () => {
    renderizar();

    expect(
      screen.getByText('El periodo empieza al día siguiente de que termina el actual.'),
    ).toBeInTheDocument();
  });

  it('enviar manda el plan, los meses, el monto, el método, la referencia y la fecha de pago', async () => {
    const { onRegistrado } = renderizar();
    await userEvent.type(campo('Referencia'), 'SPEI 8827331');

    await userEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));

    await waitFor(() => expect(onRegistrado).toHaveBeenCalledOnce());
    expect(cuerpos[0]).toMatchObject({
      planId: 2,
      meses: 1,
      monto: 499,
      metodo: 'TRANSFERENCIA',
      referencia: 'SPEI 8827331',
    });
    expect(cuerpos[0].pagadoEl).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(onRegistrado.mock.calls[0][0]).toMatchObject({
      inicio: '2026-12-01',
      vence: '2026-12-31',
    });
  });

  it('una referencia vacía se manda como nula', async () => {
    renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));

    await waitFor(() => expect(cuerpos).toHaveLength(1));
    expect(cuerpos[0].referencia).toBeNull();
  });

  it('valida los meses, el monto y la fecha antes de enviar', async () => {
    renderizar();

    await userEvent.clear(campo('Meses'));
    await userEvent.type(campo('Meses'), '13');
    await userEvent.clear(campo('Monto'));
    await userEvent.type(campo('Monto'), '0');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));

    expect(await screen.findByText('Los meses van de 1 a 12')).toBeInTheDocument();
    expect(screen.getByText('El monto debe ser mayor a 0')).toBeInTheDocument();
    expect(cuerpos).toHaveLength(0);
    expect(campo('Nuevo periodo')).toHaveValue('—');
  });

  it('una fecha de pago futura se rechaza', async () => {
    renderizar();

    await userEvent.clear(campo('Fecha de pago'));
    await userEvent.type(campo('Fecha de pago'), '2999-01-01');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));

    expect(await screen.findByText('La fecha de pago no puede ser futura')).toBeInTheDocument();
    expect(cuerpos).toHaveLength(0);
  });

  it('muestra el error del servidor y deja el modal abierto', async () => {
    respuesta = () =>
      HttpResponse.json({ title: 'No encontrado', detail: 'Plan no encontrado.' }, { status: 404 });
    const { onRegistrado, onCerrar } = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Plan no encontrado.');
    expect(onRegistrado).not.toHaveBeenCalled();
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('cancelar cierra sin enviar', async () => {
    const { onCerrar } = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCerrar).toHaveBeenCalledOnce();
    expect(cuerpos).toHaveLength(0);
  });
});
