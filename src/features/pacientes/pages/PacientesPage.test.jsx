import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '../../auth/context/SessionContext';
import { suscripcionService } from '../../../shared/suscripcion/suscripcionService';
import { SUSCRIPCION_VENCIDA } from '../../../test/suscripcionDePrueba';
import { pacientesService } from '../services/pacientesService';

import PacientesPage from './PacientesPage';

vi.mock('../services/pacientesService', () => ({
  pacientesService: { listar: vi.fn(), darDeBaja: vi.fn(), crear: vi.fn() },
}));

const SESION = {
  usuario: {
    id: 1,
    nombreCompleto: 'Laura Méndez',
    consultorio: { id: 1, nombre: 'NutriSalud', zonaHoraria: 'America/Mexico_City' },
  },
};
const PACIENTE = {
  id: 7,
  nombreCompleto: 'Ana López Ruiz',
  edad: 31,
  sexo: 'F',
  telefono: '9511234567',
  ultimaConsulta: '2027-02-15T16:00:00Z',
  activo: true,
};
const pagina = (contenido, total = contenido.length) => ({
  contenido,
  pagina: 0,
  tamano: 10,
  totalElementos: total,
  totalPaginas: 1,
});

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SessionContext.Provider value={SESION}>
        <MemoryRouter>
          <PacientesPage />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

describe('PacientesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    pacientesService.listar.mockResolvedValue(pagina([PACIENTE], 48));
  });

  it('muestra los pacientes con edad, teléfono con formato y fecha de la última consulta', async () => {
    renderizar();

    expect(await screen.findByText('Ana López Ruiz')).toBeInTheDocument();
    expect(screen.getByText('951 123 4567')).toBeInTheDocument();
    expect(screen.getByText('15/02/2027')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–1 de 48 pacientes')).toBeInTheDocument();
  });

  it('con la suscripción vencida «Nuevo paciente» se desactiva y explica por qué; la lista sigue visible', async () => {
    suscripcionService.obtener.mockResolvedValue(SUSCRIPCION_VENCIDA);
    renderizar();

    expect(await screen.findByText('Ana López Ruiz')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Nuevo paciente' })).toBeDisabled(),
    );
    expect(screen.getByTitle(/Tu suscripción está vencida/)).toBeInTheDocument();
  });

  it('con la suscripción al corriente «Nuevo paciente» abre el formulario', async () => {
    suscripcionService.obtener.mockResolvedValue({ ...SUSCRIPCION_VENCIDA, soloLectura: false });
    renderizar();
    await screen.findByText('Ana López Ruiz');

    await userEvent.click(screen.getByRole('button', { name: 'Nuevo paciente' }));

    expect(await screen.findByRole('dialog', { name: 'Nuevo paciente' })).toBeInTheDocument();
  });

  it('busca con retraso y reinicia a la primera página', async () => {
    renderizar();
    await screen.findByText('Ana López Ruiz');

    await userEvent.type(screen.getByLabelText('Buscar por nombre o apellidos'), 'lopez');

    await waitFor(() =>
      expect(pacientesService.listar).toHaveBeenLastCalledWith({
        q: 'lopez',
        estado: 'ACTIVOS',
        page: 0,
        size: 10,
      }),
    );
    // No consulta una vez por tecla: el retraso agrupa lo que se escribe.
    const consultasConTexto = pacientesService.listar.mock.calls.filter(
      ([filtros]) => filtros.q !== '',
    );
    expect(consultasConTexto).toHaveLength(1);
  });

  it('cambia al listado de dados de baja', async () => {
    renderizar();
    await screen.findByText('Ana López Ruiz');

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por estado'), 'BAJA');

    await waitFor(() =>
      expect(pacientesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ estado: 'BAJA' }),
      ),
    );
  });

  it('pide confirmación antes de dar de baja y no usa la baja hasta confirmar', async () => {
    pacientesService.darDeBaja.mockResolvedValue();
    renderizar();
    await screen.findByText('Ana López Ruiz');

    await userEvent.click(screen.getByRole('button', { name: 'Dar de baja' }));
    expect(screen.getByRole('dialog', { name: 'Dar de baja al paciente' })).toBeInTheDocument();
    expect(pacientesService.darDeBaja).not.toHaveBeenCalled();

    await userEvent.click(botonDelDialogo('Dar de baja'));
    await waitFor(() =>
      expect(pacientesService.darDeBaja).toHaveBeenCalledWith(7, expect.anything()),
    );
  });

  it('muestra el texto de vacío cuando no hay resultados', async () => {
    pacientesService.listar.mockResolvedValue(pagina([]));
    renderizar();

    expect(await screen.findByText('No se encontraron pacientes')).toBeInTheDocument();
  });
});

function botonDelDialogo(nombre) {
  const dialogo = screen.getByRole('dialog');
  return Array.from(dialogo.querySelectorAll('button')).find(
    (boton) => boton.textContent === nombre,
  );
}
