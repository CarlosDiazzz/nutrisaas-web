import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ArrowLeft, ArrowRight, Copy } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import ElementoMenu from '../../../shared/components/ui/ElementoMenu';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import SelectorDia from '../../../shared/components/ui/SelectorDia';
import TarjetaAlimento from '../../../shared/components/ui/TarjetaAlimento';
import {
  useCopiarDia,
  useDistribucion,
  useGruposSmae,
  useGuardarMenu,
  useMenu,
  useTiemposComida,
} from '../hooks/usePlanes';
import {
  agregarAlimento,
  aElementos,
  aSolicitud,
  calcularContadores,
  cambiarEquivalentes,
  DIAS,
  distribuidosPorTiempo,
  etiquetaCorta,
  formatearPorcion,
  moverAlimento,
  quitarAlimento,
} from '../utils/menu';
import { mensajeSoloLectura } from '../utils/plan';

import CopiarDiaModal from './CopiarDiaModal';
import PanelAlimentos from './PanelAlimentos';
import TiempoDelMenu from './TiempoDelMenu';

const RETRASO_GUARDADO_MS = 800;
const DISTANCIA_MINIMA_PX = 5;

/**
 * Paso 3 del editor: arma el menú de cada día arrastrando alimentos del catálogo a los tiempos de comida.
 * Los cambios se aplican al instante (provisional) y se guardan 800 ms después del último; si el servidor falla,
 * se revierten. Los contadores y los avisos definitivos son los de la respuesta del servidor.
 * @param {object} props
 * @param {object} props.plan
 * @param {() => void} props.onAtras
 * @param {() => void} props.onContinuar
 */
