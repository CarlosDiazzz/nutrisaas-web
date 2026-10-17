// Capturas REALES del Sprint 2 (stack en marcha, datos de Ana López Ruiz), a 1280 px de ancho y escala 2.
// Uso: node scripts/capturas-reales.mjs [--base http://localhost:5173] [--api http://localhost:8082] [--salida carpeta]
// Crea un consultorio nuevo con datos únicos. Necesita `pdftoppm` (poppler) para la primera página del PDF.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

import { chromium } from 'playwright';

const ejecutar = promisify(execFile);
const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const API = valor('--api', 'http://localhost:8082');
const SALIDA = valor('--salida', '../nutrisaas-infra/docs/sprint-2/capturas');
const CORREO = `capturas-${Date.now()}@prueba.mx`;
const CONTRASENA = 'una-contrasena-larga';
const ESCALA = 2;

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
const nacimiento = (anios) => {
  const fecha = new Date();
  fecha.setFullYear(fecha.getFullYear() - anios);
  fecha.setMonth(fecha.getMonth() - 2);
  return fecha.toISOString().slice(0, 10);
};
const dia = (desplazamiento) =>
  new Date(Date.now() + desplazamiento * 86400000).toISOString().slice(0, 10);

// --- Datos: el consultorio de Laura con Ana (plan completo), Jorge y cuatro plantillas.
const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'NutriSalud',
  nombre: 'Laura',
  primerApellido: 'Méndez',
  email: CORREO,
  password: CONTRASENA,
});
const token = registro.tokenAcceso;
const ana = await llamar('POST', '/api/pacientes', token, {
  nombre: 'Ana',
  primerApellido: 'López',
  segundoApellido: 'Ruiz',
  fechaNacimiento: nacimiento(31),
  sexo: 'F',
  consentimiento: true,
});
const jorge = await llamar('POST', '/api/pacientes', token, {
  nombre: 'Jorge',
  primerApellido: 'Santiago',
  segundoApellido: 'Cruz',
  fechaNacimiento: nacimiento(40),
  sexo: 'M',
  consentimiento: true,
});
await llamar('POST', `/api/pacientes/${ana.id}/consultas`, token, { pesoKg: 68.5, tallaCm: 162.0 });
await llamar('POST', `/api/pacientes/${jorge.id}/consultas`, token, {
  pesoKg: 80.0,
  tallaCm: 175.0,
});
await llamar('POST', `/api/pacientes/${ana.id}/alergias`, token, {
  sustancia: 'Lactosa',
  tipo: 'INTOLERANCIA',
});
await llamar('POST', `/api/pacientes/${ana.id}/alergias`, token, {
  sustancia: 'Nuez',
  tipo: 'ALERGIA',
});
await llamar('PUT', `/api/pacientes/${ana.id}/expediente`, token, { nivelActividad: 'SEDENTARIO' });

const grupos = await llamar('GET', '/api/catalogo/grupos', token);
const subgrupo = (nombre) => grupos.flatMap((g) => g.subgrupos).find((s) => s.nombre === nombre).id;
const alimentos = {};
for (const nombre of [
  'Huevo entero',
  'Tortilla de maíz',
  'Jitomate',
  'Papaya picada',
  'Aceite vegetal',
  'Leche descremada',
  'Manzana',
  'Almendras',
  'Pechuga de pollo sin piel',
  'Frijoles cocidos',
  'Brócoli cocido',
]) {
  const encontrados = await llamar(
    'GET',
    `/api/catalogo/alimentos?q=${encodeURIComponent(nombre)}&size=10`,
    token,
  );
  alimentos[nombre] = encontrados.contenido.find((a) => a.nombre === nombre).id;
}
const tiempos = ['DESAYUNO', 'COLACION_MATUTINA', 'COMIDA', 'COLACION_VESPERTINA', 'CENA'];
const cuadricula = [
  ['Verduras', 1, 0, 2, 0, 1],
  ['Frutas', 1, 1, 0, 0, 0],
  ['Cereales sin grasa', 2, 0, 3, 0, 2],
  ['Leguminosas', 0, 0, 1, 0, 0],
  ['Muy bajo aporte de grasa', 0, 0, 2, 0, 1],
  ['Moderado aporte de grasa', 1, 0, 0, 0, 1],
  ['Leche descremada', 1, 0, 0, 0.5, 0],
  ['Aceites y grasas sin proteína', 1, 0, 2, 0, 2],
  ['Aceites y grasas con proteína', 0, 1, 0, 1, 0],
];
const celdas = cuadricula.flatMap(([nombre, ...cantidades]) =>
  cantidades.flatMap((equivalentes, i) =>
    equivalentes > 0
      ? [{ tiempoComida: tiempos[i], subgrupoId: subgrupo(nombre), equivalentes }]
      : [],
  ),
);
const lunes = [
  ['Huevo entero', 'DESAYUNO', 1],
  ['Tortilla de maíz', 'DESAYUNO', 2],
  ['Jitomate', 'DESAYUNO', 1],
  ['Papaya picada', 'DESAYUNO', 1],
  ['Aceite vegetal', 'DESAYUNO', 1],
  ['Leche descremada', 'DESAYUNO', 1],
  ['Manzana', 'COLACION_MATUTINA', 1],
  ['Almendras', 'COLACION_MATUTINA', 1],
  ['Pechuga de pollo sin piel', 'COMIDA', 2],
  ['Frijoles cocidos', 'COMIDA', 1],
  ['Tortilla de maíz', 'COMIDA', 3],
  ['Brócoli cocido', 'COMIDA', 2],
].map(([nombre, tiempoComida, equivalentes]) => ({
  diaSemana: 1,
  tiempoComida,
  alimentoId: alimentos[nombre],
  equivalentes,
}));

