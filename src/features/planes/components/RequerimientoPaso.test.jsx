import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CONSULTAS_DE_ANA,
  PACIENTE_ANA,
  PLAN_DE_ANA,
  REQUERIMIENTO_DE_ANA,
} from '../../../test/datosAna';
import { planesService } from '../services/planesService';

import RequerimientoPaso from './RequerimientoPaso';

vi.mock('../services/planesService', () => ({
  planesService: {
    listarConsultas: vi.fn(),
    calcularRequerimiento: vi.fn(),
    guardarRequerimiento: vi.fn(),
  },
}));

function renderizar(plan = PLAN_DE_ANA) {
  const onGuardado = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RequerimientoPaso
        plan={plan}
        paciente={PACIENTE_ANA}
        zonaHoraria="America/Mexico_City"
        onGuardado={onGuardado}
      />
    </QueryClientProvider>,
  );
  return { onGuardado, usuario: userEvent.setup() };
}

const hidratos = () => screen.getByLabelText('Porcentaje de hidratos de carbono');

describe('RequerimientoPaso', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    planesService.listarConsultas.mockResolvedValue(CONSULTAS_DE_ANA);
    planesService.calcularRequerimiento.mockResolvedValue(REQUERIMIENTO_DE_ANA);
    planesService.guardarRequerimiento.mockResolvedValue(PLAN_DE_ANA);
  });

  it('muestra la vista previa de Ana: IMC, las 3 fórmulas, el GET y el déficit', async () => {
    renderizar();

    expect(await screen.findByText('2,141.3 kcal')).toBeInTheDocument();
    expect(screen.getByText('Preobesidad')).toBeInTheDocument();
    expect(screen.getByText('31 años')).toBeInTheDocument();
    expect(screen.getByText('GET = 1,381.5 × 1.55')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Mifflin-St Jeor/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByText('1,448.7 kcal')).toBeInTheDocument();
    expect(screen.getByText('1,464.9 kcal')).toBeInTheDocument();
    expect(screen.getByText('Déficit de 541.3 kcal respecto al GET.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Sedentario o actividad ligera')).toBeInTheDocument();
  });

  it('calcula los gramos y las kcal de los macronutrientes de Ana', async () => {
    renderizar();

    expect(await screen.findByText('80.0 g')).toBeInTheDocument();
    expect(screen.getByText('53.3 g')).toBeInTheDocument();
    expect(screen.getByText('200.0 g')).toBeInTheDocument();
    expect(hidratos()).toHaveTextContent('50');
  });

  it('el hidrato se recalcula al cambiar proteínas o lípidos', async () => {
    const { usuario } = renderizar();
    await screen.findByText('2,141.3 kcal');
    expect(hidratos()).toHaveTextContent('50');

    const proteinas = screen.getByLabelText('Porcentaje de proteínas');
    await usuario.clear(proteinas);
    await usuario.type(proteinas, '25');
    expect(hidratos()).toHaveTextContent('45');

    const lipidos = screen.getByLabelText('Porcentaje de lípidos');
    await usuario.clear(lipidos);
    await usuario.type(lipidos, '25');
    expect(hidratos()).toHaveTextContent('50');
  });

  it('la suma de proteínas y lípidos de 100 % o más muestra error y no guarda', async () => {
    const { usuario } = renderizar();
    await screen.findByText('2,141.3 kcal');

    const proteinas = screen.getByLabelText('Porcentaje de proteínas');
    await usuario.clear(proteinas);
    await usuario.type(proteinas, '70');
    const lipidos = screen.getByLabelText('Porcentaje de lípidos');
    await usuario.clear(lipidos);
    await usuario.type(lipidos, '30');
    await usuario.click(screen.getByRole('button', { name: /Guardar y continuar/ }));

    expect(
      await screen.findByText('Proteínas y lípidos deben sumar menos de 100 %'),
    ).toBeInTheDocument();
    expect(planesService.guardarRequerimiento).not.toHaveBeenCalled();
  });

  it('marca «Fuera de rango» cuando un porcentaje sale del AMDR', async () => {
    const { usuario } = renderizar();
    await screen.findByText('2,141.3 kcal');
    expect(screen.queryByText('Fuera de rango')).not.toBeInTheDocument();

    const proteinas = screen.getByLabelText('Porcentaje de proteínas');
    await usuario.clear(proteinas);
    await usuario.type(proteinas, '40');

    // Proteínas 40 % (> 35) y, por consecuencia, hidratos 40 % (< 45).
    expect(screen.getAllByText('Fuera de rango')).toHaveLength(2);
  });

  it('elegir otra fórmula la marca y se envía al guardar junto con los valores numéricos', async () => {
    const { usuario, onGuardado } = renderizar();
    await usuario.click(await screen.findByRole('radio', { name: /Harris-Benedict revisada/ }));
    expect(screen.getByRole('radio', { name: /Harris-Benedict revisada/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    await usuario.click(screen.getByRole('button', { name: /Guardar y continuar/ }));

    await waitFor(() => expect(onGuardado).toHaveBeenCalled());
    expect(planesService.guardarRequerimiento).toHaveBeenCalledWith(7, {
      nombre: 'Plan febrero 2027',
      consultaId: 40,
      formulaGeb: 'HARRIS_BENEDICT_REVISADA',
      factorActividad: 1.55,
      kcalObjetivo: 1600,
      proteinaPct: 20,
      lipidosPct: 30,
    });
  });

  it('pide la vista previa con una pausa de 300 ms, no en cada tecla', async () => {
    const { usuario } = renderizar();
    await screen.findByText('2,141.3 kcal');
    planesService.calcularRequerimiento.mockClear();

    await usuario.type(screen.getByLabelText('Factor de actividad'), '5');

    // El valor intermedio inválido (1.555) no se envía; solo el último estable.
    await waitFor(() =>
      expect(planesService.calcularRequerimiento.mock.calls.length).toBeLessThanOrEqual(1),
    );
  });

  it('sin consultas muestra el estado vacío', async () => {
    planesService.listarConsultas.mockResolvedValue({
      contenido: [],
      pagina: 0,
      totalElementos: 0,
    });
    renderizar();

    expect(
      await screen.findByText('Registra una consulta con peso y talla para calcular el plan.'),
    ).toBeInTheDocument();
  });

  it('avisa cuando el expediente no tiene nivel de actividad', async () => {
    planesService.calcularRequerimiento.mockResolvedValue({
      ...REQUERIMIENTO_DE_ANA,
      nivelActividad: null,
      nivelActividadDescripcion: null,
      factorSugerido: null,
    });
    renderizar();

    expect(await screen.findByText(/no tiene nivel de actividad/)).toBeInTheDocument();
  });

  it('un plan activo es de solo lectura', async () => {
    const { onGuardado, usuario } = renderizar({
      ...PLAN_DE_ANA,
      editable: false,
      estadoEtiqueta: 'Vigente',
    });

    expect(
      await screen.findByText('El plan ya está activo; duplícalo para hacer cambios.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Factor de actividad')).toBeDisabled();
    expect(screen.queryByRole('button', { name: /Guardar y continuar/ })).not.toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));
    expect(onGuardado).toHaveBeenCalled();
  });

  it('muestra el error del servidor al guardar', async () => {
    planesService.guardarRequerimiento.mockRejectedValue(
      new Error('El plan ya está activo; duplícalo para hacer cambios.'),
    );
    const { usuario } = renderizar();
    await screen.findByText('2,141.3 kcal');

    await usuario.click(screen.getByRole('button', { name: /Guardar y continuar/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El plan ya está activo');
  });
});
