import { useState } from 'react';
import { Plus } from 'lucide-react';

import Alert from '../../../shared/components/ui/Alert';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import ConfirmDialog from '../../../shared/components/ui/ConfirmDialog';
import Paginacion from '../../../shared/components/ui/Paginacion';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import AgregarAlimentoModal from '../components/AgregarAlimentoModal';
import AlimentosTabla from '../components/AlimentosTabla';
import FiltrosAlimentos from '../components/FiltrosAlimentos';
import { useEliminarAlimento } from '../hooks/useAlimentosExternos';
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
  const [modal, setModal] = useState(null); // { alimento? } cuando está abierto
  const [porDesactivar, setPorDesactivar] = useState(null);
  const eliminar = useEliminarAlimento();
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

  const desactivar = () =>
    eliminar.mutate(porDesactivar.id, { onSettled: () => setPorDesactivar(null) });

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <BotonEscritura icono={Plus} onClick={() => setModal({})}>
          Agregar alimento
        </BotonEscritura>
      </div>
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
      {eliminar.isError && <Alert className="mb-3">{eliminar.error.message}</Alert>}
      <Card className="!p-0">
        <div className="overflow-x-auto">
          <AlimentosTabla
            alimentos={alimentos.data?.contenido ?? []}
            cargando={alimentos.isPending}
            onEditar={(alimento) => setModal({ alimento })}
            onDesactivar={setPorDesactivar}
          />
        </div>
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
      {modal && (
        <AgregarAlimentoModal alimentoAEditar={modal.alimento} onCerrar={() => setModal(null)} />
      )}
      {porDesactivar && (
        <ConfirmDialog
          titulo="Desactivar alimento"
          mensaje={`«${porDesactivar.nombre}» dejará de aparecer en las búsquedas. Si algún menú ya lo usa, se conserva ahí.`}
          textoConfirmar="Desactivar"
          cargando={eliminar.isPending}
          onConfirmar={desactivar}
          onCancelar={() => setPorDesactivar(null)}
        />
      )}
    </div>
  );
}
