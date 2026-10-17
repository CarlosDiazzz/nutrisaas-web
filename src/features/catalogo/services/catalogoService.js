import { httpClient } from '../../../api/httpClient';

export const catalogoService = {
  async listarGrupos() {
    const { data } = await httpClient.get('/api/catalogo/grupos');
    return data;
  },

  async listarAlimentos({ q = '', grupoId, subgrupoId, fuente, page = 0, size = 20 }) {
    const { data } = await httpClient.get('/api/catalogo/alimentos', {
      params: { q, grupoId, subgrupoId, fuente, page, size },
    });
    return data;
  },

  async listarUnidades() {
    const { data } = await httpClient.get('/api/catalogo/unidades');
    return data;
  },

  async listarTiemposComida() {
    const { data } = await httpClient.get('/api/catalogo/tiempos-comida');
    return data;
  },

  /** Búsqueda por texto en una base abierta (solo USDA_FDC). El backend la cachea 24 h. */
  async buscarExterno({ fuente, q, page = 0 }) {
    const { data } = await httpClient.get('/api/catalogo/externo/buscar', {
      params: { fuente, q, page },
    });
    return data;
  },

  /** Producto de Open Food Facts por código de barras. */
  async obtenerProductoExterno(codigo) {
    const { data } = await httpClient.get('/api/catalogo/externo/producto', {
      params: { codigo },
    });
    return data;
  },

  async sugerirPorcion(solicitud) {
    const { data } = await httpClient.post('/api/catalogo/externo/sugerir-porcion', solicitud);
    return data;
  },

  async crearAlimento(solicitud) {
    const { data } = await httpClient.post('/api/catalogo/alimentos', solicitud);
    return data;
  },

  async actualizarAlimento(id, solicitud) {
    const { data } = await httpClient.put(`/api/catalogo/alimentos/${id}`, solicitud);
    return data;
  },

  async eliminarAlimento(id) {
    await httpClient.delete(`/api/catalogo/alimentos/${id}`);
  },
};
