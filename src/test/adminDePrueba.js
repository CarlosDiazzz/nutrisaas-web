// Datos del administrador con «hoy» = 08/11/2026 y los seis consultorios de la tabla de valores de prueba del Sprint 4.

const fila = (
  id,
  nombre,
  responsable,
  planId,
  plan,
  situacion,
  nutriologos,
  pacientesActivos,
  vence,
  enPrueba = false,
) => ({
  id,
  nombre,
  responsable,
  planId,
  plan,
  enPrueba,
  situacion,
  nutriologos,
  pacientesActivos,
  vence,
});

export const NUTRISALUD = fila(
  1,
  'NutriSalud',
  'Laura Méndez Torres',
  2,
  'Profesional',
  'AL_CORRIENTE',
  3,
  142,
  '2026-11-30',
);
export const MITLA = fila(
  2,
  'Nutrición Integral Mitla',
  'Carmen Ruiz Santiago',
  2,
  'Profesional',
  'PRUEBA_POR_VENCER',
  1,
  18,
  '2026-11-12',
  true,
);
export const VIDA_SANA = fila(
  3,
  'Consultorio Vida Sana',
  'Pedro Gómez Luna',
  1,
  'Básico',
  'POR_VENCER',
  1,
  30,
  '2026-11-14',
);
export const ALIMENTA = fila(
  4,
  'Clínica Alimenta',
  'Rocío Velasco Díaz',
  3,
  'Clínica',
  'AL_CORRIENTE',
  5,
  388,
  '2026-12-05',
);
export const NUTRIFIT = fila(
  5,
  'NutriFit Huatulco',
  'Iván Morales Cruz',
  2,
  'Profesional',
  'VENCIDA',
  2,
  96,
  '2026-10-31',
);
export const ETLA = fila(
  6,
  'Bienestar Etla',
  'Sara Jiménez Ríos',
  1,
  'Básico',
  'SUSPENDIDO',
  1,
  12,
  null,
);

export const CONSULTORIOS = [ETLA, ALIMENTA, VIDA_SANA, NUTRIFIT, NUTRISALUD, MITLA];

export const pagina = (
  contenido,
  { total = contenido.length, pagina: numero = 0, tamano = 10 } = {},
) => ({
  contenido,
  pagina: numero,
  tamano,
  totalElementos: total,
  totalPaginas: Math.max(1, Math.ceil(total / tamano)),
});

export const RESUMEN = {
  consultorios: { activos: 4, deDePago: 3, enPrueba: 1 },
  ingresoMensualRecurrente: 1697,
  porVencer: { total: 2, enPrueba: 1 },
  suspendidosOVencidos: 2,
  uso: {
    nutriologos: 13,
    pacientesActivos: 1342,
    pacientesConAppMovil: 618,
    planesVigentes: 904,
    citasEstaSemana: 412,
  },
  requierenAtencion: [NUTRIFIT, MITLA, VIDA_SANA, { ...ETLA, vence: null }],
  totalRequierenAtencion: 4,
};

export const SERIE = [
  { mes: '2026-06', activos: 6 },
  { mes: '2026-07', activos: 7 },
  { mes: '2026-08', activos: 9 },
  { mes: '2026-09', activos: 11 },
  { mes: '2026-10', activos: 12 },
  { mes: '2026-11', activos: 14 },
];

export const PLANES_ADMIN = [
  {
    id: 1,
    nombre: 'Básico',
    precioMensual: 299,
    maxPacientes: 30,
    maxNutriologos: 1,
    activo: true,
    consultorios: 2,
  },
  {
    id: 2,
    nombre: 'Profesional',
    precioMensual: 499,
    maxPacientes: 150,
    maxNutriologos: 3,
    activo: true,
    consultorios: 2,
  },
  {
    id: 3,
    nombre: 'Clínica',
    precioMensual: 899,
    maxPacientes: null,
    maxNutriologos: null,
    activo: true,
    consultorios: 1,
  },
];

