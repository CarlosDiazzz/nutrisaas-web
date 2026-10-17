import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Contador from './Contador';
import ElementoMenu from './ElementoMenu';
import SelectorDia from './SelectorDia';
import TarjetaAlimento from './TarjetaAlimento';
import ZonaTiempoComida from './ZonaTiempoComida';

describe('Contador', () => {
  it('es verde cuando lo usado coincide con lo distribuido y ámbar si no', () => {
    render(
      <>
        <Contador etiqueta="Verduras" usados={1} distribuidos={1} />
        <Contador etiqueta="Aceites" usados={0} distribuidos={2} />
        <Contador etiqueta="Leche" usados={1.5} distribuidos={1} />
      </>,
    );

    expect(screen.getByText('Verduras 1/1').className).toContain('bg-ok-fondo');
    expect(screen.getByText('Aceites 0/2').className).toContain('bg-aviso-fondo');
    expect(screen.getByText('Leche 1.5/1').className).toContain('bg-aviso-fondo');
  });
});

describe('TarjetaAlimento', () => {
  it('muestra nombre y detalle y se atenúa mientras se arrastra', () => {
    const { rerender } = render(
      <TarjetaAlimento nombre="Tortilla de maíz" detalle="1 pieza · Cereales" />,
    );
    expect(screen.getByText('Tortilla de maíz')).toBeInTheDocument();
    expect(screen.getByText('1 pieza · Cereales')).toBeInTheDocument();

    rerender(<TarjetaAlimento nombre="Tortilla de maíz" detalle="x" arrastrando data-testid="t" />);
    expect(screen.getByTestId('t').className).toContain('opacity-40');
  });
});

describe('ZonaTiempoComida', () => {
  it('marca el destino con borde discontinuo mientras se arrastra encima', () => {
    const { rerender } = render(<ZonaTiempoComida titulo="Comida">contenido</ZonaTiempoComida>);
    expect(screen.getByRole('region', { name: 'Comida' }).className).not.toContain('border-dashed');

    rerender(
      <ZonaTiempoComida titulo="Comida" estaSobre>
        contenido
      </ZonaTiempoComida>,
    );
    expect(screen.getByRole('region', { name: 'Comida' }).className).toContain('border-dashed');
  });
});

describe('SelectorDia', () => {
  it('marca el día activo y avisa el cambio', async () => {
    const alCambiar = vi.fn();
    const dias = [
      { numero: 1, corto: 'Lun', nombre: 'Lunes' },
      { numero: 2, corto: 'Mar', nombre: 'Martes' },
    ];
    render(<SelectorDia dias={dias} activo={1} onCambiar={alCambiar} />);

    expect(screen.getByRole('button', { name: 'Lunes' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Martes' }));
    expect(alCambiar).toHaveBeenCalledWith(2);
  });
});

describe('ElementoMenu', () => {
  const propiedades = { nombre: 'Leche descremada', porcion: '1 taza', equivalentes: 1 };

  it('muestra los avisos de alergia (error) e intolerancia (aviso)', () => {
    render(
      <ElementoMenu
        {...propiedades}
        avisos={[
          { sustancia: 'Lactosa', tipo: 'INTOLERANCIA' },
          { sustancia: 'Nuez', tipo: 'ALERGIA' },
        ]}
      />,
    );

    expect(screen.getByText('Intolerancia: lactosa').className).toContain('bg-aviso-fondo');
    expect(screen.getByText('Alergia: nuez').className).toContain('bg-error-fondo');
  });

  it('edita los equivalentes al hacer clic y confirma con Enter o al salir del campo', async () => {
    const alCambiar = vi.fn();
    render(<ElementoMenu {...propiedades} onCambiarEquivalentes={alCambiar} onQuitar={() => {}} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Cambiar equivalentes de Leche descremada' }),
    );
    const campo = screen.getByLabelText('Equivalentes de Leche descremada');
    await userEvent.clear(campo);
    await userEvent.type(campo, '2{Enter}');
    expect(alCambiar).toHaveBeenCalledWith(2);

    await userEvent.click(
      screen.getByRole('button', { name: 'Cambiar equivalentes de Leche descremada' }),
    );
    await userEvent.keyboard('{Escape}');
    expect(alCambiar).toHaveBeenCalledTimes(1);
  });

  it('quita el alimento con la ✕ y en solo lectura no ofrece editar ni quitar', async () => {
    const alQuitar = vi.fn();
    const { rerender } = render(<ElementoMenu {...propiedades} onQuitar={alQuitar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Quitar Leche descremada' }));
    expect(alQuitar).toHaveBeenCalled();

    rerender(<ElementoMenu {...propiedades} soloLectura />);
    expect(
      screen.queryByRole('button', { name: 'Quitar Leche descremada' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Cambiar equivalentes de Leche descremada' }),
    ).toBeDisabled();
  });
});
