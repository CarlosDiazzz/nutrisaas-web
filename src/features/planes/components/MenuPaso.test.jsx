import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CATALOGO_PARA_MENU,
  DISTRIBUCION_DE_ANA,
  GRUPOS,
  MENU_DE_ANA,
  PLAN_DE_ANA,
  TIEMPOS,
} from '../../../test/datosAna';
import { planesService } from '../services/planesService';

import MenuPaso from './MenuPaso';

vi.mock('../services/planesService', () => ({
  planesService: {
    obtenerMenu: vi.fn(),
    guardarMenu: vi.fn(),
    copiarDia: vi.fn(),
    obtenerDistribucion: vi.fn(),
    listarGrupos: vi.fn(),
    listarTiemposComida: vi.fn(),
    buscarAlimentos: vi.fn(),
  },
}));

const ESPERA_GUARDADO = { timeout: 3000 };

function renderizar(plan = PLAN_DE_ANA) {
  const alAtras = vi.fn();
  const alContinuar = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MenuPaso plan={plan} onAtras={alAtras} onContinuar={alContinuar} />
    </QueryClientProvider>,
  );
  return { alAtras, alContinuar, usuario: userEvent.setup() };
}

const zona = (nombre) => screen.getByRole('region', { name: nombre });

describe('MenuPaso', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.obtenerMenu.mockResolvedValue(MENU_DE_ANA);
    planesService.obtenerDistribucion.mockResolvedValue(DISTRIBUCION_DE_ANA);
    planesService.listarGrupos.mockResolvedValue(GRUPOS);
    planesService.listarTiemposComida.mockResolvedValue(TIEMPOS);
    planesService.buscarAlimentos.mockResolvedValue(CATALOGO_PARA_MENU);
    planesService.guardarMenu.mockImplementation(async (_id, solicitud) => ({
      ...MENU_DE_ANA,
      guardado: solicitud,
    }));
  });

  it('muestra el lunes con porciones, contadores y el aviso de intolerancia', async () => {
    renderizar();

    const desayuno = await screen.findByRole('region', { name: 'Desayuno' });
    expect(within(desayuno).getByText('Leche descremada')).toBeInTheDocument();
    expect(within(desayuno).getByText('Intolerancia: lactosa')).toBeInTheDocument();
    expect(within(desayuno).getByText('Leche 1/1')).toBeInTheDocument();
    expect(within(zona('Comida')).getByText('3 piezas', { exact: false })).toBeInTheDocument();
    expect(within(zona('Comida')).getByText('Cereales 3/3')).toBeInTheDocument();
    expect(within(zona('Comida')).getByText('Aceites 0/2')).toBeInTheDocument();
    expect(
      screen.getByText('Aviso orientativo; revisa la etiqueta del alimento.'),
    ).toBeInTheDocument();
  });

  it('agrega un alimento con el botón accesible y sube el contador (aceites 0/2 → 1/2)', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Comida' });

    await usuario.click(await screen.findByRole('button', { name: 'Agregar Aguacate' }));
    await usuario.click(screen.getByRole('menuitem', { name: 'Comida' }));

    expect(within(zona('Comida')).getByText('Aguacate')).toBeInTheDocument();
    expect(within(zona('Comida')).getByText('⅓ pieza', { exact: false })).toBeInTheDocument();
    expect(within(zona('Comida')).getByText('Aceites 1/2')).toBeInTheDocument();
    await waitFor(() => expect(planesService.guardarMenu).toHaveBeenCalled(), ESPERA_GUARDADO);
    const [planId, solicitud] = planesService.guardarMenu.mock.calls[0];
    expect(planId).toBe(7);
    expect(solicitud.elementos).toContainEqual({
      diaSemana: 1,
      tiempoComida: 'COMIDA',
      alimentoId: 5,
      equivalentes: 1,
    });
    expect(solicitud.elementos).toHaveLength(3);
    expect(await screen.findByText('Guardado')).toBeInTheDocument();
  });

  it('el botón «Agregar» funciona solo con teclado (Enter no inicia el arrastre)', async () => {
    const { usuario } = renderizar();
    const boton = await screen.findByRole('button', { name: 'Agregar Aguacate' });

    boton.focus();
    await usuario.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Comida' })).toBeInTheDocument();
    await usuario.click(screen.getByRole('menuitem', { name: 'Comida' }));

    expect(within(zona('Comida')).getByText('Aceites 1/2')).toBeInTheDocument();
  });

  it('cambia los equivalentes con un clic en «n eq» (paso 0.5)', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(
      screen.getByRole('button', { name: 'Cambiar equivalentes de Leche descremada' }),
    );
    const campo = screen.getByLabelText('Equivalentes de Leche descremada');
    expect(campo).toHaveAttribute('step', '0.5');
    await usuario.clear(campo);
    await usuario.type(campo, '1.5{Enter}');

    expect(within(zona('Desayuno')).getByText('1.5 eq')).toBeInTheDocument();
    expect(within(zona('Desayuno')).getByText('Leche 1.5/1')).toBeInTheDocument();
    await waitFor(() => expect(planesService.guardarMenu).toHaveBeenCalled(), ESPERA_GUARDADO);
    expect(planesService.guardarMenu.mock.calls[0][1].elementos).toContainEqual({
      diaSemana: 1,
      tiempoComida: 'DESAYUNO',
      alimentoId: 9,
      equivalentes: 1.5,
    });
  });

  it('ignora un valor que no es múltiplo de 0.5', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(
      screen.getByRole('button', { name: 'Cambiar equivalentes de Leche descremada' }),
    );
    const campo = screen.getByLabelText('Equivalentes de Leche descremada');
    await usuario.clear(campo);
    await usuario.type(campo, '1.3{Enter}');

    expect(within(zona('Desayuno')).getByText('1 eq')).toBeInTheDocument();
    expect(planesService.guardarMenu).not.toHaveBeenCalled();
  });

  it('quita un alimento con la ✕ y lo guarda', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(screen.getByRole('button', { name: 'Quitar Leche descremada' }));

    expect(within(zona('Desayuno')).queryByText('Leche descremada')).not.toBeInTheDocument();
    expect(within(zona('Desayuno')).getByText('Leche 0/1')).toBeInTheDocument();
    await waitFor(() => expect(planesService.guardarMenu).toHaveBeenCalled(), ESPERA_GUARDADO);
    expect(planesService.guardarMenu.mock.calls[0][1].elementos).toHaveLength(1);
  });

  it('agrupa varios cambios seguidos en un solo guardado (800 ms después del último)', async () => {
    const { usuario } = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Agregar Aguacate' }));
    await usuario.click(screen.getByRole('menuitem', { name: 'Comida' }));
    await usuario.click(screen.getByRole('button', { name: 'Agregar Aguacate' }));
    await usuario.click(screen.getByRole('menuitem', { name: 'Cena' }));

    expect(planesService.guardarMenu).not.toHaveBeenCalled();
    expect(screen.getByText('Guardando…')).toBeInTheDocument();
    await waitFor(
      () => expect(planesService.guardarMenu).toHaveBeenCalledTimes(1),
      ESPERA_GUARDADO,
    );
    expect(planesService.guardarMenu.mock.calls[0][1].elementos).toHaveLength(4);
  });

  it('si el servidor falla, revierte el cambio y muestra una alerta', async () => {
    planesService.guardarMenu.mockRejectedValue(
      new Error('El alimento 5 no existe o está desactivado.'),
    );
    const { usuario } = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Agregar Aguacate' }));
    await usuario.click(screen.getByRole('menuitem', { name: 'Comida' }));
    expect(within(zona('Comida')).getByText('Aguacate')).toBeInTheDocument();

    expect(await screen.findByRole('alert', {}, ESPERA_GUARDADO)).toHaveTextContent(
      'No se pudo guardar el menú; se restauró la última versión guardada. El alimento 5 no existe o está desactivado.',
    );
    expect(within(zona('Comida')).queryByText('Aguacate')).not.toBeInTheDocument();
    expect(within(zona('Comida')).getByText('Aceites 0/2')).toBeInTheDocument();
  });

  it('cambiar de día muestra el menú de ese día', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(screen.getByRole('button', { name: 'Martes' }));

    expect(within(zona('Desayuno')).queryByText('Leche descremada')).not.toBeInTheDocument();
    expect(within(zona('Desayuno')).getByText(/suelta aquí para agregar/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Martes' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('copia el lunes a los días elegidos', async () => {
    planesService.copiarDia.mockResolvedValue(MENU_DE_ANA);
    const { usuario } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(screen.getByRole('button', { name: /Copiar lunes a/ }));
    const modal = screen.getByRole('dialog', { name: 'Copiar lunes a…' });
    expect(within(modal).queryByLabelText('Lunes')).not.toBeInTheDocument();
    await usuario.click(within(modal).getByLabelText('Martes'));
    await usuario.click(within(modal).getByLabelText('Miércoles'));
    await usuario.click(within(modal).getByRole('button', { name: 'Copiar' }));

    await waitFor(() =>
      expect(planesService.copiarDia).toHaveBeenCalledWith(7, { origen: 1, destinos: [2, 3] }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('el buscador filtra con una pausa de 300 ms y los chips por grupo', async () => {
    const { usuario } = renderizar();
    await screen.findByRole('button', { name: 'Agregar Aguacate' });

    await usuario.type(screen.getByPlaceholderText('Buscar alimento'), 'agua');
    await waitFor(() =>
      expect(planesService.buscarAlimentos).toHaveBeenLastCalledWith({
        q: 'agua',
        grupoId: undefined,
      }),
    );
    expect(planesService.buscarAlimentos.mock.calls.filter(([f]) => f.q !== '')).toHaveLength(1);

    await usuario.click(screen.getByRole('button', { name: 'Aceites' }));
    await waitFor(() =>
      expect(planesService.buscarAlimentos).toHaveBeenLastCalledWith({ q: 'agua', grupoId: 7 }),
    );
    expect(screen.getByRole('button', { name: 'Aceites' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('un plan activo es de solo lectura', async () => {
    renderizar({ ...PLAN_DE_ANA, editable: false });

    expect(
      await screen.findByText('El plan ya está activo; duplícalo para hacer cambios.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Agregar Aguacate' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Quitar Leche descremada' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Copiar lunes a/ })).not.toBeInTheDocument();
  });

  it('Atrás y Continuar navegan entre pasos', async () => {
    const { usuario, alAtras, alContinuar } = renderizar();
    await screen.findByRole('region', { name: 'Desayuno' });

    await usuario.click(screen.getByRole('button', { name: /Atrás/ }));
    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(alAtras).toHaveBeenCalled();
    expect(alContinuar).toHaveBeenCalled();
  });
});
