import { Search } from 'lucide-react';
import { useState } from 'react';

import Card from '../../../shared/components/ui/Card';
import Chip from '../../../shared/components/ui/Chip';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { useAlimentosParaMenu } from '../hooks/usePlanes';
import { etiquetaDeChip } from '../utils/menu';

import AlimentoArrastrable from './AlimentoArrastrable';

const RETRASO_BUSQUEDA_MS = 300;

/**
 * Panel izquierdo del menú: buscador, chips por grupo y alimentos arrastrables con desplazamiento propio.
 * @param {object} props
 * @param {object[]} props.grupos
 * @param {{codigo: string, nombre: string}[]} props.tiempos
 * @param {boolean} props.soloLectura
 * @param {(alimento: object, codigoTiempo: string) => void} props.onAgregar
 */
export default function PanelAlimentos({ grupos, tiempos, soloLectura, onAgregar }) {
  const [texto, setTexto] = useState('');
  const [grupoId, setGrupoId] = useState(null);
  const q = useDebounce(texto.trim(), RETRASO_BUSQUEDA_MS);
  const alimentos = useAlimentosParaMenu({ q, grupoId: grupoId ?? undefined });

  return (
    <Card titulo="Alimentos" className="self-start">
      <label className="relative mb-2.5 block">
        <span className="sr-only">Buscar alimento</span>
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto-placeholder"
        />
        <input
          type="search"
          placeholder="Buscar alimento"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          className="h-[38px] w-full rounded-[9px] border border-borde-input bg-superficie pl-9 pr-3 text-[14px] outline-none focus:border-primario focus:ring-2 focus:ring-primario/25"
        />
      </label>
      <div className="mb-2">
        <Chip activo={grupoId === null} onClick={() => setGrupoId(null)}>
          Todos
        </Chip>
        {grupos.map((grupo) => (
          <Chip key={grupo.id} activo={grupoId === grupo.id} onClick={() => setGrupoId(grupo.id)}>
            {etiquetaDeChip(grupo.nombre)}
          </Chip>
        ))}
      </div>
      <div className="max-h-[470px] overflow-y-auto pr-1" aria-label="Lista de alimentos">
        {alimentos.isPending ? (
          <Esqueleto filas={4} />
        ) : alimentos.data.contenido.length === 0 ? (
          <p className="py-4 text-center text-texto-suave">
            No se encontraron alimentos con ese nombre
          </p>
        ) : (
          alimentos.data.contenido.map((alimento) => (
            <AlimentoArrastrable
              key={alimento.id}
              alimento={alimento}
              tiempos={tiempos}
              soloLectura={soloLectura}
              onAgregar={(codigo) => onAgregar(alimento, codigo)}
            />
          ))
        )}
      </div>
      {!soloLectura && (
        <p className="mt-2 text-[12.5px] text-texto-suave">
          Arrastra un alimento a un tiempo de comida.
        </p>
      )}
    </Card>
  );
}
