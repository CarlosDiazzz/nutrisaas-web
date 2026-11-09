// Lo que cada plan incluye además de sus límites (el servidor solo manda precio y límites).
const INCLUYE = {
  Básico: ['Agenda, expediente y planes', 'App móvil para pacientes'],
  Profesional: ['Todo del plan Básico', 'Importación de alimentos'],
  Clínica: ['Todo del plan Profesional', 'Soporte prioritario'],
};

/** Lista de características de un plan: límites del servidor y lo que incluye. */
export function caracteristicasDelPlan(plan) {
  const pacientes = plan.maxPacientes
    ? `Hasta ${plan.maxPacientes} pacientes activos`
    : 'Pacientes ilimitados';
  let nutriologos = 'Nutriólogos ilimitados';
  if (plan.maxNutriologos === 1) nutriologos = '1 nutriólogo';
  else if (plan.maxNutriologos) nutriologos = `Hasta ${plan.maxNutriologos} nutriólogos`;
  return [pacientes, nutriologos, ...(INCLUYE[plan.nombre] ?? [])];
}
