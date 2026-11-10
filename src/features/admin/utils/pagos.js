const MS_POR_DIA = 86_400_000;

const aFecha = (iso) => {
  const [anio, mes, dia] = iso.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia));
};

const aIso = (fecha) => fecha.toISOString().slice(0, 10);

const diasDelMes = (anio, mes) => new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();

/**
 * El periodo de un pago: empieza en `inicio` y dura `meses` meses de calendario (31/01 + 1 mes = 28/02, como `plusMonths`
 * del servidor). Devuelve el primer día del periodo y su último día con servicio (`vence = fin − 1 día`).
 * @param {string} inicio Día de inicio, «AAAA-MM-DD».
 * @param {number} meses De 1 a 12.
 * @returns {{inicio: string, vence: string}}
 */
export function periodoDelPago(inicio, meses) {
  const desde = aFecha(inicio);
  const mesDestino = desde.getUTCMonth() + meses;
  const anio = desde.getUTCFullYear() + Math.floor(mesDestino / 12);
  const mes = mesDestino % 12;
  const dia = Math.min(desde.getUTCDate(), diasDelMes(anio, mes));
  const fin = new Date(Date.UTC(anio, mes, dia));
  return { inicio, vence: aIso(new Date(fin.getTime() - MS_POR_DIA)) };
}

/** Monto que se propone al registrar un pago: precio mensual × meses, con dos decimales. */
export function montoPropuesto(precioMensual, meses) {
  return (Number(precioMensual) * Number(meses)).toFixed(2);
}

/** Hoy en el navegador como «AAAA-MM-DD» (fecha de pago por defecto). */
export function hoyIso(ahora = new Date()) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}
