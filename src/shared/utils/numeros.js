/** 2141.325 → "2,141.3": un decimal y separador de miles (formato de las pantallas del plan). */
export const formatearDecimal = (valor, decimales = 1) =>
  Number(valor).toLocaleString('en-US', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });

/** 1607.5 → "1607.5"; 4 → "4"; 0.5 → "0.5" (equivalentes y kcal de la cuadrícula). */
export const formatearSinCeros = (valor) => String(Number(Number(valor).toFixed(1)));
