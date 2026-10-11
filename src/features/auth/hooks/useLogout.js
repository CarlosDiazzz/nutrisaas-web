import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { authService } from '../services/authService';

import { useSession } from './useSession';

/** Cierra la sesión en el servidor y limpia la sesión local y los datos en caché. */
export function useLogout() {
  const { cerrarSesion } = useSession();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    try {
      await authService.cerrarSesion();
    } finally {
      // Aunque el servidor no responda, el usuario sale de la aplicación.
      cerrarSesion();
      queryClient.clear();
    }
  }, [cerrarSesion, queryClient]);
}
