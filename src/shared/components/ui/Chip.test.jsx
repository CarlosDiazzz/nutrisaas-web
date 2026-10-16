import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Chip from './Chip';

describe('Chip', () => {
  it('marca como presionado solo el chip activo', () => {
    render(
      <>
        <Chip activo onClick={() => {}}>
          Todos
        </Chip>
        <Chip onClick={() => {}}>Frutas</Chip>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Frutas' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('usa los colores primarios cuando está activo', () => {
    render(
      <Chip activo onClick={() => {}}>
        Todos
      </Chip>,
    );

    expect(screen.getByRole('button', { name: 'Todos' })).toHaveClass('bg-primario', 'text-white');
  });

  it('avisa el clic', async () => {
    const alHacerClic = vi.fn();
    render(<Chip onClick={alHacerClic}>Leche</Chip>);

    await userEvent.click(screen.getByRole('button', { name: 'Leche' }));

    expect(alHacerClic).toHaveBeenCalledOnce();
  });
});
