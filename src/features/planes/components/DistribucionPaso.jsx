import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import BarraProgreso from '../../../shared/components/ui/BarraProgreso';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import CeldaNumerica from '../../../shared/components/ui/CeldaNumerica';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { formatearDecimal, formatearSinCeros } from '../../../shared/utils/numeros';
import {
  useDistribucion,
  useGruposSmae,
  useGuardarDistribucion,
  useTiemposComida,
} from '../hooks/usePlanes';
import { etiquetaDeSubgrupo } from '../utils/subgrupos';
import { mensajeSoloLectura } from '../utils/plan';
import {
  aCeldas,
  aValores,
  calcularDistribucion,
  clave,
  hayValoresInvalidos,
} from '../utils/distribucion';

const ETIQUETAS_ADECUACION = [
  { campo: 'energia', etiqueta: 'Energía', unidad: 'kcal' },
  { campo: 'proteina', etiqueta: 'Proteínas', unidad: 'g' },
  { campo: 'lipidos', etiqueta: 'Lípidos', unidad: 'g' },
  { campo: 'hidratos', etiqueta: 'Hidratos de carbono', unidad: 'g' },
];

/**
 * Paso 2 del editor: cuadrícula de equivalentes por subgrupo y tiempo de comida, con totales y adecuación en vivo.
 * @param {object} props
 * @param {object} props.plan
 * @param {() => void} props.onAtras
 * @param {() => void} props.onContinuar
 */
