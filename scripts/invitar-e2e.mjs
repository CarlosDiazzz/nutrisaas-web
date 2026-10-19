// Recorrido de extremo a extremo de la invitación a la app móvil (HU-23) contra el stack real.
// Uso: node scripts/invitar-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082]
//        [--mailpit http://localhost:8025] [--salida carpeta]
// Crea un consultorio nuevo con datos únicos. Lee el código del correo que llega a Mailpit.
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
const CORREO = `invitar-e2e-${MARCA}@prueba.mx`;
const CORREO_ANA = `ana-${MARCA}@correo.com`;
const CONTRASENA = 'una-contrasena-larga';
const CONTRASENA_PACIENTE = 'contrasena-del-paciente';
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
  return respuesta.status === 204 ? null : respuesta.json();
}

/** Código XXXX-XXXX del último correo que recibió la dirección. */
async function codigoEnviadoA(direccion, cantidadEsperada) {
  for (let intento = 0; intento < 20; intento += 1) {
    const { messages } = await (
      await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${direccion}`)}`)
    ).json();
    if (messages.length >= cantidadEsperada) {
      const html = await (await fetch(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json();
      return html.HTML.match(/[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}/)[0];
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error(`No llegó el correo a ${direccion}`);
}

const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'NutriSalud',
  nombre: 'Laura',
  primerApellido: 'Méndez',
  email: CORREO,
  password: CONTRASENA,
});
const nacimiento = new Date();
nacimiento.setFullYear(nacimiento.getFullYear() - 31);
nacimiento.setMonth(nacimiento.getMonth() - 2);
const ana = await llamar('POST', '/api/pacientes', registro.tokenAcceso, {
  nombre: 'Ana',
  primerApellido: 'López',
  segundoApellido: 'Ruiz',
  fechaNacimiento: nacimiento.toISOString().slice(0, 10),
  sexo: 'F',
  emailContacto: CORREO_ANA,
  consentimiento: true,
});
await llamar('POST', `/api/pacientes/${ana.id}/consultas`, registro.tokenAcceso, {
  pesoKg: 68.5,
  tallaCm: 162.0,
});
paso('Datos de partida creados por API (consultorio y Ana con su correo de contacto)');

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 760 },
  deviceScaleFactor: 2,
  locale: 'es-MX',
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
  await pagina.goto(`${BASE}/nutriologo/pacientes/${ana.id}?tab=consultas`);
  const tarjeta = pagina.getByRole('region', { name: 'Aplicación móvil' });
  await tarjeta.getByText('Sin cuenta').waitFor();
  paso(
    'La tarjeta «Aplicación móvil» aparece en Consultas y mediciones con la insignia «Sin cuenta»',
  );
  await pagina.screenshot({ path: path.join(SALIDA, 'web_app_movil_sin_cuenta.png') });

  await tarjeta.getByRole('button', { name: 'Invitar a la app' }).click();
  const modal = pagina.getByRole('dialog', { name: 'Invitar a la aplicación móvil' });
  assert.equal(await modal.getByLabel('Correo de acceso').inputValue(), CORREO_ANA);
  paso('El modal propone el correo de contacto de Ana');
  await pagina.screenshot({ path: path.join(SALIDA, 'web_invitar_modal.png') });

  // Un correo que ya es de otra cuenta (la del propio nutriólogo) responde 409 bajo el campo.
  await modal.getByLabel('Correo de acceso').fill(CORREO);
  await modal.getByRole('button', { name: 'Enviar invitación' }).click();
  await modal.getByText('Este correo ya tiene una cuenta en NutriSaaS.').waitFor();
  assert.ok(await modal.isVisible(), 'el modal sigue abierto tras el 409');
  paso('Un correo de otra cuenta muestra el 409 bajo el campo y el modal sigue abierto');

  await modal.getByLabel('Correo de acceso').fill(CORREO_ANA);
  await modal.getByRole('button', { name: 'Enviar invitación' }).click();
  await tarjeta.getByText('Invitación pendiente').waitFor();
  const primerCodigo = await codigoEnviadoA(CORREO_ANA, 1);
  paso(
    `La invitación se envía: la tarjeta pasa a «pendiente» y el correo trae el código ${primerCodigo}`,
  );
  await pagina.screenshot({ path: path.join(SALIDA, 'web_app_movil_pendiente.png') });

  await tarjeta.getByRole('button', { name: 'Reenviar' }).click();
  await pagina.getByRole('button', { name: 'Enviar invitación' }).click();
  await pagina.getByRole('dialog').waitFor({ state: 'detached' });
  const segundoCodigo = await codigoEnviadoA(CORREO_ANA, 2);
  assert.notEqual(segundoCodigo, primerCodigo);
  const rechazo = await llamar(
    'POST',
    '/api/auth/movil/activar',
    null,
    { email: CORREO_ANA, codigo: primerCodigo, password: CONTRASENA_PACIENTE },
    false,
  );
  assert.equal(rechazo.detail, 'El código no es válido o ya venció.');
  paso('Reenviar genera un código nuevo y el anterior deja de funcionar');

  await tarjeta.getByRole('button', { name: 'Revocar' }).click();
  await pagina.getByRole('button', { name: 'Revocar invitación' }).click();
  await tarjeta.getByText('Sin cuenta').waitFor();
  paso('Revocar (con confirmación) devuelve la tarjeta a «Sin cuenta»');

  await tarjeta.getByRole('button', { name: 'Invitar a la app' }).click();
  await pagina.getByRole('button', { name: 'Enviar invitación' }).click();
  await tarjeta.getByText('Invitación pendiente').waitFor();
  const tercerCodigo = await codigoEnviadoA(CORREO_ANA, 3);
  await llamar('POST', '/api/auth/movil/activar', null, {
    email: CORREO_ANA,
    codigo: tercerCodigo.replace('-', '').toLowerCase(),
    password: CONTRASENA_PACIENTE,
  });
  await pagina.reload();
  await tarjeta.getByText('Cuenta activa').waitFor();
  paso('Ana activa su cuenta con el código: tras recargar, la tarjeta dice «Cuenta activa»');
  await pagina.screenshot({ path: path.join(SALIDA, 'web_app_movil_activa.png') });

  await tarjeta.getByRole('button', { name: 'Restablecer acceso' }).click();
  await pagina.getByRole('button', { name: 'Enviar código' }).click();
  await codigoEnviadoA(CORREO_ANA, 4);
  paso('Restablecer acceso (con confirmación) envía un código nuevo al correo de la cuenta');

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} finally {
  await navegador.close();
}