async function planCompleto(pacienteId, nombre) {
  const plan = await llamar('POST', `/api/pacientes/${pacienteId}/planes`, token, { nombre });
  await llamar('PUT', `/api/planes/${plan.id}`, token, {
    nombre,
    formulaGeb: 'MIFFLIN_ST_JEOR',
    factorActividad: 1.55,
    kcalObjetivo: 1600,
    proteinaPct: 20,
    lipidosPct: 30,
  });
  await llamar('PUT', `/api/planes/${plan.id}/distribucion`, token, { celdas });
  await llamar('PUT', `/api/planes/${plan.id}/menu`, token, { elementos: lunes });
  return plan;
}
// Un plan anterior finalizado de Ana y el plan de febrero vigente; Jorge con un borrador.
const planEnero = await planCompleto(ana.id, 'Plan enero 2027');
await llamar('POST', `/api/planes/${planEnero.id}/activar`, token, { desde: dia(-60) });
const planAna = await planCompleto(ana.id, 'Plan febrero 2027');
await llamar('POST', `/api/planes/${planAna.id}/activar`, token, { desde: dia(-10) });
const planBorrador = await planCompleto(ana.id, 'Plan marzo 2027');
const planJorge = await planCompleto(jorge.id, 'Plan inicial');
for (const [nombre, kcal, proteina, lipidos] of [
  ['Reducción 1,600 kcal', 1600, 20, 30],
  ['Mantenimiento 2,000 kcal', 2000, 18, 30],
  ['Deportista 2,600 kcal', 2600, 22, 28],
  ['Vegetariano 1,800 kcal', 1800, 18, 30],
]) {
  const plantilla = await llamar('POST', '/api/planes/plantillas', token, { nombre });
  await llamar('PUT', `/api/planes/${plantilla.id}`, token, {
    nombre,
    formulaGeb: 'MIFFLIN_ST_JEOR',
    factorActividad: 1.55,
    kcalObjetivo: kcal,
    proteinaPct: proteina,
    lipidosPct: lipidos,
  });
}
assert.ok(planBorrador.id && planJorge.id);
// Para el paso 1 y 4 de Ana se usa un borrador con las medidas de la consulta, como en las imágenes de diseño.
const borradorDeAna = await planCompleto(ana.id, 'Plan febrero 2027 (borrador)');
await llamar('PUT', `/api/planes/${borradorDeAna.id}`, token, {
  nombre: 'Plan febrero 2027',
  formulaGeb: 'MIFFLIN_ST_JEOR',
  factorActividad: 1.55,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
});

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: ESCALA,
  locale: 'es-MX',
  timezoneId: 'America/Mexico_City',
  acceptDownloads: true,
});
const pagina = await contexto.newPage();
pagina.setDefaultTimeout(20000);
const guardar = async (nombre, alto = 900) => {
  await pagina.setViewportSize({ width: 1280, height: alto });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: path.join(SALIDA, `${nombre}.png`) });
  process.stdout.write(`${path.join(SALIDA, `${nombre}.png`)}\n`);
};
const editor = (planId, pasoDelEditor) =>
  `${BASE}/nutriologo/pacientes/${ana.id}/planes/${planId}?paso=${pasoDelEditor}`;

try {
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');

  await pagina.goto(`${BASE}/nutriologo/alimentos`);
  await pagina.getByRole('cell', { name: 'Aceite vegetal', exact: true }).waitFor();
  await guardar('alimentos_smae', 760);

  await pagina.goto(editor(borradorDeAna.id, 1));
  await pagina.getByText('2,141.3 kcal').waitFor();
  await guardar('plan_requerimiento', 900);

  await pagina.goto(editor(borradorDeAna.id, 2));
  await pagina.getByText('100.5 %').waitFor();
  await pagina.getByText('Mostrar solo los usados').click();
  await guardar('plan_distribucion', 860);

  await pagina.goto(editor(borradorDeAna.id, 3));
  await zonaComida(pagina).getByText('Brócoli cocido').waitFor();
  await guardar('plan_menu', 980);

  await pagina.goto(editor(borradorDeAna.id, 4));
  await pagina.getByText('Menú del lunes').waitFor();
  await guardar('plan_pdf', 980);

  await pagina.goto(`${BASE}/nutriologo/planes`);
  await pagina.getByText('Vegetariano 1,800 kcal').waitFor();
  await pagina.getByText('Plan enero 2027').waitFor();
  await guardar('planes_lista', 820);

  // Primera página del PDF real.
  const respuesta = await fetch(`${API}/api/planes/${borradorDeAna.id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(respuesta.headers.get('content-type'), 'application/pdf');
  const archivoPdf = path.join(SALIDA, 'plan_ana.pdf');
  await writeFile(archivoPdf, Buffer.from(await respuesta.arrayBuffer()));
  await ejecutar('pdftoppm', [
    '-png',
    '-r',
    '130',
    '-f',
    '1',
    '-l',
    '1',
    '-singlefile',
    archivoPdf,
    path.join(SALIDA, 'pdf_pagina1'),
  ]);
  await ejecutar('rm', ['-f', archivoPdf]);
  process.stdout.write(`${path.join(SALIDA, 'pdf_pagina1.png')}\n`);
} finally {
  await navegador.close();
}

function zonaComida(p) {
  return p.getByRole('region', { name: 'Comida' });
}
