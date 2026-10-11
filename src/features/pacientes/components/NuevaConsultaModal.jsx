import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Textarea from '../../../shared/components/ui/Textarea';
import { consultaSchema } from '../schemas/consultaSchema';
import { calcularImc } from '../utils/imc';
import { vacioANulo } from '../utils/textos';

import ImcBadge from './ImcBadge';

const ID_FORMULARIO = 'formulario-consulta';
const ANCHO_MODAL = 640;
const VALORES_VACIOS = {
  motivo: '',
  pesoKg: '',
  tallaCm: '',
  porcentajeGrasa: '',
  cinturaCm: '',
  caderaCm: '',
  notas: '',
};

const numeroONulo = (texto) => (texto === '' ? null : Number(texto));

export const aSolicitudDeConsulta = (datos, citaId) => ({
  citaId: citaId ?? null,
  motivo: vacioANulo(datos.motivo),
  notas: vacioANulo(datos.notas),
  pesoKg: Number(datos.pesoKg),
  tallaCm: Number(datos.tallaCm),
  cinturaCm: numeroONulo(datos.cinturaCm),
  caderaCm: numeroONulo(datos.caderaCm),
  porcentajeGrasa: numeroONulo(datos.porcentajeGrasa),
});

/**
 * Ventana de nueva consulta. El IMC se calcula en vivo (solo lectura) y el servidor lo vuelve a calcular.
 * @param {object} props
 * @param {string} props.subtitulo Paciente y, si viene de una cita, la cita.
 * @param {number} [props.citaId] Cita de origen: al guardar pasa a ATENDIDA en la misma transacción.
 * @param {(datos: object) => void} props.onGuardar
 * @param {() => void} props.onCerrar
 * @param {boolean} [props.cargando]
 * @param {string} [props.errorServidor]
 */
export default function NuevaConsultaModal({
  subtitulo,
  citaId,
  onGuardar,
  onCerrar,
  cargando,
  errorServidor,
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(consultaSchema), defaultValues: VALORES_VACIOS });
  const [peso, talla] = useWatch({ control, name: ['pesoKg', 'tallaCm'] });
  const imc = calcularImc(peso, talla);

  return (
    <Modal
      titulo="Nueva consulta"
      subtitulo={subtitulo}
      ancho={ANCHO_MODAL}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={cargando}>
            Guardar consulta
          </Button>
        </>
      }
    >
      <form
        id={ID_FORMULARIO}
        onSubmit={handleSubmit((datos) => onGuardar(aSolicitudDeConsulta(datos, citaId)))}
        noValidate
      >
        {errorServidor && <Alert className="mb-4">{errorServidor}</Alert>}
        <Input etiqueta="Motivo" error={errors.motivo?.message} {...register('motivo')} />
        <div className="grid grid-cols-3 gap-x-3.5">
          <Input
            etiqueta="Peso (kg) *"
            type="number"
            step="0.01"
            inputMode="decimal"
            error={errors.pesoKg?.message}
            {...register('pesoKg')}
          />
          <Input
            etiqueta="Talla (cm) *"
            type="number"
            step="0.1"
            inputMode="decimal"
            error={errors.tallaCm?.message}
            {...register('tallaCm')}
          />
          <Input
            etiqueta="% de grasa"
            type="number"
            step="0.1"
            inputMode="decimal"
            placeholder="—"
            error={errors.porcentajeGrasa?.message}
            {...register('porcentajeGrasa')}
          />
          <Input
            etiqueta="Cintura (cm)"
            type="number"
            step="0.1"
            inputMode="decimal"
            error={errors.cinturaCm?.message}
            {...register('cinturaCm')}
          />
          <Input
            etiqueta="Cadera (cm)"
            type="number"
            step="0.1"
            inputMode="decimal"
            error={errors.caderaCm?.message}
            {...register('caderaCm')}
          />
          <div className="mb-[14px]">
            <span className="mb-1.5 block text-[13px] font-semibold text-etiqueta">
              IMC (calculado)
            </span>
            <output className="flex h-[40px] items-center gap-2 rounded-[9px] border border-borde-input bg-tabla-encabezado px-3">
              {imc ? (
                <>
                  {imc.valor.toFixed(1)} <ImcBadge clasificacion={imc.clasificacion} />
                </>
              ) : (
                <span className="text-texto-placeholder">—</span>
              )}
            </output>
          </div>
        </div>
        <Textarea
          etiqueta="Notas de la consulta"
          rows={3}
          error={errors.notas?.message}
          {...register('notas')}
        />
      </form>
    </Modal>
  );
}
