import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  DISTRIBUCION_DE_ANA,
  GRUPOS,
  MENU_DE_ANA,
  PLAN_DE_ANA,
  TIEMPOS,
} from '../../../test/datosAna';
import { planesService } from '../services/planesService';
import { guardarArchivo } from '../utils/descarga';

import VistaPreviaPaso from './VistaPreviaPaso';

vi.mock('../services/planesService', () => ({
  planesService: {
    obtenerDistribucion: vi.fn(),
    obtenerMenu: vi.fn(),
    listarGrupos: vi.fn(),
    listarTiemposComida: vi.fn(),
    listarDelPaciente: vi.fn(),
    activar: vi.fn(),
    descargarPdf: vi.fn(),
  },
}));
vi.mock('../utils/descarga', () => ({ guardarArchivo: vi.fn() }));

const USUARIO = {
  nombreCompleto: 'Laura Méndez',
  consultorio: { nombre: 'NutriSalud', zonaHoraria: 'America/Mexico_City' },
};
const DISTRIBUCION = {
  celdas: DISTRIBUCION_DE_ANA.celdas,
  filas: [{ subgrupoId: 3, equivalentes: 7, kcal: 490 }],
};
const PLAN_ENERO = {
  id: 6,
  nombre: 'Plan enero 2027',
  estado: 'VIGENTE',
  vigenteDesde: '2027-01-04',
  vigenteHasta: null,
};

function renderizar({ plan = PLAN_DE_ANA, pacienteNombre = 'Ana López Ruiz' } = {}) {
  const alAtras = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <VistaPreviaPaso
        plan={plan}
        pacienteNombre={pacienteNombre}
        usuario={USUARIO}
        onAtras={alAtras}
      />
    </QueryClientProvider>,
  );
  return { alAtras, usuario: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) };
}

describe('VistaPreviaPaso', () => {
  beforeEach(() => {
    // Solo la fecha: lunes 15 de febrero de 2027, 08:30 en la Ciudad de México.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-02-15T14:30:00Z'));
    vi.resetAllMocks();
    planesService.obtenerDistribucion.mockResolvedValue(DISTRIBUCION);
    planesService.obtenerMenu.mockResolvedValue(MENU_DE_ANA);
    planesService.listarGrupos.mockResolvedValue(GRUPOS);
    planesService.listarTiemposComida.mockResolvedValue(TIEMPOS);
    planesService.listarDelPaciente.mockResolvedValue([PLAN_ENERO]);
  });
  afterEach(() => vi.useRealTimers());

  it('muestra la hoja con la estructura del PDF: consultorio, energía, equivalentes y menú', async () => {
    renderizar();

    const hoja = await screen.findByRole('article', { name: 'Vista previa del plan' });
    expect(within(hoja).getByText('NutriSalud')).toBeInTheDocument();
    expect(within(hoja).getByText('Laura Méndez')).toBeInTheDocument();
    expect(within(hoja).getByText('15 de febrero de 2027')).toBeInTheDocument();
    expect(within(hoja).getByText('Ana López Ruiz', { exact: false })).toBeInTheDocument();
    expect(within(hoja).getByText('1,600 kcal · P 20 % · L 30 % · HC 50 %')).toBeInTheDocument();
    expect(within(hoja).getByText('Cereales sin grasa')).toBeInTheDocument();
    expect(within(hoja).getByText('Menú del lunes')).toBeInTheDocument();
    expect(within(hoja).getByText('tortilla de maíz (3 piezas).')).toBeInTheDocument();
    expect(within(hoja).queryByText('Menú del martes')).not.toBeInTheDocument();
  });

  it('«Descargar PDF» entrega el archivo con el nombre que manda el servidor', async () => {
    const blob = new Blob(['%PDF-'], { type: 'application/pdf' });
    planesService.descargarPdf.mockResolvedValue({ blob, nombre: 'plan-lopez-2027-02-15.pdf' });
    const { usuario } = renderizar();

    await usuario.click(await screen.findByRole('button', { name: /Descargar PDF/ }));

    await waitFor(() =>
      expect(guardarArchivo).toHaveBeenCalledWith(blob, 'plan-lopez-2027-02-15.pdf'),
    );
    expect(planesService.descargarPdf).toHaveBeenCalledWith(7);
  });

  it('muestra el error si la descarga falla', async () => {
    planesService.descargarPdf.mockRejectedValue(new Error('No se pudo generar el PDF.'));
    const { usuario } = renderizar();

    await usuario.click(await screen.findByRole('button', { name: /Descargar PDF/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo generar el PDF.');
    expect(guardarArchivo).not.toHaveBeenCalled();
  });

  it('«Activar plan desde mañana» avisa que se cerrará el plan vigente y activa con esa fecha', async () => {
    planesService.activar.mockResolvedValue({
      ...PLAN_DE_ANA,
      editable: false,
      vigenteDesde: '2027-02-16',
    });
    const { usuario } = renderizar();

    await usuario.click(
      await screen.findByRole('button', { name: 'Activar plan desde 16/02/2027' }),
    );

    const dialogo = screen.getByRole('dialog', { name: 'Activar plan' });
    expect(within(dialogo).getByLabelText('Rige desde *')).toHaveValue('2027-02-16');
    expect(
      within(dialogo).getByText('El plan vigente «Plan enero 2027» se cerrará el 15/02/2027.'),
    ).toBeInTheDocument();
    await usuario.click(within(dialogo).getByRole('button', { name: 'Activar plan' }));

    await waitFor(() => expect(planesService.activar).toHaveBeenCalledWith(7, '2027-02-16'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('sin plan vigente no muestra el aviso de cierre', async () => {
    planesService.listarDelPaciente.mockResolvedValue([]);
    const { usuario } = renderizar();

    await usuario.click(await screen.findByRole('button', { name: /Activar plan desde/ }));

    expect(screen.queryByText(/se cerrará el/)).not.toBeInTheDocument();
  });

  it('muestra el error del servidor al activar (409)', async () => {
    planesService.activar.mockRejectedValue(
      new Error(
        'El paciente ya tiene un plan que empieza el 2027-03-01 o después; elige una fecha posterior.',
      ),
    );
    const { usuario } = renderizar();
    await usuario.click(await screen.findByRole('button', { name: /Activar plan desde/ }));

    await usuario.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Activar plan' }),
    );

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'elige una fecha posterior',
    );
  });

  it('un plan ya activo no ofrece activar y avisa desde cuándo rige', async () => {
    renderizar({
      plan: { ...PLAN_DE_ANA, editable: false, estado: 'VIGENTE', vigenteDesde: '2027-02-10' },
    });

    expect(
      await screen.findByText(/El plan está activo desde el 10\/02\/2027/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Activar plan desde/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Descargar PDF/ })).toBeInTheDocument();
  });

  it('una plantilla se descarga pero no se activa', async () => {
    renderizar({
      plan: { ...PLAN_DE_ANA, pacienteId: null, estado: 'PLANTILLA' },
      pacienteNombre: '',
    });

    expect(await screen.findByText('Plantilla:')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Activar plan desde/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Descargar PDF/ })).toBeInTheDocument();
  });
});
