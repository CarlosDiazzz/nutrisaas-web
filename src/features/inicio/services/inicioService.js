import { httpClient } from '../../../api/httpClient';

export const inicioService = {
  async obtenerResumen() {
    const { data } = await httpClient.get('/api/inicio/resumen');
    return data;
  },
};
