const GRUPO_ORIGEN_ANIMAL = 'Alimentos de origen animal';

/** Los subgrupos de origen animal se abrevian como "AOA muy bajo aporte de grasa" (igual que en el catálogo). */
export function etiquetaDeSubgrupo(nombreSubgrupo, nombreGrupo) {
  if (nombreGrupo !== GRUPO_ORIGEN_ANIMAL) return nombreSubgrupo;
  return `AOA ${nombreSubgrupo.charAt(0).toLowerCase()}${nombreSubgrupo.slice(1)}`;
}
