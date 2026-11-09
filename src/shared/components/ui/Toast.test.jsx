import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ToastProvider, useToast } from './Toast';

function Disparador() {
  const { mostrar } = useToast();
  return <button onClick={() => mostrar('Enviamos tu solicitud.')}>Avisar</button>;
}

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('muestra el aviso y lo quita solo a los 4 segundos', () => {
    render(
      <ToastProvider>
        <Disparador />
      </ToastProvider>,
    );

    act(() => screen.getByRole('button', { name: 'Avisar' }).click());
    expect(screen.getByRole('status')).toHaveTextContent('Enviamos tu solicitud.');

    act(() => vi.advanceTimersByTime(3900));
    expect(screen.getByRole('status')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('sin proveedor no falla ni muestra nada', () => {
    render(<Disparador />);

    act(() => screen.getByRole('button', { name: 'Avisar' }).click());

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
