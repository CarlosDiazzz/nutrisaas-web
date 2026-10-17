// Datos de Ana López Ruiz del contexto del Sprint 2, compartidos por las pruebas del editor de planes.

const subgrupo = (id, grupoId, nombre, energiaKcal, proteinaG, lipidosG, hidratosG) => ({
  id,
  grupoId,
  nombre,
  energiaKcal,
  proteinaG,
  lipidosG,
  hidratosG,
});

export const GRUPOS = [
  { id: 1, nombre: 'Verduras', orden: 1, subgrupos: [subgrupo(1, 1, 'Verduras', 25, 2, 0, 4)] },
  { id: 2, nombre: 'Frutas', orden: 2, subgrupos: [subgrupo(2, 2, 'Frutas', 60, 0, 0, 15)] },
  {
    id: 3,
    nombre: 'Cereales y tubérculos',
    orden: 3,
    subgrupos: [subgrupo(3, 3, 'Cereales sin grasa', 70, 2, 0, 15)],
  },
  {
    id: 4,
    nombre: 'Leguminosas',
    orden: 4,
    subgrupos: [subgrupo(5, 4, 'Leguminosas', 120, 8, 1, 20)],
  },
  {
    id: 5,
    nombre: 'Alimentos de origen animal',
    orden: 5,
    subgrupos: [
      subgrupo(6, 5, 'Muy bajo aporte de grasa', 40, 7, 1, 0),
      subgrupo(8, 5, 'Moderado aporte de grasa', 75, 7, 5, 0),
    ],
  },
  {
    id: 6,
    nombre: 'Leche',
    orden: 6,
    subgrupos: [subgrupo(10, 6, 'Leche descremada', 95, 9, 2, 12)],
  },
  {
    id: 7,
    nombre: 'Aceites y grasas',
    orden: 7,
    subgrupos: [
      subgrupo(14, 7, 'Aceites y grasas sin proteína', 45, 0, 5, 0),
      subgrupo(15, 7, 'Aceites y grasas con proteína', 70, 3, 5, 3),
    ],
  },
];

export const TIEMPOS = [
  { codigo: 'DESAYUNO', nombre: 'Desayuno', orden: 1 },
  { codigo: 'COLACION_MATUTINA', nombre: 'Col. matutina', orden: 2 },
  { codigo: 'COMIDA', nombre: 'Comida', orden: 3 },
  { codigo: 'COLACION_VESPERTINA', nombre: 'Col. vespertina', orden: 4 },
  { codigo: 'CENA', nombre: 'Cena', orden: 5 },
];

/** Cuadrícula de plan_distribucion: subgrupo, desayuno, col. matutina, comida, col. vespertina, cena. */
const FILAS = [
  [1, 1, 0, 2, 0, 1],
  [2, 1, 1, 0, 0, 0],
  [3, 2, 0, 3, 0, 2],
  [5, 0, 0, 1, 0, 0],
  [6, 0, 0, 2, 0, 1],
  [8, 1, 0, 0, 0, 1],
  [10, 1, 0, 0, 0.5, 0],
  [14, 1, 0, 2, 0, 2],
  [15, 0, 1, 0, 1, 0],
];

export const CELDAS_DE_ANA = FILAS.flatMap(([subgrupoId, ...cantidades]) =>
  cantidades
    .map((equivalentes, i) => ({ tiempoComida: TIEMPOS[i].codigo, subgrupoId, equivalentes }))
    .filter((celda) => celda.equivalentes > 0),
);

export const PLAN_DE_ANA = {
  id: 7,
  pacienteId: 12,
  consultaId: 40,
  nombre: 'Plan febrero 2027',
  estado: 'BORRADOR',
  estadoEtiqueta: 'Borrador',
  estadoVariante: 'neutro',
  editable: true,
  formulaGeb: 'MIFFLIN_ST_JEOR',
  factorActividad: 1.55,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
  hidratosPct: 50,
  vigenteDesde: null,
  vigenteHasta: null,
};

