import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import FilaDato from '../../../shared/components/ui/FilaDato';
import Input from '../../../shared/components/ui/Input';
import OpcionSeleccionable from '../../../shared/components/ui/OpcionSeleccionable';
import Select from '../../../shared/components/ui/Select';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { formatearFechaCorta } from '../../../shared/utils/fechas';
import { formatearDecimal } from '../../../shared/utils/numeros';
import { useConsultasBase, useGuardarRequerimiento, useRequerimiento } from '../hooks/usePlanes';
import { mensajeSoloLectura } from '../utils/plan';
import { requerimientoSchema } from '../schemas/requerimientoSchema';
import {
  calcularHidratosPct,
  describirDiferencia,
  estaFueraDeRango,
  FORMULAS_GEB,
  RANGOS_AMDR,
} from '../utils/requerimiento';

import ImcInsignia from './ImcInsignia';

const RETRASO_MS = 300;
const ID_FORMULARIO = 'formulario-requerimiento';
const KCAL_POR_G = { proteina: 4, lipidos: 9, hidratos: 4 };
const SEXOS = { F: 'Femenino', M: 'Masculino' };

// Mifflin-St Jeor primero, como en el diseño; una fórmula nueva (sin entrada en FORMULAS_GEB) va al final.
const ordenarFormulas = (formulas) => {
  const orden = Object.keys(FORMULAS_GEB);
  const posicion = (codigo) => (orden.includes(codigo) ? orden.indexOf(codigo) : orden.length);
  return [...formulas].sort((a, b) => posicion(a.codigo) - posicion(b.codigo));
};
const aTexto = (valor) => (valor == null ? '' : String(valor));
const gramos = (kcal, pct, kcalPorG) => (Number(kcal) * Number(pct)) / 100 / kcalPorG;

/**
 * Paso 1 del editor: consulta base, GEB con las 3 fórmulas, GET y reparto de macronutrientes.
 * La vista previa viene del servidor; los hidratos y los gramos se recalculan al instante en el cliente.
 * @param {object} props
 * @param {object} props.plan
 * @param {object} props.paciente
 * @param {string} props.zonaHoraria
 * @param {(plan: object) => void} props.onGuardado Se llama con el plan guardado para avanzar al paso 2.
 */