export default function MenuPaso({ plan, onAtras, onContinuar }) {
  const menu = useMenu(plan.id);
  const distribucion = useDistribucion(plan.id);
  const grupos = useGruposSmae();
  const tiempos = useTiemposComida();
  const guardarMenu = useGuardarMenu(plan.id);
  const copiarDia = useCopiarDia(plan.id);
  const soloLectura = !plan.editable;

  const [dia, setDia] = useState(1);
  const [borrador, setBorrador] = useState(null);
  const [errorGuardado, setErrorGuardado] = useState(null);
  const [haGuardado, setHaGuardado] = useState(false);
  const [copiando, setCopiando] = useState(false);
  const [arrastrado, setArrastrado] = useState(null);
  const versionActual = useRef(0);

  const elementos = useMemo(() => borrador ?? aElementos(menu.data), [borrador, menu.data]);
  const distribuidos = useMemo(
    () => distribuidosPorTiempo(distribucion.data?.celdas),
    [distribucion.data],
  );
  const etiquetas = useMemo(() => {
    const mapa = {};
    for (const grupo of grupos.data ?? []) {
      for (const subgrupo of grupo.subgrupos)
        mapa[subgrupo.id] = etiquetaCorta(subgrupo.nombre, grupo.nombre);
    }
    return mapa;
  }, [grupos.data]);

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DISTANCIA_MINIMA_PX } }),
    useSensor(KeyboardSensor),
  );

  const cambiar = (nuevos) => {
    versionActual.current += 1;
    setErrorGuardado(null);
    setBorrador(nuevos);
  };

  // Guarda 800 ms después del último cambio; los cambios nuevos reinician la espera.
  const { mutate: guardar } = guardarMenu;
  useEffect(() => {
    if (borrador === null) return undefined;
    const version = versionActual.current;
    const temporizador = setTimeout(() => {
      guardar(aSolicitud(borrador), {
        onSuccess: () => {
          setHaGuardado(true);
          // Si hubo cambios mientras se guardaba, el borrador más nuevo se guardará después.
          if (versionActual.current === version) setBorrador(null);
        },
        onError: (error) => {
          // Revierte al último menú que el servidor aceptó.
          setBorrador(null);
          setErrorGuardado(error.message);
        },
      });
    }, RETRASO_GUARDADO_MS);
    return () => clearTimeout(temporizador);
  }, [borrador, guardar]);

  if (menu.isPending || distribucion.isPending || grupos.isPending || tiempos.isPending) {
    return (
      <Card>
        <Esqueleto filas={6} />
      </Card>
    );
  }
  const error = menu.error ?? distribucion.error ?? grupos.error ?? tiempos.error;
  if (error) return <Alert>{error.message}</Alert>;

  const diaActivo = DIAS.find((d) => d.numero === dia);
  const agregar = (alimento, codigoTiempo) =>
    cambiar(agregarAlimento(elementos, dia, codigoTiempo, alimento));

  const alSoltar = ({ active, over }) => {
    setArrastrado(null);
    if (!over || soloLectura) return;
    const destino = String(over.id).replace('zona-', '');
    if (active.data.current.tipo === 'catalogo') {
      agregar(active.data.current.alimento, destino);
    } else {
      const { elemento } = active.data.current;
      cambiar(moverAlimento(elementos, dia, elemento.tiempo, destino, elemento.alimentoId));
    }
  };

  const copiar = async (destinos) => {
    try {
      // Lo pendiente se guarda primero para que la copia parta del menú que se ve.
      if (borrador !== null) {
        await guardarMenu.mutateAsync(aSolicitud(borrador));
        setBorrador(null);
      }
      await copiarDia.mutateAsync({ origen: dia, destinos });
      setCopiando(false);
    } catch {
      // El error se muestra en el modal con `copiarDia.error` o en la alerta del guardado.
    }
  };

  const estado =
    borrador !== null || guardarMenu.isPending ? 'Guardando…' : haGuardado ? 'Guardado' : '';

  return (
    <DndContext
      sensors={sensores}
      onDragStart={({ active }) => setArrastrado(active.data.current)}
      onDragCancel={() => setArrastrado(null)}
      onDragEnd={alSoltar}
    >
      <div className="grid grid-cols-[290px_minmax(0,1fr)] items-start gap-4 max-[1000px]:grid-cols-1">
        <PanelAlimentos
          grupos={grupos.data}
          tiempos={tiempos.data}
          soloLectura={soloLectura}
          onAgregar={agregar}
        />
        <div>
          {soloLectura && (
            <Alert variante="aviso" className="mb-3">
              {mensajeSoloLectura(plan)}
            </Alert>
          )}
          {errorGuardado && (
            <Alert className="mb-3">
              No se pudo guardar el menú; se restauró la última versión guardada. {errorGuardado}
            </Alert>
          )}
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <SelectorDia dias={DIAS} activo={dia} onCambiar={setDia} />
            <span aria-live="polite" className="text-[12.5px] text-texto-suave">
              {estado}
            </span>
            <span className="ml-auto">
              {!soloLectura && (
                <Button variante="secundario" icono={Copy} onClick={() => setCopiando(true)}>
                  Copiar {diaActivo.nombre.toLowerCase()} a…
                </Button>
              )}
            </span>
          </div>
          {tiempos.data.map((tiempo) => (
            <TiempoDelMenu
              key={tiempo.codigo}
              tiempo={tiempo}
              soloLectura={soloLectura}
              elementos={elementos.filter((e) => e.dia === dia && e.tiempo === tiempo.codigo)}
              contadores={calcularContadores(
                elementos,
                dia,
                tiempo.codigo,
                distribuidos,
                etiquetas,
              )}
              onCambiarEquivalentes={(e, equivalentes) =>
                cambiar(
                  cambiarEquivalentes(elementos, dia, tiempo.codigo, e.alimentoId, equivalentes),
                )
              }
              onQuitar={(e) => cambiar(quitarAlimento(elementos, dia, tiempo.codigo, e.alimentoId))}
            />
          ))}
          <p className="mb-3 text-[12.5px] text-texto-suave">
            Aviso orientativo; revisa la etiqueta del alimento.
          </p>
          <div className="flex justify-between gap-2.5">
            <Button variante="secundario" icono={ArrowLeft} onClick={onAtras}>
              Atrás
            </Button>
            <Button onClick={onContinuar}>
              Continuar <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
      <DragOverlay>
        {arrastrado?.tipo === 'catalogo' && (
          <TarjetaAlimento
            nombre={arrastrado.alimento.nombre}
            detalle={formatearPorcion(
              arrastrado.alimento.cantidad,
              1,
              arrastrado.alimento.unidad.nombre,
            )}
          />
        )}
        {arrastrado?.tipo === 'menu' && (
          <ElementoMenu
            nombre={arrastrado.elemento.nombre}
            porcion={formatearPorcion(
              arrastrado.elemento.cantidadPorEquivalente,
              arrastrado.elemento.equivalentes,
              arrastrado.elemento.unidad,
            )}
            equivalentes={arrastrado.elemento.equivalentes}
            soloLectura
          />
        )}
      </DragOverlay>
      {copiando && (
        <CopiarDiaModal
          origen={diaActivo}
          onCopiar={copiar}
          onCerrar={() => {
            copiarDia.reset();
            setCopiando(false);
          }}
          cargando={copiarDia.isPending || guardarMenu.isPending}
          errorServidor={copiarDia.error?.message ?? guardarMenu.error?.message}
        />
      )}
    </DndContext>
  );
}
