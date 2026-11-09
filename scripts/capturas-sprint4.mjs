// Capturas de la suscripción del nutriólogo (HU-30) contra el stack local, a 1280 × 800 y escala 2, y su
// comparación lado a lado con las imágenes de diseño del Sprint 4.
// Uso: node scripts/capturas-sprint4.mjs [--base http://localhost:5173] [--salida carpeta] [--diseno carpeta]
//        [--comparaciones carpeta]
// Necesita los datos de nutrisaas-infra/scripts/demo-sprint4.sh (NutriSalud al corriente y NutriFit vencida).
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
const CONTRASENA = 'Demo-nutrisaas-2027';
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

await mkdir(SALIDA, { recursive: true });
await mkdir(COMPARACIONES, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const errores = [];

async function sesion(correo) {
  const contexto = await navegador.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: 'es-MX',
  });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(15000);
  pagina.on('pageerror', (error) => errores.push(error.message));
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(correo);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  return { contexto, pagina };
}

/** Pone la captura y el diseño uno junto al otro con su rótulo. */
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
  // --- Mi suscripción (NutriSalud, al corriente) ---
  {
    const { contexto, pagina } = await sesion('demo@nutrisalud.mx');
    await pagina.goto(`${BASE}/nutriologo/consultorio?tab=suscripcion`);
    await pagina.getByRole('heading', { name: 'Plan Profesional' }).waitFor();
    await pagina.getByRole('article', { name: 'Plan Clínica' }).waitFor();
    assert.equal(await pagina.getByText('142 de 150').count(), 1);
    assert.equal(await pagina.getByRole('status').filter({ hasText: 'Al corriente' }).count(), 0);
    await pagina.screenshot({ path: path.join(SALIDA, 'web_mi_suscripcion.png') });
    paso(
      'Mi consultorio · Suscripción: Plan Profesional, 142 de 150 y las tres tarjetas de planes',
    );

    await pagina
      .getByRole('article', { name: 'Plan Clínica' })
      .getByRole('button', { name: 'Solicitar cambio' })
      .click();
    await pagina
      .getByLabel('Comentario (opcional)')
      .fill('Queremos agregar a una segunda nutrióloga.');
    await pagina.getByRole('button', { name: 'Enviar solicitud' }).click();
    await pagina.getByText('Enviamos tu solicitud. El administrador te contactará.').waitFor();
    await pagina.screenshot({ path: path.join(SALIDA, 'web_solicitud_enviada.png') });
    paso(
      '«Solicitar cambio»: el modal se cierra y el aviso confirma el envío (el correo llegó a Mailpit)',
    );
    await contexto.close();
  }

  // --- Solo lectura (NutriFit, vencida) ---
  {
    const { contexto, pagina } = await sesion('nutrifit@demo.nutrisaas.mx');
    await pagina.goto(`${BASE}/nutriologo/pacientes`);
    await pagina.getByText('Tu suscripción venció el 31/10/2026.').waitFor();
    await pagina.getByText('Ana López Ruiz').waitFor();
    const nuevo = pagina.getByRole('button', { name: 'Nuevo paciente' });
    assert.equal(await nuevo.isDisabled(), true, '«Nuevo paciente» debe estar desactivado');
    assert.equal(
      await pagina.getByRole('button', { name: 'Cerrar aviso' }).count(),
      0,
      'el banner de vencida no se cierra',
    );
    await pagina.screenshot({ path: path.join(SALIDA, 'web_solo_lectura_pacientes.png') });
    paso(
      'Pacientes con la suscripción vencida: banner, lista visible y «Nuevo paciente» desactivado',
    );

    // Una escritura que se escapa de los botones: el navegador cree que no es solo lectura (se cambia únicamente esa
    // bandera de la respuesta) y el servidor, que es el real, la rechaza.
    await pagina.route('**/api/suscripcion', async (ruta) => {
      const respuesta = await ruta.fetch();
      await ruta.fulfill({
        response: respuesta,
        json: { ...(await respuesta.json()), soloLectura: false },
      });
    });
    await pagina.reload();
    await pagina.getByText('Ana López Ruiz').waitFor();
    await nuevo.click();
    const formulario = pagina.getByRole('dialog', { name: 'Nuevo paciente' });
    await formulario.getByLabel('Nombre(s) *').fill('Luis');
    await formulario.getByLabel('Primer apellido *').fill('Prueba');
    await formulario.getByLabel('Fecha de nacimiento *').fill('1990-05-20');
    await formulario.getByLabel('Sexo *').selectOption('F');
    await formulario.getByRole('checkbox').check({ force: true });
    await formulario.getByRole('button', { name: 'Guardar paciente' }).click();
    const rechazo = pagina.getByRole('dialog', { name: 'No se puede registrar el paciente' });
    await rechazo.waitFor();
    assert.match(await rechazo.innerText(), /Tu suscripción está vencida\. Renueva tu plan/);
    assert.match(await rechazo.innerText(), /Ningún dato se borra\./);
    await pagina.screenshot({ path: path.join(SALIDA, 'web_solo_lectura.png') });
    paso(
      'El servidor rechaza el alta (403 SUSCRIPCION_VENCIDA) y se abre «No se puede registrar el paciente»',
    );

    await rechazo.getByRole('button', { name: 'Ver mi suscripción' }).click();
    await pagina.waitForURL('**/nutriologo/consultorio?tab=suscripcion');
    await pagina.getByRole('heading', { name: 'Plan Profesional' }).waitFor();
    await pagina.getByText('Vencida', { exact: true }).waitFor();
    await pagina.screenshot({ path: path.join(SALIDA, 'web_suscripcion_vencida.png') });
    paso('«Ver mi suscripción» abre la pestaña, que sigue disponible con la suscripción vencida');
    await contexto.close();
  }

  await comparar('web_mi_suscripcion');
  await comparar('web_solo_lectura');
  paso('Comparaciones lado a lado guardadas');

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} finally {
  await navegador.close();
}
