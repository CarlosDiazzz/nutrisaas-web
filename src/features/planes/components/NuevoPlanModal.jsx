import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';

const LARGO_MAXIMO = 120;

/**
 * Pide el nombre del plan. El requerimiento inicial lo calcula el servidor con la medición más reciente.
 * @param {object} props
 * @param {(solicitud: {nombre: string}) => void} props.onCrear
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function NuevoPlanModal({ onCrear, onCerrar, cargando, errorServidor }) {
  const [nombre, setNombre] = useState('');
  const limpio = nombre.trim();

  return (
    <Modal
      titulo="Nuevo plan de alimentación"
      subtitulo="Se calcula con la medición de la consulta más reciente del paciente."
      ancho={460}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form="formulario-nuevo-plan" cargando={cargando} disabled={!limpio}>
            Crear plan
          </Button>
        </>
      }
    >
      <form
        id="formulario-nuevo-plan"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (limpio) onCrear({ nombre: limpio });
        }}
      >
        {errorServidor && <Alert className="mb-3">{errorServidor}</Alert>}
        <Input
          etiqueta="Nombre del plan *"
          value={nombre}
          maxLength={LARGO_MAXIMO}
          onChange={(evento) => setNombre(evento.target.value)}
          autoFocus
        />
      </form>
    </Modal>
  );
}
