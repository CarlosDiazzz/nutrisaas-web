export const DIAS = [
  { numero: 1, corto: 'Lun', nombre: 'Lunes' },
  { numero: 2, corto: 'Mar', nombre: 'Martes' },
  { numero: 3, corto: 'Mié', nombre: 'Miércoles' },
  { numero: 4, corto: 'Jue', nombre: 'Jueves' },
  { numero: 5, corto: 'Vie', nombre: 'Viernes' },
  { numero: 6, corto: 'Sáb', nombre: 'Sábado' },
  { numero: 7, corto: 'Dom', nombre: 'Domingo' },
];

const FRACCIONES = [
  { valor: 1 / 4, texto: '¼' },
  { valor: 1 / 3, texto: '⅓' },
  { valor: 1 / 2, texto: '½' },
  { valor: 2 / 3, texto: '⅔' },
  { valor: 3 / 4, texto: '¾' },
];
const TOLERANCIA_FRACCION = 0.02;
const UNIDADES_ABREVIADAS = { gramo: 'g', mililitro: 'ml' };

function formatearCantidad(numero) {
  const entero = Math.floor(numero + TOLERANCIA_FRACCION);
  const resto = numero - entero;
  if (entero > 0 && Math.abs(resto) <= TOLERANCIA_FRACCION) return String(entero);
  const fraccion = FRACCIONES.find(({ valor }) => Math.abs(valor - resto) <= TOLERANCIA_FRACCION);
  if (fraccion) return entero > 0 ? `${entero} ${fraccion.texto}` : fraccion.texto;
  return String(Number(numero.toFixed(2)));
}

/** Cantidad de un equivalente × equivalentes: "2 piezas", "½ taza", "60 g" (igual que el servidor). */
export function formatearPorcion(cantidadPorEquivalente, equivalentes, unidad) {
  const total = Number(cantidadPorEquivalente) * Number(equivalentes);
  const texto = formatearCantidad(total);
  const abreviada = UNIDADES_ABREVIADAS[unidad];
  if (abreviada) return `${texto} ${abreviada}`;
  return `${texto} ${total > 1 + TOLERANCIA_FRACCION ? `${unidad}s` : unidad}`;
}

const ETIQUETAS_CORTAS = {
  'Cereales y tubérculos': () => 'Cereales',
  'Alimentos de origen animal': (nombre) =>
    ({
      'Muy bajo aporte de grasa': 'AOA muy bajo',
      'Bajo aporte de grasa': 'AOA bajo',
      'Moderado aporte de grasa': 'AOA mod.',
      'Alto aporte de grasa': 'AOA alto',
    })[nombre] ?? nombre,
  Leche: () => 'Leche',
  'Aceites y grasas': (nombre) => (nombre.includes('con proteína') ? 'Aceites c/p' : 'Aceites'),
  Azúcares: (nombre) => (nombre.includes('con grasa') ? 'Azúcares c/g' : 'Azúcares'),
};

/** "AOA mod.", "Aceites c/p": el nombre corto de un subgrupo para los contadores. */
export const etiquetaCorta = (nombreSubgrupo, nombreGrupo) =>
  (ETIQUETAS_CORTAS[nombreGrupo] ?? ((nombre) => nombre))(nombreSubgrupo);

/** Subtítulo de la tarjeta del catálogo: "Cereales sin grasa", "AOA muy bajo", "Aceites sin proteína". */
export function etiquetaDeTarjeta(nombreSubgrupo, nombreGrupo) {
  if (nombreGrupo === 'Aceites y grasas')
    return nombreSubgrupo.replace('Aceites y grasas', 'Aceites');
  if (nombreGrupo !== 'Alimentos de origen animal') return nombreSubgrupo;
  return `AOA ${nombreSubgrupo.split(' aporte')[0].toLowerCase()}`;
}

/** Chips de grupo: "Cereales", "AOA", "Aceites". */
export const etiquetaDeChip = (nombreGrupo) =>
  ({
    'Cereales y tubérculos': 'Cereales',
    'Alimentos de origen animal': 'AOA',
    'Aceites y grasas': 'Aceites',
  })[nombreGrupo] ?? nombreGrupo;

