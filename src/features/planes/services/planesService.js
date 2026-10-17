import { httpClient } from '../../../api/httpClient';

export const planesService = {
  async listarDelPaciente(pacienteId) {
    const { data } = await httpClient.get(`/api/pacientes/${pacienteId}/planes`);
    return data;
  },

  async crear(pacienteId, solicitud) {
    const { data } = await httpClient.post(`/api/pacientes/${pacienteId}/planes`, solicitud);
    return data;
  },

  async obtener(id) {
    const { data } = await httpClient.get(`/api/planes/${id}`);
    return data;
  },

  async guardarRequerimiento(id, solicitud) {
    const { data } = await httpClient.put(`/api/planes/${id}`, solicitud);
    return data;
  },

  async obtenerDistribucion(id) {
    const { data } = await httpClient.get(`/api/planes/${id}/distribucion`);
    return data;
  },

  async guardarDistribucion(id, celdas) {
    const { data } = await httpClient.put(`/api/planes/${id}/distribucion`, { celdas });
    return data;
  },

  async activar(id, desde) {
    const { data } = await httpClient.post(`/api/planes/${id}/activar`, { desde });
    return data;
  },

  /** Vista previa del requerimiento: no guarda nada. */
  async calcularRequerimiento(solicitud) {
    const { data } = await httpClient.post('/api/calculos/requerimiento', solicitud);
    return data;
  },

  // Datos de apoyo del editor. Se piden aquí (y no desde otros features) para respetar los límites entre features.
  async obtenerPaciente(pacienteId) {
    const { data } = await httpClient.get(`/api/pacientes/${pacienteId}`);
    return data;
  },

  async listarConsultas(pacienteId) {
    const { data } = await httpClient.get(`/api/pacientes/${pacienteId}/consultas`, {
      params: { page: 0, size: 50 },
    });
    return data;
  },

  async listarGrupos() {
    const { data } = await httpClient.get('/api/catalogo/grupos');
    return data;
  },

  async listarTiemposComida() {
    const { data } = await httpClient.get('/api/catalogo/tiempos-comida');
    return data;
  },

  async obtenerMenu(id) {
    const { data } = await httpClient.get(`/api/planes/${id}/menu`);
    return data;
  },

  async guardarMenu(id, solicitud) {
    const { data } = await httpClient.put(`/api/planes/${id}/menu`, solicitud);
    return data;
  },

  async copiarDia(id, solicitud) {
    const { data } = await httpClient.post(`/api/planes/${id}/copiar-dia`, solicitud);
    return data;
  },

  /** Alimentos del catálogo para arrastrar al menú (50 por búsqueda, con desplazamiento propio). */
  async buscarAlimentos({ q = '', grupoId }) {
    const { data } = await httpClient.get('/api/catalogo/alimentos', {
      params: { q, grupoId, page: 0, size: 50 },
    });
    return data;
  },

  async listar({ tipo, q = '', page = 0, size = 20 }) {
    const { data } = await httpClient.get('/api/planes', { params: { tipo, q, page, size } });
    return data;
  },

  async crearPlantilla(nombre) {
    const { data } = await httpClient.post('/api/planes/plantillas', { nombre });
    return data;
  },

  /** Copia un plan: `{ comoPlantilla: true, nombre }` o `{ pacienteId, nombre }`. */
  async duplicar(id, solicitud) {
    const { data } = await httpClient.post(`/api/planes/${id}/duplicar`, solicitud);
    return data;
  },

  async eliminar(id) {
    await httpClient.delete(`/api/planes/${id}`);
  },

  async buscarPacientes(q) {
    const { data } = await httpClient.get('/api/pacientes', {
      params: { q, estado: 'ACTIVOS', page: 0, size: 8 },
    });
    return data;
  },

  /** PDF del plan como blob, con el nombre de archivo que manda el servidor (Content-Disposition). */
  async descargarPdf(id) {
    const respuesta = await httpClient.get(`/api/planes/${id}/pdf`, { responseType: 'blob' });
    const disposicion = respuesta.headers['content-disposition'] ?? '';
    const nombre = /filename="?([^";]+)"?/i.exec(disposicion)?.[1] ?? `plan-${id}.pdf`;
    return { blob: respuesta.data, nombre };
  },
};
