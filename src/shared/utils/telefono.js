const DIGITOS_TELEFONO = 10;

/** "9511002030" → "951 100 2030". Si no tiene 10 dígitos lo devuelve sin cambios. */
export function formatearTelefono(telefono) {
  if (!telefono || telefono.length !== DIGITOS_TELEFONO) return telefono ?? '';
  return `${telefono.slice(0, 3)} ${telefono.slice(3, 6)} ${telefono.slice(6)}`;
}

/** Quita espacios y guiones: "951 100 2030" → "9511002030". */
export function limpiarTelefono(telefono) {
  return (telefono ?? '').replace(/[\s-]/g, '');
}
