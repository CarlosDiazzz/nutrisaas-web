// Suscripción de ejemplo (NutriSalud, 08/11/2026) y servicio simulado por defecto para todas las pruebas.

export const PLAN_PROFESIONAL = {
  id: 2,
  nombre: 'Profesional',
  precioMensual: 499,
  maxPacientes: 150,
  maxNutriologos: 3,
};

/** `GET /api/suscripcion` de NutriSalud: Profesional al corriente, 142 de 150 pacientes. */
export const SUSCRIPCION_AL_CORRIENTE = {
  situacion: 'AL_CORRIENTE',
  soloLectura: false,
  vence: '2026-11-30',
  diasRestantes: 23,
  plan: PLAN_PROFESIONAL,
  periodo: { inicio: '2026-11-01', vence: '2026-11-30', esPrueba: false },
  pacientes: { activos: 142, maximo: 150 },
  nutriologos: { activos: 1, maximo: 3 },
  siguientePago: { desde: '2026-12-01', monto: 499 },
  instruccionesPago:
    'Transfiere a la cuenta CLABE de NutriSaaS y envía el comprobante a pagos@nutrisaas.mx. El administrador registrará el pago y extenderá tu periodo.',
};

export const PLANES = [
  {
    id: 1,
    nombre: 'Básico',
    precioMensual: 299,
    maxPacientes: 30,
    maxNutriologos: 1,
    actual: false,
  },
  { ...PLAN_PROFESIONAL, actual: true },
  {
    id: 3,
    nombre: 'Clínica',
    precioMensual: 899,
    maxPacientes: null,
    maxNutriologos: null,
    actual: false,
  },
];

/** Consultorio vencido el 31/10/2026 (NutriFit): solo lectura. */
export const SUSCRIPCION_VENCIDA = {
  ...SUSCRIPCION_AL_CORRIENTE,
  situacion: 'VENCIDA',
  soloLectura: true,
  vence: '2026-10-31',
  diasRestantes: 0,
  periodo: null,
  siguientePago: { desde: '2026-11-01', monto: 499 },
};
