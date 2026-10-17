import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import { alergiaSchema } from '../schemas/expedienteSchema';

const ID_FORMULARIO = 'formulario-alergia';

/**
 * Ventana para registrar una alergia o intolerancia.
 * @param {object} props
 * @param {(datos: object) => void} props.onAgregar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function AgregarAlergiaModal({ onAgregar, onCerrar, cargando, errorServidor }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(alergiaSchema),
    defaultValues: { sustancia: '', tipo: 'ALERGIA', observaciones: '' },
  });

  return (
    <Modal
      titulo="Agregar alergia o intolerancia"
      ancho={420}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={cargando}>
            Agregar
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={handleSubmit(onAgregar)} noValidate>
        {errorServidor && <Alert className="mb-4">{errorServidor}</Alert>}
        <Input etiqueta="Sustancia" error={errors.sustancia?.message} {...register('sustancia')} />
        <Select etiqueta="Tipo" error={errors.tipo?.message} {...register('tipo')}>
          <option value="ALERGIA">Alergia</option>
          <option value="INTOLERANCIA">Intolerancia</option>
        </Select>
        <Input
          etiqueta="Observaciones"
          error={errors.observaciones?.message}
          {...register('observaciones')}
        />
      </form>
    </Modal>
  );
}
