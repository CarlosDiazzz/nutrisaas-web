import { useState } from 'react';

import Button from '../../../shared/components/ui/Button';
import Modal from '../../../shared/components/ui/Modal';
import Tabs from '../../../shared/components/ui/Tabs';
import { useGuardarAlimento } from '../hooks/useAlimentosExternos';
import { useGrupos, useUnidades } from '../hooks/useCatalogo';
import { CAPTURA_MANUAL } from '../utils/alimentoExterno';

import BuscarUsdaPanel from './BuscarUsdaPanel';
import CodigoBarrasPanel from './CodigoBarrasPanel';
import ConfirmarAlimentoForm from './ConfirmarAlimentoForm';

const ANCHO_MODAL = 640;
const ID_FORMULARIO = 'formulario-alimento';
const PESTANAS = [
  { id: 'usda', etiqueta: 'Buscar en USDA' },
  { id: 'codigo', etiqueta: 'Código de barras (OFF)' },
  { id: 'manual', etiqueta: 'Captura manual' },
];

const aOrigen = (alimento) => ({
  fuente: alimento.fuente,
  fuenteId: alimento.fuenteId,
  nombre: alimento.nombre,
  marca: null,
  energiaKcal100g: alimento.energiaKcal100g,
  proteinaG100g: alimento.proteinaG100g,
  lipidosG100g: alimento.lipidosG100g,
  hidratosG100g: alimento.hidratosG100g,
});

/**
 * Agrega un alimento al catálogo del consultorio (importar de USDA / Open Food Facts o capturarlo) o
 * edita uno propio. Paso 1: elegir; paso 2: confirmar nombre, subgrupo y porción.
 * @param {object} props
 * @param {object} [props.alimentoAEditar] Alimento del consultorio; salta directo a la confirmación.
 * @param {() => void} props.onCerrar
 */
export default function AgregarAlimentoModal({ alimentoAEditar, onCerrar }) {
  const [pestana, setPestana] = useState('usda');
  const [elegido, setElegido] = useState(alimentoAEditar ? aOrigen(alimentoAEditar) : null);
  const grupos = useGrupos();
  const unidades = useUnidades();
  const guardar = useGuardarAlimento(alimentoAEditar?.id);
  const editando = Boolean(alimentoAEditar);

  const elegir = (alimento) => {
    guardar.reset();
    setElegido(alimento);
  };
  const volver = () => {
    guardar.reset();
    setElegido(null);
  };

  const enConfirmacion = elegido !== null;
  const listo = grupos.isSuccess && unidades.isSuccess;

  return (
    <Modal
      titulo={editando ? 'Editar alimento' : 'Agregar alimento'}
      subtitulo={
        enConfirmacion
          ? 'Confirma el nombre, el subgrupo y los gramos de un equivalente.'
          : 'Importa de una base abierta o captúralo tú. Se guarda una copia en tu consultorio.'
      }
      ancho={ANCHO_MODAL}
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={enConfirmacion && !editando ? volver : onCerrar}>
            {enConfirmacion && !editando ? 'Atrás' : 'Cancelar'}
          </Button>
          {enConfirmacion && (
            <Button
              type="submit"
              form={ID_FORMULARIO}
              cargando={guardar.isPending}
              disabled={!listo}
            >
              {editando ? 'Guardar cambios' : 'Guardar alimento'}
            </Button>
          )}
        </>
      }
    >
      {enConfirmacion && listo && (
        <ConfirmarAlimentoForm
          idFormulario={ID_FORMULARIO}
          origen={elegido}
          alimentoExistente={alimentoAEditar}
          grupos={grupos.data}
          unidades={unidades.data}
          errorServidor={guardar.error?.message}
          onGuardar={(solicitud) => guardar.mutate(solicitud, { onSuccess: onCerrar })}
        />
      )}
      {!enConfirmacion && (
        <>
          <Tabs pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} />
          {pestana === 'usda' && <BuscarUsdaPanel onElegir={elegir} />}
          {pestana === 'codigo' && <CodigoBarrasPanel onElegir={elegir} />}
          {pestana === 'manual' && (
            <div className="py-2">
              <p className="mb-4 text-texto-suave">
                Para un alimento que no está en las bases abiertas (platillos regionales, recetas).
                Capturas el nombre, el subgrupo y los gramos de un equivalente.
              </p>
              <Button onClick={() => elegir(CAPTURA_MANUAL)}>Capturar alimento</Button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
