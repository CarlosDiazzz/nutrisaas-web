import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import BarraProgreso from './BarraProgreso';
import CeldaNumerica from './CeldaNumerica';
import FilaDato from './FilaDato';
import FranjaPaciente from './FranjaPaciente';
import OpcionSeleccionable from './OpcionSeleccionable';
import Stepper from './Stepper';

const PASOS = [
  { id: 1, etiqueta: 'Requerimiento' },
  { id: 2, etiqueta: 'Distribución' },
  { id: 3, etiqueta: 'Menú' },
];

describe('Stepper', () => {
  it('marca el paso activo, el completado con ✓ y deja los demás pendientes', () => {
    render(<Stepper pasos={PASOS} activo={2} />);

    expect(screen.getByText('Distribución').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Menú').closest('li')).not.toHaveAttribute('aria-current');
    expect(screen.queryByText('1')).not.toBeInTheDocument(); // el completado muestra ✓, no su número
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('con onCambiar los pasos son botones', async () => {
    const alCambiar = vi.fn();
    render(<Stepper pasos={PASOS} activo={1} onCambiar={alCambiar} />);

    await userEvent.click(screen.getByRole('button', { name: /Menú/ }));

    expect(alCambiar).toHaveBeenCalledWith(3);
  });
});

describe('OpcionSeleccionable', () => {
  it('es un radio con el resultado a la derecha y avisa al elegirla', async () => {
    const alSeleccionar = vi.fn();
    render(
      <OpcionSeleccionable
        nombre="Mifflin-St Jeor"
        detalle="10 P + 6.25 T"
        resultado="1,381.5 kcal"
        seleccionada={false}
        onSeleccionar={alSeleccionar}
      />,
    );

    const opcion = screen.getByRole('radio', { name: /Mifflin-St Jeor/ });
    expect(opcion).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('1,381.5 kcal')).toBeInTheDocument();
    await userEvent.click(opcion);
    expect(alSeleccionar).toHaveBeenCalled();
  });
});

describe('FilaDato y FranjaPaciente', () => {
  it('FilaDato muestra etiqueta y valor', () => {
    render(
      <dl>
        <FilaDato etiqueta="Edad">31 años</FilaDato>
      </dl>,
    );

    expect(screen.getByText('Edad')).toBeInTheDocument();
    expect(screen.getByText('31 años')).toBeInTheDocument();
  });

  it('FranjaPaciente muestra nombre, detalle, insignia y acciones', () => {
    render(
      <FranjaPaciente
        nombre="Ana López Ruiz"
        detalle="31 años · Femenino"
        insignia={<span>Borrador</span>}
        acciones={<button type="button">Guardar como plantilla</button>}
      />,
    );

    expect(screen.getByText('Ana López Ruiz')).toBeInTheDocument();
    expect(screen.getByText(/31 años · Femenino/)).toBeInTheDocument();
    expect(screen.getByText('Borrador')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar como plantilla' })).toBeInTheDocument();
  });
});

describe('BarraProgreso', () => {
  it('expone el porcentaje y no pasa de 100 % visualmente', () => {
    render(<BarraProgreso porcentaje={140} adecuada={false} etiqueta="Energía" />);

    const barra = screen.getByRole('progressbar', { name: 'Energía' });
    expect(barra).toHaveAttribute('aria-valuenow', '140');
    expect(barra.firstChild).toHaveStyle({ width: '100%' });
    expect(barra.firstChild.className).toContain('bg-advertencia');
  });

  it('dentro del rango el relleno es primario', () => {
    render(<BarraProgreso porcentaje={97.5} etiqueta="Lípidos" />);

    expect(screen.getByRole('progressbar').firstChild.className).toContain('bg-primario');
  });
});

describe('CeldaNumerica', () => {
  it('atenúa el 0, notifica el cambio y limita 0–20 en pasos de 0.5', async () => {
    const alCambiar = vi.fn();
    render(<CeldaNumerica etiqueta="Verduras, Desayuno" valor={0} onCambiar={alCambiar} />);

    const celda = screen.getByRole('spinbutton', { name: 'Verduras, Desayuno' });
    expect(celda).toHaveAttribute('min', '0');
    expect(celda).toHaveAttribute('max', '20');
    expect(celda).toHaveAttribute('step', '0.5');
    expect(celda.className).toContain('text-[#c3cbc7]');
    await userEvent.type(celda, '2');
    expect(alCambiar).toHaveBeenCalledWith('2');
  });
});
