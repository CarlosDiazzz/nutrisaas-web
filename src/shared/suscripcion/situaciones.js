/** Insignia de cada situación de la suscripción (también la ve el administrador). */
export const SITUACIONES = {
  AL_CORRIENTE: { etiqueta: 'Al corriente', variante: 'ok' },
  PRUEBA: { etiqueta: 'Prueba', variante: 'info' },
  PRUEBA_POR_VENCER: { etiqueta: 'Prueba por vencer', variante: 'aviso' },
  POR_VENCER: { etiqueta: 'Por vencer', variante: 'aviso' },
  VENCIDA: { etiqueta: 'Vencida', variante: 'error' },
  SUSPENDIDO: { etiqueta: 'Suspendido', variante: 'neutro' },
};

/** «2026-11-30» → «30/11/2026» (el servidor manda días sin hora: no se pasan por una zona horaria). */
export function formatearDiaIso(dia) {
  if (!dia) return '—';
  const [anio, mes, diaDelMes] = dia.split('-');
  return `${diaDelMes}/${mes}/${anio}`;
}

/** Dinero en pesos mexicanos: 499 → «$499.00». */
export function formatearPesos(monto) {
  return `$${Number(monto).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Ruta de la pestaña de suscripción de Mi consultorio. */
export const RUTA_SUSCRIPCION = '/nutriologo/consultorio?tab=suscripcion';
