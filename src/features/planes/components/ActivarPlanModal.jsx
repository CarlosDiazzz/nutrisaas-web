import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Día anterior a una fecha ISO (YYYY-MM-DD), calculado en UTC para no depender de la zona del navegador. */
export function diaAnterior(fechaIso) {
  return new Date(Date.parse(`${fechaIso}T00:00:00Z`) - MS_POR_DIA).toISOString().slice(0, 10);
}

const dmy = (fechaIso) => fechaIso.split('-').reverse().join('/');

/**
 * Pide desde cuándo rige el plan (por defecto mañana) y avisa si se cerrará el plan que rige hoy.
 * @param {object} props
 * @param {string} props.fechaInicial Mañana en la zona del consultorio (YYYY-MM-DD).
 * @param {{nombre: string, vigenteDesde: string, vigenteHasta: string|null}[]} props.planesQueRigen Del paciente, sin este plan.
 * @param {(desde: string) => void} props.onActivar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function ActivarPlanModal({
  fechaInicial,
  planesQueRigen,
  onActivar,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const [desde, setDesde] = useState(fechaInicial);
  // Se cerrará el que ya empezó antes de esa fecha y sigue rigiendo en ella.
  const aCerrar = planesQueRigen.find(
    (plan) => plan.vigenteDesde < desde && (!plan.vigenteHasta || plan.vigenteHasta >= desde),
  );

  return (
    <Modal
      titulo="Activar plan"
      subtitulo="Un plan activado ya no se edita; para cambiarlo se duplica."
      ancho={460}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button cargando={cargando} disabled={!desde} onClick={() => onActivar(desde)}>
            Activar plan
          </Button>
        </>
      }
    >
      {errorServidor && <Alert className="mb-3">{errorServidor}</Alert>}
      <Input
        etiqueta="Rige desde *"
        type="date"
        value={desde}
        onChange={(evento) => setDesde(evento.target.value)}
      />
      {aCerrar && (
        <Alert variante="aviso">
          El plan vigente «{aCerrar.nombre}» se cerrará el {dmy(diaAnterior(desde))}.
        </Alert>
      )}
    </Modal>
  );
}
