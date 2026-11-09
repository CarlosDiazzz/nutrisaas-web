import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import BarraUso from './BarraUso';

const relleno = () => screen.getByRole('progressbar').firstChild;

describe('BarraUso', () => {
  it.each([
    [0, 'bg-primario', '0%'],
    [89, 'bg-primario', '89%'],
    [90, 'bg-advertencia', '90%'],
    [99, 'bg-advertencia', '99%'],
    [100, 'bg-peligro', '100%'],
  ])('con %i de 100 el relleno es %s y mide %s', (usados, clase, ancho) => {
    render(<BarraUso usados={usados} maximo={100} etiqueta="Uso" />);

    expect(relleno()).toHaveClass(clase);
    expect(relleno()).toHaveStyle({ width: ancho });
  });

  it('no pasa del 100 % aunque se rebase el máximo', () => {
    render(<BarraUso usados={160} maximo={150} etiqueta="Uso" />);

    expect(relleno()).toHaveStyle({ width: '100%' });
    expect(relleno()).toHaveClass('bg-peligro');
  });

  it('142 de 150 (94.7 %) queda en ámbar, como en el diseño', () => {
    render(<BarraUso usados={142} maximo={150} etiqueta="Uso" />);

    expect(relleno()).toHaveClass('bg-advertencia');
  });

  it('expone el valor a los lectores de pantalla', () => {
    render(<BarraUso usados={30} maximo={30} etiqueta="Pacientes" />);

    const barra = screen.getByRole('progressbar', { name: 'Pacientes' });
    expect(barra).toHaveAttribute('aria-valuenow', '30');
    expect(barra).toHaveAttribute('aria-valuemax', '30');
  });
});
