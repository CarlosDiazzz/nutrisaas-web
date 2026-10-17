const CELDA_VACIA = '–';
const GRUPO_ORIGEN_ANIMAL = 'Alimentos de origen animal';
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const NOTA_INTERCAMBIO =
  'Los alimentos de un mismo grupo pueden intercambiarse respetando el número de equivalentes.';

const TIEMPOS_CORTOS = {
  DESAYUNO: 'Desayuno',
  COLACION_MATUTINA: 'Col. mat.',
  COMIDA: 'Comida',
  COLACION_VESPERTINA: 'Col. vesp.',
  CENA: 'Cena',
};

const sinCeros = (valor) => String(Number(Number(valor).toFixed(1)));
const miles = (valor) =>
  Number(valor).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 1 });
const minuscula = (texto) => texto.charAt(0).toLowerCase() + texto.slice(1);

/** "1,600 kcal · P 20 % · L 30 % · HC 50 %" (igual que el PDF del servidor). */
export const describirEnergia = (plan) =>
  `${miles(plan.kcalObjetivo)} kcal · P ${sinCeros(plan.proteinaPct)} % · L ${sinCeros(plan.lipidosPct)} % · HC ${sinCeros(plan.hidratosPct)} %`;

/** "29 de abril de 2027" en la zona del consultorio. */
export const fechaLarga = (fecha, zona) =>
  new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: zona,
  }).format(fecha);

/**
 * Arma lo que muestra la vista previa con la misma estructura del PDF: tabla de equivalentes y menú de los días
 * con alimentos (los vacíos se omiten).
 * @param {{distribucion: object, menu: object, grupos: object[], tiempos: object[]}} datos
 */
export function armarVistaPrevia({ distribucion, menu, grupos, tiempos }) {
  const celdas = new Map(
    distribucion.celdas.map((c) => [`${c.tiempoComida}|${c.subgrupoId}`, c.equivalentes]),
  );
  const totales = new Map(distribucion.filas.map((f) => [f.subgrupoId, f.equivalentes]));
  const filas = grupos
    .flatMap((grupo) =>
      grupo.subgrupos.map((subgrupo) => ({
        subgrupo:
          grupo.nombre === GRUPO_ORIGEN_ANIMAL
            ? `AOA ${minuscula(subgrupo.nombre)}`
            : subgrupo.nombre,
        id: subgrupo.id,
      })),
    )
    .filter(({ id }) => totales.has(id))
    .map(({ subgrupo, id }) => ({
      subgrupo,
      celdas: tiempos.map((t) => {
        const valor = celdas.get(`${t.codigo}|${id}`);
        return valor === undefined ? CELDA_VACIA : sinCeros(valor);
      }),
      total: sinCeros(totales.get(id)),
    }));

  const nombres = Object.fromEntries(tiempos.map((t) => [t.codigo, t.nombre]));
  const dias = DIAS.map((nombre, indice) => {
    const delDia = menu.tiempos.filter((t) => t.diaSemana === indice + 1 && t.alimentos.length > 0);
    return {
      nombre,
      tiempos: tiempos
        .map((t) => delDia.find((d) => d.tiempoComida === t.codigo))
        .filter(Boolean)
        .map((t) => ({
          nombre: nombres[t.tiempoComida],
          alimentos: `${t.alimentos.map((a) => `${minuscula(a.nombre)} (${a.porcion})`).join(', ')}.`,
        })),
    };
  }).filter((dia) => dia.tiempos.length > 0);

  return { encabezados: tiempos.map((t) => TIEMPOS_CORTOS[t.codigo] ?? t.nombre), filas, dias };
}
