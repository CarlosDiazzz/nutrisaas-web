import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { formatearTelefono } from '../../../shared/utils/telefono';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import { ZONAS_HORARIAS_MEXICO } from '../constantes';
import { consultorioSchema } from '../schemas/consultorioSchema';

const aValoresDelFormulario = (consultorio, perfil) => ({
  nombre: consultorio.nombre,
  telefono: formatearTelefono(consultorio.telefono),
  zonaHoraria: consultorio.zonaHoraria,
  direccion: consultorio.direccion ?? '',
  cedulaProfesional: perfil.cedulaProfesional ?? '',
  especialidad: perfil.especialidad ?? '',
});

/**
 * Formulario de "Datos del consultorio" y "Datos profesionales" (presentacional).
 * @param {object} props
 * @param {object} props.consultorio Datos actuales del consultorio.
 * @param {object} props.perfil Perfil profesional actual del nutriólogo.
 * @param {(datos: object) => void} props.onGuardar
 * @param {boolean} [props.guardando]
 */
export default function DatosConsultorioForm({
  consultorio,
  perfil,
  onGuardar,
  guardando = false,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(consultorioSchema),
    defaultValues: aValoresDelFormulario(consultorio, perfil),
  });

  const zonas = ZONAS_HORARIAS_MEXICO.includes(consultorio.zonaHoraria)
    ? ZONAS_HORARIAS_MEXICO
    : [consultorio.zonaHoraria, ...ZONAS_HORARIAS_MEXICO];

  return (
    <Card titulo="Datos del consultorio" className="min-w-0 flex-1">
      <form onSubmit={handleSubmit(onGuardar)} noValidate>
        <Input
          etiqueta="Nombre del consultorio"
          error={errors.nombre?.message}
          {...register('nombre')}
        />
        <div className="grid grid-cols-2 gap-x-3.5">
          <Input
            etiqueta="Teléfono"
            inputMode="tel"
            autoComplete="tel"
            error={errors.telefono?.message}
            {...register('telefono')}
          />
          <Select
            etiqueta="Zona horaria"
            error={errors.zonaHoraria?.message}
            {...register('zonaHoraria')}
          >
            {zonas.map((zona) => (
              <option key={zona} value={zona}>
                {zona}
              </option>
            ))}
          </Select>
        </div>
        <Input etiqueta="Dirección" error={errors.direccion?.message} {...register('direccion')} />

        <h2 className="mb-3 mt-2 text-[16px] font-bold">Datos profesionales</h2>
        <div className="grid grid-cols-2 gap-x-3.5">
          <Input
            etiqueta="Cédula profesional"
            inputMode="numeric"
            error={errors.cedulaProfesional?.message}
            {...register('cedulaProfesional')}
          />
          <Input
            etiqueta="Especialidad"
            error={errors.especialidad?.message}
            {...register('especialidad')}
          />
        </div>
        <BotonEscritura type="submit" cargando={guardando}>
          Guardar cambios
        </BotonEscritura>
      </form>
    </Card>
  );
}
