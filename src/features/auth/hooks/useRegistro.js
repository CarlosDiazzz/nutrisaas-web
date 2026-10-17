import { useMutation } from '@tanstack/react-query';

import { authService } from '../services/authService';

import { useSession } from './useSession';

export function useRegistro() {
  const { iniciarSesion } = useSession();

  return useMutation({
    mutationFn: authService.registrar,
    onSuccess: iniciarSesion,
  });
}