export default function RequerimientoPaso({ plan, paciente, zonaHoraria, onGuardado }) {
  // Una plantilla no tiene paciente: sin consulta base, fórmulas ni GET; solo energía y porcentajes.
  const esPlantilla = plan.pacienteId === null;
  const consultas = useConsultasBase(plan.pacienteId);
  const guardar = useGuardarRequerimiento(plan.id);
  const editable = plan.editable;
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(requerimientoSchema),
    defaultValues: {
      nombre: plan.nombre,
      consultaId: aTexto(plan.consultaId),
      formulaGeb: plan.formulaGeb,
      factorActividad: aTexto(plan.factorActividad),
      kcalObjetivo: aTexto(plan.kcalObjetivo),
      proteinaPct: aTexto(plan.proteinaPct),
      lipidosPct: aTexto(plan.lipidosPct),
    },
  });
  const valores = useWatch({ control });
  const retrasados = useDebounce(valores, RETRASO_MS);

  // La vista previa solo se pide con valores que pasan las reglas duras.
  const solicitud = useMemo(() => {
    const valido = requerimientoSchema.safeParse(retrasados);
    if (!valido.success) return null;
    const d = valido.data;
    return {
      pacienteId: plan.pacienteId,
      consultaId: d.consultaId ? Number(d.consultaId) : null,
      formulaGeb: d.formulaGeb,
      factorActividad: Number(d.factorActividad),
      kcalObjetivo: Number(d.kcalObjetivo),
      proteinaPct: Number(d.proteinaPct),
      lipidosPct: Number(d.lipidosPct),
    };
  }, [retrasados, plan.pacienteId]);
  const vista = useRequerimiento(solicitud, { habilitada: solicitud !== null && !esPlantilla });
  const previa = vista.data;

  const hidratosPct = calcularHidratosPct(valores.proteinaPct ?? '', valores.lipidosPct ?? '');
  const sumaInvalida = hidratosPct !== null && hidratosPct <= 0;
  const sinConsultas = !esPlantilla && consultas.isSuccess && consultas.data.contenido.length === 0;
  const filas = [
    { clave: 'proteina', pct: valores.proteinaPct, campo: 'proteinaPct' },
    { clave: 'lipidos', pct: valores.lipidosPct, campo: 'lipidosPct' },
    { clave: 'hidratos', pct: hidratosPct, campo: null },
  ];

  const enviar = (datos) =>
    guardar.mutate(
      {
        nombre: datos.nombre.trim(),
        consultaId: datos.consultaId ? Number(datos.consultaId) : null,
        formulaGeb: datos.formulaGeb,
        factorActividad: Number(datos.factorActividad),
        kcalObjetivo: Number(datos.kcalObjetivo),
        proteinaPct: Number(datos.proteinaPct),
        lipidosPct: Number(datos.lipidosPct),
      },
      { onSuccess: onGuardado },
    );

  if (sinConsultas) {
    return (
      <Card>
        <p className="py-6 text-center text-texto-suave">
          Registra una consulta con peso y talla para calcular el plan.
        </p>
      </Card>
    );
  }

  return (
    <form id={ID_FORMULARIO} onSubmit={handleSubmit(enviar)} noValidate>
      {!editable && (
        <Alert variante="aviso" className="mb-3.5">
          {mensajeSoloLectura(plan)}
        </Alert>
      )}
      <fieldset disabled={!editable} className="grid grid-cols-2 gap-4 max-[1100px]:grid-cols-1">
        <Card titulo="Datos base">
          <Input
            etiqueta={esPlantilla ? 'Nombre de la plantilla' : 'Nombre del plan'}
            error={errors.nombre?.message}
            {...register('nombre')}
          />
          {!esPlantilla && (
            <>
              <Select etiqueta="Consulta base" {...register('consultaId')}>
                {(consultas.data?.contenido ?? []).map((consulta) => (
                  <option key={consulta.id} value={consulta.id}>
                    {formatearFechaCorta(consulta.fecha, zonaHoraria)} · {consulta.medicion.pesoKg}{' '}
                    kg · {consulta.medicion.tallaCm} cm
                  </option>
                ))}
              </Select>
              <dl className="mb-4">
                <FilaDato etiqueta="Edad">
                  {previa ? `${previa.edadAnios} años` : paciente.edad + ' años'}
                </FilaDato>
                <FilaDato etiqueta="Sexo">{SEXOS[paciente.sexo] ?? ''}</FilaDato>
                <FilaDato etiqueta="IMC">
                  {previa ? (
                    <>
                      {formatearDecimal(previa.imc.valor)} <ImcInsignia imc={previa.imc} />
                    </>
                  ) : (
                    '—'
                  )}
                </FilaDato>
              </dl>
              <h3 className="mb-2.5 text-[16px] font-bold">Ecuación de gasto energético basal</h3>
              <div role="radiogroup" aria-label="Fórmula del GEB">
                {ordenarFormulas(previa?.gebPorFormula ?? []).map((formula) => (
                  <OpcionSeleccionable
                    key={formula.codigo}
                    nombre={formula.nombre}
                    detalle={FORMULAS_GEB[formula.codigo]}
                    resultado={`${formatearDecimal(formula.geb)} kcal`}
                    seleccionada={valores.formulaGeb === formula.codigo}
                    deshabilitada={!editable}
                    onSeleccionar={() =>
                      setValue('formulaGeb', formula.codigo, { shouldValidate: true })
                    }
                  />
                ))}
              </div>
              {vista.isError && <Alert className="mt-3">{vista.error.message}</Alert>}
            </>
          )}
        </Card>

        <Card titulo={esPlantilla ? 'Energía y macronutrientes' : 'Gasto energético total'}>
          {!esPlantilla && (
            <>
              <div className="grid grid-cols-2 gap-x-3.5">
                <Input
                  etiqueta="Nivel de actividad (expediente)"
                  soloLectura
                  value={previa?.nivelActividadDescripcion ?? ''}
                  placeholder="Sin nivel registrado"
                  readOnly
                />
                <Input
                  etiqueta="Factor de actividad"
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  ayuda="Sugerido por el nivel; puede ajustarse."
                  error={errors.factorActividad?.message}
                  {...register('factorActividad')}
                />
              </div>
              {previa && previa.nivelActividad === null && (
                <Alert variante="aviso" className="mb-3">
                  El expediente no tiene nivel de actividad; revisa el factor.
                </Alert>
              )}
              <div className="mb-5 flex items-end justify-between border-b border-tabla-linea pb-3">
                <span className="text-texto-suave">
                  {previa
                    ? `GET = ${formatearDecimal(previa.geb)} × ${previa.factorActividad}`
                    : 'GET'}
                </span>
                <b className="text-[26px]">
                  {previa ? `${formatearDecimal(previa.get)} kcal` : '—'}
                </b>
              </div>
            </>
          )}
          <h3 className="mb-2.5 text-[16px] font-bold">Objetivo energético y macronutrientes</h3>
          <Input
            etiqueta="Energía del plan (kcal/día)"
            type="number"
            inputMode="decimal"
            ayuda={describirDiferencia(previa?.diferenciaKcal)}
            error={errors.kcalObjetivo?.message}
            {...register('kcalObjetivo')}
          />
          <table className="mb-2 w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="bg-tabla-encabezado text-left text-[12px] uppercase tracking-[.04em] text-texto-suave">
                <th className="px-3 py-2.5">Macronutriente</th>
                <th className="px-3 py-2.5">%</th>
                <th className="px-3 py-2.5">Gramos</th>
                <th className="px-3 py-2.5">kcal</th>
                <th className="px-3 py-2.5">Rango (AMDR)</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ clave, pct, campo }) => {
                const rango = RANGOS_AMDR[clave];
                const completo = pct !== null && pct !== '' && valores.kcalObjetivo;
                const fuera = pct !== null && pct !== '' && estaFueraDeRango(clave, Number(pct));
                return (
                  <tr key={clave} className="border-b border-tabla-linea">
                    <td className="px-3 py-2.5">{rango.etiqueta}</td>
                    <td className="px-3 py-2.5">
                      {campo ? (
                        <input
                          type="number"
                          aria-label={`Porcentaje de ${rango.etiqueta.toLowerCase()}`}
                          aria-invalid={errors[campo] ? 'true' : 'false'}
                          className="h-[34px] w-[64px] rounded-[7px] border border-borde-input text-center font-semibold"
                          {...register(campo)}
                        />
                      ) : (
                        <output
                          aria-label="Porcentaje de hidratos de carbono"
                          className="inline-grid h-[34px] w-[64px] place-items-center rounded-[7px] border border-borde-input bg-tabla-encabezado font-semibold"
                        >
                          {pct === null ? '—' : formatearDecimal(pct, 0)}
                        </output>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      {completo && pct > 0
                        ? `${formatearDecimal(gramos(valores.kcalObjetivo, pct, KCAL_POR_G[clave]))} g`
                        : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      {completo && pct > 0
                        ? formatearDecimal((Number(valores.kcalObjetivo) * Number(pct)) / 100, 0)
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-texto-suave">
                      {rango.minimo}–{rango.maximo} %{' '}
                      {fuera && <Badge variante="aviso">Fuera de rango</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(errors.proteinaPct || errors.lipidosPct || sumaInvalida) && (
            <p role="alert" className="mb-2 text-[12.5px] text-peligro">
              {errors.lipidosPct?.message ??
                errors.proteinaPct?.message ??
                'Proteínas y lípidos deben sumar menos de 100 %'}
            </p>
          )}
          <p className="mb-4 text-[12.5px] text-texto-suave">
            Los hidratos se calculan como 100 − proteínas − lípidos.
          </p>
          {guardar.isError && <Alert className="mb-3">{guardar.error.message}</Alert>}
          <div className="flex justify-end">
            {editable ? (
              <Button
                type="submit"
                form={ID_FORMULARIO}
                cargando={guardar.isPending}
                disabled={!editable}
              >
                Guardar y continuar <ArrowRight size={16} aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </Card>
      </fieldset>
      {!editable && (
        <div className="mt-3.5 flex justify-end">
          <Button onClick={() => onGuardado(plan)}>
            Continuar <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      )}
    </form>
  );
}
