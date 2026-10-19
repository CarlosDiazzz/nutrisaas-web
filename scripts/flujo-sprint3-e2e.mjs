// Recorrido completo del Sprint 3 contra el stack real (HU-23 a HU-28).
// Uso: node scripts/flujo-sprint3-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082]
//        [--mailpit http://localhost:8025] [--salida carpeta]
// La web se maneja con Playwright; los pasos de la app móvil se hacen con las mismas peticiones HTTP
// que envía la app (no hay emulador): la interfaz móvil se verifica con sus pruebas y a mano en el teléfono.
// Crea un consultorio nuevo con datos únicos. El push real no se puede comprobar aquí: se comprueba el aviso en la bandeja.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const API = valor('--api', 'http://localhost:8082');
const MAILPIT = valor('--mailpit', 'http://localhost:8025');
const SALIDA = valor('--salida', '../nutrisaas-infra/docs/sprint-3/capturas');
const MARCA = Date.now();
const CORREO = `sprint3-e2e-${MARCA}@prueba.mx`;
const CORREO_ANA = `ana-s3-${MARCA}@correo.com`;
const CONTRASENA = 'una-contrasena-larga';
const CONTRASENA_ANA = 'contrasena-del-paciente';
const HOY = new Date().toISOString().slice(0, 10);
// La consulta de Ana queda con fecha de hoy y en un mismo día gana la consulta: su registro va del día anterior.
const MANANA = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const AYER = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

async function llamar(metodo, ruta, token, cuerpo, esperado = true) {
  const respuesta = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  if (esperado) {
    assert.ok(respuesta.ok, `${metodo} ${ruta} respondió ${respuesta.status}`);
  }
  if (respuesta.status === 204) return null;
  const datos = await respuesta.json();
  return esperado ? datos : { estado: respuesta.status, ...datos };
}

