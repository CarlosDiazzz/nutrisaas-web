import { httpClient, renovarSesion } from '../../../api/httpClient';

export const authService = {
  async registrar({ consultorio, nombre, primerApellido, segundoApellido, correo, contrasena }) {
    const { data } = await httpClient.post('/api/auth/registro', {
      consultorio,
      nombre,
      primerApellido,
      segundoApellido: segundoApellido || null,
      email: correo,
      password: contrasena,
    });
    return data;
  },

  async login({ correo, contrasena }) {
    const { data } = await httpClient.post('/api/auth/login', {
      email: correo,
      password: contrasena,
    });
    return data;
  },

  /** Recupera la sesión con la cookie de renovación (al recargar la página). */
  recuperarSesion() {
    return renovarSesion();
  },

  async cerrarSesion() {
    await httpClient.post('/api/auth/logout');
  },
};
