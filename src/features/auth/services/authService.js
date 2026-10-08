import { httpClient } from '../../../api/httpClient';

export const authService = {
  // TODO HU-06: confirmar la ruta y el contrato del login real con el backend.
  async login({ correo, contrasena }) {
    const { data } = await httpClient.post('/api/auth/login', { correo, contrasena });
    return data;
  },
};
