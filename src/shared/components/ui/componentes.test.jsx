import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Alert from './Alert';
import Avatar, { iniciales } from './Avatar';
import Button from './Button';
import Input from './Input';
import Modal from './Modal';
import Table from './Table';

describe('Input', () => {
  it('asocia la etiqueta, el error y la ayuda con el campo', () => {
    render(<Input etiqueta="Correo" error="Es obligatorio" />);

    const campo = screen.getByLabelText('Correo');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Es obligatorio');
    expect(campo).toHaveAttribute('aria-describedby', screen.getByRole('alert').id);
  });

  it('muestra la ayuda solo cuando no hay error', () => {
    const { rerender } = render(<Input etiqueta="Contraseña" ayuda="Mínimo 10 caracteres." />);
    expect(screen.getByText('Mínimo 10 caracteres.')).toBeInTheDocument();

    rerender(<Input etiqueta="Contraseña" ayuda="Mínimo 10 caracteres." error="Muy corta" />);
    expect(screen.queryByText('Mínimo 10 caracteres.')).not.toBeInTheDocument();
  });

  it('marca el campo como solo lectura', () => {
    render(<Input etiqueta="IMC" soloLectura defaultValue="24.5" />);

    expect(screen.getByLabelText('IMC')).toHaveAttribute('readonly');
  });
});

describe('Button', () => {
  it('no dispara el clic mientras está cargando', async () => {
    const alHacerClic = vi.fn();
    render(
      <Button cargando onClick={alHacerClic}>
        Guardar
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(alHacerClic).not.toHaveBeenCalled();
  });
});

describe('Alert', () => {
  it('usa role alert para errores y status para éxito', () => {
    const { rerender } = render(<Alert>Falló</Alert>);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    rerender(<Alert variante="exito">Listo</Alert>);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

describe('Avatar', () => {
  it('calcula máximo dos iniciales en mayúsculas', () => {
    expect(iniciales('laura méndez ruiz')).toBe('LM');
    expect(iniciales('Laura')).toBe('L');
    expect(iniciales('')).toBe('');
    render(<Avatar nombre="Laura Méndez" />);
    expect(screen.getByText('LM')).toBeInTheDocument();
  });
});

describe('Table', () => {
  const columnas = [{ clave: 'nombre', encabezado: 'Nombre' }];

  it('muestra el texto de vacío cuando no hay filas', () => {
    render(
      <Table
        columnas={columnas}
        filas={[]}
        claveFila={(f) => f.id}
        textoVacio="Aún no hay consultas registradas"
      />,
    );

    expect(screen.getByText('Aún no hay consultas registradas')).toBeInTheDocument();
  });

  it('muestra un esqueleto mientras carga', () => {
    render(<Table columnas={columnas} filas={[]} claveFila={(f) => f.id} cargando />);

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
  });

  it('renderiza una fila por elemento', () => {
    render(
      <Table
        columnas={columnas}
        filas={[
          { id: 1, nombre: 'Ana' },
          { id: 2, nombre: 'Jorge' },
        ]}
        claveFila={(f) => f.id}
      />,
    );

    expect(screen.getAllByRole('row')).toHaveLength(3);
  });
});

describe('Modal', () => {
  it('se cierra con Escape y expone el título como nombre del diálogo', async () => {
    const alCerrar = vi.fn();
    render(
      <Modal titulo="Nuevo paciente" onCerrar={alCerrar}>
        Contenido
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Nuevo paciente' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    expect(alCerrar).toHaveBeenCalledOnce();
  });
});
