import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import ProgresoTab from './ProgresoTab';

const punto = (fecha, pesoKg, origen, extra = {}) => ({
  fecha,
  pesoKg,
  cinturaCm: null,
  notas: null,
  origen,
  oculto: false,
  ...extra,
});

// La serie de Ana López Ruiz de los valores de prueba: 3 consultas y 9 registros propios.
const SERIE = [
  punto('2026-12-14', 72.4, 'CONSULTA', { notas: 'Primera consulta', cinturaCm: 80 }),
  punto('2026-12-22', 72.0, 'PACIENTE'),
  punto('2027-01-05', 71.2, 'PACIENTE'),
  punto('2027-01-12', 70.6, 'PACIENTE'),
  punto('2027-01-18', 70.1, 'CONSULTA'),
  punto('2027-01-25', 69.8, 'PACIENTE'),
  punto('2027-02-01', 69.4, 'PACIENTE'),
  punto('2027-02-08', 69.0, 'PACIENTE'),
  punto('2027-02-15', 68.5, 'CONSULTA'),
  punto('2027-02-22', 68.2, 'PACIENTE'),
  punto('2027-03-08', 67.6, 'PACIENTE'),
  punto('2027-03-15', 67.3, 'PACIENTE', { cinturaCm: 78, notas: 'Me sentí con más energía' }),
];
const resumenDe = (puntos, cambioKg) => ({
  inicioKg: puntos[0].pesoKg,
  actualKg: puntos[puntos.length - 1].pesoKg,
  cambioKg,
  puntos: puntos.filter((p) => !p.oculto).length,
});

let respuestaDelProgreso;
const servidor = setupServer(
  http.get('*/api/pacientes/7/progreso', () => respuestaDelProgreso()),
  http.get('*/api/pacientes/7/invitacion', () =>
    HttpResponse.json({ estado: 'SIN_CUENTA', email: null, venceEn: null, emailSugerido: null }),
  ),
);

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());

function renderizar() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ProgresoTab
        pacienteId={7}
        nombrePaciente="Ana"
        zonaHoraria="America/Mexico_City"
        puedeInvitar
      />
    </QueryClientProvider>,
  );
}

const conSerie = (puntos, cambioKg) => {
  respuestaDelProgreso = () =>
    HttpResponse.json({ rango: 'TODO', desde: null, resumen: resumenDe(puntos, cambioKg), puntos });
};

describe('ProgresoTab', () => {
  it('dibuja los 12 puntos de la serie y el cambio desde la primera medición en verde', async () => {
    conSerie(SERIE, -5.1);
    renderizar();

    const grafica = await screen.findByRole('img', { name: 'Gráfica del peso con 12 puntos' });
    expect(grafica.querySelectorAll('circle')).toHaveLength(12);
    expect(grafica.querySelectorAll('circle[data-origen="CONSULTA"]')).toHaveLength(3);
    expect(grafica.querySelectorAll('circle[data-origen="PACIENTE"]')).toHaveLength(9);
    expect(screen.getByText('Cambio desde 14/12/2026')).toBeInTheDocument();
    expect(screen.getByText('−5.1 kg')).toHaveClass('text-ok-texto');
  });

  it('el eje del peso usa kilos enteros y el eje de fechas etiqueta las consultas', async () => {
    conSerie(SERIE, -5.1);
    renderizar();

    const grafica = await screen.findByRole('img', { name: /Gráfica del peso/ });
    for (const marca of [
      '67 kg',
      '69 kg',
      '71 kg',
      '73 kg',
      '14 dic',
      '18 ene',
      '15 feb',
      '15 mar',
    ]) {
      expect(within(grafica).getByText(marca)).toBeInTheDocument();
    }
  });

  it('la tabla lista todos los puntos del más reciente al más antiguo con su origen, cintura y notas', async () => {
    conSerie(SERIE, -5.1);
    renderizar();

    const filas = within(await screen.findByRole('table')).getAllByRole('row');
    expect(filas).toHaveLength(13); // encabezado + 12 puntos
    const primera = within(filas[1]);
    expect(primera.getByText('15/03/2027')).toBeInTheDocument();
    expect(primera.getByText('67.3')).toBeInTheDocument();
    expect(primera.getByText('78.0')).toBeInTheDocument();
    expect(primera.getByText('Paciente')).toBeInTheDocument();
    expect(primera.getByText('Me sentí con más energía')).toBeInTheDocument();
    const ultima = within(filas[12]);
    expect(ultima.getByText('14/12/2026')).toBeInTheDocument();
    expect(ultima.getByText('Consulta')).toBeInTheDocument();
    expect(ultima.getByText('Primera consulta')).toBeInTheDocument();
  });

  it('un registro oculto por una consulta del mismo día sale en la tabla pero no en la gráfica', async () => {
    const conOculto = [...SERIE, punto('2027-02-15', 68.7, 'PACIENTE', { oculto: true })];
    conSerie(conOculto, -5.1);
    renderizar();

    const grafica = await screen.findByRole('img', { name: 'Gráfica del peso con 12 puntos' });
    expect(grafica.querySelectorAll('circle')).toHaveLength(12);
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(14);
    expect(screen.getByText('Mismo día de una consulta (no se grafica)')).toBeInTheDocument();
  });

  it('un cambio al alza no va en verde', async () => {
    const sube = [punto('2027-03-01', 60, 'CONSULTA'), punto('2027-03-15', 61.5, 'PACIENTE')];
    conSerie(sube, 1.5);
    renderizar();

    expect(await screen.findByText('1.5 kg')).not.toHaveClass('text-ok-texto');
  });

  it('muestra la tarjeta de la aplicación móvil junto a la gráfica', async () => {
    conSerie(SERIE, -5.1);
    renderizar();

    expect(await screen.findByRole('region', { name: 'Aplicación móvil' })).toBeInTheDocument();
    expect(await screen.findByText('Sin cuenta')).toBeInTheDocument();
  });

  it('sin mediciones ni registros explica que no hay datos', async () => {
    respuestaDelProgreso = () =>
      HttpResponse.json({ rango: 'TODO', desde: null, resumen: null, puntos: [] });
    renderizar();

    expect(
      await screen.findByText('Aún no hay mediciones ni registros de peso de este paciente.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Gráfica/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Cambio desde/)).not.toBeInTheDocument();
  });

  it('un error del servidor se muestra como alerta', async () => {
    respuestaDelProgreso = () =>
      HttpResponse.json(
        { title: 'Error', detail: 'No se pudo cargar el progreso.' },
        { status: 500 },
      );
    renderizar();

    expect(await screen.findByText('No se pudo cargar el progreso.')).toBeInTheDocument();
  });
});
