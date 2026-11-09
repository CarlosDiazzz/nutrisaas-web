import { httpClient } from '../../api/httpClient';

export const suscripcionService = {
  async obtener() {
    const { data } = await httpClient.get('/api/suscripcion');
    return data;
  },

  async planes() {
    const { data } = await httpClient.get('/api/suscripcion/planes');
    return data;
  },

  /** El administrador recibe un correo y aplica el cambio desde su panel. */
  async solicitarCambio({ planId, comentario }) {
    await httpClient.post('/api/suscripcion/solicitudes', {
      planId,
      comentario: comentario?.trim() ? comentario.trim() : null,
    });
  },
};
