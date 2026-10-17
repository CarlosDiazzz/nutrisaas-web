import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Modal from '../../../shared/components/ui/Modal';
import { DIAS } from '../utils/menu';

/**
 * Elige los días que se reemplazan con una copia del día activo.
 * @param {object} props
 * @param {{numero: number, nombre: string}} props.origen
 * @param {(destinos: number[]) => void} props.onCopiar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function CopiarDiaModal({ origen, onCopiar, onCerrar, cargando, errorServidor }) {
  const [elegidos, setElegidos] = useState([]);
  const alternar = (numero) =>
    setElegidos((actuales) =>
      actuales.includes(numero) ? actuales.filter((dia) => dia !== numero) : [...actuales, numero],
    );

  return (
    <Modal
      titulo={`Copiar ${origen.nombre.toLowerCase()} a…`}
      subtitulo="Lo que los días elegidos ya tengan se reemplaza."
      ancho={420}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            cargando={cargando}
            disabled={elegidos.length === 0}
            onClick={() => onCopiar(elegidos)}
          >
            Copiar
          </Button>
        </>
      }
    >
      {errorServidor && <Alert className="mb-3">{errorServidor}</Alert>}
      {DIAS.filter((dia) => dia.numero !== origen.numero).map((dia) => (
        <Checkbox
          key={dia.numero}
          etiqueta={dia.nombre}
          checked={elegidos.includes(dia.numero)}
          onChange={() => alternar(dia.numero)}
        />
      ))}
    </Modal>
  );
}