export const PACIENTE_ANA = {
  id: 12,
  nombreCompleto: 'Ana López Ruiz',
  edad: 31,
  sexo: 'F',
  activo: true,
};

export const CONSULTAS_DE_ANA = {
  contenido: [
    { id: 40, fecha: '2027-02-15T14:30:00Z', medicion: { pesoKg: 68.5, tallaCm: 162.0 } },
    { id: 31, fecha: '2027-01-10T15:00:00Z', medicion: { pesoKg: 70.2, tallaCm: 162.0 } },
  ],
  pagina: 0,
  totalElementos: 2,
};

export const REQUERIMIENTO_DE_ANA = {
  pacienteId: 12,
  consultaId: 40,
  edadAnios: 31,
  pesoKg: 68.5,
  tallaCm: 162.0,
  imc: { valor: 26.1, clasificacion: 'PREOBESIDAD', etiqueta: 'Preobesidad', variante: 'aviso' },
  nivelActividad: 'SEDENTARIO',
  nivelActividadDescripcion: 'Sedentario o actividad ligera',
  factorSugerido: 1.55,
  factorActividad: 1.55,
  gebPorFormula: [
    { codigo: 'HARRIS_BENEDICT', nombre: 'Harris-Benedict (1918)', geb: 1464.9 },
    { codigo: 'HARRIS_BENEDICT_REVISADA', nombre: 'Harris-Benedict revisada (1984)', geb: 1448.7 },
    { codigo: 'MIFFLIN_ST_JEOR', nombre: 'Mifflin-St Jeor (1990)', geb: 1381.5 },
  ],
  formulaGeb: 'MIFFLIN_ST_JEOR',
  geb: 1381.5,
  get: 2141.3,
  kcalObjetivo: 1600,
  diferenciaKcal: -541.3,
};

export const DISTRIBUCION_DE_ANA = { celdas: CELDAS_DE_ANA };

export const TORTILLA = {
  id: 1,
  nombre: 'Tortilla de maíz',
  cantidad: 1,
  unidad: { id: 1, nombre: 'pieza', abreviatura: 'pza' },
  subgrupo: { id: 3, nombre: 'Cereales sin grasa' },
  grupoNombre: 'Cereales y tubérculos',
};

export const AGUACATE = {
  id: 5,
  nombre: 'Aguacate',
  cantidad: 0.33,
  unidad: { id: 1, nombre: 'pieza', abreviatura: 'pza' },
  subgrupo: { id: 14, nombre: 'Aceites y grasas sin proteína' },
  grupoNombre: 'Aceites y grasas',
};

export const CATALOGO_PARA_MENU = {
  contenido: [TORTILLA, AGUACATE],
  pagina: 0,
  totalElementos: 2,
  totalPaginas: 1,
};

/** Lunes de plan_menu (recortado): leche descremada con aviso de lactosa y tortilla en la comida. */
export const MENU_DE_ANA = {
  tiempos: [
    {
      diaSemana: 1,
      tiempoComida: 'DESAYUNO',
      alimentos: [
        {
          alimentoId: 9,
          nombre: 'Leche descremada',
          equivalentes: 1,
          porcion: '1 taza',
          cantidadPorEquivalente: 1,
          unidad: 'taza',
          subgrupoId: 10,
          activo: true,
          avisos: [{ sustancia: 'Lactosa', tipo: 'INTOLERANCIA' }],
        },
      ],
      contadores: [],
    },
    {
      diaSemana: 1,
      tiempoComida: 'COMIDA',
      alimentos: [
        {
          alimentoId: 1,
          nombre: 'Tortilla de maíz',
          equivalentes: 3,
          porcion: '3 piezas',
          cantidadPorEquivalente: 1,
          unidad: 'pieza',
          subgrupoId: 3,
          activo: true,
          avisos: [],
        },
      ],
      contadores: [],
    },
  ],
};
