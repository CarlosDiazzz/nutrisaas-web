import { useEffect, useId, useRef } from 'react';

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Pila de modales abiertos: con uno encima de otro, solo el de arriba atiende el teclado.
const abiertos = [];

function esVisible(elemento) {
  const estilo = getComputedStyle(elemento);
  return !elemento.hidden && estilo.display !== 'none' && estilo.visibility !== 'hidden';
}

function enfocablesDe(contenedor) {
  return [...contenedor.querySelectorAll(ENFOCABLES)].filter(esVisible);
}

/**
 * Ventana modal. Se cierra con Escape o al hacer clic en el fondo.
 * Foco accesible: al abrirse lo recibe el primer control (o la ventana), Tab y Shift+Tab no salen de ella y al cerrarse
 * el foco vuelve al elemento que la abrió.
 * @param {object} props
 * @param {string} props.titulo
 * @param {string} [props.subtitulo]
 * @param {number} [props.ancho] Ancho en px (560 por defecto; consulta 640; detalle de cita 460).
 * @param {() => void} props.onCerrar
 * @param {import('react').ReactNode} [props.acciones] Pie con botones, alineados a la derecha.
 * @param {import('react').ReactNode} props.children
 */
export default function Modal({ titulo, subtitulo, ancho = 560, onCerrar, acciones, children }) {
  const idTitulo = useId();
  const refVentana = useRef(null);

  useEffect(() => {
    const ventana = refVentana.current;
    const quienAbrio = document.activeElement;
    abiertos.push(ventana);
    // Si un control ya tomó el foco (autoFocus), se respeta; si no, entra el primero o la propia ventana.
    if (!ventana.contains(document.activeElement)) (enfocablesDe(ventana)[0] ?? ventana).focus();
    return () => {
      abiertos.splice(abiertos.indexOf(ventana), 1);
      if (quienAbrio?.isConnected) quienAbrio.focus();
    };
  }, []);

  useEffect(() => {
    const alPresionarTecla = (evento) => {
      const ventana = refVentana.current;
      if (abiertos.at(-1) !== ventana) return;
      if (evento.key === 'Escape') return onCerrar();
      if (evento.key !== 'Tab') return;
      const controles = enfocablesDe(ventana);
      if (controles.length === 0) return evento.preventDefault();
      const primero = controles[0];
      const ultimo = controles.at(-1);
      const activo = document.activeElement;
      if (
        !ventana.contains(activo) ||
        (evento.shiftKey && (activo === primero || activo === ventana))
      ) {
        evento.preventDefault();
        (evento.shiftKey ? ultimo : primero).focus();
      } else if (!evento.shiftKey && activo === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener('keydown', alPresionarTecla);
    return () => document.removeEventListener('keydown', alPresionarTecla);
  }, [onCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(16,30,24,.45)] p-4"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <div
        ref={refVentana}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={idTitulo}
        style={{ width: ancho }}
        className="max-w-full rounded-[14px] bg-superficie px-6 py-[22px] shadow-modal outline-none"
      >
        <h3 id={idTitulo} className="mb-1 text-[18px] font-bold">
          {titulo}
        </h3>
        {subtitulo && <p className="mb-4 text-texto-suave">{subtitulo}</p>}
        <div className={subtitulo ? '' : 'mt-4'}>{children}</div>
        {acciones && <div className="mt-4 flex justify-end gap-2.5">{acciones}</div>}
      </div>
    </div>
  );
}
