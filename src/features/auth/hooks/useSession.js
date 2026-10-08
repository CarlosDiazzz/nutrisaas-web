import { useContext } from 'react';

import { SessionContext } from '../context/SessionContext';

export function useSession() {
  const sesion = useContext(SessionContext);
  if (!sesion) {
    throw new Error('useSession debe usarse dentro de SessionProvider');
  }
  return sesion;
}
