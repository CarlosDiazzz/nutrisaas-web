import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const NUEVA_SESION = { tokenAcceso: 'token-nuevo', usuario: { id: 1 } };

let llamadas;
let respuestas;

function responder(config, status, data) {
  const respuesta = { data, status, statusText: '', headers: {}, config };
  if (status < 400) return Promise.resolve(respuesta);
  return Promise.reject(new axios.AxiosError('error', 'ERR_BAD_REQUEST', config, null, respuesta));
}

// El adaptador falso se instala antes de importar el cliente, que crea sus instancias al cargarse.
axios.defaults.adapter = (config) => {
  llamadas.push({ url: config.url, autorizacion: config.headers.Authorization });
  return responder(config, ...respuestas(config));
};
const { httpClient, registrarManejadorDeSesion, renovarSesion } = await import('./httpClient');

const llamadasA = (url) => llamadas.filter((llamada) => llamada.url === url);

describe('httpClient', () => {
  let alRenovar;
  let alExpirar;
  let token;

  beforeEach(() => {
    llamadas = [];
    token = 'token-viejo';
    alRenovar = vi.fn((sesion) => {
      token = sesion.tokenAcceso;
    });
    alExpirar = vi.fn();
    registrarManejadorDeSesion({ obtenerToken: () => token, alRenovar, alExpirar });
  });

  it('envía el token de acceso en el encabezado Authorization', async () => {
    respuestas = () => [200, { ok: true }];

    await httpClient.get('/api/consultorio');

    expect(llamadas[0].autorizacion).toBe('Bearer token-viejo');
  });

  it('renueva la sesión y repite la petición cuando el token expiró', async () => {
    respuestas = (config) => {
      if (config.url === '/api/auth/refresh') return [200, NUEVA_SESION];
      return config.headers.Authorization === 'Bearer token-nuevo'
        ? [200, { ok: true }]
        : [401, {}];
    };

    const { data } = await httpClient.get('/api/consultorio');

    expect(data).toEqual({ ok: true });
    expect(llamadasA('/api/consultorio')).toHaveLength(2);
    expect(alRenovar).toHaveBeenCalledWith(NUEVA_SESION);
  });

  it('comparte una sola renovación entre peticiones simultáneas', async () => {
    respuestas = (config) => {
      if (config.url === '/api/auth/refresh') return [200, NUEVA_SESION];
      return config.headers.Authorization === 'Bearer token-nuevo' ? [200, {}] : [401, {}];
    };

    await Promise.all([
      httpClient.get('/api/a'),
      httpClient.get('/api/b'),
      httpClient.get('/api/c'),
    ]);

    expect(llamadasA('/api/auth/refresh')).toHaveLength(1);
  });

  it('cierra la sesión cuando la renovación falla', async () => {
    respuestas = (config) =>
      config.url === '/api/auth/refresh' ? [401, { detail: 'Tu sesión expiró.' }] : [401, {}];

    await expect(httpClient.get('/api/consultorio')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    });

    expect(alExpirar).toHaveBeenCalledOnce();
  });

  it('no intenta renovar cuando falla el inicio de sesión', async () => {
    respuestas = () => [401, { detail: 'Correo o contraseña incorrectos.' }];

    await expect(httpClient.post('/api/auth/login', {})).rejects.toMatchObject({
      status: 401,
      message: 'Correo o contraseña incorrectos.',
    });

    expect(llamadasA('/api/auth/refresh')).toHaveLength(0);
    expect(alExpirar).not.toHaveBeenCalled();
  });

  it('normaliza el ProblemDetail del servidor, incluidos los errores por campo', async () => {
    respuestas = () => [
      400,
      {
        title: 'Datos inválidos',
        detail: 'Los datos enviados no son válidos.',
        errores: [{ campo: 'nombre', mensaje: 'Obligatorio' }],
      },
    ];

    await expect(httpClient.put('/api/consultorio', {})).rejects.toMatchObject({
      status: 400,
      errores: [{ campo: 'nombre', mensaje: 'Obligatorio' }],
    });
  });

  it('renovarSesion devuelve la sesión y avisa al manejador', async () => {
    respuestas = () => [200, NUEVA_SESION];

    await expect(renovarSesion()).resolves.toEqual(NUEVA_SESION);

    expect(alRenovar).toHaveBeenCalledWith(NUEVA_SESION);
  });
});
