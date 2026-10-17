import { httpClient } from '../../../api/httpClient';

export const agendaService = {
  async listarCitas({ desde, hasta, nutriologoId }) {
    const { data } = await httpClient.get('/api/citas', { params: { desde, hasta, nutriologoId } });
    return data;
  },

  async crearCita(datos) {
    const { data } = await httpClient.post('/api/citas', datos);
    return data;
  },

  async reprogramarCita(id, { inicio, fin }) {
    const { data } = await httpClient.put(`/api/citas/${id}`, { inicio, fin });
    return data;
  },

  async cambiarEstado(id, estado) {
    const { data } = await httpClient.patch(`/api/citas/${id}/estado`, { estado });
    return data;
  },

  async listarNutriologos() {
    const { data } = await httpClient.get('/api/nutriologos');
    return data;
  },

  async listarHorarios() {
    const { data } = await httpClient.get('/api/consultorio/horarios');
    return data;
  },

  /** Búsqueda de pacientes activos para el selector de la cita. */
  async buscarPacientes(texto) {
    const { data } = await httpClient.get('/api/pacientes', {
      params: { q: texto, estado: 'ACTIVOS', size: 8 },
    });
    return data.contenido;
  },
};
