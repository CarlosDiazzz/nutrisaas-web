// Las fechas llegan del servidor en UTC y se muestran en la zona horaria del consultorio, en español.
const LOCALE = 'es-MX';

function partes(valor, zona, opciones) {
  const formato = new Intl.DateTimeFormat(LOCALE, { timeZone: zona, ...opciones });
  return Object.fromEntries(
    formato.formatToParts(new Date(valor)).map(({ type, value }) => [type, value]),
  );
}

/** "2027-02-15T16:00:00Z" → "15/02/2027" */
export function formatearFechaCorta(valor, zona) {
  const { day, month, year } = partes(valor, zona, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return `${day}/${month}/${year}`;
}

/** → "lunes 15 de febrero de 2027" */
export function formatearFechaLarga(valor, zona) {
  const { weekday, day, month, year } = partes(valor, zona, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return `${weekday} ${day} de ${month} de ${year}`;
}

/** → "10:00" */
export function formatearHora(valor, zona) {
  const { hour, minute } = partes(valor, zona, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return `${hour}:${minute}`;
}

/** → "lunes 15 de febrero, 10:00" */
export function formatearDiaYHora(valor, zona) {
  const { weekday, day, month } = partes(valor, zona, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return `${weekday} ${day} de ${month}, ${formatearHora(valor, zona)}`;
}

/** Fecha local (YYYY-MM-DD) de un instante en la zona dada. */
export function aFechaIso(valor, zona) {
  const { year, month, day } = partes(valor, zona, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return `${year}-${month}-${day}`;
}

/** Saludo según la hora local: "Buenos días", "Buenas tardes" o "Buenas noches". */
export function saludoSegunHora(valor, zona) {
  const hora = Number(partes(valor, zona, { hour: '2-digit', hourCycle: 'h23' }).hour);
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}
