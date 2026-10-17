const CM_POR_METRO = 100;

/** Clasificación del IMC según la OMS y la variante de insignia con que se muestra. */
export const CLASIFICACIONES_IMC = {
  BAJO_PESO: { etiqueta: 'Bajo peso', variante: 'info' },
  NORMAL: { etiqueta: 'Normal', variante: 'ok' },
  PREOBESIDAD: { etiqueta: 'Preobesidad', variante: 'aviso' },
  OBESIDAD_I: { etiqueta: 'Obesidad I', variante: 'error' },
  OBESIDAD_II: { etiqueta: 'Obesidad II', variante: 'error' },
  OBESIDAD_III: { etiqueta: 'Obesidad III', variante: 'error' },
};

function clasificar(imc) {
  if (imc < 18.5) return 'BAJO_PESO';
  if (imc < 25) return 'NORMAL';
  if (imc < 30) return 'PREOBESIDAD';
  if (imc < 35) return 'OBESIDAD_I';
  if (imc < 40) return 'OBESIDAD_II';
  return 'OBESIDAD_III';
}

/**
 * IMC en vivo para el formulario de consulta (el servidor lo vuelve a calcular al guardar).
 * @returns {{valor: number, clasificacion: string} | null} null si falta peso o talla válidos.
 */
export function calcularImc(pesoKg, tallaCm) {
  const peso = Number(pesoKg);
  const talla = Number(tallaCm);
  if (!(peso > 0) || !(talla > 0)) return null;
  const metros = talla / CM_POR_METRO;
  const valor = Math.round((peso / (metros * metros)) * 10) / 10;
  return { valor, clasificacion: clasificar(valor) };
}
