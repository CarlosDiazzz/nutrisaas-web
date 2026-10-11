import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { registrarManejadorDeSesion } from '../../../api/httpClient';
import { authService } from '../services/authService';

export const SessionContext = createContext(null);

const SESION_INICIAL = { cargando: true, usuario: null };

/**
 * Guarda el token de acceso SOLO en memoria (nunca localStorage/sessionStorage).
 * Al montarse intenta recuperar la sesión con la cookie de renovación, de modo que
 * recargar la página no obliga a iniciar sesión otra vez.
 */
export function SessionProvider({ children }) {
  const [sesion, setSesion] = useState(SESION_INICIAL);
  const tokenRef = useRef(null);

  const iniciarSesion = useCallback((respuesta) => {
    tokenRef.current = respuesta.tokenAcceso;
    setSesion({ cargando: false, usuario: respuesta.usuario });
  }, []);

  const cerrarSesion = useCallback(() => {
    tokenRef.current = null;
    setSesion({ cargando: false, usuario: null });
  }, []);

  const actualizarUsuario = useCallback((cambios) => {
    setSesion((actual) => ({ ...actual, usuario: { ...actual.usuario, ...cambios } }));
  }, []);

  useEffect(() => {
    registrarManejadorDeSesion({
      obtenerToken: () => tokenRef.current,
      alRenovar: iniciarSesion,
      alExpirar: cerrarSesion,
    });
    authService.recuperarSesion().then(iniciarSesion).catch(cerrarSesion);
  }, [iniciarSesion, cerrarSesion]);

  const valor = useMemo(
    () => ({
      estaCargando: sesion.cargando,
      estaAutenticado: sesion.usuario !== null,
      usuario: sesion.usuario,
      iniciarSesion,
      cerrarSesion,
      actualizarUsuario,
    }),
    [sesion, iniciarSesion, cerrarSesion, actualizarUsuario],
  );

  return <SessionContext.Provider value={valor}>{children}</SessionContext.Provider>;
}
