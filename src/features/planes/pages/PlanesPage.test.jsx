import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '../../auth/context/SessionContext';
import { planesService } from '../services/planesService';

import PlanesPage from './PlanesPage';

vi.mock('../services/planesService', () => ({
  planesService: {
    listar: vi.fn(),
    crearPlantilla: vi.fn(),
    duplicar: vi.fn(),
    eliminar: vi.fn(),
    buscarPacientes: vi.fn(),
  },
}));

const SESION = {
  usuario: {
    id: 1,
    nombreCompleto: 'Laura Méndez',
    consultorio: { zonaHoraria: 'America/Mexico_City' },
  },
};
const plantilla = (id, nombre, esMio, autorNombre) => ({
  id,
  nombre,
  estado: 'PLANTILLA',
  estadoEtiqueta: 'Plantilla',
  estadoVariante: 'neutro',
  pacienteId: null,
  pacienteNombre: null,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
  hidratosPct: 50,
  vigenteDesde: null,
  vigenteHasta: null,
  actualizadoEn: '2027-02-16T15:00:00Z',
  autorId: esMio ? 1 : 2,
  autorNombre,
  esMio,
});
const planDePaciente = (id, nombre, pacienteNombre, estado, etiqueta, variante, desde, hasta) => ({
  id,
  nombre,
  estado,
  estadoEtiqueta: etiqueta,
  estadoVariante: variante,
  pacienteId: 12,
  pacienteNombre,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
  hidratosPct: 50,
  vigenteDesde: desde,
  vigenteHasta: hasta,
  actualizadoEn: '2027-02-16T15:00:00Z',
  autorId: 1,
  autorNombre: 'Laura Méndez',
  esMio: true,
});
const pagina = (contenido) => ({
  contenido,
  pagina: 0,
  tamano: 20,
  totalElementos: contenido.length,
  totalPaginas: 1,
});

const PLANTILLAS = [
  plantilla(1, 'Reducción 1,600 kcal', true, 'Laura Méndez'),
  plantilla(2, 'Deportista 2,600 kcal', false, 'Marco Santos'),
];
const PLANES = [
  planDePaciente(
    10,
    'Plan febrero 2027',
    'Ana López Ruiz',
    'VIGENTE',
    'Vigente',
    'ok',
    '2027-02-16',
    null,
  ),
  planDePaciente(
    11,
    'Plan inicial',
    'Jorge Santiago Cruz',
    'BORRADOR',
    'Borrador',
    'neutro',
    null,
    null,
  ),
  planDePaciente(
    12,
    'Plan enero 2027',
    'Ana López Ruiz',
    'FINALIZADO',
    'Finalizado',
    'info',
    '2027-01-18',
    '2027-02-15',
  ),
];

