import { GripVertical, TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';

const AVISOS = {
  ALERGIA: { etiqueta: 'Alergia', clases: 'bg-error-fondo text-error-texto' },
  INTOLERANCIA: { etiqueta: 'Intolerancia', clases: 'bg-aviso-fondo text-aviso-texto' },
};

/**
 * Alimento dentro de un tiempo de comida: asa, nombre, porción, avisos de alergia, "n eq" editable y ✕.
 * @param {object} props
 * @param {string} props.nombre
 * @param {string} props.porcion "2 piezas".
 * @param {number} props.equivalentes
 * @param {{sustancia: string, tipo: 'ALERGIA'|'INTOLERANCIA'}[]} [props.avisos]
 * @param {(equivalentes: number) => void} [props.onCambiarEquivalentes]
 * @param {() => void} [props.onQuitar]
 * @param {object} [props.asaProps] Atributos y escuchas de arrastre (dnd-kit).
 * @param {boolean} [props.arrastrando]
 * @param {boolean} [props.soloLectura]
 */
export default function ElementoMenu({
  nombre,
  porcion,
  equivalentes,
  avisos = [],
  onCambiarEquivalentes,
  onQuitar,
  asaProps,
  arrastrando = false,
  soloLectura = false,
  ref,
}) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState('');

  const empezar = () => {
    setTexto(String(equivalentes));
    setEditando(true);
  };
  const confirmar = () => {
    setEditando(false);
    const valor = Number(texto);
    if (valor > 0 && (valor * 2) % 1 === 0 && valor !== Number(equivalentes))
      onCambiarEquivalentes(valor);
  };

  return (
    <div
      ref={ref}
      className={`mb-1.5 flex flex-wrap items-center gap-2 rounded-[8px] bg-tabla-encabezado px-2 py-1.5 text-[13.5px] ${arrastrando ? 'opacity-40' : ''}`}
    >
      {!soloLectura && (
        <span
          {...asaProps}
          aria-label={`Mover ${nombre}`}
          className="cursor-grab touch-none text-texto-placeholder"
        >
          <GripVertical size={16} aria-hidden="true" />
        </span>
      )}
      <b>{nombre}</b>
      <span className="text-texto-suave">· {porcion}</span>
      {avisos.map((aviso) => {
        const { etiqueta, clases } = AVISOS[aviso.tipo];
        return (
          <span
            key={`${aviso.tipo}-${aviso.sustancia}`}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${clases}`}
          >
            <TriangleAlert size={12} aria-hidden="true" /> {etiqueta}:{' '}
            {aviso.sustancia.toLowerCase()}
          </span>
        );
      })}
      <span className="ml-auto flex items-center gap-2">
        {editando ? (
          <input
            type="number"
            aria-label={`Equivalentes de ${nombre}`}
            autoFocus
            min={0.5}
            step={0.5}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            onBlur={confirmar}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter') confirmar();
              if (evento.key === 'Escape') setEditando(false);
            }}
            className="h-[26px] w-[56px] rounded-[7px] border border-primario text-center font-semibold outline-none"
          />
        ) : (
          <button
            type="button"
            disabled={soloLectura}
            aria-label={`Cambiar equivalentes de ${nombre}`}
            onClick={empezar}
            className="cursor-pointer font-semibold text-texto-suave hover:text-primario disabled:cursor-default"
          >
            {Number(equivalentes)} eq
          </button>
        )}
        {!soloLectura && (
          <button
            type="button"
            aria-label={`Quitar ${nombre}`}
            onClick={onQuitar}
            className="cursor-pointer text-texto-suave hover:text-peligro"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </span>
    </div>
  );
}
