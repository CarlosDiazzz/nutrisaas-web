const CIEN = 100;
const ADECUACION_MINIMA = 90;
const ADECUACION_MAXIMA = 110;
const KCAL_POR_G = { proteina: 4, lipidos: 9, hidratos: 4 };

export const clave = (tiempo, subgrupoId) => `${tiempo}|${subgrupoId}`;

const esAdecuada = (porcentaje) =>
  porcentaje >= ADECUACION_MINIMA && porcentaje <= ADECUACION_MAXIMA;

/**
 * Totales y adecuación de la cuadrícula, mientras se edita (el servidor los vuelve a calcular al guardar).
 * @param {Record<string, number|string>} valores clave "TIEMPO|subgrupoId" → equivalentes
 * @param {{id: number, energiaKcal: number, proteinaG: number, lipidosG: number, hidratosG: number}[]} subgrupos
 * @param {{kcalObjetivo: number, proteinaPct: number, lipidosPct: number}} plan
 */
export function calcularDistribucion(valores, subgrupos, plan) {
  const porSubgrupo = {};
  const porTiempo = {};
  const total = { energiaKcal: 0, proteinaG: 0, lipidosG: 0, hidratosG: 0 };
  for (const subgrupo of subgrupos) {
    porSubgrupo[subgrupo.id] = { equivalentes: 0, kcal: 0 };
  }
  for (const [llave, texto] of Object.entries(valores)) {
    const equivalentes = Number(texto);
    if (!(equivalentes > 0)) continue;
    const [tiempo, id] = llave.split('|');
    const subgrupo = subgrupos.find((s) => String(s.id) === id);
    if (!subgrupo) continue;
    const kcal = subgrupo.energiaKcal * equivalentes;
    porSubgrupo[subgrupo.id].equivalentes += equivalentes;
    porSubgrupo[subgrupo.id].kcal += kcal;
    porTiempo[tiempo] = (porTiempo[tiempo] ?? 0) + kcal;
    total.energiaKcal += kcal;
    total.proteinaG += subgrupo.proteinaG * equivalentes;
    total.lipidosG += subgrupo.lipidosG * equivalentes;
    total.hidratosG += subgrupo.hidratosG * equivalentes;
  }
  const hidratosPct = CIEN - plan.proteinaPct - plan.lipidosPct;
  const adecuacion = (real, objetivo) => {
    const porcentaje = objetivo > 0 ? (real / objetivo) * CIEN : 0;
    return { real, objetivo, porcentaje, adecuada: esAdecuada(porcentaje) };
  };
  return {
    porSubgrupo,
    porTiempo,
    total,
    adecuacion: {
      energia: adecuacion(total.energiaKcal, plan.kcalObjetivo),
      // La meta de gramos no se redondea: 53.33 g de lípidos, no 53.3.
      proteina: adecuacion(
        total.proteinaG,
        (plan.kcalObjetivo * plan.proteinaPct) / CIEN / KCAL_POR_G.proteina,
      ),
      lipidos: adecuacion(
        total.lipidosG,
        (plan.kcalObjetivo * plan.lipidosPct) / CIEN / KCAL_POR_G.lipidos,
      ),
      hidratos: adecuacion(
        total.hidratosG,
        (plan.kcalObjetivo * hidratosPct) / CIEN / KCAL_POR_G.hidratos,
      ),
    },
  };
}

/** Celdas de la respuesta del servidor → valores de la cuadrícula. */
export function aValores(celdas) {
  return Object.fromEntries(
    celdas.map((celda) => [
      clave(celda.tiempoComida, celda.subgrupoId),
      String(celda.equivalentes),
    ]),
  );
}

/** Valores de la cuadrícula → celdas para el PUT (solo las mayores a 0). */
export function aCeldas(valores) {
  return Object.entries(valores)
    .filter(([, texto]) => Number(texto) > 0)
    .map(([llave, texto]) => {
      const [tiempoComida, subgrupoId] = llave.split('|');
      return { tiempoComida, subgrupoId: Number(subgrupoId), equivalentes: Number(texto) };
    });
}

/** Los equivalentes deben ser múltiplos de 0.5 y estar entre 0 y 20. */
export function hayValoresInvalidos(valores) {
  return Object.values(valores).some((texto) => {
    const numero = Number(texto);
    return (
      texto !== '' && (Number.isNaN(numero) || numero < 0 || numero > 20 || (numero * 2) % 1 !== 0)
    );
  });
}
