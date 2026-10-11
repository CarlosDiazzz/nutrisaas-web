// Recorrido de extremo a extremo contra el stack real (backend + base de datos + web).
// Uso: node scripts/flujo-e2e.mjs [--base http://localhost:5173] [--mailpit http://localhost:8025]
// Crea un consultorio nuevo con datos únicos, así que se puede repetir sin limpiar la base.
import assert from 'node:assert/strict';

import { chromium } from 'playwright';

const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const MAILPIT = valor('--mailpit', 'http://localhost:8025');
const CORREO = `e2e-${Date.now()}@prueba.mx`;
const CONTRASENA = 'una-contrasena-larga';
const paso = (texto) => process.stdout.write(`✔ ${texto}\n`);

const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 760 },
  locale: 'es-MX',
  timezoneId: 'America/Mexico_City',
});
const pagina = await contexto.newPage();
pagina.setDefaultTimeout(15000);
const errores = [];
pagina.on('pageerror', (error) => errores.push(error.message));

try {
  // 1. Registro (HU-05)
  await pagina.goto(`${BASE}/registro`);
  await pagina.getByLabel('Nombre del consultorio').fill('Consultorio E2E');
  await pagina.getByLabel('Nombre(s)').fill('Laura');
  await pagina.getByLabel('Primer apellido').fill('Méndez');
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Crear cuenta' }).click();
  await pagina.waitForURL('**/nutriologo');
  await pagina.getByText('Laura Méndez').first().waitFor();
  paso('registro: crea consultorio, inicia sesión y muestra el nombre real en el menú');

  // 2. La sesión sobrevive a una recarga (cookie de renovación)
  await pagina.reload();
  await pagina.getByText('Laura Méndez').first().waitFor();
  assert.match(pagina.url(), /\/nutriologo$/);
  paso('recargar la página recupera la sesión sin volver a iniciar sesión');

  // 3. Mi consultorio (HU-13)
  await pagina.getByRole('link', { name: 'Mi consultorio' }).click();
  await pagina.getByLabel('Teléfono').fill('951 100 2030');
  await pagina.getByLabel('Dirección').fill('Calle Macedonio Alcalá 100');
  await pagina.getByRole('button', { name: 'Guardar cambios' }).click();
  await pagina.getByText('Los cambios se guardaron correctamente.').waitFor();
  await pagina.getByRole('button', { name: 'Agregar bloque' }).click();
  await pagina.getByRole('dialog').getByRole('button', { name: 'Agregar' }).click();
  await pagina.getByRole('cell', { name: 'Lunes', exact: true }).waitFor();
  paso('consultorio: guarda datos y agrega un bloque de horario');

  // 4. Un bloque que se traslapa se rechaza con 409
  await pagina.getByRole('button', { name: 'Agregar bloque' }).click();
  await pagina.getByRole('dialog').getByRole('button', { name: 'Agregar' }).click();
  await pagina.getByText('Hay bloques de horario que se traslapan el mismo día.').waitFor();
  await pagina.getByRole('button', { name: 'Cancelar' }).click();
  paso('horarios: un traslape muestra el mensaje del servidor (409)');

  // 5. Cerrar y volver a iniciar sesión (HU-06)
  await pagina.getByRole('button', { name: 'Cerrar sesión' }).click();
  await pagina.waitForURL('**/login');
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill('contrasena-equivocada');
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.getByText('Correo o contraseña incorrectos.').waitFor();
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  paso('login: rechaza la contraseña incorrecta y entra con la correcta');

  // 6. Alta de paciente con consentimiento (HU-07)
  await pagina.getByRole('link', { name: 'Pacientes' }).click();
  await pagina.getByRole('button', { name: 'Nuevo paciente' }).click();
  await pagina.getByLabel('Nombre(s) *').fill('Ana');
  await pagina.getByLabel('Primer apellido *').fill('López');
  await pagina.getByLabel('Segundo apellido').fill('Ruiz');
  await pagina.getByLabel('Fecha de nacimiento *').fill('1995-03-10');
  await pagina.getByLabel('Sexo *').selectOption('F');
  await pagina.getByLabel('Teléfono').fill('95123');
  await pagina.getByRole('button', { name: 'Guardar paciente' }).click();
  await pagina.getByText('Captura un teléfono de 10 dígitos.').waitFor();
  await pagina.getByLabel('Teléfono').fill('9511234567');
  await pagina.getByRole('button', { name: 'Guardar paciente' }).click();
  await pagina.getByText('Confirma el consentimiento del paciente').waitFor();
  await pagina.getByText('El paciente leyó el aviso de privacidad').click();
  await pagina.getByRole('button', { name: 'Guardar paciente' }).click();
  await pagina.waitForURL('**/nutriologo/pacientes/*?tab=antecedentes');
  paso('paciente: valida teléfono y consentimiento, y se crea con su expediente');

  // 7. Antecedentes y alergias (HU-09)
  await pagina.getByLabel('Antecedentes heredofamiliares').fill('Madre con diabetes tipo 2.');
  await pagina.getByLabel('Nivel de actividad física').selectOption('SEDENTARIO');
  await pagina.getByLabel('Objetivo del tratamiento').fill('Reducir 5 kg');
  await pagina.getByRole('button', { name: 'Guardar antecedentes' }).click();
  await pagina.getByText('Los antecedentes se guardaron correctamente.').waitFor();
  await pagina.getByRole('button', { name: 'Agregar', exact: true }).click();
  await pagina.getByLabel('Sustancia').fill('Lactosa');
  await pagina.getByLabel('Tipo').selectOption('INTOLERANCIA');
  await pagina.getByRole('dialog').getByRole('button', { name: 'Agregar' }).click();
  await pagina.getByRole('cell', { name: 'Lactosa', exact: true }).waitFor();
  await pagina.getByText('Sedentario o actividad ligera').first().waitFor();
  paso('antecedentes: guarda el expediente y agrega una intolerancia');

  // 8. Nueva consulta con IMC en vivo (HU-10)
  await pagina.getByRole('button', { name: 'Nueva consulta' }).click();
  await pagina.getByLabel('Peso (kg) *').fill('68.5');
  await pagina.getByLabel('Talla (cm) *').fill('162');
  await pagina.getByRole('dialog').getByText('Preobesidad').waitFor();
  await pagina.getByLabel('Motivo').fill('Primera consulta');
  await pagina.getByLabel('Notas de la consulta').fill('Buena adherencia.');
  await pagina.getByRole('button', { name: 'Guardar consulta' }).click();
  await pagina.getByRole('cell', { name: '26.1 Preobesidad', exact: true }).waitFor();
  paso('consulta: el IMC se calcula en vivo y el expediente muestra 26.1 Preobesidad');

  // 9. Búsqueda en el listado (HU-08)
  await pagina.getByRole('link', { name: 'Pacientes' }).click();
  await pagina.getByLabel('Buscar por nombre o apellidos').fill('lópez');
  await pagina.getByRole('cell', { name: 'Ana López Ruiz', exact: true }).waitFor();
  await pagina.getByLabel('Buscar por nombre o apellidos').fill('zzz');
  await pagina.getByText('No se encontraron pacientes').waitFor();
  paso('pacientes: la búsqueda filtra el listado');

  assert.deepEqual(errores, [], `Errores en la página: ${errores.join(' | ')}`);
  paso('sin errores de JavaScript en la consola de la página');
} catch (error) {
  await pagina.screenshot({ path: 'capturas/e2e-error.png' });
  process.stderr.write(
    `✘ ${error.message}\n(captura en capturas/e2e-error.png, URL: ${pagina.url()})\n`,
  );
  process.exitCode = 1;
} finally {
  await navegador.close();
}
void MAILPIT;
