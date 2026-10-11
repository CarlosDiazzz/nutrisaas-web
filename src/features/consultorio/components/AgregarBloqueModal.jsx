import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Select from '../../../shared/components/ui/Select';
import { DIAS_SEMANA } from '../constantes';
import { bloqueSchema } from '../schemas/consultorioSchema';

/**
 * Ventana para agregar un bloque de atención.
 * @param {object} props
 * @param {(bloque: {diaSemana: number, horaInicio: string, horaFin: string}) => void} props.onAgregar
 * @param {() => void} props.onCerrar
 */
export default function AgregarBloqueModal({ onAgregar, onCerrar }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bloqueSchema),
    defaultValues: { diaSemana: '1', horaInicio: '09:00', horaFin: '14:00' },
  });

  return (
    <Modal
      titulo="Agregar bloque de atención"
      ancho={420}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form="formulario-bloque">
            Agregar
          </Button>
        </>
      }
    >
      <form id="formulario-bloque" onSubmit={handleSubmit(onAgregar)} noValidate>
        <Select etiqueta="Día" {...register('diaSemana')}>
          {DIAS_SEMANA.map(({ valor, etiqueta }) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-x-3.5">
          <Input
            etiqueta="Inicio"
            type="time"
            error={errors.horaInicio?.message}
            {...register('horaInicio')}
          />
          <Input
            etiqueta="Fin"
            type="time"
            error={errors.horaFin?.message}
            {...register('horaFin')}
          />
        </div>
      </form>
    </Modal>
  );
}
