const PALABRAS_MAXIMAS = 2;

/** Iniciales (máximo 2) de un nombre completo. */
export function iniciales(nombre = '') {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, PALABRAS_MAXIMAS)
    .map((palabra) => palabra[0].toUpperCase())
    .join('');
}

/**
 * Iniciales sobre el color de avatar.
 * @param {object} props
 * @param {string} props.nombre Nombre completo; se muestran las iniciales.
 * @param {number} [props.tamano] Diámetro en px.
 */
export default function Avatar({ nombre, tamano = 36 }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: tamano, height: tamano }}
      className="grid shrink-0 place-items-center rounded-full bg-avatar font-bold text-avatar-texto"
    >
      {iniciales(nombre)}
    </span>
  );
}
