/** Por qué no se puede editar un plan, para mostrarlo en los tres pasos del editor. */
export function mensajeSoloLectura(plan) {
  if (plan.estado === 'PLANTILLA') {
    return 'Solo quien creó la plantilla puede modificarla; puedes duplicarla para hacer cambios.';
  }
  return 'El plan ya está activo; duplícalo para hacer cambios.';
}

/** "20 / 30 / 50 %": proteínas, lípidos e hidratos. */
export const formatearReparto = (plan) =>
  `${plan.proteinaPct} / ${plan.lipidosPct} / ${plan.hidratosPct} %`;
