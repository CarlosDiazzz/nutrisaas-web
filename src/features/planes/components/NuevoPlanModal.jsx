import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';

const LARGO_MAXIMO = 120;

/**
 * Pide un nombre (de un plan nuevo, de una plantilla o de la plantilla que se guarda desde un plan).
 * @param {object} props
 * @param {string} [props.titulo]
 * @param {string} [props.subtitulo]
 * @param {string} [props.etiqueta]
 * @param {string} [props.textoConfirmar]
 * @param {string} [props.nombreInicial]
 * @param {(solicitud: {nombre: string}) => void} props.onCrear
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function NuevoPlanModal({
  titulo = 'Nuevo plan de alimentación',
  subtitulo = 'Se calcula con la medición de la consulta más reciente del paciente.',
  etiqueta = 'Nombre del plan *',
  textoConfirmar = 'Crear plan',
  nombreInicial = '',
  onCrear,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const [nombre, setNombre] = useState(nombreInicial);
  const limpio = nombre.trim();

  return (
    <Modal
      titulo={titulo}
      subtitulo={subtitulo}
      ancho={460}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form="formulario-nuevo-plan" cargando={cargando} disabled={!limpio}>
            {textoConfirmar}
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
          etiqueta={etiqueta}
          value={nombre}
          maxLength={LARGO_MAXIMO}
          onChange={(evento) => setNombre(evento.target.value)}
          autoFocus
        />
      </form>
    </Modal>
  );
}
