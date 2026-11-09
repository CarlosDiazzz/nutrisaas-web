import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import Textarea from '../../../shared/components/ui/Textarea';
import { expedienteSchema } from '../schemas/expedienteSchema';

const aValores = (expediente) => ({
  antecedentesHeredofamiliares: expediente.antecedentesHeredofamiliares ?? '',
  antecedentesPatologicos: expediente.antecedentesPatologicos ?? '',
  medicamentos: expediente.medicamentos ?? '',
  habitosAlimentarios: expediente.habitosAlimentarios ?? '',
  nivelActividad: expediente.nivelActividad ?? '',
  objetivo: expediente.objetivo ?? '',
});

/**
 * Formulario de antecedentes y datos clínicos (presentacional).
 * @param {object} props
 * @param {object} props.expediente Valores actuales.
 * @param {{codigo: string, descripcion: string}[]} props.niveles Catálogo de niveles de actividad.
 * @param {(datos: object) => void} props.onGuardar
 * @param {boolean} [props.guardando]
 */
export default function AntecedentesForm({ expediente, niveles, onGuardar, guardando }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(expedienteSchema), defaultValues: aValores(expediente) });

  return (
    <Card className="min-w-0 flex-1">
      <form onSubmit={handleSubmit(onGuardar)} noValidate>
        <div className="grid grid-cols-2 gap-x-3.5">
          <Textarea
            etiqueta="Antecedentes heredofamiliares"
            rows={2}
            error={errors.antecedentesHeredofamiliares?.message}
            {...register('antecedentesHeredofamiliares')}
          />
          <Textarea
            etiqueta="Antecedentes patológicos"
            rows={2}
            error={errors.antecedentesPatologicos?.message}
            {...register('antecedentesPatologicos')}
          />
          <Textarea
            etiqueta="Medicamentos y suplementos"
            rows={2}
            error={errors.medicamentos?.message}
            {...register('medicamentos')}
          />
          <Textarea
            etiqueta="Hábitos alimentarios"
            rows={2}
            error={errors.habitosAlimentarios?.message}
            {...register('habitosAlimentarios')}
          />
          <Select etiqueta="Nivel de actividad física" {...register('nivelActividad')}>
            <option value="">Sin especificar</option>
            {niveles.map(({ codigo, descripcion }) => (
              <option key={codigo} value={codigo}>
                {descripcion}
              </option>
            ))}
          </Select>
          <Input
            etiqueta="Objetivo del tratamiento"
            error={errors.objetivo?.message}
            {...register('objetivo')}
          />
        </div>
        <BotonEscritura type="submit" cargando={guardando}>
          Guardar antecedentes
        </BotonEscritura>
      </form>
    </Card>
  );
}
