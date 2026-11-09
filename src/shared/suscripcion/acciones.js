// Cómo se llama, en el modal «No se puede …», la escritura que el servidor rechazó. Se reconoce por método y ruta.
const ACCIONES = [
  { metodo: 'post', ruta: /^\/api\/pacientes$/, texto: 'registrar el paciente' },
  { metodo: 'delete', ruta: /^\/api\/pacientes\/\d+$/, texto: 'dar de baja al paciente' },
  { metodo: 'put', ruta: /^\/api\/pacientes\/\d+$/, texto: 'editar al paciente' },
  { metodo: 'put', ruta: /^\/api\/pacientes\/\d+\/expediente$/, texto: 'editar el expediente' },
  { ruta: /^\/api\/pacientes\/\d+\/alergias/, texto: 'modificar las alergias' },
  { ruta: /^\/api\/pacientes\/\d+\/consultas/, texto: 'registrar la consulta' },
  { ruta: /^\/api\/pacientes\/\d+\/invitacion/, texto: 'invitar a la aplicación móvil' },
  { ruta: /^\/api\/pacientes\/\d+\/planes/, texto: 'crear el plan' },
  { ruta: /^\/api\/planes\/\d+\/activar$/, texto: 'activar el plan' },
  { ruta: /^\/api\/(planes|calculos)/, texto: 'modificar el plan' },
  { ruta: /^\/api\/citas/, texto: 'modificar la agenda' },
  { ruta: /^\/api\/catalogo/, texto: 'modificar el catálogo de alimentos' },
  { ruta: /^\/api\/(consultorio|nutriologos)/, texto: 'guardar los datos del consultorio' },
];

const ACCION_GENERICA = 'guardar los cambios';

/**
 * @param {string} [metodo] «post», «put», «patch» o «delete»
 * @param {string} [url] Ruta de la petición, por ejemplo «/api/pacientes»
 * @returns {string} Texto para completar «No se puede …»
 */
export function describirAccion(metodo, url) {
  const ruta = (url ?? '').split('?')[0];
  const verbo = (metodo ?? '').toLowerCase();
  const coincidencia = ACCIONES.find(
    (accion) => (!accion.metodo || accion.metodo === verbo) && accion.ruta.test(ruta),
  );
  return coincidencia?.texto ?? ACCION_GENERICA;
}