/** `GET /api/admin/consultorios/1`: NutriSalud al corriente. */
export const DETALLE_NUTRISALUD = {
  id: 1,
  nombre: 'NutriSalud',
  estado: 'ACTIVO',
  situacion: 'AL_CORRIENTE',
  motivoSuspension: null,
  suscripcion: {
    plan: {
      id: 2,
      nombre: 'Profesional',
      precioMensual: 499,
      maxPacientes: 150,
      maxNutriologos: 3,
    },
    periodo: { inicio: '2026-11-01', vence: '2026-11-30', esPrueba: false },
    vence: '2026-11-30',
    diasRestantes: 23,
    pacientes: { activos: 142, maximo: 150 },
    nutriologos: { activos: 3, maximo: 3 },
    nuevoPeriodoInicia: '2026-12-01',
  },
  consultorio: {
    responsable: 'Laura Méndez Torres',
    correoResponsable: 'laura@nutrisalud.mx',
    altaEl: '2026-09-01',
    zonaHoraria: 'America/Mexico_City',
    telefono: '9511002030',
    direccion: 'Calle Macedonio Alcalá 100',
  },
  uso: {
    nutriologos: 3,
    pacientesActivos: 142,
    pacientesConAppMovil: 60,
    planesVigentes: 120,
    citasEstaSemana: 40,
  },
};

export const DETALLE_NUTRIFIT = {
  ...DETALLE_NUTRISALUD,
  id: 5,
  nombre: 'NutriFit Huatulco',
  situacion: 'VENCIDA',
  suscripcion: {
    ...DETALLE_NUTRISALUD.suscripcion,
    periodo: null,
    vence: '2026-10-31',
    diasRestantes: 0,
    pacientes: { activos: 96, maximo: 150 },
    nuevoPeriodoInicia: '2026-11-08',
  },
};

export const DETALLE_ETLA = {
  ...DETALLE_NUTRISALUD,
  id: 6,
  nombre: 'Bienestar Etla',
  estado: 'SUSPENDIDO',
  situacion: 'SUSPENDIDO',
  motivoSuspension: 'Falta de pago',
  suscripcion: {
    ...DETALLE_NUTRISALUD.suscripcion,
    plan: { id: 1, nombre: 'Básico', precioMensual: 299, maxPacientes: 30, maxNutriologos: 1 },
    pacientes: { activos: 12, maximo: 30 },
  },
};

export const PERIODOS_NUTRISALUD = [
  {
    id: 3,
    inicio: '2026-11-01',
    vence: '2026-11-30',
    plan: 'Profesional',
    precioMensual: 499,
    esPrueba: false,
    cancelado: false,
    pago: {
      monto: 499,
      metodo: 'TRANSFERENCIA',
      referencia: 'SPEI 8827331',
      pagadoEl: '2026-10-28',
      notas: null,
    },
  },
  {
    id: 2,
    inicio: '2026-10-01',
    vence: '2026-10-31',
    plan: 'Profesional',
    precioMensual: 499,
    esPrueba: false,
    cancelado: false,
    pago: {
      monto: 499,
      metodo: 'TRANSFERENCIA',
      referencia: 'SPEI 8827000',
      pagadoEl: '2026-09-29',
      notas: null,
    },
  },
  {
    id: 1,
    inicio: '2026-09-01',
    vence: '2026-09-30',
    plan: 'Profesional',
    precioMensual: 0,
    esPrueba: true,
    cancelado: false,
    pago: null,
  },
  {
    id: 9,
    inicio: '2026-08-01',
    vence: '2026-08-31',
    plan: 'Básico',
    precioMensual: 299,
    esPrueba: false,
    cancelado: true,
    pago: null,
  },
];

export const FILAS_DE_BITACORA = [
  {
    fecha: '2026-11-08T16:05:00Z',
    accion: 'ADMIN_REGISTRAR_PAGO',
    consultorioId: 1,
    consultorio: 'NutriSalud',
    administrador: 'Plataforma Admin',
    detalle: 'Profesional · 1 mes · $499.00 · TRANSFERENCIA SPEI 8827331',
    resultado: 'EXITO',
  },
  {
    fecha: '2026-11-08T15:40:00Z',
    accion: 'ADMIN_SUSPENDER',
    consultorioId: 6,
    consultorio: 'Bienestar Etla',
    administrador: 'Plataforma Admin',
    detalle: 'Falta de pago',
    resultado: 'EXITO',
  },
  {
    fecha: '2026-11-08T15:00:00Z',
    accion: 'SOLICITUD_CAMBIO_PLAN',
    consultorioId: 4,
    consultorio: 'Clínica Alimenta',
    administrador: null,
    detalle: 'Solicita el plan Básico (actual: Clínica)',
    resultado: 'EXITO',
  },
  {
    fecha: '2026-11-08T14:00:00Z',
    accion: 'ADMIN_LOGIN',
    consultorioId: null,
    consultorio: null,
    administrador: 'Plataforma Admin',
    detalle: null,
    resultado: 'FALLIDO',
  },
];
