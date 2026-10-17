import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Input from '../../../shared/components/ui/Input';
import Select from '../../../shared/components/ui/Select';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { useSugerirPorcion } from '../hooks/useAlimentosExternos';
import { alimentoSchema } from '../schemas/alimentoSchema';
import {
  aSolicitudDePorcion,
  aSolicitudDeAlimento,
  aValoresDeFormulario,
  FUENTES,
} from '../utils/alimentoExterno';

const RETRASO_MS = 300;
const CAMPOS_NUTRIENTES = ['energiaKcal100g', 'proteinaG100g', 'lipidosG100g', 'hidratosG100g'];

const campoNumerico = { type: 'number', step: '0.01', inputMode: 'decimal' };

/**
 * Paso de confirmación: nombre en español, subgrupo, gramos de un equivalente y medida casera.
 * Al elegir el subgrupo sugiere los gramos; si el nutriólogo los edita, solo vuelve a evaluar el aviso.
 * @param {object} props
 * @param {string} props.idFormulario Id del <form> (el botón de guardar vive en el pie del modal).
 * @param {object} props.origen Resultado externo o alimento vacío (captura manual).
 * @param {object} [props.alimentoExistente] Alimento del consultorio que se edita.
 * @param {object[]} props.grupos
 * @param {object[]} props.unidades
 * @param {(solicitud: object) => void} props.onGuardar
 * @param {string} [props.errorServidor]
 */
export default function ConfirmarAlimentoForm({
  idFormulario,
  origen,
  alimentoExistente,
  grupos,
  unidades,
  onGuardar,
  errorServidor,
}) {
  const [gramosEditados, setGramosEditados] = useState(Boolean(alimentoExistente));
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(alimentoSchema),
    defaultValues: aValoresDeFormulario(origen, alimentoExistente),
  });
  const valores = useWatch({ control });
  const gramosDebounced = useDebounce(valores.gramos, RETRASO_MS);
  const { mutate: sugerir, data: porcion } = useSugerirPorcion();

  const nutrientesClave = CAMPOS_NUTRIENTES.map((campo) => valores[campo]).join('|');
  const gramosAEvaluar = gramosEditados ? gramosDebounced : '';
  const subgrupoElegido = useMemo(
    () =>
      grupos.flatMap((grupo) => grupo.subgrupos).find((s) => String(s.id) === valores.subgrupoId),
    [grupos, valores.subgrupoId],
  );

  useEffect(() => {
    if (!valores.subgrupoId) return;
    sugerir(aSolicitudDePorcion(valores, gramosAEvaluar));
    // `valores` cambia en cada tecla; solo se reevalúa con el subgrupo, los nutrientes y los gramos ya con pausa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valores.subgrupoId, nutrientesClave, gramosAEvaluar, sugerir]);

  // Se rellena en un efecto (y no al llegar la respuesta) para ver si el nutriólogo ya empezó a escribir.
  useEffect(() => {
    if (!gramosEditados && porcion?.gramosSugeridos != null) {
      setValue('gramos', String(porcion.gramosSugeridos), { shouldValidate: true });
    }
  }, [porcion, gramosEditados, setValue]);

  return (
    <form
      id={idFormulario}
      onSubmit={handleSubmit((datos) => onGuardar(aSolicitudDeAlimento(origen, datos)))}
      noValidate
    >
      {errorServidor && <Alert className="mb-4">{errorServidor}</Alert>}
      {origen.fuente !== 'PROPIO' && (
        <p className="mb-3.5 rounded-[9px] bg-tabla-encabezado px-3 py-2 text-[12.5px] text-texto-suave">
          Original: <b>{origen.nombre}</b>
          {origen.marca ? ` · ${origen.marca}` : ''}
        </p>
      )}
      <Input
        etiqueta="Nombre en español *"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <Select etiqueta="Subgrupo *" error={errors.subgrupoId?.message} {...register('subgrupoId')}>
        <option value="">— Selecciona —</option>
        {grupos.map((grupo) => (
          <optgroup key={grupo.id} label={grupo.nombre}>
            {grupo.subgrupos.map((subgrupo) => (
              <option key={subgrupo.id} value={subgrupo.id}>
                {subgrupo.nombre}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
      <div className="grid grid-cols-3 gap-x-3.5">
        <Input
          etiqueta="Gramos de 1 equivalente *"
          ayuda={
            porcion?.nutrienteReferencia && !gramosEditados && porcion.gramosSugeridos != null
              ? `Calculado con ${porcion.nutrienteReferencia} del subgrupo`
              : undefined
          }
          error={errors.gramos?.message}
          {...campoNumerico}
          {...register('gramos', { onChange: () => setGramosEditados(true) })}
        />
        <Input
          etiqueta="Medida casera (cantidad)"
          placeholder="—"
          error={errors.medidaCantidad?.message}
          {...campoNumerico}
          {...register('medidaCantidad')}
        />
        <Select etiqueta="Unidad" {...register('medidaUnidadId')}>
          <option value="">—</option>
          {unidades.map((unidad) => (
            <option key={unidad.id} value={unidad.id}>
              {unidad.nombre}
            </option>
          ))}
        </Select>
      </div>
      {subgrupoElegido &&
        porcion?.gramosSugeridos == null &&
        !porcion?.seAlejaDelPromedio &&
        porcion?.aviso && (
          <Alert variante="error" className="mb-3.5">
            {porcion.aviso}
          </Alert>
        )}
      {porcion?.seAlejaDelPromedio && (
        <Alert className="mb-3.5">
          {porcion.aviso} (energía {porcion.desviacionEnergiaPct > 0 ? '+' : ''}
          {porcion.desviacionEnergiaPct} % contra el promedio)
        </Alert>
      )}
      <div className="grid grid-cols-4 gap-x-3.5">
        <Input
          etiqueta="kcal / 100 g"
          error={errors.energiaKcal100g?.message}
          {...campoNumerico}
          {...register('energiaKcal100g')}
        />
        <Input
          etiqueta="Proteínas (g)"
          error={errors.proteinaG100g?.message}
          {...campoNumerico}
          {...register('proteinaG100g')}
        />
        <Input
          etiqueta="Lípidos (g)"
          error={errors.lipidosG100g?.message}
          {...campoNumerico}
          {...register('lipidosG100g')}
        />
        <Input
          etiqueta="Hidratos (g)"
          error={errors.hidratosG100g?.message}
          {...campoNumerico}
          {...register('hidratosG100g')}
        />
      </div>
      <p className="text-[12.5px] text-texto-suave">{FUENTES[origen.fuente].atribucion}</p>
    </form>
  );
}
