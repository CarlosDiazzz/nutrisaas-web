import axios from 'axios';

import { env } from '../config/env';

const TIMEOUT_MS = 15000;
const MENSAJE_SIN_CONEXION = 'No pudimos conectar con el servidor. Revisa tu conexión.';
const MENSAJE_GENERICO = 'Ocurrió un error inesperado. Intenta de nuevo más tarde.';
const RUTAS_DE_AUTH_SIN_RENOVACION = [
  '/api/auth/login',
  '/api/auth/registro',
  '/api/auth/refresh',
  '/api/auth/logout',
];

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

const sinSesion = {
  obtenerToken: () => null,
  alRenovar: () => {},
  alExpirar: () => {},
};
let manejadorDeSesion = sinSesion;

/**
 * La sesión registra aquí cómo leer el token en memoria y qué hacer cuando se renueva o expira
 * (así el cliente HTTP no depende de React).
 */
export function registrarManejadorDeSesion(manejador) {
  manejadorDeSesion = { ...sinSesion, ...manejador };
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

const opcionesBase = {
  baseURL: env.apiUrl,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
  // La cookie httpOnly de renovación solo viaja si se piden credenciales.
  withCredentials: true,
};

// Sin interceptores: lo usa la renovación para no entrar en un ciclo.
const clienteDeRenovacion = axios.create(opcionesBase);
export const httpClient = axios.create(opcionesBase);

let renovacionEnCurso = null;

/**
 * Pide un token de acceso nuevo con la cookie de renovación. Las llamadas simultáneas
 * comparten una sola petición: el servidor rota el token en cada uso y reutilizar uno
 * ya rotado revoca la sesión completa.
 */
export function renovarSesion() {
  renovacionEnCurso ??= clienteDeRenovacion
    .post('/api/auth/refresh')
    .then(({ data }) => {
      manejadorDeSesion.alRenovar(data);
      return data;
    })
    .catch((error) => Promise.reject(normalizarError(error)))
    .finally(() => {
      renovacionEnCurso = null;
    });
  return renovacionEnCurso;
}

httpClient.interceptors.request.use((config) => {
  const token = manejadorDeSesion.obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const debeRenovar = (error) =>
  error.response?.status === 401 &&
  !error.config._yaReintentada &&
  !RUTAS_DE_AUTH_SIN_RENOVACION.includes(error.config.url);

httpClient.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    if (!debeRenovar(error)) {
      throw normalizarError(error);
    }
    error.config._yaReintentada = true;
    try {
      const sesion = await renovarSesion();
      error.config.headers.Authorization = `Bearer ${sesion.tokenAcceso}`;
    } catch {
      manejadorDeSesion.alExpirar();
      throw normalizarError(error);
    }
    return httpClient(error.config).catch((errorReintento) => {
      throw errorReintento instanceof ApiError ? errorReintento : normalizarError(errorReintento);
    });
  },
);
