import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import Paginacion from '../../../shared/components/ui/Paginacion';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { SITUACIONES } from '../../../shared/suscripcion/situaciones';
import TablaConsultorios from '../components/TablaConsultorios';
import { useConsultorios, usePlanes } from '../hooks/useAdmin';

const RETRASO_BUSQUEDA_MS = 300;
const TAMANO_PAGINA = 10;

const CLASES_FILTRO =
  'h-[38px] cursor-pointer rounded-[9px] border border-borde bg-superficie px-3 text-[14px] font-semibold';

/**
 * Lista de consultorios. La búsqueda, los filtros y la página viven en la dirección (`?q=&situacion=&plan=&pagina=`):
 * se pueden compartir y sobreviven a recargar. La búsqueda espera 300 ms después de la última tecla.
 */
export default function ConsultoriosPage() {
  const [parametros, setParametros] = useSearchParams();
  const q = parametros.get('q') ?? '';
  const situacion = parametros.get('situacion') ?? '';
  const plan = parametros.get('plan') ?? '';
  const atencion = parametros.get('atencion') === '1';
  const pagina = Math.max(1, Number(parametros.get('pagina')) || 1);

  const [texto, setTexto] = useState(q);
  const textoConRetraso = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);

  // La dirección manda: si cambia desde fuera (atrás, enlaces), el cuadro de búsqueda la sigue.
  const [busquedaPrevia, setBusquedaPrevia] = useState(q);
  if (busquedaPrevia !== q) {
    setBusquedaPrevia(q);
    setTexto(q);
  }

  const cambiar = (cambios) =>
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales);
        Object.entries({ pagina: 1, ...cambios }).forEach(([clave, valor]) => {
          if (
            valor === '' ||
            valor === undefined ||
            valor === null ||
            (clave === 'pagina' && valor === 1)
          )
            nuevos.delete(clave);
          else nuevos.set(clave, String(valor));
        });
        return nuevos;
      },
      { replace: true },
    );

  // Al dejar de escribir, la búsqueda pasa a la dirección y la tabla se reinicia en la primera página.
  useEffect(() => {
    if (textoConRetraso !== q) cambiar({ q: textoConRetraso });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoConRetraso]);

  const planes = usePlanes();
  const consultorios = useConsultorios({
    q,
    situacion,
    planId: plan,
    atencion,
    page: pagina - 1,
    size: TAMANO_PAGINA,
  });
  const datos = consultorios.data;

  return (
    <div>
      <div className="mb-4 flex gap-3">
        <div className="flex h-[40px] flex-1 items-center gap-2 rounded-[9px] border border-borde-input bg-superficie px-3 text-texto-placeholder">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="Buscar consultorio o responsable"
            aria-label="Buscar consultorio o responsable"
            className="w-full bg-transparent text-[14px] text-texto outline-none placeholder:text-texto-placeholder"
          />
        </div>
        <select
          aria-label="Filtrar por situación"
          value={situacion}
          onChange={(evento) => cambiar({ situacion: evento.target.value })}
          className={CLASES_FILTRO}
        >
          <option value="">Situación: todas</option>
          {Object.entries(SITUACIONES).map(([valor, { etiqueta }]) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por plan"
          value={plan}
          onChange={(evento) => cambiar({ plan: evento.target.value })}
          className={CLASES_FILTRO}
        >
          <option value="">Plan: todos</option>
          {(planes.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </select>
      </div>

      {atencion && (
        <p className="mb-3 flex items-center gap-2 text-[13.5px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-aviso-fondo px-3 py-1 font-semibold text-aviso-texto">
            Solo los que requieren atención
            <button
              type="button"
              aria-label="Quitar el filtro de atención"
              onClick={() => cambiar({ atencion: '' })}
              className="cursor-pointer"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        </p>
      )}

      {consultorios.isError && <Alert className="mb-4">{consultorios.error.message}</Alert>}
      <Card className="!p-0">
        <TablaConsultorios
          filas={datos?.contenido ?? []}
          conConteos
          cargando={consultorios.isPending}
          textoVacio="No hay consultorios con esos filtros."
        />
        {datos && datos.totalElementos > 0 && (
          <div className="px-5 pb-3">
            <Paginacion
              pagina={pagina}
              tamano={TAMANO_PAGINA}
              total={datos.totalElementos}
              cantidadEnPagina={datos.contenido.length}
              nombrePlural="consultorios"
              onCambiar={(nueva) => cambiar({ pagina: nueva })}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
