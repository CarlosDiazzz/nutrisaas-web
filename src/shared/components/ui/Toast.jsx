import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const DURACION_MS = 4000;

const ToastContext = createContext(null);

/**
 * Aviso breve que desaparece solo, abajo a la derecha. Se usa con `useToast()`.
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 */
export function ToastProvider({ children }) {
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    if (!mensaje) return undefined;
    const temporizador = setTimeout(() => setMensaje(null), DURACION_MS);
    return () => clearTimeout(temporizador);
  }, [mensaje]);

  const mostrar = useCallback((texto) => setMensaje({ texto, id: Date.now() }), []);
  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      {mensaje && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[60] max-w-[360px] rounded-[10px] bg-lateral px-4 py-3 text-[14px] font-semibold text-white shadow-modal"
        >
          {mensaje.texto}
        </div>
      )}
    </ToastContext.Provider>
  );
}

/** Sin `ToastProvider` (por ejemplo, en una prueba aislada) `mostrar` no hace nada. */
export function useToast() {
  return useContext(ToastContext) ?? { mostrar: () => {} };
}
