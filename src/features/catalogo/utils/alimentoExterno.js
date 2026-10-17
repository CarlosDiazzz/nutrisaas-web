const NUTRIENTES = ['energiaKcal100g', 'proteinaG100g', 'lipidosG100g', 'hidratosG100g'];

const textoONulo = (valor) => (valor === '' ? null : Number(valor));
const comoTexto = (valor) => (valor == null ? '' : String(valor));

/** Etiqueta corta, variante de insignia y texto de atribución de cada origen. */
export const FUENTES = {
  SMAE: { etiqueta: 'SMAE', variante: 'neutro', atribucion: 'SMAE, 4.ª ed.' },
  USDA_FDC: {
    etiqueta: 'USDA',
    variante: 'info',
    atribucion: 'Datos: USDA FoodData Central (dominio público, CC0)',
  },
  OPEN_FOOD_FACTS: {
    etiqueta: 'OFF',
    variante: 'aviso',
    atribucion: 'Datos: Open Food Facts (licencia ODbL)',
  },
  PROPIO: { etiqueta: 'Propio', variante: 'ok', atribucion: 'Captura propia del consultorio' },
};

/** Alimento vacío para la captura manual. */
export const CAPTURA_MANUAL = {
  fuente: 'PROPIO',
  fuenteId: null,
  nombre: '',
  marca: null,
  energiaKcal100g: null,
  proteinaG100g: null,
  lipidosG100g: null,
  hidratosG100g: null,
};

/** Valores iniciales del formulario a partir de un resultado externo o de un alimento ya guardado. */
export function aValoresDeFormulario(origen, alimentoExistente) {
  const base = {
    nombre: origen.nombre ?? '',
    subgrupoId: '',
    gramos: '',
    medidaCantidad: '',
    medidaUnidadId: '',
  };
  for (const clave of NUTRIENTES) base[clave] = comoTexto(origen[clave]);
  if (!alimentoExistente) return base;
  const tieneMedida = alimentoExistente.unidad.nombre !== 'gramo';
  return {
    ...base,
    subgrupoId: String(alimentoExistente.subgrupo.id),
    gramos: comoTexto(alimentoExistente.pesoNetoG),
    medidaCantidad: tieneMedida ? comoTexto(alimentoExistente.cantidad) : '',
    medidaUnidadId: tieneMedida ? String(alimentoExistente.unidad.id) : '',
  };
}

/** Cuerpo de POST/PUT /api/catalogo/alimentos. */
export function aSolicitudDeAlimento(origen, datos) {
  const solicitud = {
    fuente: origen.fuente,
    // Un resultado externo trae `idExterno`; un alimento ya guardado, `fuenteId`.
    fuenteId: origen.fuenteId ?? origen.idExterno ?? null,
    nombre: datos.nombre.trim(),
    subgrupoId: Number(datos.subgrupoId),
    gramosEquivalente: Number(datos.gramos),
    medidaCantidad: textoONulo(datos.medidaCantidad),
    medidaUnidadId: textoONulo(datos.medidaUnidadId),
  };
  for (const clave of NUTRIENTES) solicitud[clave] = textoONulo(datos[clave]);
  return solicitud;
}

/** Cuerpo de POST /externo/sugerir-porcion; solo manda `gramos` si el nutriólogo los escribió. */
export function aSolicitudDePorcion(datos, gramosEscritos) {
  const solicitud = { subgrupoId: Number(datos.subgrupoId) };
  for (const clave of NUTRIENTES) solicitud[clave] = textoONulo(datos[clave]);
  if (gramosEscritos && Number(gramosEscritos) > 0) solicitud.gramos = Number(gramosEscritos);
  return solicitud;
}
