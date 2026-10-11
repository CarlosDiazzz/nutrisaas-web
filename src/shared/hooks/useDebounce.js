import { useEffect, useState } from 'react';

/** Devuelve `valor` solo después de que deja de cambiar durante `retrasoMs`. */
export function useDebounce(valor, retrasoMs) {
  const [valorConRetraso, setValorConRetraso] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setValorConRetraso(valor), retrasoMs);
    return () => clearTimeout(temporizador);
  }, [valor, retrasoMs]);

  return valorConRetraso;
}