export default function DistribucionPaso({ plan, onAtras, onContinuar }) {
  const distribucion = useDistribucion(plan.id);
  const grupos = useGruposSmae();
  const tiempos = useTiemposComida();
  const guardar = useGuardarDistribucion(plan.id);
  const [editados, setEditados] = useState(null);
  const [soloUsados, setSoloUsados] = useState(false);
  const editable = plan.editable;

  const subgrupos = useMemo(
    () => (grupos.data ?? []).flatMap((grupo) => grupo.subgrupos),
    [grupos.data],
  );
  const valores = useMemo(
    () => editados ?? (distribucion.data ? aValores(distribucion.data.celdas) : {}),
    [editados, distribucion.data],
  );
  const resultado = useMemo(
    () => calcularDistribucion(valores, subgrupos, plan),
    [valores, subgrupos, plan],
  );
  const invalidos = hayValoresInvalidos(valores);
  // Posición de cada subgrupo visible en la cuadrícula: las flechas del teclado se mueven por ella.
  const indiceDeFila = useMemo(() => {
    const visibles = (grupos.data ?? [])
      .flatMap((grupo) => grupo.subgrupos)
      .filter((subgrupo) => !soloUsados || resultado.porSubgrupo[subgrupo.id].equivalentes > 0);
    return Object.fromEntries(visibles.map((subgrupo, indice) => [subgrupo.id, indice]));
  }, [grupos.data, soloUsados, resultado]);

  if (distribucion.isPending || grupos.isPending || tiempos.isPending) {
    return (
      <Card>
        <Esqueleto filas={6} />
      </Card>
    );
  }
  const error = distribucion.error ?? grupos.error ?? tiempos.error;
  if (error) return <Alert>{error.message}</Alert>;

  const cambiar = (llave, texto) => setEditados({ ...valores, [llave]: texto });
  const guardarYIr = (destino) => {
    if (!editable || editados === null) return destino();
    return guardar.mutate(aCeldas(valores), {
      onSuccess: () => {
        setEditados(null);
        destino();
      },
    });
  };

  const filasVisibles = (grupo) =>
    grupo.subgrupos.filter(
      (subgrupo) => !soloUsados || resultado.porSubgrupo[subgrupo.id].equivalentes > 0,
    );
  const fueraDeRango = ETIQUETAS_ADECUACION.filter(
    ({ campo }) => !resultado.adecuacion[campo].adecuada,
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4 max-[1100px]:grid-cols-1">
      <Card className="overflow-x-auto !p-0">
        <div className="flex items-center justify-between px-4 pt-3">
          <h3 className="text-[16px] font-bold">Subgrupo (equivalentes)</h3>
          <div className="[&>div]:mb-0">
            <Checkbox
              etiqueta="Mostrar solo los usados"
              checked={soloUsados}
              onChange={(evento) => setSoloUsados(evento.target.checked)}
            />
          </div>
        </div>
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="text-left text-[12px] uppercase tracking-[.04em] text-texto-suave">
              <th scope="col" className="min-w-[150px] px-3 py-2.5">
                Subgrupo
              </th>
              {tiempos.data.map((tiempo) => (
                <th key={tiempo.codigo} scope="col" className="px-1.5 py-2.5 text-center">
                  {tiempo.nombre}
                </th>
              ))}
              <th scope="col" className="px-3 py-2.5">
                Total
              </th>
              <th scope="col" className="pl-3 pr-5 py-2.5">
                kcal
              </th>
            </tr>
          </thead>
          <tbody>
            {grupos.data.map((grupo) => {
              const visibles = filasVisibles(grupo);
              if (visibles.length === 0) return null;
              return (
                <Fragment key={grupo.id}>
                  {!soloUsados && (
                    <tr>
                      <th
                        scope="rowgroup"
                        colSpan={tiempos.data.length + 3}
                        className="bg-tabla-encabezado px-3 py-1.5 text-left text-[12px] font-semibold uppercase tracking-[.04em] text-texto-suave"
                      >
                        {grupo.nombre}
                      </th>
                    </tr>
                  )}
                  {visibles.map((subgrupo) => {
                    const total = resultado.porSubgrupo[subgrupo.id];
                    return (
                      <tr key={subgrupo.id} className="border-b border-tabla-linea">
                        <th scope="row" className="px-3 py-1.5 text-left font-normal">
                          {etiquetaDeSubgrupo(subgrupo.nombre, grupo.nombre)}
                        </th>
                        {tiempos.data.map((tiempo, columna) => (
                          <td key={tiempo.codigo} className="px-1.5 py-1.5 text-center">
                            <CeldaNumerica
                              etiqueta={`${etiquetaDeSubgrupo(subgrupo.nombre, grupo.nombre)}, ${tiempo.nombre}`}
                              valor={valores[clave(tiempo.codigo, subgrupo.id)] ?? 0}
                              onCambiar={(texto) =>
                                cambiar(clave(tiempo.codigo, subgrupo.id), texto)
                              }
                              fila={indiceDeFila[subgrupo.id]}
                              columna={columna}
                              soloLectura={!editable}
                            />
                          </td>
                        ))}
                        <td className="px-3 font-bold">{formatearSinCeros(total.equivalentes)}</td>
                        <td className="pl-3 pr-5">{formatearSinCeros(total.kcal)}</td>
                      </tr>
                    );
                  })}
                </Fragment>
              );
            })}
            <tr className="font-bold">
              <th scope="row" className="px-3 py-3 text-left">
                Energía por tiempo (kcal)
              </th>
              {tiempos.data.map((tiempo) => (
                <td key={tiempo.codigo} className="px-1.5 py-3 text-center">
                  {formatearSinCeros(resultado.porTiempo[tiempo.codigo] ?? 0)}
                </td>
              ))}
              <td />
              <td className="pl-3 pr-5">{formatearSinCeros(resultado.total.energiaKcal)}</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card titulo="Adecuación del plan">
        {ETIQUETAS_ADECUACION.map(({ campo, etiqueta, unidad }) => {
          const a = resultado.adecuacion[campo];
          return (
            <div key={campo} className="mb-3.5">
              <div className="mb-1.5 flex justify-between gap-2 text-[13.5px]">
                <b>{etiqueta}</b>
                <span>
                  {formatearSinCeros(a.real)} / {formatearSinCeros(a.objetivo)} {unidad} ·{' '}
                  <b>{formatearDecimal(a.porcentaje)} %</b>
                </span>
              </div>
              <BarraProgreso
                porcentaje={a.porcentaje}
                adecuada={a.adecuada}
                etiqueta={`Adecuación de ${etiqueta}`}
              />
            </div>
          );
        })}
        <p className="mb-3 text-[12.5px] text-texto-suave">Verde: entre 90 y 110 % del objetivo.</p>
        {resultado.total.energiaKcal === 0 ? (
          <Alert variante="aviso">Captura equivalentes para ver la adecuación del plan.</Alert>
        ) : fueraDeRango.length === 0 ? (
          <Alert variante="exito">La distribución cumple el objetivo energético.</Alert>
        ) : (
          <Alert variante="aviso">
            Fuera del 90–110 %: {fueraDeRango.map(({ etiqueta }) => etiqueta).join(', ')}.
          </Alert>
        )}
        {invalidos && (
          <Alert className="mt-3">Los equivalentes deben ser múltiplos de 0.5, entre 0 y 20.</Alert>
        )}
        {guardar.isError && <Alert className="mt-3">{guardar.error.message}</Alert>}
        {!editable && (
          <Alert variante="aviso" className="mt-3">
            {mensajeSoloLectura(plan)}
          </Alert>
        )}
        <div className="mt-4 flex justify-between gap-2.5">
          <Button
            variante="secundario"
            icono={ArrowLeft}
            onClick={() => guardarYIr(onAtras)}
            disabled={invalidos}
          >
            Atrás
          </Button>
          <Button
            cargando={guardar.isPending}
            disabled={invalidos}
            onClick={() => guardarYIr(onContinuar)}
          >
            Continuar <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
