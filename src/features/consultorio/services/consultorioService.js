import { httpClient } from '../../../api/httpClient';

export const consultorioService = {
  async obtener() {
    const { data } = await httpClient.get('/api/consultorio');
    return data;
  },

  async actualizar(datos) {
    const { data } = await httpClient.put('/api/consultorio', datos);
    return data;
  },

  async obtenerHorarios() {
    const { data } = await httpClient.get('/api/consultorio/horarios');
    return data;
  },

  /** Reemplaza todos los bloques en una transacción del servidor. */
  async reemplazarHorarios(bloques) {
    const { data } = await httpClient.put('/api/consultorio/horarios', bloques);
    return data;
  },

  async obtenerPerfilProfesional() {
    const { data } = await httpClient.get('/api/nutriologos/yo');
    return data;
  },

  async actualizarPerfilProfesional(datos) {
    const { data } = await httpClient.put('/api/nutriologos/yo', datos);
    return data;
  },
};
