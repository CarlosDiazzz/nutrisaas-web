import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import Paginacion from '../../../shared/components/ui/Paginacion';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import AlimentosTabla from '../components/AlimentosTabla';
import FiltrosAlimentos from '../components/FiltrosAlimentos';
import { useAlimentos, useGrupos } from '../hooks/useCatalogo';

const RETRASO_BUSQUEDA_MS = 300;
const TAMANO_PAGINA = 20;
const NOTA_FUENTE =
  'Valores promedio por equivalente del subgrupo · SMAE, 4.ª ed. · Datos de desarrollo: verificar contra el SMAE impreso.';

export default function AlimentosPage() {
  const [texto, setTexto] = useState('');
  const [grupoId, setGrupoId] = useState(null);
  const [subgrupoId, setSubgrupoId] = useState(null);
  const [pagina, setPagina] = useState(1);
  const q = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);
  const grupos = useGrupos();
  const alimentos = useAlimentos({
    q,
    grupoId: grupoId ?? undefined,
    subgrupoId: subgrupoId ?? undefined,
    page: pagina - 1,
    size: TAMANO_PAGINA,
  });

  // Cualquier cambio de filtro vuelve a la primera página; cambiar de grupo limpia el subgrupo.
  const cambiarTexto = (nuevo) => {
    setTexto(nuevo);
    setPagina(1);
  };
  const cambiarGrupo = (nuevo) => {
    setGrupoId(nuevo);
    setSubgrupoId(null);
    setPagina(1);
  };
  const cambiarSubgrupo = (nuevo) => {
    setSubgrupoId(nuevo);
    setPagina(1);
  };

  return (
    <div>
      <FiltrosAlimentos
        texto={texto}
        onCambiarTexto={cambiarTexto}
        grupos={grupos.data ?? []}
        grupoId={grupoId}
        onCambiarGrupo={cambiarGrupo}
        subgrupoId={subgrupoId}
        onCambiarSubgrupo={cambiarSubgrupo}
      />
      {(alimentos.isError || grupos.isError) && (
        <Alert className="mb-3">{(alimentos.error ?? grupos.error).message}</Alert>
      )}
      <Card className="!p-0">
        <AlimentosTabla
          alimentos={alimentos.data?.contenido ?? []}
          cargando={alimentos.isPending}
        />
        <div className="flex items-start justify-between gap-4 px-4 py-3 text-texto-suave">
          <span>{NOTA_FUENTE}</span>
          {alimentos.data && alimentos.data.totalElementos > TAMANO_PAGINA && (
            <Paginacion
              pagina={pagina}
              tamano={TAMANO_PAGINA}
              total={alimentos.data.totalElementos}
              nombrePlural="alimentos"
              cantidadEnPagina={alimentos.data.contenido.length}
              onCambiar={setPagina}
              conResumen={false}
              className="shrink-0"
            />
          )}
        </div>
      </Card>
    </div>
  );
}
