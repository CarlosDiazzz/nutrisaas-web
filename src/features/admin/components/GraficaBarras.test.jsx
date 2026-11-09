import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import GraficaBarras from './GraficaBarras';

const DATOS = [
  { etiqueta: 'may', valor: 6 },
  { etiqueta: 'jun', valor: 7 },
  { etiqueta: 'jul', valor: 9 },
  { etiqueta: 'ago', valor: 11 },
  { etiqueta: 'sep', valor: 12 },
  { etiqueta: 'oct', valor: 14 },
];

describe('GraficaBarras', () => {
  it('muestra el valor encima de cada barra y el mes debajo', () => {
    render(<GraficaBarras datos={DATOS} descripcion="Consultorios activos por mes" />);

    const grafica = screen.getByRole('img', { name: 'Consultorios activos por mes' });
    DATOS.forEach(({ etiqueta, valor }) => {
      expect(grafica).toHaveTextContent(etiqueta);
      expect(grafica).toHaveTextContent(String(valor));
    });
    expect(grafica.querySelectorAll('path')).toHaveLength(6);
  });

  it('la barra más alta es la del mayor valor y las barras crecen con el valor', () => {
    const { container } = render(<GraficaBarras datos={DATOS} descripcion="Serie" />);

    const alturas = [...container.querySelectorAll('path')].map((barra) => {
      const [, , , , , y] =
        barra.getAttribute('d').match(/M ([\d.]+) ([\d.]+) V ([\d.]+) Q ([\d.]+) ([\d.]+)/) ?? [];
      return Number(y);
    });
    // «y» menor = barra más alta: la última (14) es la más alta y la primera (6) la más baja.
    expect(Math.min(...alturas)).toBe(alturas[5]);
    expect(Math.max(...alturas)).toBe(alturas[0]);
  });

  it('un valor en cero no dibuja barra pero conserva su etiqueta', () => {
    const { container } = render(
      <GraficaBarras
        datos={[
          { etiqueta: 'jun', valor: 0 },
          { etiqueta: 'jul', valor: 3 },
        ]}
        descripcion="Serie"
      />,
    );

    expect(container.querySelectorAll('path')).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'Serie' })).toHaveTextContent('jun');
  });

  it('con todo en cero no falla', () => {
    const { container } = render(
      <GraficaBarras datos={[{ etiqueta: 'jun', valor: 0 }]} descripcion="Vacía" />,
    );

    expect(container.querySelectorAll('path')).toHaveLength(0);
  });
});
