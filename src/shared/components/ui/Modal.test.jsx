import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import Modal from './Modal';

function Escenario({ onCerrar = () => {} }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>
        Abrir
      </button>
      {abierto && (
        <Modal
          titulo="Datos"
          onCerrar={() => {
            onCerrar();
            setAbierto(false);
          }}
          acciones={<button type="button">Guardar</button>}
        >
          <label>
            Nombre <input />
          </label>
        </Modal>
      )}
    </>
  );
}

describe('Modal: foco accesible', () => {
  it('mueve el foco al primer control al abrirse', async () => {
    const usuario = userEvent.setup();
    render(<Escenario />);
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }));

    expect(screen.getByLabelText('Nombre')).toHaveFocus();
  });

  it('atrapa el foco: Tab desde el último control vuelve al primero y Shift+Tab, al último', async () => {
    const usuario = userEvent.setup();
    render(<Escenario />);
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }));

    await usuario.tab();
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveFocus();
    await usuario.tab();
    expect(screen.getByLabelText('Nombre')).toHaveFocus();
    await usuario.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveFocus();
  });

  it('se cierra con Escape y devuelve el foco al botón que lo abrió', async () => {
    const usuario = userEvent.setup();
    const alCerrar = vi.fn();
    render(<Escenario onCerrar={alCerrar} />);
    const boton = screen.getByRole('button', { name: 'Abrir' });
    await usuario.click(boton);

    await usuario.keyboard('{Escape}');

    expect(alCerrar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(boton).toHaveFocus();
  });

  it('con dos modales abiertos solo atiende el teclado el de encima', async () => {
    const alCerrarA = vi.fn();
    const alCerrarB = vi.fn();
    render(
      <>
        <Modal titulo="A" onCerrar={alCerrarA}>
          <input aria-label="en A" />
        </Modal>
        <Modal titulo="B" onCerrar={alCerrarB}>
          <input aria-label="en B" />
        </Modal>
      </>,
    );

    await userEvent.keyboard('{Escape}');

    expect(alCerrarB).toHaveBeenCalledTimes(1);
    expect(alCerrarA).not.toHaveBeenCalled();
  });
});
