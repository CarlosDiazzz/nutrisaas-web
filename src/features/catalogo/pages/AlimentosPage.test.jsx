import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { catalogoService } from '../services/catalogoService';

import AlimentosPage from './AlimentosPage';

vi.mock('../services/catalogoService', () => ({
  catalogoService: {
    listarGrupos: vi.fn(),
    listarAlimentos: vi.fn(),
    listarUnidades: vi.fn(),
    eliminarAlimento: vi.fn(),
  },
}));

const subgrupo = (id, grupoId, nombre, kcal, p, l, hc) => ({
  id,
  grupoId,
  nombre,
  energiaKcal: kcal,
  proteinaG: p,
  lipidosG: l,
  hidratosG: hc,
});
const GRUPOS = [
  { id: 1, nombre: 'Verduras', orden: 1, subgrupos: [subgrupo(1, 1, 'Verduras', 25, 2, 0, 4)] },
  {
    id: 3,
    nombre: 'Cereales y tubérculos',
    orden: 3,
    subgrupos: [subgrupo(3, 3, 'Cereales sin grasa', 70, 2, 0, 15)],
  },
  {
    id: 5,
    nombre: 'Alimentos de origen animal',
    orden: 5,
    subgrupos: [subgrupo(6, 5, 'Muy bajo aporte de grasa', 40, 7, 1, 0)],
  },
];
const TORTILLA = {
  id: 1,
  nombre: 'Tortilla de maíz',
  cantidad: 1,
  unidad: { id: 1, nombre: 'pieza', abreviatura: 'pza' },
  pesoNetoG: 30,
  subgrupo: GRUPOS[1].subgrupos[0],
  grupoNombre: 'Cereales y tubérculos',
  fuente: 'SMAE',
  delConsultorio: false,
};
const POLLO = {
  id: 2,
  nombre: 'Pechuga de pollo sin piel',
  cantidad: 30,
  unidad: { id: 5, nombre: 'gramo', abreviatura: 'g' },
  pesoNetoG: 30,
  subgrupo: GRUPOS[2].subgrupos[0],
  grupoNombre: 'Alimentos de origen animal',
  fuente: 'SMAE',
  delConsultorio: false,
};
const pagina = (contenido, total = contenido.length) => ({
  contenido,
  pagina: 0,
  tamano: 20,
  totalElementos: total,
  totalPaginas: Math.ceil(total / 20),
});

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AlimentosPage />
    </QueryClientProvider>,
  );
}

describe('AlimentosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    catalogoService.listarGrupos.mockResolvedValue(GRUPOS);
    catalogoService.listarAlimentos.mockResolvedValue(pagina([TORTILLA, POLLO]));
    catalogoService.listarUnidades.mockResolvedValue([]);
  });

  it('marca la fuente de cada alimento y solo ofrece editar los del consultorio', async () => {
    const propio = {
      ...TORTILLA,
      id: 7,
      nombre: 'Tamal de rajas',
      fuente: 'PROPIO',
      delConsultorio: true,
    };
    catalogoService.listarAlimentos.mockResolvedValue(pagina([TORTILLA, propio]));
    renderizar();

    await screen.findByText('Tamal de rajas');

    expect(screen.getByText('SMAE')).toBeInTheDocument();
    expect(screen.getByText('Propio')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar Tamal de rajas' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Editar Tortilla de maíz' }),
    ).not.toBeInTheDocument();
  });

  it('el botón «Agregar alimento» abre el modal de importación', async () => {
    renderizar();
    await screen.findByText('Tortilla de maíz');

    await userEvent.click(screen.getByRole('button', { name: 'Agregar alimento' }));

    expect(screen.getByRole('dialog', { name: 'Agregar alimento' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Buscar en USDA' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('desactivar pide confirmación y llama al servicio', async () => {
    const propio = {
      ...TORTILLA,
      id: 7,
      nombre: 'Tamal de rajas',
      fuente: 'PROPIO',
      delConsultorio: true,
    };
    catalogoService.listarAlimentos.mockResolvedValue(pagina([propio]));
    catalogoService.eliminarAlimento.mockResolvedValue();
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Desactivar Tamal de rajas' }));
    await userEvent.click(screen.getByRole('button', { name: 'Desactivar' }));

    await waitFor(() => expect(catalogoService.eliminarAlimento).toHaveBeenCalledWith(7));
  });

  it('muestra los alimentos con porción, peso neto y aporte por equivalente', async () => {
    renderizar();

    expect(await screen.findByText('Tortilla de maíz')).toBeInTheDocument();
    expect(screen.getByText('1 pieza')).toBeInTheDocument();
    expect(screen.getByText('70 / 2 / 0 / 15')).toBeInTheDocument();
    expect(screen.getByText('30 g')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'AOA muy bajo aporte de grasa' })).toBeInTheDocument();
  });

  it('muestra la fuente y la nota de datos de desarrollo', async () => {
    renderizar();

    expect(await screen.findByText(/SMAE, 4\.ª ed\. · Datos de desarrollo/)).toBeInTheDocument();
  });

  it('el buscador filtra con un retraso de 300 ms, una sola consulta por lo escrito', async () => {
    renderizar();
    await screen.findByText('Tortilla de maíz');

    await userEvent.type(screen.getByLabelText('Buscar alimento'), 'tortila');

    await waitFor(() =>
      expect(catalogoService.listarAlimentos).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'tortila', page: 0 }),
      ),
    );
    expect(
      catalogoService.listarAlimentos.mock.calls.filter(([filtros]) => filtros.q !== ''),
    ).toHaveLength(1);
  });

  it('el chip activo cambia y filtra por grupo', async () => {
    renderizar();
    await screen.findByText('Tortilla de maíz');
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(await screen.findByRole('button', { name: 'Origen animal' }));

    expect(screen.getByRole('button', { name: 'Origen animal' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() =>
      expect(catalogoService.listarAlimentos).toHaveBeenLastCalledWith(
        expect.objectContaining({ grupoId: 5 }),
      ),
    );
  });

  it('el selector de subgrupo filtra y cambiar de grupo lo limpia', async () => {
    renderizar();
    await screen.findByText('Tortilla de maíz');

    await userEvent.selectOptions(await screen.findByLabelText('Subgrupo'), '3');
    await waitFor(() =>
      expect(catalogoService.listarAlimentos).toHaveBeenLastCalledWith(
        expect.objectContaining({ subgrupoId: 3 }),
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Verduras' }));
    await waitFor(() =>
      expect(catalogoService.listarAlimentos).toHaveBeenLastCalledWith(
        expect.objectContaining({ grupoId: 1, subgrupoId: undefined }),
      ),
    );
  });

  it('muestra el estado vacío cuando no hay alimentos', async () => {
    catalogoService.listarAlimentos.mockResolvedValue(pagina([]));
    renderizar();

    expect(
      await screen.findByText('No se encontraron alimentos con ese nombre'),
    ).toBeInTheDocument();
  });

  it('muestra la paginación solo cuando hay más de 20 alimentos y pide la página elegida', async () => {
    catalogoService.listarAlimentos.mockResolvedValue(pagina([TORTILLA], 48));
    renderizar();
    await screen.findByText('Tortilla de maíz');

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    await waitFor(() =>
      expect(catalogoService.listarAlimentos).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, size: 20 }),
      ),
    );
  });
});