/** Respuesta del servidor → lista plana de elementos editables. */
export function aElementos(menu) {
  if (!menu) return [];
  return menu.tiempos.flatMap((tiempo) =>
    tiempo.alimentos.map((alimento) => ({
      dia: tiempo.diaSemana,
      tiempo: tiempo.tiempoComida,
      alimentoId: alimento.alimentoId,
      nombre: alimento.nombre,
      subgrupoId: alimento.subgrupoId,
      cantidadPorEquivalente: alimento.cantidadPorEquivalente,
      unidad: alimento.unidad,
      equivalentes: Number(alimento.equivalentes),
      avisos: alimento.avisos,
    })),
  );
}

export const aSolicitud = (elementos) => ({
  elementos: elementos.map((e) => ({
    diaSemana: e.dia,
    tiempoComida: e.tiempo,
    alimentoId: e.alimentoId,
    equivalentes: e.equivalentes,
  })),
});

const mismoLugar = (e, dia, tiempo, alimentoId) =>
  e.dia === dia && e.tiempo === tiempo && e.alimentoId === alimentoId;

/** Agrega 1 equivalente del alimento del catálogo; si ya está en ese tiempo, suma. */
export function agregarAlimento(elementos, dia, tiempo, alimento) {
  if (elementos.some((e) => mismoLugar(e, dia, tiempo, alimento.id))) {
    return elementos.map((e) =>
      mismoLugar(e, dia, tiempo, alimento.id) ? { ...e, equivalentes: e.equivalentes + 1 } : e,
    );
  }
  return [
    ...elementos,
    {
      dia,
      tiempo,
      alimentoId: alimento.id,
      nombre: alimento.nombre,
      subgrupoId: alimento.subgrupo.id,
      cantidadPorEquivalente: alimento.cantidad,
      unidad: alimento.unidad.nombre,
      equivalentes: 1,
      avisos: [],
    },
  ];
}

/** Mueve un alimento a otro tiempo del mismo día; si el destino ya lo tiene, suma. */
export function moverAlimento(elementos, dia, desde, hacia, alimentoId) {
  const origen = elementos.find((e) => mismoLugar(e, dia, desde, alimentoId));
  if (!origen || desde === hacia) return elementos;
  const sinOrigen = elementos.filter((e) => e !== origen);
  const destino = sinOrigen.find((e) => mismoLugar(e, dia, hacia, alimentoId));
  if (destino) {
    return sinOrigen.map((e) =>
      e === destino ? { ...e, equivalentes: e.equivalentes + origen.equivalentes } : e,
    );
  }
  return [...sinOrigen, { ...origen, tiempo: hacia }];
}

export const cambiarEquivalentes = (elementos, dia, tiempo, alimentoId, equivalentes) =>
  elementos.map((e) => (mismoLugar(e, dia, tiempo, alimentoId) ? { ...e, equivalentes } : e));

export const quitarAlimento = (elementos, dia, tiempo, alimentoId) =>
  elementos.filter((e) => !mismoLugar(e, dia, tiempo, alimentoId));

/**
 * Contadores provisionales de un tiempo: equivalentes usados contra distribuidos por subgrupo.
 * @param {Record<string, Record<number, number>>} distribuidos tiempo → subgrupoId → equivalentes
 * @param {Record<number, string>} etiquetas subgrupoId → etiqueta corta
 */
export function calcularContadores(elementos, dia, tiempo, distribuidos, etiquetas) {
  const usados = {};
  for (const e of elementos) {
    if (e.dia === dia && e.tiempo === tiempo) {
      usados[e.subgrupoId] = (usados[e.subgrupoId] ?? 0) + e.equivalentes;
    }
  }
  const previstos = distribuidos[tiempo] ?? {};
  const ids = new Set([...Object.keys(usados), ...Object.keys(previstos)].map(Number));
  return [...ids]
    .sort((a, b) => a - b)
    .map((id) => ({
      subgrupoId: id,
      etiqueta: etiquetas[id] ?? `Subgrupo ${id}`,
      usados: usados[id] ?? 0,
      distribuidos: previstos[id] ?? 0,
    }));
}

/** Celdas de la distribución → tiempo → subgrupoId → equivalentes. */
export function distribuidosPorTiempo(celdas) {
  const mapa = {};
  for (const celda of celdas ?? []) {
    mapa[celda.tiempoComida] ??= {};
    mapa[celda.tiempoComida][celda.subgrupoId] = Number(celda.equivalentes);
  }
  return mapa;
}
