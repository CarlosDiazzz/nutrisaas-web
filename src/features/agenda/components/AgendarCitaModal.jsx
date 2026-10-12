import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import {
  aInstanteUtc,
  aFechaIso,
  formatearFechaLarga,
  formatearHora,
} from '../../../shared/utils/fechas';
import { agendarCitaSchema } from '../schemas/citaSchema';

import PacienteCombobox from './PacienteCombobox';

const ID_FORMULARIO = 'formulario-agendar-cita';

const primeraEnMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * Ventana para agendar una cita. El error del servidor (por ejemplo, un empalme) se muestra dentro.
 * @param {object} props
 * @param {string} props.inicio Inicio sugerido (ISO UTC).
 * @param {string} props.fin Fin sugerido (ISO UTC).
 * @param {string} props.zonaHoraria
 * @param {(datos: {pacienteId: number, inicio: string, fin: string, motivo: string|null}) => void} props.onAgendar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function AgendarCitaModal({
  inicio,
  fin,
  zonaHoraria,
  onAgendar,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(agendarCitaSchema),
    defaultValues: {
      pacienteId: undefined,
      fecha: aFechaIso(inicio, zonaHoraria),
      horaInicio: formatearHora(inicio, zonaHoraria),
      horaFin: formatearHora(fin, zonaHoraria),
      motivo: '',
    },
  });

  const agendar = ({ fecha, ...datos }) =>
    onAgendar({
      pacienteId: datos.pacienteId,
      inicio: aInstanteUtc(fecha, datos.horaInicio, zonaHoraria),
      fin: aInstanteUtc(fecha, datos.horaFin, zonaHoraria),
      motivo: datos.motivo.trim() || null,
    });

  return (
    <Modal
      titulo="Agendar cita"
      subtitulo={primeraEnMayuscula(formatearFechaLarga(inicio, zonaHoraria))}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={cargando}>
            Agendar
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={handleSubmit(agendar)} noValidate>
        <Controller
          control={control}
          name="pacienteId"
          render={({ field }) => (
            <PacienteCombobox
              etiqueta="Paciente *"
              error={errors.pacienteId?.message}
              valor={field.value ? { id: field.value } : null}
              onCambiar={(paciente) => field.onChange(paciente?.id)}
            />
          )}
        />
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
            invalido={Boolean(errorServidor)}
            error={errors.horaInicio?.message}
            {...register('horaInicio')}
          />
          <Input
            etiqueta="Hora de fin *"
            type="time"
            invalido={Boolean(errorServidor)}
            error={errors.horaFin?.message}
            {...register('horaFin')}
          />
        </div>
        {errorServidor && <Alert className="mb-[14px]">{errorServidor}</Alert>}
        <Input etiqueta="Motivo" error={errors.motivo?.message} {...register('motivo')} />
      </form>
    </Modal>
  );
}
