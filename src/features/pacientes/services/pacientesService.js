import { httpClient } from '../../../api/httpClient';

export const pacientesService = {
  async listar({ q = '', estado = 'ACTIVOS', page = 0, size = 10 }) {
    const { data } = await httpClient.get('/api/pacientes', { params: { q, estado, page, size } });
    return data;
  },

  async crear(datos) {
    const { data } = await httpClient.post('/api/pacientes', datos);
    return data;
  },

  async obtener(id) {
    const { data } = await httpClient.get(`/api/pacientes/${id}`);
    return data;
  },

  async actualizar(id, datos) {
    const { data } = await httpClient.put(`/api/pacientes/${id}`, datos);
    return data;
  },

  async darDeBaja(id) {
    await httpClient.delete(`/api/pacientes/${id}`);
  },

  async obtenerExpediente(id) {
    const { data } = await httpClient.get(`/api/pacientes/${id}/expediente`);
    return data;
  },

  async actualizarExpediente(id, datos) {
    const { data } = await httpClient.put(`/api/pacientes/${id}/expediente`, datos);
    return data;
  },

  async listarNivelesActividad() {
    const { data } = await httpClient.get('/api/niveles-actividad');
    return data;
  },

  async listarAlergias(id) {
    const { data } = await httpClient.get(`/api/pacientes/${id}/alergias`);
    return data;
  },

  async agregarAlergia(id, datos) {
    const { data } = await httpClient.post(`/api/pacientes/${id}/alergias`, datos);
    return data;
  },

  async quitarAlergia(id, alergiaId) {
    await httpClient.delete(`/api/pacientes/${id}/alergias/${alergiaId}`);
  },

  async listarConsultas(id, { page = 0, size = 20 } = {}) {
    const { data } = await httpClient.get(`/api/pacientes/${id}/consultas`, {
      params: { page, size },
    });
    return data;
  },

  async registrarConsulta(id, datos) {
    const { data } = await httpClient.post(`/api/pacientes/${id}/consultas`, datos);
    return data;
  },

  async obtenerInvitacion(id) {
    const { data } = await httpClient.get(`/api/pacientes/${id}/invitacion`);
    return data;
  },

  async invitar(id, email) {
    const { data } = await httpClient.post(`/api/pacientes/${id}/invitacion`, { email });
    return data;
  },

  async revocarInvitacion(id) {
    await httpClient.delete(`/api/pacientes/${id}/invitacion`);
  },

  async obtenerProgreso(id, rango = 'TODO') {
    const { data } = await httpClient.get(`/api/pacientes/${id}/progreso`, { params: { rango } });
    return data;
  },
};