async function codigoEnviadoA(direccion) {
  for (let intento = 0; intento < 20; intento += 1) {
    const { messages } = await (
      await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${direccion}`)}`)
    ).json();
    if (messages.length > 0) {
      const html = await (await fetch(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json();
      return html.HTML.match(/[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}/)[0];
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error(`No llegó el correo a ${direccion}`);
}

/** Plan con un menú mínimo (desayuno de lunes a domingo) activado desde la fecha dada (hoy por defecto). */
async function planActivo(token, pacienteId, nombre, desde = HOY) {
  const grupos = await llamar('GET', '/api/catalogo/grupos', token);
  const subgrupo = grupos
    .flatMap((g) => g.subgrupos)
    .find((s) => s.nombre === 'Cereales sin grasa');
  const alimentos = await llamar('GET', '/api/catalogo/alimentos?q=Tortilla&size=50', token);
  const tortilla = alimentos.contenido.find((a) => a.nombre === 'Tortilla de maíz');
  const plan = await llamar('POST', `/api/pacientes/${pacienteId}/planes`, token, { nombre });
  await llamar('PUT', `/api/planes/${plan.id}`, token, {
    nombre,
    formulaGeb: 'MIFFLIN_ST_JEOR',
    factorActividad: 1.55,
    kcalObjetivo: 1600,
    proteinaPct: 20,
    lipidosPct: 30,
  });
  await llamar('PUT', `/api/planes/${plan.id}/distribucion`, token, {
    celdas: [{ tiempoComida: 'DESAYUNO', subgrupoId: subgrupo.id, equivalentes: 2 }],
  });
  await llamar('PUT', `/api/planes/${plan.id}/menu`, token, {
    elementos: [
      { diaSemana: 1, tiempoComida: 'DESAYUNO', alimentoId: tortilla.id, equivalentes: 2 },
    ],
  });
  await llamar('POST', `/api/planes/${plan.id}/copiar-dia`, token, {
    origen: 1,
    destinos: [2, 3, 4, 5, 6, 7],
  });
  await llamar('POST', `/api/planes/${plan.id}/activar`, token, { desde });
  return plan;
}

const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'NutriSalud',
  nombre: 'Laura',
  primerApellido: 'Méndez',
  email: CORREO,
  password: CONTRASENA,
});
const nutriologo = registro.tokenAcceso;
const nacimiento = new Date();
nacimiento.setFullYear(nacimiento.getFullYear() - 31);
const ana = await llamar('POST', '/api/pacientes', nutriologo, {
  nombre: 'Ana',
  primerApellido: 'López',
  segundoApellido: 'Ruiz',
  fechaNacimiento: nacimiento.toISOString().slice(0, 10),
  sexo: 'F',
  emailContacto: CORREO_ANA,
  consentimiento: true,
});
await llamar('POST', `/api/pacientes/${ana.id}/consultas`, nutriologo, {
  pesoKg: 68.5,
  tallaCm: 162.0,
});
paso('Datos de partida: consultorio, Ana con consulta de 68.5 kg');

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const pagina = await (
  await navegador.newContext({
    viewport: { width: 1280, height: 760 },
    deviceScaleFactor: 2,
    locale: 'es-MX',
  })
).newPage();
pagina.setDefaultTimeout(15000);
const errores = [];
pagina.on('pageerror', (error) => errores.push(error.message));

try {
  // 1-2. La nutrióloga invita a Ana desde la web y el código llega a Mailpit.
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  await pagina.goto(`${BASE}/nutriologo/pacientes/${ana.id}?tab=consultas`);
  const tarjeta = pagina.getByRole('region', { name: 'Aplicación móvil' });
  await tarjeta.getByRole('button', { name: 'Invitar a la app' }).click();
  await pagina.getByRole('button', { name: 'Enviar invitación' }).click();
  await tarjeta.getByText('Invitación pendiente').waitFor();
  const codigo = await codigoEnviadoA(CORREO_ANA);
  paso(`1-2. La nutrióloga invita a Ana desde la web y el código ${codigo} llega a Mailpit`);

  // 3. Ana activa su cuenta (lo que envía la pantalla «Activar cuenta» de la app).
  const sesion = await llamar('POST', '/api/auth/movil/activar', null, {
    email: CORREO_ANA,
    codigo,
    password: CONTRASENA_ANA,
  });
  assert.ok(sesion.accessToken && sesion.refreshToken);
  const ana1 = sesion.accessToken;
  paso('3. Ana activa su cuenta con el código y recibe su sesión');

  // 4. Inicio y plan del lunes.
  await planActivo(nutriologo, ana.id, 'Plan de marzo');
  const inicio = await llamar('GET', '/api/paciente/inicio', ana1);
  assert.ok(inicio.menuHoy, 'el inicio trae el menú de hoy');
  const plan = await llamar('GET', '/api/paciente/plan', ana1);
  assert.ok(plan, 'Mi plan responde');
  paso('4. Ana ve su inicio con el menú de hoy y su plan vigente');

  // 5. Registra 67.3 kg.
  await llamar('PUT', `/api/paciente/registros/${AYER}`, ana1, { pesoKg: 67.3 });
  const progresoApp = await llamar('GET', '/api/paciente/progreso?rango=TODO', ana1);
  const registrado = progresoApp.puntos.find((p) => p.fecha === AYER);
  assert.equal(registrado.pesoKg, 67.3);
  assert.equal(registrado.origen, 'PACIENTE');
  paso(
    '5. Ana registra 67.3 kg (de ayer: el peso de la consulta de hoy gana en el resumen) y aparece en su serie',
  );

  // 6. La web lo muestra en Progreso.
  await pagina.goto(`${BASE}/nutriologo/pacientes/${ana.id}?tab=progreso`);
  await pagina.getByRole('img', { name: /Gráfica del peso/ }).waitFor();
  await pagina.getByText(/67\.3/).first().waitFor();
  await pagina.screenshot({ path: path.join(SALIDA, 'web_progreso_e2e.png') });
  paso('6. La pestaña Progreso de la web muestra 67.3 kg');

  // 7-8. La nutrióloga activa un plan nuevo; el aviso llega a la bandeja (y al push si hay token registrado).
  const antes = await llamar('GET', '/api/paciente/notificaciones', ana1);
  // Un plan nuevo debe empezar después del vigente: el de Ana cambia mañana.
  await planActivo(nutriologo, ana.id, 'Plan nuevo', MANANA);
  let aviso;
  for (let intento = 0; intento < 20 && !aviso; intento += 1) {
    const bandeja = await llamar('GET', '/api/paciente/notificaciones', ana1);
    aviso = bandeja.contenido.find((n) => n.tipo === 'PLAN' && n.titulo.includes('plan'));
    if (!aviso) await new Promise((resolver) => setTimeout(resolver, 250));
  }
  assert.ok(aviso, 'activar un plan deja un aviso PLAN en la bandeja');
  assert.ok(aviso.leida === false || aviso.leida === undefined || aviso.leidaEn == null);
  assert.ok((await llamar('GET', '/api/paciente/inicio', ana1)).avisosSinLeer >= 1);
  paso(
    `7-8. Activar un plan deja el aviso «${aviso.titulo}» en la bandeja de Ana (había ${antes.totalElementos} antes)`,
  );

  // 9. Ana cierra sesión: el refresh deja de servir.
  await llamar('POST', '/api/auth/movil/logout', ana1, { refreshToken: sesion.refreshToken });
  const renovar = await llamar(
    'POST',
    '/api/auth/movil/refresh',
    null,
    { refreshToken: sesion.refreshToken },
    false,
  );
  assert.equal(renovar.estado, 401);
  paso('9. Ana cierra sesión y su token de renovación queda inservible (401)');

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript en la web');
} finally {
  await navegador.close();
}
