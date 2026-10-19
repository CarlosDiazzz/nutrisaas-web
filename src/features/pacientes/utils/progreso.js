// Cálculos de la gráfica de progreso: las fechas son días sin hora («2027-03-15») en la zona del consultorio.
const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];
const MILISEGUNDOS_POR_DIA = 86_400_000;
const SECCIONES_DEL_EJE = 3;

const aDia = (dia) => {
  const [anio, mes, diaDelMes] = dia.split('-').map(Number);
  return { anio, mes, dia: diaDelMes };
};
const aMilisegundos = (dia) => {
  const { anio, mes, dia: d } = aDia(dia);
  return Date.UTC(anio, mes - 1, d);
};

/** «2027-03-15» → «15/03/2027». */
export function formatearDia(dia) {
  const { anio, mes, dia: d } = aDia(dia);
  return `${String(d).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${anio}`;
}

/** «2026-12-14» → «14 dic». */
export function etiquetaCorta(dia) {
  const { mes, dia: d } = aDia(dia);
  return `${d} ${MESES_CORTOS[mes - 1]}`;
}

/** Los puntos que se dibujan: uno por día; el registro que una consulta reemplaza no entra. */
export const puntosVisibles = (puntos) => puntos.filter((punto) => !punto.oculto);

/**
 * Lleva la serie a coordenadas de un lienzo: las fechas se reparten en el eje X según los días reales entre
 * ellas y el eje Y va del kilo entero que queda bajo el mínimo hasta uno que cubre el máximo, con marcas de
 * kilos enteros (por ejemplo 67, 69, 71 y 73).
 * @param {object[]} puntos Puntos visibles, de la fecha más antigua a la más reciente.
 * @param {{ancho: number, alto: number, izquierda: number, derecha: number, arriba: number, abajo: number}} area
 */
export function escalarSerie(puntos, area) {
  if (puntos.length === 0) return { puntos: [], marcasY: [], etiquetasX: [] };
  const pesos = puntos.map((p) => Number(p.pesoKg));
  const minimo = Math.floor(Math.min(...pesos));
  const rango = Math.max(Math.ceil(Math.max(...pesos)) - minimo, 1);
  const paso = Math.ceil(rango / SECCIONES_DEL_EJE);
  const maximo = minimo + paso * SECCIONES_DEL_EJE;
  const primero = aMilisegundos(puntos[0].fecha);
  const dias = (aMilisegundos(puntos[puntos.length - 1].fecha) - primero) / MILISEGUNDOS_POR_DIA;
  const anchoUtil = area.ancho - area.izquierda - area.derecha;
  const altoUtil = area.alto - area.arriba - area.abajo;

  const x = (fecha) =>
    dias === 0
      ? area.izquierda + anchoUtil / 2
      : area.izquierda +
        ((aMilisegundos(fecha) - primero) / MILISEGUNDOS_POR_DIA / dias) * anchoUtil;
  const y = (peso) => area.arriba + (1 - (peso - minimo) / (maximo - minimo)) * altoUtil;

  return {
    puntos: puntos.map((p) => ({ ...p, x: x(p.fecha), y: y(Number(p.pesoKg)) })),
    marcasY: Array.from({ length: SECCIONES_DEL_EJE + 1 }, (_, i) => {
      const valor = minimo + paso * i;
      return { valor, y: y(valor) };
    }),
    etiquetasX: etiquetasDelEje(puntos, x),
  };
}

/** Una etiqueta por consulta y la del último punto, sin amontonar las que quedan muy cerca. */
function etiquetasDelEje(puntos, x) {
  const candidatos = puntos.filter(
    (p, i) => p.origen === 'CONSULTA' || i === 0 || i === puntos.length - 1,
  );
  const elegidas = [];
  candidatos.forEach((p) => {
    const posicion = x(p.fecha);
    if (elegidas.every((e) => Math.abs(e.x - posicion) > 60)) {
      elegidas.push({ x: posicion, texto: etiquetaCorta(p.fecha) });
    }
  });
  return elegidas;
}