function renderizar(ruta = '/nutriologo/planes') {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SessionContext.Provider value={SESION}>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route path="/nutriologo/planes" element={<PlanesPage />} />
            <Route path="/nutriologo/planes/:planId" element={<p>Editor de plantilla</p>} />
            <Route
              path="/nutriologo/pacientes/:id/planes/:planId"
              element={<p>Editor del plan</p>}
            />
          </Routes>
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PlanesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.listar.mockImplementation(async ({ tipo }) =>
      pagina(tipo === 'PLANTILLA' ? PLANTILLAS : PLANES),
    );
  });

  it('lista las plantillas con energía, reparto, autor y fecha, y debajo los planes recientes', async () => {
    renderizar();

    expect(await screen.findByText('Reducción 1,600 kcal')).toBeInTheDocument();
    expect(screen.getAllByText('1,600 kcal').length).toBeGreaterThan(0);
    expect(screen.getAllByText('20 / 30 / 50 %')).toHaveLength(2);
    expect(screen.getByText('Marco Santos')).toBeInTheDocument();
    expect(screen.getAllByText('16/02/2027').length).toBeGreaterThan(0);
    expect(await screen.findByText('Planes recientes de pacientes')).toBeInTheDocument();
    expect(screen.getByText('Desde 16/02/2027')).toBeInTheDocument();
    expect(screen.getByText('18/01/2027 – 15/02/2027')).toBeInTheDocument();
    expect(screen.getByText('Vigente')).toBeInTheDocument();
    expect(screen.getByText('Finalizado')).toBeInTheDocument();
  });

  it('solo el autor ve Editar y Eliminar; los demás ven Ver', async () => {
    renderizar();
    await screen.findByText('Reducción 1,600 kcal');

    expect(screen.getByRole('button', { name: 'Editar Reducción 1,600 kcal' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Eliminar Reducción 1,600 kcal' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver Deportista 2,600 kcal' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Eliminar Deportista 2,600 kcal' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Usar Deportista 2,600 kcal con paciente' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Duplicar Deportista 2,600 kcal' }),
    ).toBeInTheDocument();
  });

  it('el buscador filtra por nombre con una pausa de 300 ms', async () => {
    const usuario = renderizar();
    await screen.findByText('Reducción 1,600 kcal');

    await usuario.type(screen.getByPlaceholderText('Buscar plantilla'), 'depor');

    await waitFor(() =>
      expect(planesService.listar).toHaveBeenCalledWith(
        expect.objectContaining({ tipo: 'PLANTILLA', q: 'depor', page: 0 }),
      ),
    );
    expect(
      planesService.listar.mock.calls.filter(([f]) => f.tipo === 'PLANTILLA' && f.q !== ''),
    ).toHaveLength(1);
  });

  it('la pestaña «Planes de pacientes» lista los planes con su estado', async () => {
    const usuario = renderizar();
    await screen.findByText('Reducción 1,600 kcal');

    await usuario.click(screen.getByRole('tab', { name: 'Planes de pacientes' }));

    expect(await screen.findByText('Jorge Santiago Cruz')).toBeInTheDocument();
    expect(screen.queryByText('Reducción 1,600 kcal')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nueva plantilla' })).not.toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Abrir Plan inicial' }));
    expect(await screen.findByText('Editor del plan')).toBeInTheDocument();
  });

  it('«Nueva plantilla» pide el nombre, la crea y abre el editor', async () => {
    planesService.crearPlantilla.mockResolvedValue(
      plantilla(9, 'Mi plantilla', true, 'Laura Méndez'),
    );
    const usuario = renderizar();
    await screen.findByText('Reducción 1,600 kcal');

    await usuario.click(screen.getByRole('button', { name: 'Nueva plantilla' }));
    await usuario.type(screen.getByLabelText('Nombre de la plantilla *'), 'Mi plantilla');
    await usuario.click(screen.getByRole('button', { name: 'Crear plantilla' }));

    expect(await screen.findByText('Editor de plantilla')).toBeInTheDocument();
    expect(planesService.crearPlantilla).toHaveBeenCalledWith('Mi plantilla');
  });

  it('duplicar crea otra plantilla y avisa', async () => {
    planesService.duplicar.mockResolvedValue(
      plantilla(5, 'Deportista 2,600 kcal (copia)', true, 'Laura Méndez'),
    );
    const usuario = renderizar();
    await usuario.click(
      await screen.findByRole('button', { name: 'Duplicar Deportista 2,600 kcal' }),
    );

    expect(await screen.findByText('Se creó «Deportista 2,600 kcal (copia)».')).toBeInTheDocument();
    expect(planesService.duplicar).toHaveBeenCalledWith(2, { comoPlantilla: true });
  });

  it('eliminar pide confirmación y borra la plantilla', async () => {
    planesService.eliminar.mockResolvedValue();
    const usuario = renderizar();
    await usuario.click(
      await screen.findByRole('button', { name: 'Eliminar Reducción 1,600 kcal' }),
    );

    const dialogo = screen.getByRole('dialog', { name: 'Eliminar plantilla' });
    expect(planesService.eliminar).not.toHaveBeenCalled();
    await usuario.click(within(dialogo).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(planesService.eliminar).toHaveBeenCalledWith(1));
  });

  it('«Usar con paciente» busca al paciente, crea el borrador y abre el editor', async () => {
    planesService.buscarPacientes.mockResolvedValue({
      contenido: [{ id: 12, nombreCompleto: 'Ana López Ruiz' }],
    });
    planesService.duplicar.mockResolvedValue(
      planDePaciente(
        30,
        'Plan de Ana',
        'Ana López Ruiz',
        'BORRADOR',
        'Borrador',
        'neutro',
        null,
        null,
      ),
    );
    const usuario = renderizar();
    await usuario.click(
      await screen.findByRole('button', { name: 'Usar Reducción 1,600 kcal con paciente' }),
    );

    const dialogo = screen.getByRole('dialog', { name: 'Usar con paciente' });
    expect(within(dialogo).getByRole('button', { name: 'Crear plan' })).toBeDisabled();
    await usuario.type(within(dialogo).getByLabelText('Paciente *'), 'ana');
    await usuario.click(await within(dialogo).findByRole('button', { name: 'Ana López Ruiz' }));
    const nombre = within(dialogo).getByLabelText('Nombre del plan *');
    await usuario.clear(nombre);
    await usuario.type(nombre, 'Plan de Ana');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Crear plan' }));

    expect(await screen.findByText('Editor del plan')).toBeInTheDocument();
    expect(planesService.duplicar).toHaveBeenCalledWith(1, {
      pacienteId: 12,
      nombre: 'Plan de Ana',
    });
  });

  it('muestra el error del servidor al usar la plantilla con un paciente sin mediciones', async () => {
    planesService.buscarPacientes.mockResolvedValue({
      contenido: [{ id: 12, nombreCompleto: 'Ana López Ruiz' }],
    });
    planesService.duplicar.mockRejectedValue(
      new Error('El paciente no tiene mediciones registradas.'),
    );
    const usuario = renderizar();
    await usuario.click(
      await screen.findByRole('button', { name: 'Usar Reducción 1,600 kcal con paciente' }),
    );
    const dialogo = screen.getByRole('dialog', { name: 'Usar con paciente' });
    await usuario.type(within(dialogo).getByLabelText('Paciente *'), 'ana');
    await usuario.click(await within(dialogo).findByRole('button', { name: 'Ana López Ruiz' }));

    await usuario.click(within(dialogo).getByRole('button', { name: 'Crear plan' }));

    expect(await within(dialogo).findByRole('alert')).toHaveTextContent(
      'El paciente no tiene mediciones registradas.',
    );
  });

  it('sin plantillas muestra el texto vacío', async () => {
    planesService.listar.mockResolvedValue(pagina([]));
    renderizar();

    expect(
      await screen.findByText('Aún no hay plantillas. Crea una o guarda un plan como plantilla.'),
    ).toBeInTheDocument();
  });
});
