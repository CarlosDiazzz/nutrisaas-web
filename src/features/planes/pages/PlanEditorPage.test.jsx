import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  PACIENTE_ANA,
  PLAN_DE_ANA,
  REQUERIMIENTO_DE_ANA,
  CONSULTAS_DE_ANA,
} from '../../../test/datosAna';
import { SessionContext } from '../../auth/context/SessionContext';
import { planesService } from '../services/planesService';

import PlanEditorPage from './PlanEditorPage';

vi.mock('../services/planesService', () => ({
  planesService: {
    obtener: vi.fn(),
    obtenerPaciente: vi.fn(),
    listarConsultas: vi.fn(),
    calcularRequerimiento: vi.fn(),
    guardarRequerimiento: vi.fn(),
    duplicar: vi.fn(),
  },
}));

const SESION = {
  usuario: {
    id: 1,
    nombreCompleto: 'Laura Méndez',
    consultorio: { zonaHoraria: 'America/Mexico_City' },
  },
};
const PLANTILLA = {
  ...PLAN_DE_ANA,
  id: 20,
  pacienteId: null,
  consultaId: null,
  nombre: 'Reducción 1,600 kcal',
  estado: 'PLANTILLA',
  estadoEtiqueta: 'Plantilla',
  estadoVariante: 'neutro',
};

function renderizar(ruta) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SessionContext.Provider value={SESION}>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route path="/nutriologo/pacientes/:id/planes/:planId" element={<PlanEditorPage />} />
            <Route path="/nutriologo/planes/:planId" element={<PlanEditorPage />} />
            <Route path="/nutriologo/planes" element={<p>Lista de planes</p>} />
          </Routes>
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PlanEditorPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.obtenerPaciente.mockResolvedValue(PACIENTE_ANA);
    planesService.listarConsultas.mockResolvedValue(CONSULTAS_DE_ANA);
    planesService.calcularRequerimiento.mockResolvedValue(REQUERIMIENTO_DE_ANA);
  });

  it('el editor de un plan de paciente muestra la franja con su nombre, edad y estado', async () => {
    planesService.obtener.mockResolvedValue(PLAN_DE_ANA);
    renderizar('/nutriologo/pacientes/12/planes/7?paso=1');

    expect(await screen.findByText('Ana López Ruiz')).toBeInTheDocument();
    expect(screen.getByText(/31 años · Femenino · Plan febrero 2027/)).toBeInTheDocument();
    expect(screen.getByText('Borrador')).toBeInTheDocument();
    expect(await screen.findByRole('radio', { name: /Mifflin-St Jeor/ })).toBeInTheDocument();
  });

  it('el editor de una plantilla no pide paciente y el paso 1 solo tiene energía y porcentajes', async () => {
    planesService.obtener.mockResolvedValue(PLANTILLA);
    renderizar('/nutriologo/planes/20?paso=1');

    expect(await screen.findByText(/Plantilla del consultorio/)).toBeInTheDocument();
    expect(screen.getByText('Reducción 1,600 kcal')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre de la plantilla')).toBeInTheDocument();
    expect(screen.getByLabelText('Energía del plan (kcal/día)')).toBeInTheDocument();
    expect(screen.queryByText('Consulta base')).not.toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Factor de actividad')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Guardar como plantilla' }),
    ).not.toBeInTheDocument();
    expect(planesService.obtenerPaciente).not.toHaveBeenCalled();
    expect(planesService.calcularRequerimiento).not.toHaveBeenCalled();
  });

  it('guarda la plantilla con los datos del plan, sin consulta base', async () => {
    planesService.obtener.mockResolvedValue(PLANTILLA);
    planesService.guardarRequerimiento.mockResolvedValue(PLANTILLA);
    const usuario = renderizar('/nutriologo/planes/20?paso=1');

    await usuario.click(await screen.findByRole('button', { name: /Guardar y continuar/ }));

    await waitFor(() => expect(planesService.guardarRequerimiento).toHaveBeenCalled());
    expect(planesService.guardarRequerimiento).toHaveBeenCalledWith(
      20,
      expect.objectContaining({
        nombre: 'Reducción 1,600 kcal',
        consultaId: null,
        kcalObjetivo: 1600,
      }),
    );
  });

  it('una plantilla ajena es de solo lectura y explica por qué', async () => {
    planesService.obtener.mockResolvedValue({ ...PLANTILLA, editable: false });
    renderizar('/nutriologo/planes/20?paso=1');

    expect(
      await screen.findByText(
        'Solo quien creó la plantilla puede modificarla; puedes duplicarla para hacer cambios.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Energía del plan (kcal/día)')).toBeDisabled();
  });

  it('«Guardar como plantilla» pide el nombre, copia el plan y vuelve a la lista', async () => {
    planesService.obtener.mockResolvedValue(PLAN_DE_ANA);
    planesService.duplicar.mockResolvedValue({ ...PLANTILLA, id: 21 });
    const usuario = renderizar('/nutriologo/pacientes/12/planes/7?paso=1');

    await usuario.click(await screen.findByRole('button', { name: 'Guardar como plantilla' }));
    const dialogo = screen.getByRole('dialog', { name: 'Guardar como plantilla' });
    const nombre = within(dialogo).getByLabelText('Nombre de la plantilla *');
    expect(nombre).toHaveValue('Plan febrero 2027');
    await usuario.clear(nombre);
    await usuario.type(nombre, 'Plan base de Ana');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Guardar plantilla' }));

    expect(await screen.findByText('Lista de planes')).toBeInTheDocument();
    expect(planesService.duplicar).toHaveBeenCalledWith(7, {
      comoPlantilla: true,
      nombre: 'Plan base de Ana',
    });
  });

  it('muestra el error del servidor al guardar como plantilla', async () => {
    planesService.obtener.mockResolvedValue(PLAN_DE_ANA);
    planesService.duplicar.mockRejectedValue(new Error('No se pudo duplicar el plan.'));
    const usuario = renderizar('/nutriologo/pacientes/12/planes/7?paso=1');
    await usuario.click(await screen.findByRole('button', { name: 'Guardar como plantilla' }));

    await usuario.click(
      within(screen.getByRole('dialog', { name: 'Guardar como plantilla' })).getByRole('button', {
        name: 'Guardar plantilla',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo duplicar el plan.');
  });

  it('un plan activo ofrece «Duplicar para editar», que crea un borrador del mismo paciente', async () => {
    planesService.obtener.mockResolvedValue({
      ...PLAN_DE_ANA,
      editable: false,
      estado: 'VIGENTE',
      estadoEtiqueta: 'Vigente',
    });
    planesService.duplicar.mockResolvedValue({ ...PLAN_DE_ANA, id: 8 });
    const usuario = renderizar('/nutriologo/pacientes/12/planes/7?paso=1');

    await usuario.click(await screen.findByRole('button', { name: 'Duplicar para editar' }));

    await waitFor(() => expect(planesService.duplicar).toHaveBeenCalledWith(7, { pacienteId: 12 }));
  });

  it('un plan editable no muestra «Duplicar para editar»', async () => {
    planesService.obtener.mockResolvedValue(PLAN_DE_ANA);
    renderizar('/nutriologo/pacientes/12/planes/7?paso=1');

    await screen.findByRole('button', { name: 'Guardar como plantilla' });
    expect(screen.queryByRole('button', { name: 'Duplicar para editar' })).not.toBeInTheDocument();
  });
});
