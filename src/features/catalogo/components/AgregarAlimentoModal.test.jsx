import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import AgregarAlimentoModal from './AgregarAlimentoModal';

const MENSAJE_503 = 'La base de alimentos externa no está disponible; intenta más tarde.';
const FRUTAS = {
  id: 6,
  grupoId: 2,
  nombre: 'Frutas',
  energiaKcal: 60,
  proteinaG: 0,
  lipidosG: 0,
  hidratosG: 15,
};
const GRUPOS = [{ id: 2, nombre: 'Frutas', orden: 2, subgrupos: [FRUTAS] }];
const UNIDADES = [
  { id: 1, nombre: 'pieza', abreviatura: 'pza' },
  { id: 5, nombre: 'gramo', abreviatura: 'g' },
];
const MANZANA = {
  fuente: 'USDA_FDC',
  idExterno: '168203',
  nombre: 'Apples, raw',
  marca: null,
  energiaKcal100g: 52,
  proteinaG100g: 0.26,
  lipidosG100g: 0.17,
  hidratosG100g: 13.8,
  yaImportado: false,
};

const peticiones = { buscar: vi.fn(), guardar: vi.fn(), porcion: vi.fn() };
const servidor = setupServer(
  http.get('*/api/catalogo/grupos', () => HttpResponse.json(GRUPOS)),
  http.get('*/api/catalogo/unidades', () => HttpResponse.json(UNIDADES)),
  http.get('*/api/catalogo/externo/buscar', ({ request }) => {
    peticiones.buscar(new URL(request.url).searchParams.get('q'));
    return HttpResponse.json({
      contenido: [MANZANA],
      pagina: 0,
      totalElementos: 1,
      totalPaginas: 1,
      atribucion: 'Datos: USDA FoodData Central',
    });
  }),
  http.post('*/api/catalogo/externo/sugerir-porcion', async ({ request }) => {
    const cuerpo = await request.json();
    peticiones.porcion(cuerpo);
    if (cuerpo.hidratosG100g == null) {
      // Sin nutrientes (captura manual) el servidor no sugiere nada.
      return HttpResponse.json({
        gramosSugeridos: null,
        nutrienteReferencia: 'hidratos de carbono',
        seAlejaDelPromedio: false,
        aviso: 'No hay datos suficientes para sugerir los gramos; captúralos según el SMAE.',
      });
    }
    const alejado = cuerpo.gramos > 200;
    return HttpResponse.json({
      gramosSugeridos: 108.7,
      nutrienteReferencia: 'hidratos de carbono',
      aporte: { energiaKcal: 56.5 },
      desviacionEnergiaPct: alejado ? 160 : -5.8,
      seAlejaDelPromedio: alejado,
      aviso: alejado
        ? 'Este alimento se aleja del promedio del subgrupo; revisa el subgrupo elegido.'
        : null,
    });
  }),
  http.post('*/api/catalogo/alimentos', async ({ request }) => {
    const cuerpo = await request.json();
    peticiones.guardar(cuerpo);
    return HttpResponse.json({ id: 99, ...cuerpo }, { status: 201 });
  }),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  servidor.resetHandlers();
  vi.clearAllMocks();
});
afterAll(() => servidor.close());

function abrirModal(propiedades = {}) {
  const onCerrar = vi.fn();
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={cliente}>
      <AgregarAlimentoModal onCerrar={onCerrar} {...propiedades} />
    </QueryClientProvider>,
  );
  return { onCerrar, usuario: userEvent.setup() };
}

async function buscarYElegirManzana(usuario) {
  await usuario.type(screen.getByLabelText('Nombre del alimento'), 'apple');
  await usuario.click(screen.getByRole('button', { name: 'Buscar en bases abiertas' }));
  await usuario.click(await screen.findByRole('button', { name: 'Elegir Apples, raw' }));
}

