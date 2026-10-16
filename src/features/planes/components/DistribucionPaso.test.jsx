import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DISTRIBUCION_DE_ANA, GRUPOS, PLAN_DE_ANA, TIEMPOS } from '../../../test/datosAna';
import { planesService } from '../services/planesService';

import DistribucionPaso from './DistribucionPaso';

vi.mock('../services/planesService', () => ({
  planesService: {
    obtenerDistribucion: vi.fn(),
    listarGrupos: vi.fn(),
    listarTiemposComida: vi.fn(),
    guardarDistribucion: vi.fn(),
  },
}));

function renderizar(plan = PLAN_DE_ANA) {
  const alAtras = vi.fn();
  const alContinuar = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <DistribucionPaso plan={plan} onAtras={alAtras} onContinuar={alContinuar} />
    </QueryClientProvider>,
  );
  return { alAtras, alContinuar, usuario: userEvent.setup() };
}

const celda = (subgrupo, tiempo) =>
  screen.getByRole('spinbutton', { name: `${subgrupo}, ${tiempo}` });

describe('DistribucionPaso', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.obtenerDistribucion.mockResolvedValue(DISTRIBUCION_DE_ANA);
    planesService.listarGrupos.mockResolvedValue(GRUPOS);
    planesService.listarTiemposComida.mockResolvedValue(TIEMPOS);
    planesService.guardarDistribucion.mockResolvedValue(DISTRIBUCION_DE_ANA);
  });

  it('la cuadrícula suma bien con los valores de Ana', async () => {
    renderizar();

    expect(await screen.findByText('Energía por tiempo (kcal)')).toBeInTheDocument();
    const fila = screen.getByText('Energía por tiempo (kcal)').closest('tr');
    expect(within(fila).getByText('440')).toBeInTheDocument();
    expect(within(fila).getByText('130')).toBeInTheDocument();
    expect(within(fila).getByText('550')).toBeInTheDocument();
    expect(within(fila).getByText('117.5')).toBeInTheDocument();
    expect(within(fila).getByText('370')).toBeInTheDocument();
    expect(within(fila).getByText('1607.5')).toBeInTheDocument();
    const leche = screen.getByText('Leche descremada').closest('tr');
    expect(within(leche).getByText('1.5')).toBeInTheDocument();
    expect(within(leche).getByText('142.5')).toBeInTheDocument();
  });

  it('muestra la adecuación 100.5 / 105.6 / 97.5 / 97.5 % y el aviso de éxito', async () => {
    renderizar();

    expect(await screen.findByText('100.5 %')).toBeInTheDocument();
    expect(screen.getByText('105.6 %')).toBeInTheDocument();
    expect(screen.getAllByText('97.5 %')).toHaveLength(2);
    expect(screen.getByText('1607.5 / 1600 kcal ·', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('La distribución cumple el objetivo energético.')).toBeInTheDocument();
  });

  it('recalcula los totales al editar una celda y avisa si sale del 90–110 %', async () => {
    const { usuario } = renderizar();
    await screen.findByText('100.5 %');

    const cereales = celda('Cereales sin grasa', 'Comida');
    await usuario.clear(cereales);
    await usuario.type(cereales, '10');

    // 7 → 14 equivalentes de cereal: la energía se dispara.
    expect(await screen.findByText(/Fuera del 90–110 %/)).toBeInTheDocument();
    expect(
      screen.queryByText('La distribución cumple el objetivo energético.'),
    ).not.toBeInTheDocument();
  });

  it('se navega con las flechas entre celdas', async () => {
    const { usuario } = renderizar();
    const desayunoVerduras = await screen.findByRole('spinbutton', { name: 'Verduras, Desayuno' });

    desayunoVerduras.focus();
    await usuario.keyboard('{ArrowDown}');
    expect(celda('Frutas', 'Desayuno')).toHaveFocus();
    await usuario.keyboard('{ArrowRight}');
    expect(celda('Frutas', 'Col. matutina')).toHaveFocus();
    await usuario.keyboard('{ArrowUp}');
    expect(celda('Verduras', 'Col. matutina')).toHaveFocus();
    await usuario.keyboard('{ArrowLeft}');
    expect(celda('Verduras', 'Desayuno')).toHaveFocus();
    // Las flechas ↑↓ en el borde no deben cambiar el valor.
    await usuario.keyboard('{ArrowUp}');
    expect(celda('Verduras', 'Desayuno')).toHaveValue(1);
  });

  it('«Mostrar solo los usados» oculta los subgrupos sin equivalentes', async () => {
    const { usuario } = renderizar();
    await screen.findByText('100.5 %');
    for (const nombre of ['Leguminosas', 'Frutas']) {
      const cero = celda(nombre, 'Desayuno');
      if (nombre === 'Frutas') {
        await usuario.clear(cero);
        await usuario.type(cero, '0');
        await usuario.clear(celda('Frutas', 'Col. matutina'));
        await usuario.type(celda('Frutas', 'Col. matutina'), '0');
      }
    }

    await usuario.click(screen.getByLabelText('Mostrar solo los usados'));

    expect(screen.queryByRole('spinbutton', { name: 'Frutas, Desayuno' })).not.toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Verduras, Desayuno' })).toBeInTheDocument();
  });

  it('guarda solo las celdas mayores a 0 y luego continúa', async () => {
    const { usuario, alContinuar } = renderizar();
    await screen.findByText('100.5 %');
    const verduras = celda('Verduras', 'Desayuno');
    await usuario.clear(verduras);
    await usuario.type(verduras, '0');

    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    await waitFor(() => expect(alContinuar).toHaveBeenCalled());
    const [id, celdas] = planesService.guardarDistribucion.mock.calls[0];
    expect(id).toBe(7);
    expect(celdas).toHaveLength(19);
    expect(celdas).not.toContainEqual(
      expect.objectContaining({ tiempoComida: 'DESAYUNO', subgrupoId: 1 }),
    );
    expect(celdas.every((c) => c.equivalentes > 0)).toBe(true);
  });

  it('sin cambios, Continuar no vuelve a guardar', async () => {
    const { usuario, alContinuar } = renderizar();
    await screen.findByText('100.5 %');

    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(alContinuar).toHaveBeenCalled();
    expect(planesService.guardarDistribucion).not.toHaveBeenCalled();
  });

  it('los equivalentes que no son múltiplos de 0.5 bloquean el guardado', async () => {
    const { usuario } = renderizar();
    await screen.findByText('100.5 %');
    const verduras = celda('Verduras', 'Desayuno');
    await usuario.clear(verduras);
    await usuario.type(verduras, '0.3');

    expect(screen.getByText(/múltiplos de 0\.5/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar/ })).toBeDisabled();
  });

  it('un plan activo es de solo lectura', async () => {
    renderizar({ ...PLAN_DE_ANA, editable: false });

    expect(
      await screen.findByText('El plan ya está activo; duplícalo para hacer cambios.'),
    ).toBeInTheDocument();
    expect(celda('Verduras', 'Desayuno')).toHaveAttribute('readonly');
  });

  it('muestra el error del servidor al guardar', async () => {
    planesService.guardarDistribucion.mockRejectedValue(
      new Error('Los equivalentes deben ser múltiplos de 0.5.'),
    );
    const { usuario } = renderizar();
    await screen.findByText('100.5 %');
    await usuario.type(celda('Verduras', 'Desayuno'), '5');

    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('múltiplos de 0.5');
  });
});
