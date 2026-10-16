const FRACCIONES = [
  { valor: 1 / 4, texto: '¼' },
  { valor: 1 / 3, texto: '⅓' },
  { valor: 1 / 2, texto: '½' },
  { valor: 2 / 3, texto: '⅔' },
  { valor: 3 / 4, texto: '¾' },
];
const TOLERANCIA_FRACCION = 0.02;
const GRUPO_ORIGEN_ANIMAL = 'Alimentos de origen animal';

const UNIDADES_ABREVIADAS = { gramo: 'g', mililitro: 'ml' };

/** 0.5 → "½", 0.33 → "⅓", 1.5 → "1 ½", 2 → "2". */
export function formatearCantidad(cantidad) {
  const numero = Number(cantidad);
  const entero = Math.floor(numero + TOLERANCIA_FRACCION);
  const resto = numero - entero;
  const fraccion = FRACCIONES.find(({ valor }) => Math.abs(valor - resto) <= TOLERANCIA_FRACCION);
  if (fraccion) return entero > 0 ? `${entero} ${fraccion.texto}` : fraccion.texto;
  return String(Number(numero.toFixed(2)));
}

/** "½ pieza", "2 tazas", "30 g". Plural cuando es más de una unidad (las unidades terminan en vocal). */
export function formatearPorcion(cantidad, unidad) {
  const texto = formatearCantidad(cantidad);
  const abreviada = UNIDADES_ABREVIADAS[unidad.nombre];
  if (abreviada) return `${texto} ${abreviada}`;
  return `${texto} ${Number(cantidad) > 1 ? `${unidad.nombre}s` : unidad.nombre}`;
}

/** Los chips usan "Origen animal" en lugar del nombre completo del grupo. */
export const etiquetaDeGrupo = (nombre) =>
  nombre === GRUPO_ORIGEN_ANIMAL ? 'Origen animal' : nombre;

/** Los subgrupos de origen animal se abrevian como "AOA muy bajo aporte de grasa". */
export function etiquetaDeSubgrupo(nombreSubgrupo, nombreGrupo) {
  if (nombreGrupo !== GRUPO_ORIGEN_ANIMAL) return nombreSubgrupo;
  return `AOA ${nombreSubgrupo.charAt(0).toLowerCase()}${nombreSubgrupo.slice(1)}`;
}

/** 70.0 → "70"; 1.5 → "1.5". */
export const formatearNumero = (valor) => String(Number(Number(valor).toFixed(1)));

/** "70 / 2 / 0 / 15": kcal / P / L / HC por equivalente. */
export function formatearAporte(subgrupo) {
  return [subgrupo.energiaKcal, subgrupo.proteinaG, subgrupo.lipidosG, subgrupo.hidratosG]
    .map(formatearNumero)
    .join(' / ');
}
