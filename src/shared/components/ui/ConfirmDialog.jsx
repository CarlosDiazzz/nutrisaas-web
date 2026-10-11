import Button from './Button';
import Modal from './Modal';

/**
 * Pide confirmación antes de una acción destructiva.
 * @param {object} props
 * @param {string} props.titulo
 * @param {string} props.mensaje
 * @param {string} props.textoConfirmar Texto del botón de confirmación.
 * @param {boolean} [props.cargando]
 * @param {() => void} props.onConfirmar
 * @param {() => void} props.onCancelar
 */
export default function ConfirmDialog({
  titulo,
  mensaje,
  textoConfirmar,
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal
      titulo={titulo}
      ancho={460}
      onCerrar={onCancelar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button variante="peligro" cargando={cargando} onClick={onConfirmar}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      <p className="text-texto-suave">{mensaje}</p>
    </Modal>
  );
}
