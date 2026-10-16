import { httpClient } from '../../../api/httpClient';

export const catalogoService = {
  async listarGrupos() {
    const { data } = await httpClient.get('/api/catalogo/grupos');
    return data;
  },

  async listarAlimentos({ q = '', grupoId, subgrupoId, page = 0, size = 20 }) {
    const { data } = await httpClient.get('/api/catalogo/alimentos', {
      params: { q, grupoId, subgrupoId, page, size },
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
};
