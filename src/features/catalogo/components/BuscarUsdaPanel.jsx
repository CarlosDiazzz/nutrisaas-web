import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import Paginacion from '../../../shared/components/ui/Paginacion';
import { useBuscarExterno } from '../hooks/useAlimentosExternos';

import ResultadosExternos from './ResultadosExternos';

const FUENTE = 'USDA_FDC';
const TAMANO_PAGINA = 20;
const LARGO_MINIMO = 2;

/**
 * Búsqueda en USDA FoodData Central. Solo consulta al pulsar el botón (o Enter), nunca al escribir,
 * para no gastar el límite de peticiones.
 * @param {object} props
 * @param {(alimento: object) => void} props.onElegir
 */
export default function BuscarUsdaPanel({ onElegir }) {
  const [texto, setTexto] = useState('');
  const [consulta, setConsulta] = useState('');
  const busqueda = useBuscarExterno();
  const puedeBuscar = texto.trim().length >= LARGO_MINIMO;

  const buscar = (pagina = 0) => {
    const q = pagina === 0 ? texto.trim() : consulta;
    setConsulta(q);
    busqueda.mutate({ fuente: FUENTE, q, page: pagina });
  };
  const resultado = busqueda.data;

  return (
    <div>
      <form
        className="flex items-end gap-2.5"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (puedeBuscar) buscar();
        }}
      >
        <div className="flex-1">
          <Input
            etiqueta="Nombre del alimento"
            ayuda="USDA está en inglés: prueba con «apple raw», «chicken breast»…"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="mb-[34px]"
          disabled={!puedeBuscar}
          cargando={busqueda.isPending}
        >
          Buscar en bases abiertas
        </Button>
      </form>
      {busqueda.isError && <Alert className="mb-3">{busqueda.error.message}</Alert>}
      {resultado && resultado.contenido.length === 0 && (
        <p className="py-4 text-center text-texto-suave">Sin resultados para «{consulta}»</p>
      )}
      {resultado && resultado.contenido.length > 0 && (
        <>
          <ResultadosExternos resultados={resultado.contenido} onElegir={onElegir} />
          {resultado.totalPaginas > 1 && (
            <Paginacion
              pagina={resultado.pagina + 1}
              tamano={TAMANO_PAGINA}
              total={resultado.totalElementos}
              nombrePlural="alimentos"
              cantidadEnPagina={resultado.contenido.length}
              onCambiar={(pagina) => buscar(pagina - 1)}
              conResumen={false}
              className="mt-3"
            />
          )}
          <p className="mt-2 text-[12.5px] text-texto-suave">{resultado.atribucion}</p>
        </>
      )}
    </div>
  );
}
