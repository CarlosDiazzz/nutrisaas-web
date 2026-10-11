// Captura pantallas de la web con Playwright (Chromium, 1280×760, deviceScaleFactor 2).
// Uso: node scripts/capturas.mjs [--base http://localhost:5173] [--salida capturas] [nombre ...]
// Sin nombres, captura todas las pantallas de scripts/capturas/pantallas.mjs.
// Las pantallas usan una API simulada (scripts/capturas/simulacion.mjs) con datos de ejemplo fijos.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

import { PANTALLAS } from './capturas/pantallas.mjs';
import { simularApi } from './capturas/simulacion.mjs';

const VIEWPORT = { width: 1280, height: 760 };
const ESCALA = 2;
// Lunes 15 de febrero de 2027, 08:30 en la Ciudad de México.
const AHORA_DE_EJEMPLO = '2027-02-15T14:30:00Z';

function leerArgumentos(argv) {
  const opciones = { base: 'http://localhost:5173', salida: 'capturas', nombres: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--base') opciones.base = argv[(i += 1)];
    else if (argv[i] === '--salida') opciones.salida = argv[(i += 1)];
    else opciones.nombres.push(argv[i]);
  }
  return opciones;
}

async function capturar(navegador, { base, salida }, nombre, definicion) {
  const contexto = await navegador.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: ESCALA,
    locale: 'es-MX',
    timezoneId: 'America/Mexico_City',
  });
  const pagina = await contexto.newPage();
  // La fecha se fija para que "hoy", el saludo y el calendario coincidan con los datos de ejemplo.
  await pagina.clock.setFixedTime(new Date(definicion.ahora ?? AHORA_DE_EJEMPLO));
  await simularApi(pagina, definicion.api ?? {}, new URL(base).origin);
  await pagina.goto(`${base}${definicion.ruta}`, { waitUntil: 'networkidle' });
  if (definicion.despues) await definicion.despues(pagina);
  await pagina.evaluate(() => document.fonts.ready);
  const archivo = path.join(salida, `${nombre}.png`);
  await pagina.screenshot({ path: archivo, fullPage: Boolean(definicion.paginaCompleta) });
  await contexto.close();
  return archivo;
}

async function principal() {
  const opciones = leerArgumentos(process.argv.slice(2));
  const nombres = opciones.nombres.length > 0 ? opciones.nombres : Object.keys(PANTALLAS);
  await mkdir(opciones.salida, { recursive: true });
  // channel "chromium" usa el Chromium completo, que no depende del "headless shell" de Playwright.
  const navegador = await chromium.launch({ channel: 'chromium' });
  try {
    for (const nombre of nombres) {
      const definicion = PANTALLAS[nombre];
      if (!definicion) throw new Error(`Pantalla desconocida: ${nombre}`);
      process.stdout.write(`${await capturar(navegador, opciones, nombre, definicion)}\n`);
    }
  } finally {
    await navegador.close();
  }
}

principal();
