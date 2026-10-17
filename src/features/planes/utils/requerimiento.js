const PORCENTAJE_TOTAL = 100;

/** Rangos de referencia (AMDR, adultos) en % de las kcal. */
export const RANGOS_AMDR = {
  proteina: { etiqueta: 'Proteínas', minimo: 10, maximo: 35 },
  lipidos: { etiqueta: 'Lípidos', minimo: 20, maximo: 35 },
  hidratos: { etiqueta: 'Hidratos de carbono', minimo: 45, maximo: 65 },
};

/** Fórmula de cada ecuación del GEB, tal como se muestra bajo su nombre. */
export const FORMULAS_GEB = {
  MIFFLIN_ST_JEOR: '10 P + 6.25 T − 5 E − 161',
  HARRIS_BENEDICT_REVISADA: '447.593 + 9.247 P + 3.098 T − 4.330 E',
  HARRIS_BENEDICT: '655.0955 + 9.5634 P + 1.8496 T − 4.6756 E',
};

/** 100 − proteínas − lípidos; nulo si falta alguno. */
export function calcularHidratosPct(proteinaPct, lipidosPct) {
  if (proteinaPct === '' || lipidosPct === '') return null;
  return PORCENTAJE_TOTAL - Number(proteinaPct) - Number(lipidosPct);
}

export const estaFueraDeRango = (macro, porcentaje) =>
  porcentaje < RANGOS_AMDR[macro].minimo || porcentaje > RANGOS_AMDR[macro].maximo;

/** "Déficit de 541.3 kcal respecto al GET.", "Superávit de …" o "Igual al GET." */
export function describirDiferencia(diferenciaKcal) {
  if (diferenciaKcal == null) return '';
  const valor = Math.abs(diferenciaKcal).toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  if (diferenciaKcal === 0) return 'Igual al GET.';
  return `${diferenciaKcal < 0 ? 'Déficit' : 'Superávit'} de ${valor} kcal respecto al GET.`;
}
