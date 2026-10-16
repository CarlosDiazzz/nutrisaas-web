import { Search } from 'lucide-react';

import Chip from '../../../shared/components/ui/Chip';
import { etiquetaDeGrupo, etiquetaDeSubgrupo } from '../utils/formato';

/**
 * Buscador, selector de subgrupo y chips por grupo (presentacional).
 * @param {object} props
 * @param {string} props.texto Texto del buscador.
 * @param {(texto: string) => void} props.onCambiarTexto
 * @param {object[]} props.grupos Grupos con sus subgrupos.
 * @param {number|null} props.grupoId Grupo activo; null = todos.
 * @param {(id: number|null) => void} props.onCambiarGrupo
 * @param {number|null} props.subgrupoId Subgrupo activo; null = todos.
 * @param {(id: number|null) => void} props.onCambiarSubgrupo
 */
export default function FiltrosAlimentos({
  texto,
  onCambiarTexto,
  grupos,
  grupoId,
  onCambiarGrupo,
  subgrupoId,
  onCambiarSubgrupo,
}) {
  const gruposVisibles = grupoId ? grupos.filter((grupo) => grupo.id === grupoId) : grupos;

  return (
    <div className="mb-3">
      <div className="mb-3 flex gap-3">
        <div className="flex h-[40px] flex-1 items-center gap-2 rounded-[9px] border border-borde-input bg-superficie px-3 text-texto-placeholder">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(evento) => onCambiarTexto(evento.target.value)}
            placeholder="Buscar alimento"
            aria-label="Buscar alimento"
            className="w-full bg-transparent text-[14px] text-texto outline-none placeholder:text-texto-placeholder"
          />
        </div>
        <label className="flex h-[38px] items-center rounded-[9px] border border-borde bg-superficie px-3 text-[14px] font-semibold">
          <span className="sr-only">Subgrupo</span>
          <select
            aria-label="Subgrupo"
            value={subgrupoId ?? ''}
            onChange={(evento) =>
              onCambiarSubgrupo(evento.target.value ? Number(evento.target.value) : null)
            }
            className="w-[142px] cursor-pointer truncate bg-transparent font-semibold outline-none"
          >
            <option value="">Subgrupo: todos</option>
            {gruposVisibles.map((grupo) => (
              <optgroup key={grupo.id} label={etiquetaDeGrupo(grupo.nombre)}>
                {grupo.subgrupos.map((subgrupo) => (
                  <option key={subgrupo.id} value={subgrupo.id}>
                    {etiquetaDeSubgrupo(subgrupo.nombre, grupo.nombre)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <div>
        <Chip activo={grupoId === null} onClick={() => onCambiarGrupo(null)}>
          Todos
        </Chip>
        {grupos.map((grupo) => (
          <Chip
            key={grupo.id}
            activo={grupoId === grupo.id}
            onClick={() => onCambiarGrupo(grupo.id)}
          >
            {etiquetaDeGrupo(grupo.nombre)}
          </Chip>
        ))}
      </div>
    </div>
  );
}
