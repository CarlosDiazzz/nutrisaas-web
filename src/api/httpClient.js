import axios from 'axios';

import { env } from '../config/env';

const TIMEOUT_MS = 15000;
const MENSAJE_SIN_CONEXION = 'No pudimos conectar con el servidor. Revisa tu conexión.';
const MENSAJE_GENERICO = 'Ocurrió un error inesperado. Intenta de nuevo más tarde.';

/** Error normalizado a partir de un ProblemDetail (RFC 7807) del backend. */
export class ApiError extends Error {
  constructor({ status, titulo, mensaje, errores = [] }) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.titulo = titulo;
    this.errores = errores;
  }
}

let obtenerToken = () => null;

/** La sesión registra aquí cómo leer el token en memoria (sin acoplar el cliente a React). */
export function registrarProveedorDeToken(proveedor) {
  obtenerToken = proveedor;
}

export function normalizarError(error) {
  if (!error.response) {
    return new ApiError({ status: 0, titulo: 'Sin conexión', mensaje: MENSAJE_SIN_CONEXION });
  }
  const { status, data } = error.response;
  return new ApiError({
    status,
    titulo: data?.title,
    mensaje: data?.detail || MENSAJE_GENERICO,
    errores: data?.errores ?? [],
  });
}

export const httpClient = axios.create({
  baseURL: env.apiUrl,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

httpClient.interceptors.request.use((config) => {
  // TODO HU-06: definir la estrategia de refresh del token cuando expire.
  const token = obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => Promise.reject(normalizarError(error)),
);
