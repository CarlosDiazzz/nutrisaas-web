import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { usePacientesParaPlan } from '../hooks/usePlanes';

const RETRASO_BUSQUEDA_MS = 300;

/**
 * Crea un borrador para un paciente a partir de una plantilla: busca al paciente y le pone nombre al plan.
 * @param {object} props
 * @param {string} props.plantilla Nombre de la plantilla.
 * @param {(solicitud: {pacienteId: number, nombre: string}) => void} props.onCrear
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function UsarConPacienteModal({
  plantilla,
  onCrear,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const [texto, setTexto] = useState('');
  const [paciente, setPaciente] = useState(null);
  const [nombre, setNombre] = useState(plantilla);
  const pacientes = usePacientesParaPlan(useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS));
  const limpio = nombre.trim();

  return (
    <Modal
      titulo="Usar con paciente"
      subtitulo={`Se crea un borrador con la energía, la distribución y el menú de «${plantilla}».`}
      ancho={520}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            cargando={cargando}
            disabled={!paciente || !limpio}
            onClick={() => onCrear({ pacienteId: paciente.id, nombre: limpio })}
          >
            Crear plan
          </Button>
        </>
      }
    >
      {errorServidor && <Alert className="mb-3">{errorServidor}</Alert>}
      <Input
        etiqueta="Paciente *"
        placeholder="Buscar paciente por nombre"
        value={paciente ? paciente.nombreCompleto : texto}
        onChange={(evento) => {
          setPaciente(null);
          setTexto(evento.target.value);
        }}
      />
      {!paciente && (
        <ul
          className="mb-3.5 max-h-[180px] overflow-y-auto rounded-[9px] border border-borde"
          aria-label="Resultados"
        >
          {(pacientes.data?.contenido ?? []).map((candidato) => (
            <li key={candidato.id}>
              <button
                type="button"
                onClick={() => setPaciente(candidato)}
                className="w-full cursor-pointer px-3 py-2 text-left hover:bg-tabla-encabezado"
              >
                {candidato.nombreCompleto}
              </button>
            </li>
          ))}
          {pacientes.isSuccess && pacientes.data.contenido.length === 0 && (
            <li className="px-3 py-2 text-texto-suave">Sin resultados</li>
          )}
        </ul>
      )}
      <Input
        etiqueta="Nombre del plan *"
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
      />
    </Modal>
  );
}
