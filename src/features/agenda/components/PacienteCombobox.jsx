import { useId, useState } from 'react';

import { useDebounce } from '../../../shared/hooks/useDebounce';
import { useBuscarPacientes } from '../hooks/useAgenda';

const RETRASO_BUSQUEDA_MS = 300;

/**
 * Selector de paciente con búsqueda por nombre.
 * @param {object} props
 * @param {string} props.etiqueta
 * @param {string} [props.error]
 * @param {{id: number, nombreCompleto: string} | null} props.valor Paciente elegido.
 * @param {(paciente: {id: number, nombreCompleto: string} | null) => void} props.onCambiar
 */
export default function PacienteCombobox({ etiqueta, error, valor, onCambiar }) {
  const idCampo = useId();
  const [texto, setTexto] = useState(valor?.nombreCompleto ?? '');
  const [abierto, setAbierto] = useState(false);
  const busqueda = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);
  const resultados = useBuscarPacientes(valor ? '' : busqueda);

  const elegir = (paciente) => {
    onCambiar(paciente);
    setTexto(paciente.nombreCompleto);
    setAbierto(false);
  };

  return (
    <div className="relative mb-[14px]">
      <label htmlFor={idCampo} className="mb-1.5 block text-[13px] font-semibold text-etiqueta">
        {etiqueta}
      </label>
      <input
        id={idCampo}
        role="combobox"
        aria-expanded={abierto}
        aria-controls={`${idCampo}-lista`}
        aria-invalid={error ? 'true' : 'false'}
        autoComplete="off"
        placeholder="Busca por nombre o apellidos"
        value={texto}
        onChange={(evento) => {
          setTexto(evento.target.value);
          setAbierto(true);
          if (valor) onCambiar(null);
        }}
        onFocus={() => setAbierto(true)}
        className={`h-[40px] w-full rounded-[9px] border bg-superficie px-3 text-[14px] outline-none focus:ring-2 ${error ? 'border-peligro focus:ring-peligro/25' : 'border-borde-input focus:border-primario focus:ring-primario/25'}`}
      />
      {abierto && !valor && busqueda.length > 0 && (
        <ul
          id={`${idCampo}-lista`}
          role="listbox"
          className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-[9px] border border-borde bg-superficie py-1 shadow-modal"
        >
          {(resultados.data ?? []).map((paciente) => (
            <li key={paciente.id} role="option" aria-selected="false">
              <button
                type="button"
                onClick={() => elegir(paciente)}
                className="block w-full cursor-pointer px-3 py-2 text-left hover:bg-tabla-encabezado"
              >
                {paciente.nombreCompleto}
              </button>
            </li>
          ))}
          {resultados.data?.length === 0 && (
            <li className="px-3 py-2 text-texto-suave">Sin resultados</li>
          )}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-[5px] text-[12.5px] text-peligro">
          {error}
        </p>
      )}
    </div>
  );
}
