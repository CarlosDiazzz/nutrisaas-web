const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «2026-10» → «oct» (etiqueta de la gráfica). */
export function etiquetaDelMes(mes) {
  return MESES[Number(mes.slice(5, 7)) - 1] ?? mes;
}

/** Pesos sin centavos para las cifras grandes del panel: 5689 → «$5,689». */
export function formatearPesosCompactos(monto) {
  return `$${Number(monto).toLocaleString('es-MX', { maximumFractionDigits: 0 })}`;
}

/** Cantidades enteras con separador de miles: 1342 → «1,342». */
export function formatearCantidad(valor) {
  return Number(valor).toLocaleString('es-MX');
}

/** Cómo se llama cada método de pago en pantalla. */
export const METODOS_DE_PAGO = [
  { valor: 'TRANSFERENCIA', etiqueta: 'Transferencia' },
  { valor: 'DEPOSITO', etiqueta: 'Depósito' },
  { valor: 'EFECTIVO', etiqueta: 'Efectivo' },
  { valor: 'OTRO', etiqueta: 'Otro' },
];

export const etiquetaDelMetodo = (valor) =>
  METODOS_DE_PAGO.find((metodo) => metodo.valor === valor)?.etiqueta ?? valor;

/** Límites de un plan, en palabras. */
export const limiteEnPalabras = (maximo, unidad) =>
  maximo ? `hasta ${maximo} ${unidad}` : `${unidad} ilimitados`;
