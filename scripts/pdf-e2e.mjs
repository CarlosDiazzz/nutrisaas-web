// Recorrido de extremo a extremo de la vista previa, la activación y el PDF del plan (HU-21) contra el stack real.
// Uso: node scripts/pdf-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082]
// Crea un consultorio nuevo con datos únicos, así que se puede repetir sin limpiar la base.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { chromium } from 'playwright';

const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const API = valor('--api', 'http://localhost:8082');
const CORREO = `pdf-e2e-${Date.now()}@prueba.mx`;
const CONTRASENA = 'una-contrasena-larga';
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

async function llamar(metodo, ruta, token, cuerpo) {
  const respuesta = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  assert.ok(
    respuesta.ok,
    `${metodo} ${ruta} respondió ${respuesta.status}: ${await respuesta.clone().text()}`,
  );
  return respuesta.status === 204 ? null : respuesta.json();
}

// --- Datos de partida por API: Ana López Ruiz con su plan, distribución y menú.
const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'Consultorio PDF E2E',
  nombre: 'Laura',
  primerApellido: 'Méndez',
  email: CORREO,
  password: CONTRASENA,
});
const token = registro.tokenAcceso;
const nacimiento = new Date();
nacimiento.setFullYear(nacimiento.getFullYear() - 31);
nacimiento.setMonth(nacimiento.getMonth() - 2);
const ana = await llamar('POST', '/api/pacientes', token, {
  nombre: 'Ana',
  primerApellido: 'López',
  segundoApellido: 'Ruiz',
  fechaNacimiento: nacimiento.toISOString().slice(0, 10),
  sexo: 'F',
  consentimiento: true,
});
await llamar('POST', `/api/pacientes/${ana.id}/consultas`, token, { pesoKg: 68.5, tallaCm: 162.0 });
const plan = await llamar('POST', `/api/pacientes/${ana.id}/planes`, token, {
  nombre: 'Plan febrero 2027',
});
await llamar('PUT', `/api/planes/${plan.id}`, token, {
  nombre: 'Plan febrero 2027',
  formulaGeb: 'MIFFLIN_ST_JEOR',
  factorActividad: 1.55,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
});
const grupos = await llamar('GET', '/api/catalogo/grupos', token);
const subgrupo = (nombre) => grupos.flatMap((g) => g.subgrupos).find((s) => s.nombre === nombre).id;
await llamar('PUT', `/api/planes/${plan.id}/distribucion`, token, {
  celdas: [
    { tiempoComida: 'DESAYUNO', subgrupoId: subgrupo('Cereales sin grasa'), equivalentes: 2 },
    { tiempoComida: 'COMIDA', subgrupoId: subgrupo('Verduras'), equivalentes: 2 },
  ],
});
const busqueda = await llamar('GET', '/api/catalogo/alimentos?q=Tortilla&size=5', token);
const tortilla = busqueda.contenido.find((a) => a.nombre === 'Tortilla de maíz');
await llamar('PUT', `/api/planes/${plan.id}/menu`, token, {
  elementos: [{ diaSemana: 1, tiempoComida: 'DESAYUNO', alimentoId: tortilla.id, equivalentes: 2 }],
});
paso('Datos de partida creados por API (Ana López Ruiz, su plan, distribución y menú)');

const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 900 },
  locale: 'es-MX',
  acceptDownloads: true,
});
const pagina = await contexto.newPage();
pagina.setDefaultTimeout(15000);
const errores = [];
pagina.on('pageerror', (error) => errores.push(error.message));

try {
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  await pagina.goto(`${BASE}/nutriologo/pacientes/${ana.id}/planes/${plan.id}?paso=4`);

  const hoja = pagina.getByRole('article', { name: 'Vista previa del plan' });
  await hoja.getByText('1,600 kcal · P 20 % · L 30 % · HC 50 %').waitFor();
  assert.ok(await hoja.getByText('tortilla de maíz (2 piezas).').isVisible());
  paso('La vista previa en HTML muestra la energía, los equivalentes y el menú del lunes');

  // Descargar el PDF del navegador: tipo, nombre y peso.
  const [descarga] = await Promise.all([
    pagina.waitForEvent('download'),
    pagina.getByRole('button', { name: /Descargar PDF/ }).click(),
  ]);
  assert.match(descarga.suggestedFilename(), /^plan-lopez-\d{4}-\d{2}-\d{2}\.pdf$/);
  const ruta = await descarga.path();
  const bytes = await readFile(ruta);
  assert.ok(bytes.length > 0, 'el PDF descargado pesa más de 0 bytes');
  assert.equal(bytes.subarray(0, 5).toString('latin1'), '%PDF-');
  const respuesta = await fetch(`${API}/api/planes/${plan.id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(respuesta.headers.get('content-type'), 'application/pdf');
  paso(`Se descargó ${descarga.suggestedFilename()} (${bytes.length} bytes, application/pdf)`);

  // Activar desde mañana.
  await pagina.getByRole('button', { name: /Activar plan desde/ }).click();
  const dialogo = pagina.getByRole('dialog', { name: 'Activar plan' });
  await dialogo.getByRole('button', { name: 'Activar plan' }).click();
  await dialogo.waitFor({ state: 'detached' });
  await pagina.getByText('Programado').waitFor();
  assert.equal(await pagina.getByRole('button', { name: /Activar plan desde/ }).count(), 0);
  await pagina.getByRole('button', { name: 'Duplicar para editar' }).waitFor();
  paso('Al activar, la insignia pasa a Programado y aparece «Duplicar para editar»');

  // El editor queda en solo lectura.
  await pagina.getByRole('button', { name: 'Requerimiento' }).click();
  assert.ok(
    await pagina.getByLabel('Factor de actividad').isDisabled(),
    'el requerimiento queda de solo lectura',
  );
  await pagina.getByText('El plan ya está activo; duplícalo para hacer cambios.').first().waitFor();
  paso('El editor del plan activado queda en solo lectura');

  // Duplicar para editar crea un borrador editable.
  await pagina.getByRole('button', { name: 'Duplicar para editar' }).click();
  await pagina.waitForURL(new RegExp(`/pacientes/${ana.id}/planes/(?!${plan.id}\\b)\\d+`));
  await pagina.getByText('Borrador').first().waitFor();
  assert.ok(await pagina.getByLabel('Factor de actividad').isEnabled(), 'la copia se puede editar');
  paso('«Duplicar para editar» abre un borrador editable');

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} finally {
  await navegador.close();
}