describe('AgregarAlimentoModal', () => {
  it('solo consulta las bases externas al pulsar el botón, no al escribir', async () => {
    const { usuario } = abrirModal();

    await usuario.type(screen.getByLabelText('Nombre del alimento'), 'apple');
    expect(peticiones.buscar).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Buscar en bases abiertas' })).toBeEnabled();

    await usuario.click(screen.getByRole('button', { name: 'Buscar en bases abiertas' }));

    expect(await screen.findByText('Apples, raw')).toBeInTheDocument();
    expect(peticiones.buscar).toHaveBeenCalledExactlyOnceWith('apple');
    expect(screen.getByText('Datos: USDA FoodData Central')).toBeInTheDocument();
  });

  it('sugiere 108.7 g y los muestra con la ayuda del nutriente de referencia', async () => {
    const { usuario } = abrirModal();
    await buscarYElegirManzana(usuario);

    await usuario.selectOptions(await screen.findByLabelText('Subgrupo *'), 'Frutas');

    await waitFor(() =>
      expect(screen.getByLabelText('Gramos de 1 equivalente *')).toHaveValue(108.7),
    );
    expect(screen.getByText('Calculado con hidratos de carbono del subgrupo')).toBeInTheDocument();
    expect(peticiones.porcion).toHaveBeenCalledWith(
      expect.objectContaining({ subgrupoId: 6, hidratosG100g: 13.8 }),
    );
  });

  it('importa con el nombre en español y la porción sugerida', async () => {
    const { usuario, onCerrar } = abrirModal();
    await buscarYElegirManzana(usuario);
    const nombre = await screen.findByLabelText('Nombre en español *');
    await usuario.clear(nombre);
    await usuario.type(nombre, 'Manzana');
    await usuario.selectOptions(screen.getByLabelText('Subgrupo *'), 'Frutas');
    await waitFor(() =>
      expect(screen.getByLabelText('Gramos de 1 equivalente *')).toHaveValue(108.7),
    );

    await usuario.click(screen.getByRole('button', { name: 'Guardar alimento' }));

    await waitFor(() => expect(onCerrar).toHaveBeenCalled());
    expect(peticiones.guardar).toHaveBeenCalledWith(
      expect.objectContaining({
        fuente: 'USDA_FDC',
        fuenteId: '168203',
        nombre: 'Manzana',
        subgrupoId: 6,
        gramosEquivalente: 108.7,
        medidaCantidad: null,
        medidaUnidadId: null,
        hidratosG100g: 13.8,
      }),
    );
  });

  it('avisa cuando los gramos escritos alejan la energía del promedio del subgrupo', async () => {
    const { usuario } = abrirModal();
    await buscarYElegirManzana(usuario);
    await usuario.selectOptions(await screen.findByLabelText('Subgrupo *'), 'Frutas');
    await waitFor(() =>
      expect(screen.getByLabelText('Gramos de 1 equivalente *')).toHaveValue(108.7),
    );

    const gramos = screen.getByLabelText('Gramos de 1 equivalente *');
    await usuario.clear(gramos);
    await usuario.type(gramos, '300');

    expect(
      await screen.findByText(/se aleja del promedio del subgrupo; revisa el subgrupo elegido/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Calculado con/)).not.toBeInTheDocument();
  });

  it('muestra el 503 como alerta dentro del modal', async () => {
    servidor.use(
      http.get('*/api/catalogo/externo/buscar', () =>
        HttpResponse.json(
          { title: 'Servicio externo no disponible', detail: MENSAJE_503 },
          { status: 503 },
        ),
      ),
    );
    const { usuario } = abrirModal();

    await usuario.type(screen.getByLabelText('Nombre del alimento'), 'apple');
    await usuario.click(screen.getByRole('button', { name: 'Buscar en bases abiertas' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(MENSAJE_503);
  });

  it('muestra «Ya importaste este alimento» cuando el servidor responde 409', async () => {
    servidor.use(
      http.post('*/api/catalogo/alimentos', () =>
        HttpResponse.json(
          { title: 'Conflicto', detail: 'Ya importaste este alimento.' },
          { status: 409 },
        ),
      ),
    );
    const { usuario, onCerrar } = abrirModal();
    await buscarYElegirManzana(usuario);
    await usuario.selectOptions(await screen.findByLabelText('Subgrupo *'), 'Frutas');
    await waitFor(() =>
      expect(screen.getByLabelText('Gramos de 1 equivalente *')).toHaveValue(108.7),
    );

    await usuario.click(screen.getByRole('button', { name: 'Guardar alimento' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya importaste este alimento');
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('consulta un producto por código de barras', async () => {
    servidor.use(
      http.get('*/api/catalogo/externo/producto', ({ request }) => {
        expect(new URL(request.url).searchParams.get('codigo')).toBe('3017620422003');
        return HttpResponse.json({
          ...MANZANA,
          fuente: 'OPEN_FOOD_FACTS',
          idExterno: '3017620422003',
          nombre: 'Nutella',
          marca: 'Ferrero',
        });
      }),
    );
    const { usuario } = abrirModal();

    await usuario.click(screen.getByRole('tab', { name: 'Código de barras (OFF)' }));
    const buscar = screen.getByRole('button', { name: 'Buscar producto' });
    expect(buscar).toBeDisabled();
    await usuario.type(screen.getByLabelText('Código de barras'), '3017620422003');
    await usuario.click(buscar);

    expect(await screen.findByText('Nutella')).toBeInTheDocument();
    expect(screen.getByText(/Open Food Facts \(licencia ODbL\)/)).toBeInTheDocument();
  });

  it('permite la captura manual como alimento propio', async () => {
    const { usuario, onCerrar } = abrirModal();
    await usuario.click(screen.getByRole('tab', { name: 'Captura manual' }));
    await usuario.click(screen.getByRole('button', { name: 'Capturar alimento' }));

    await usuario.type(await screen.findByLabelText('Nombre en español *'), 'Tamal de rajas');
    await usuario.selectOptions(screen.getByLabelText('Subgrupo *'), 'Frutas');
    await usuario.type(screen.getByLabelText('Gramos de 1 equivalente *'), '40');
    await usuario.click(screen.getByRole('button', { name: 'Guardar alimento' }));

    await waitFor(() => expect(onCerrar).toHaveBeenCalled());
    expect(peticiones.guardar).toHaveBeenCalledWith(
      expect.objectContaining({
        fuente: 'PROPIO',
        fuenteId: null,
        nombre: 'Tamal de rajas',
        gramosEquivalente: 40,
      }),
    );
  });

  it('valida el nombre y el subgrupo antes de guardar', async () => {
    const { usuario } = abrirModal();
    await usuario.click(screen.getByRole('tab', { name: 'Captura manual' }));
    await usuario.click(screen.getByRole('button', { name: 'Capturar alimento' }));

    await usuario.click(await screen.findByRole('button', { name: 'Guardar alimento' }));

    expect(await screen.findByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('Elige un subgrupo')).toBeInTheDocument();
    expect(peticiones.guardar).not.toHaveBeenCalled();
  });
});
