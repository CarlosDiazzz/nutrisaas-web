// Capturas del panel del administrador (HU-29) contra el stack local, a 1280 × 800 (el panel, 1280 × 860) y escala 2,
// y su comparación lado a lado con las imágenes de diseño del Sprint 4.
// Uso: ADMIN_EMAIL=… ADMIN_PASSWORD=… node scripts/capturas-admin.mjs [--base http://localhost:5173] [--salida carpeta]
//        [--diseno carpeta] [--comparaciones carpeta]
// Necesita los datos de nutrisaas-infra/scripts/demo-sprint4.sh y el administrador creado con NUTRISAAS_ADMIN_*.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const SALIDA = valor('--salida', '../nutrisaas-infra/docs/sprint-4/capturas');
const DISENO = valor('--diseno', '../sprint4/diseno/pantallas');
const COMPARACIONES = valor('--comparaciones', '../nutrisaas-infra/docs/sprint-4/comparaciones');
const CORREO = process.env.ADMIN_EMAIL;
const CONTRASENA = process.env.ADMIN_PASSWORD;
assert.ok(CORREO && CONTRASENA, 'Define ADMIN_EMAIL y ADMIN_PASSWORD');
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

await mkdir(SALIDA, { recursive: true });
await mkdir(COMPARACIONES, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const errores = [];

async function comparar(nombre) {
  const [real, diseno] = await Promise.all(
    [path.join(SALIDA, `${nombre}.png`), path.join(DISENO, `${nombre}.png`)].map(async (ruta) =>
      (await readFile(ruta)).toString('base64'),
    ),
  );
  const contexto = await navegador.newContext({ viewport: { width: 2600, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.setContent(`<!doctype html><meta charset="utf-8">
    <body style="margin:0;background:#fff;font:600 20px Inter,sans-serif;color:#1f2933">
    <div style="display:flex;gap:20px;padding:16px">
      <figure style="margin:0;flex:1"><figcaption style="margin-bottom:8px">Diseño</figcaption>
        <img style="width:100%;border:1px solid #dde3df" src="data:image/png;base64,${diseno}"></figure>
      <figure style="margin:0;flex:1"><figcaption style="margin-bottom:8px">Pantalla real</figcaption>
        <img style="width:100%;border:1px solid #dde3df" src="data:image/png;base64,${real}"></figure>
    </div></body>`);
  await pagina.screenshot({ path: path.join(COMPARACIONES, `${nombre}.png`), fullPage: true });
  await contexto.close();
}

try {
  const contexto = await navegador.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: 'es-MX',
  });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(15000);
  pagina.on('pageerror', (error) => errores.push(error.message));
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/admin');
  paso('El administrador inicia sesión y llega a /admin');

  await pagina.setViewportSize({ width: 1280, height: 860 });
  await pagina.getByText('Consultorios activos', { exact: true }).waitFor();
  await pagina.getByText('Solo cifras agregadas', { exact: false }).waitFor();
  await pagina.getByRole('table').waitFor();
  await pagina.screenshot({ path: path.join(SALIDA, 'admin_panel.png') });
  paso('Panel de la plataforma');
  await pagina.setViewportSize({ width: 1280, height: 800 });

  await pagina.goto(`${BASE}/admin/consultorios`);
  await pagina.getByText('NutriFit Huatulco').waitFor();
  await pagina.screenshot({ path: path.join(SALIDA, 'admin_consultorios.png') });
  paso('Lista de consultorios');

  await pagina.getByLabel('Filtrar por situación').selectOption('VENCIDA');
  await pagina.waitForURL('**situacion=VENCIDA');
  paso('El filtro de situación queda en la URL');

  await pagina.goto(`${BASE}/admin/consultorios`);
  await pagina.getByRole('link', { name: 'Ver detalle de NutriSalud' }).click();
  await pagina.getByRole('heading', { name: 'Historial de periodos' }).waitFor();
  await pagina.getByText('SPEI 8827331').waitFor();
  await pagina.getByRole('button', { name: 'Registrar pago' }).click();
  await pagina.getByRole('dialog', { name: 'Registrar pago y extender suscripción' }).waitFor();
  await pagina.screenshot({ path: path.join(SALIDA, 'admin_consultorio_detalle.png') });
  paso('Detalle de NutriSalud con el modal «Registrar pago»');

  await pagina.getByRole('button', { name: 'Cancelar' }).click();
  for (const [ruta, texto, archivo] of [
    ['planes', 'Nuevo plan', 'admin_planes.png'],
    ['bitacora', 'Fecha y hora', 'admin_bitacora.png'],
  ]) {
    await pagina.goto(`${BASE}/admin/${ruta}`);
    await pagina.getByText(texto).first().waitFor();
    await pagina.screenshot({ path: path.join(SALIDA, archivo) });
    paso(`/admin/${ruta}`);
  }

  for (const nombre of ['admin_panel', 'admin_consultorios', 'admin_consultorio_detalle']) {
    await comparar(nombre);
  }
  paso('Comparaciones lado a lado guardadas');
  assert.deepEqual(errores, [], `Errores de JavaScript: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} finally {
  await navegador.close();
}
