const API_URL_POR_DEFECTO = 'http://localhost:8080';

// Única lectura de import.meta.env de toda la aplicación.
export const env = Object.freeze({
  // Una VITE_API_URL vacía es válida: en producción la API vive en el mismo dominio (rutas relativas /api).
  apiUrl: import.meta.env.VITE_API_URL ?? API_URL_POR_DEFECTO,
  esDesarrollo: import.meta.env.DEV,
});
