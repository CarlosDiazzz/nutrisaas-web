// Ensayo de producción en local (nutrisaas-infra/produccion, dominio localhost con el certificado interno de Caddy):
// la web carga, el login y la renovación con cookie Secure funcionan y la CSP no produce ningún error en la consola.
// Uso: ADMIN_EMAIL=… ADMIN_PASSWORD=… node scripts/ensayo-produccion.mjs [--base https://localhost:8443]
import assert from 'node:assert/strict';

import { chromium } from 'playwright';

const indice = process.argv.indexOf('--base');
const BASE = indice >= 0 ? process.argv[indice + 1] : 'https://localhost:8443';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
assert.ok(ADMIN_EMAIL && ADMIN_PASSWORD, 'Define ADMIN_EMAIL y ADMIN_PASSWORD');
const CORREO = `ensayo-${Date.now()}@nutrisaas.test`;
const CONTRASENA = 'Ensayo-nutrisaas-2027';
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

const navegador = await chromium.launch({ channel: 'chromium' });
const problemas = [];

async function contexto() {
  const ctx = await navegador.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 800 },
  });
  await ctx.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  const pagina = await ctx.newPage();
  pagina.setDefaultTimeout(15000);
  // «Failed to load resource» no trae la URL: las respuestas con error se revisan aparte (abajo).
  pagina.on(
    'console',
    (m) =>
      ['error', 'warning'].includes(m.type()) &&
      !m.text().startsWith('Failed to load resource') &&
      problemas.push(`consola ${m.type()}: ${m.text()}`),
  );
  // El único error esperado: la renovación sin sesión (cookie ausente) responde 401 al abrir la web.
  pagina.on('response', (r) => {
    const esperado = r.status() === 401 && r.url().endsWith('/api/auth/refresh');
    if (r.status() >= 400 && !esperado) problemas.push(`respuesta ${r.status()}: ${r.url()}`);
  });
  pagina.on('pageerror', (e) => problemas.push(`pageerror: ${e.message}`));
  pagina.on('requestfailed', (r) =>
    problemas.push(`petición fallida: ${r.url()} ${r.failure()?.errorText}`),
  );
  return { ctx, pagina };
}

async function iniciar(pagina, correo, contrasena, destino) {
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(correo);
  await pagina.getByLabel('Contraseña').fill(contrasena);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL(`**${destino}`);
}

try {
  // --- Administrador ---
  {
    const { ctx, pagina } = await contexto();
    await iniciar(pagina, ADMIN_EMAIL, ADMIN_PASSWORD, '/admin');
    await pagina.getByText('Consultorios activos', { exact: true }).waitFor();
    paso('La web carga por HTTPS y el administrador inicia sesión');
    const cookies = await ctx.cookies();
    const renovacion = cookies.find((c) => c.name === 'refresh_token');
    assert.ok(
      renovacion?.secure && renovacion.httpOnly && renovacion.sameSite === 'Strict',
      'la cookie debe ser Secure, HttpOnly y Strict',
    );
    paso('La cookie de renovación es Secure, HttpOnly y SameSite=Strict');

    // Recargar pierde el token en memoria: la sesión vuelve solo si la renovación con la cookie Secure funciona.
    await pagina.reload();
    await pagina.getByText('Consultorios activos', { exact: true }).waitFor();
    paso('Al recargar, la sesión se renueva con la cookie');

    for (const [ruta, texto] of [
      ['consultorios', 'Consultorios'],
      ['planes', 'Nuevo plan'],
      ['bitacora', 'Fecha y hora'],
    ]) {
      await pagina
        .getByRole('link', {
          name:
            ruta === 'bitacora'
              ? 'Bitácora de administración'
              : ruta === 'planes'
                ? 'Planes de suscripción'
                : 'Consultorios',
          exact: true,
        })
        .first()
        .click();
      await pagina.getByText(texto).first().waitFor();
    }
    paso('Las pantallas del administrador cargan');
    const csp = await pagina.evaluate(() => window.__csp);
    assert.deepEqual(csp, [], `Violaciones de CSP: ${csp.join(' | ')}`);
    await ctx.close();
  }

  // --- Nutriólogo nuevo (registro por la interfaz) ---
  {
    const { ctx, pagina } = await contexto();
    await pagina.goto(`${BASE}/registro`);
    await pagina.getByLabel('Nombre del consultorio').fill('Consultorio Ensayo');
    await pagina.getByLabel('Nombre(s)').fill('Elena');
    await pagina.getByLabel('Primer apellido').fill('Prueba');
    await pagina.getByLabel('Correo electrónico').fill(CORREO);
    await pagina.getByLabel('Contraseña').fill(CONTRASENA);
    await pagina.getByRole('button', { name: /Crear cuenta|Registrar/ }).click();
    await pagina.waitForURL('**/nutriologo');
    paso('Registro de un consultorio nuevo y entrada al inicio');

    for (const enlace of [
      'Pacientes',
      'Agenda',
      'Planes de alimentación',
      'Alimentos SMAE',
      'Mi consultorio',
    ]) {
      await pagina.getByRole('link', { name: enlace, exact: true }).first().click();
      await pagina.waitForLoadState('networkidle');
    }
    await pagina.getByRole('tab', { name: 'Suscripción' }).click();
    await pagina
      .getByText(/Plan Profesional/)
      .first()
      .waitFor();
    paso('Las pantallas del nutriólogo y la pestaña Suscripción cargan');

    await pagina.goto(`${BASE}/admin`);
    await pagina.getByRole('heading', { name: 'Página no encontrada' }).waitFor();
    paso('Un nutriólogo que entra a /admin ve el 404');
    const csp = await pagina.evaluate(() => window.__csp);
    assert.deepEqual(csp, [], `Violaciones de CSP: ${csp.join(' | ')}`);
    await ctx.close();
  }

  assert.deepEqual(problemas, [], `Problemas en la consola:\n${problemas.join('\n')}`);
  paso('Sin errores ni advertencias en la consola y sin violaciones de la CSP');
} finally {
  await navegador.close();
}
