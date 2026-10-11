import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Paginacion, { paginasVisibles } from './Paginacion';

describe('paginasVisibles', () => {
  it('muestra todas las páginas cuando son pocas', () => {
    expect(paginasVisibles(1, 3)).toEqual([1, 2, 3]);
  });

  it('resume con puntos suspensivos las páginas lejanas a la actual', () => {
    expect(paginasVisibles(1, 10)).toEqual([1, 2, null, 10]);
    expect(paginasVisibles(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
  });
});

describe('Paginacion', () => {
  it('muestra el rango de elementos y el total', () => {
    render(
      <Paginacion
        pagina={2}
        tamano={10}
        total={48}
        nombrePlural="pacientes"
        onCambiar={() => {}}
      />,
    );

    expect(screen.getByText('Mostrando 11–20 de 48 pacientes')).toBeInTheDocument();
  });

  it('muestra 0–0 cuando no hay elementos', () => {
    render(
      <Paginacion pagina={1} tamano={10} total={0} nombrePlural="pacientes" onCambiar={() => {}} />,
    );

    expect(screen.getByText('Mostrando 0–0 de 0 pacientes')).toBeInTheDocument();
  });

  it('avisa la página elegida y deshabilita "anterior" en la primera', async () => {
    const onCambiar = vi.fn();
    render(
      <Paginacion
        pagina={1}
        tamano={10}
        total={48}
        nombrePlural="pacientes"
        onCambiar={onCambiar}
      />,
    );

    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(onCambiar).toHaveBeenCalledWith(2);
  });
});
