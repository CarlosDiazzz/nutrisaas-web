import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import AgendaToolbar from './AgendaToolbar';

function renderizar(props = {}) {
  const manejadores = {
    onAnterior: vi.fn(),
    onHoy: vi.fn(),
    onSiguiente: vi.fn(),
    onCambiarVista: vi.fn(),
    onCambiarNutriologo: vi.fn(),
    onCambiarFinDeSemana: vi.fn(),
  };
  render(
    <AgendaToolbar
      titulo="15 – 19 de febrero de 2027"
      vista="timeGridWeek"
      nutriologos={[{ id: 1, nombreCompleto: 'Laura Méndez' }]}
      nutriologoId={1}
      conFinDeSemana={false}
      {...manejadores}
      {...props}
    />,
  );
  return manejadores;
}

describe('AgendaToolbar', () => {
  it('muestra el título del rango y marca la vista activa', () => {
    renderizar();

    expect(screen.getByText('15 – 19 de febrero de 2027')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Semana' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Día' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('permite mostrar el fin de semana', async () => {
    const manejadores = renderizar();

    await userEvent.click(screen.getByRole('checkbox', { name: 'Fin de semana' }));

    expect(manejadores.onCambiarFinDeSemana).toHaveBeenCalledWith(true);
  });

  it('avisa el cambio de vista y de nutriólogo', async () => {
    const manejadores = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Mes' }));

    expect(manejadores.onCambiarVista).toHaveBeenCalledWith('dayGridMonth');
  });
});
