export const adminKeys = {
  todo: ['admin'],
  resumen: ['admin', 'resumen'],
  serie: (meses) => ['admin', 'serie', meses],
  consultorios: (filtros) => ['admin', 'consultorios', filtros],
  consultorio: (id) => ['admin', 'consultorio', id],
  periodos: (id) => ['admin', 'consultorio', id, 'periodos'],
  planes: ['admin', 'planes'],
  bitacora: (filtros) => ['admin', 'bitacora', filtros],
};
