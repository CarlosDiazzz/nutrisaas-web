import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import NuevaConsultaModal from './NuevaConsultaModal';

function renderizar(props = {}) {
  const alGuardar = vi.fn();
  render(
    <NuevaConsultaModal
      subtitulo="Ana López Ruiz"
      onGuardar={alGuardar}
      onCerrar={() => {}}
      {...props}
    />,
  );
  return alGuardar;
}

describe('NuevaConsultaModal', () => {
  it('calcula el IMC en vivo y muestra su clasificación', async () => {
    renderizar();

    await userEvent.type(screen.getByLabelText('Peso (kg) *'), '68.5');
    await userEvent.type(screen.getByLabelText('Talla (cm) *'), '162');

    expect(screen.getByText('26.1')).toBeInTheDocument();
    expect(screen.getByText('Preobesidad')).toBeInTheDocument();
  });

  it('el campo del IMC es de solo lectura (un <output>)', () => {
    renderizar();

    expect(screen.getByText('IMC (calculado)').nextElementSibling.tagName).toBe('OUTPUT');
  });

  it('exige peso y talla antes de guardar', async () => {
    const alGuardar = renderizar();

    await userEvent.click(screen.getByRole('button', { name: 'Guardar consulta' }));

    expect(await screen.findByText('El peso es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La talla es obligatoria')).toBeInTheDocument();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it('envía números, nulos para los opcionales vacíos y la cita de origen', async () => {
    const alGuardar = renderizar({ citaId: 42 });

    await userEvent.type(screen.getByLabelText('Peso (kg) *'), '68.5');
    await userEvent.type(screen.getByLabelText('Talla (cm) *'), '162');
    await userEvent.type(screen.getByLabelText('Motivo'), 'Seguimiento');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar consulta' }));

    expect(alGuardar).toHaveBeenCalledWith({
      citaId: 42,
      motivo: 'Seguimiento',
      notas: null,
      pesoKg: 68.5,
      tallaCm: 162,
      cinturaCm: null,
      caderaCm: null,
      porcentajeGrasa: null,
    });
  });

  it('rechaza una talla fuera de rango', async () => {
    renderizar();

    await userEvent.type(screen.getByLabelText('Peso (kg) *'), '70');
    await userEvent.type(screen.getByLabelText('Talla (cm) *'), '20');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar consulta' }));

    expect(await screen.findByText('La talla debe estar entre 30 y 250 cm')).toBeInTheDocument();
  });
});
