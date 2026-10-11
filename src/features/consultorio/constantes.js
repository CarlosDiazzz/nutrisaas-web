/** Días de la semana según ISO 8601 (1 = lunes), como los guarda la base de datos. */
export const DIAS_SEMANA = [
  { valor: 1, etiqueta: 'Lunes' },
  { valor: 2, etiqueta: 'Martes' },
  { valor: 3, etiqueta: 'Miércoles' },
  { valor: 4, etiqueta: 'Jueves' },
  { valor: 5, etiqueta: 'Viernes' },
  { valor: 6, etiqueta: 'Sábado' },
  { valor: 7, etiqueta: 'Domingo' },
];

export const ZONAS_HORARIAS_MEXICO = [
  'America/Mexico_City',
  'America/Cancun',
  'America/Merida',
  'America/Monterrey',
  'America/Chihuahua',
  'America/Mazatlan',
  'America/Hermosillo',
  'America/Tijuana',
  'America/Matamoros',
  'America/Bahia_Banderas',
];

export const nombreDelDia = (diaSemana) =>
  DIAS_SEMANA.find((dia) => dia.valor === diaSemana)?.etiqueta ?? '';

/** "09:00:00" → "09:00" */
export const horaCorta = (hora) => hora?.slice(0, 5) ?? '';
