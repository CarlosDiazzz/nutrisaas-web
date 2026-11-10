import { httpClient } from '../../../api/httpClient';

/** Llamadas de `/api/admin/**`. El administrador solo recibe cifras agregadas, nunca datos de pacientes. */
export const adminService = {
  async resumen() {
    const { data } = await httpClient.get('/api/admin/resumen');
    return data;
  },

  async consultoriosPorMes(meses) {
    const { data } = await httpClient.get('/api/admin/resumen/consultorios-por-mes', {
      params: { meses },
    });
    return data;
  },

  async listarConsultorios({ q, situacion, planId, atencion, page, size }) {
    const { data } = await httpClient.get('/api/admin/consultorios', {
      params: {
        q: q || undefined,
        situacion: situacion || undefined,
        planId: planId || undefined,
        atencion: atencion || undefined,
        page,
        size,
      },
    });
    return data;
  },

  async obtenerConsultorio(id) {
    const { data } = await httpClient.get(`/api/admin/consultorios/${id}`);
    return data;
  },

  async periodos(id) {
    const { data } = await httpClient.get(`/api/admin/consultorios/${id}/periodos`);
    return data;
  },

  async registrarPago(id, pago) {
    const { data } = await httpClient.post(`/api/admin/consultorios/${id}/pagos`, pago);
    return data;
  },

  async cambiarPlan(id, planId) {
    const { data } = await httpClient.post(`/api/admin/consultorios/${id}/cambio-plan`, { planId });
    return data;
  },

  async suspender(id, motivo) {
    const { data } = await httpClient.post(`/api/admin/consultorios/${id}/suspender`, { motivo });
    return data;
  },

  async reactivar(id) {
    const { data } = await httpClient.post(`/api/admin/consultorios/${id}/reactivar`);
    return data;
  },

  async listarPlanes() {
    const { data } = await httpClient.get('/api/admin/planes');
    return data;
  },

  async crearPlan(plan) {
    const { data } = await httpClient.post('/api/admin/planes', plan);
    return data;
  },

  async editarPlan(id, plan) {
    const { data } = await httpClient.put(`/api/admin/planes/${id}`, plan);
    return data;
  },

  async bitacora({ page, size }) {
    const { data } = await httpClient.get('/api/admin/bitacora', { params: { page, size } });
    return data;
  },
};
