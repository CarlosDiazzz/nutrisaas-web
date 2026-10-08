import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { registrarProveedorDeToken } from '../../../api/httpClient';

export const SessionContext = createContext(null);

/**
 * Guarda el token SOLO en memoria (nunca localStorage/sessionStorage).
 * TODO HU-06: estrategia de refresh para no perder la sesión al recargar la página.
 */
export function SessionProvider({ children }) {
  const [token, setToken] = useState(null);
  const tokenRef = useRef(null);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    registrarProveedorDeToken(() => tokenRef.current);
  }, []);

  const iniciarSesion = useCallback((nuevoToken) => setToken(nuevoToken), []);
  const cerrarSesion = useCallback(() => setToken(null), []);

  const valor = useMemo(
    () => ({ estaAutenticado: token !== null, iniciarSesion, cerrarSesion }),
    [token, iniciarSesion, cerrarSesion],
  );

  return <SessionContext.Provider value={valor}>{children}</SessionContext.Provider>;
}
