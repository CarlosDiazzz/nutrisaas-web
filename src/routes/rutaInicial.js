export const RUTA_NUTRIOLOGO = '/nutriologo';
export const RUTA_ADMIN = '/admin';

/** A dónde va una persona al entrar: el administrador a su panel y el personal del consultorio al suyo. */
export function rutaInicialDelRol(usuario) {
  return usuario?.rol === 'ADMIN' ? RUTA_ADMIN : RUTA_NUTRIOLOGO;
}
