// Captura de la pestaña «Progreso» del expediente (HU-27) contra el stack local, a 1280 × 860 y escala 2.
// Uso: node scripts/captura-progreso.mjs [--base http://localhost:5173] [--paciente 15] [--salida carpeta]
//        [--correo demo@nutrisalud.mx] [--contrasena ...]
// Necesita la serie de peso: ejecuta antes nutrisaas-infra/scripts/sembrar-progreso-demo.sh.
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
const PACIENTE = valor('--paciente', '15');
const SALIDA = valor('--salida', '../nutrisaas-infra/docs/sprint-3/capturas');
const CORREO = valor('--correo', 'demo@nutrisalud.mx');
const CONTRASENA = valor('--contrasena', 'Demo-nutrisaas-2027');

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const pagina = await (
  await navegador.newContext({
    viewport: { width: 1280, height: 860 },
    deviceScaleFactor: 2,
    locale: 'es-MX',
  })
).newPage();
pagina.setDefaultTimeout(15000);
const errores = [];
pagina.on('pageerror', (error) => errores.push(error.message));

try {
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  await pagina.goto(`${BASE}/nutriologo/pacientes/${PACIENTE}?tab=progreso`);
  const grafica = pagina.getByRole('img', { name: /Gráfica del peso/ });
  await grafica.waitFor();
  assert.ok((await grafica.locator('circle').count()) > 1, 'la gráfica tiene puntos');
  await pagina.getByText(/Cambio desde/).waitFor();
  await pagina.screenshot({ path: path.join(SALIDA, 'web_progreso.png') });
  assert.deepEqual(errores, [], `Errores de JavaScript: ${errores.join(' | ')}`);
  process.stdout.write('✔ Captura web_progreso.png guardada\n');
} finally {
  await navegador.close();
}
