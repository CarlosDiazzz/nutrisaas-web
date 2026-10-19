export const pacientesKeys = {
  todos: ['pacientes'],
  lista: (filtros) => ['pacientes', 'lista', filtros],
  detalle: (id) => ['pacientes', 'detalle', String(id)],
  expediente: (id) => ['pacientes', 'expediente', String(id)],
  alergias: (id) => ['pacientes', 'alergias', String(id)],
  invitacion: (id) => ['pacientes', 'invitacion', String(id)],
  progreso: (id) => ['pacientes', 'progreso', String(id)],
  consultas: (id) => ['pacientes', 'consultas', String(id)],
  niveles: ['niveles-actividad'],
};
