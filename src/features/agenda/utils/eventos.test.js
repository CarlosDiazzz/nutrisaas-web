import { describe, expect, it } from 'vitest';

import { citaAEvento, diasOcultos, finPorDefecto } from './eventos';

const CITA = {
  id: 42,
  pacienteId: 7,
  pacienteNombre: 'Jorge Santiago Cruz',
  inicio: '2027-02-15T16:00:00Z',
  fin: '2027-02-15T16:45:00Z',
  estado: 'CONFIRMADA',
  motivo: 'Primera consulta',
};

describe('citaAEvento', () => {
  it('convierte la cita en un evento con su nombre, horario y clase de color', () => {
    const evento = citaAEvento(CITA);

    expect(evento).toMatchObject({
      id: '42',
      title: 'Jorge Santiago Cruz',
      start: '2027-02-15T16:00:00Z',
      end: '2027-02-15T16:45:00Z',
      classNames: ['evento-confirmada'],
    });
    expect(evento.extendedProps.cita).toBe(CITA);
  });

  it('solo permite arrastrar las citas pendientes', () => {
    expect(citaAEvento({ ...CITA, estado: 'PROGRAMADA' }).editable).toBe(true);
    expect(citaAEvento({ ...CITA, estado: 'CONFIRMADA' }).editable).toBe(true);
    expect(citaAEvento({ ...CITA, estado: 'ATENDIDA' }).editable).toBe(false);
    expect(citaAEvento({ ...CITA, estado: 'CANCELADA' }).editable).toBe(false);
    expect(citaAEvento({ ...CITA, estado: 'NO_ASISTIO' }).editable).toBe(false);
  });

  it('usa una clase distinta para cada estado', () => {
    expect(citaAEvento({ ...CITA, estado: 'NO_ASISTIO' }).classNames).toEqual([
      'evento-no_asistio',
    ]);
  });
});

describe('finPorDefecto', () => {
  it('termina 45 minutos después del inicio', () => {
    expect(finPorDefecto('2027-02-15T16:00:00.000Z')).toBe('2027-02-15T16:45:00.000Z');
  });
});

describe('diasOcultos', () => {
  it('oculta sábado y domingo cuando no hay horario de atención en fin de semana', () => {
    expect(diasOcultos([])).toEqual([0, 6]);
    expect(diasOcultos([{ diaSemana: 1 }, { diaSemana: 5 }])).toEqual([0, 6]);
  });

  it('muestra el día de una cita aunque sea fin de semana, según la zona del consultorio', () => {
    const domingo = { inicio: '2027-02-14T16:00:00Z' }; // domingo 10:00 en México
    const sabadoNocheEnUtcDomingo = { inicio: '2027-02-14T03:00:00Z' }; // sábado 21:00 en México

    expect(diasOcultos([], [domingo], 'America/Mexico_City')).toEqual([6]);
    expect(diasOcultos([], [sabadoNocheEnUtcDomingo], 'America/Mexico_City')).toEqual([0]);
  });

  it('muestra el sábado o el domingo si el consultorio atiende ese día', () => {
    expect(diasOcultos([{ diaSemana: 6 }])).toEqual([0]);
    expect(diasOcultos([{ diaSemana: 7 }])).toEqual([6]);
    expect(diasOcultos([{ diaSemana: 6 }, { diaSemana: 7 }])).toEqual([]);
  });
});
