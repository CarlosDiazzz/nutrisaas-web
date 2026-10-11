import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { aFechaIso, aInstanteUtc, formatearHora } from '../../../shared/utils/fechas';
import { reprogramarCitaSchema } from '../schemas/citaSchema';

const ID_FORMULARIO = 'formulario-reprogramar-cita';

/**
 * Ventana para reprogramar una cita: solo cambian inicio y fin.
 * @param {object} props
 * @param {object} props.cita
 * @param {string} props.zonaHoraria
 * @param {(horario: {inicio: string, fin: string}) => void} props.onReprogramar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function ReprogramarCitaModal({
  cita,
  zonaHoraria,
  onReprogramar,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reprogramarCitaSchema),
    defaultValues: {
      fecha: aFechaIso(cita.inicio, zonaHoraria),
      horaInicio: formatearHora(cita.inicio, zonaHoraria),
      horaFin: formatearHora(cita.fin, zonaHoraria),
    },
  });

  const reprogramar = ({ fecha, horaInicio, horaFin }) =>
    onReprogramar({
      inicio: aInstanteUtc(fecha, horaInicio, zonaHoraria),
      fin: aInstanteUtc(fecha, horaFin, zonaHoraria),
    });

  return (
    <Modal
      titulo="Reprogramar cita"
      subtitulo={cita.pacienteNombre}
      ancho={460}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={cargando}>
            Reprogramar
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={handleSubmit(reprogramar)} noValidate>
        <Input
          etiqueta="Fecha *"
          type="date"
          error={errors.fecha?.message}
          {...register('fecha')}
        />
        <div className="grid grid-cols-2 gap-x-3.5">
          <Input
            etiqueta="Hora de inicio *"
            type="time"
            error={errors.horaInicio?.message}
            {...register('horaInicio')}
          />
          <Input
            etiqueta="Hora de fin *"
            type="time"
            error={errors.horaFin?.message}
            {...register('horaFin')}
          />
        </div>
        {errorServidor && <Alert>{errorServidor}</Alert>}
      </form>
    </Modal>
  );
}
