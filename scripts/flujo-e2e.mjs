// Recorrido de extremo a extremo contra el stack real (backend + base de datos + web).
// Uso: node scripts/flujo-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082] [--mailpit http://localhost:8025]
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
const API = valor('--api', 'http://localhost:8082');
const NOMBRE_CONSULTORIO_EDITADO = 'Consultorio E2E Editado';
const MARCA = Date.now();
const CORREO = `e2e-${MARCA}@prueba.mx`;
const CORREO_PACIENTE = `ana.${MARCA}@correo.com`;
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

async function seleccionarPaciente(texto) {
  await pagina.getByRole('combobox', { name: 'Paciente *' }).fill(texto);
  await pagina.getByRole('listbox').getByRole('button').first().click();
}

/** Espera (hasta ~60 s) un correo para el destinatario en Mailpit. */
async function esperarCorreo(destinatario) {
  for (let intento = 0; intento < 30; intento += 1) {
    const respuesta = await fetch(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${destinatario}`)}`,
    );
    const { messages = [] } = await respuesta.json();
    if (messages.length > 0) return messages[0];
    await new Promise((resolver) => setTimeout(resolver, 2000));
  }
  throw new Error(`No llegó ningún correo a ${destinatario}`);
}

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
  await pagina.getByLabel('Nombre del consultorio').fill(NOMBRE_CONSULTORIO_EDITADO);
  await pagina.getByLabel('Teléfono').fill('951 100 2030');
  await pagina.getByLabel('Dirección').fill('Calle Macedonio Alcalá 100');
  await pagina.getByLabel('Cédula profesional').fill(String(10_000_000 + (MARCA % 80_000_000)));
  await pagina.getByRole('button', { name: 'Guardar cambios' }).click();
  await pagina.getByText('Los cambios se guardaron correctamente.').waitFor();
  await pagina.getByText(`${NOMBRE_CONSULTORIO_EDITADO} · Nutriólogo`).waitFor();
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
  await pagina.getByLabel('Correo electrónico').fill(CORREO_PACIENTE);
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

  // 6b. Aislamiento: el nutriólogo de otro consultorio recibe 404 al pedir ese paciente
  const idPaciente = pagina.url().match(/pacientes\/(\d+)/)[1];
  const otro = await (
    await fetch(`${API}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        consultorio: 'Otro consultorio',
        nombre: 'Otro',
        primerApellido: 'Nutriólogo',
        email: `otro-${MARCA}@prueba.mx`,
        password: CONTRASENA,
      }),
    })
  ).json();
  const intento = await fetch(`${API}/api/pacientes/${idPaciente}`, {
    headers: { Authorization: `Bearer ${otro.tokenAcceso}` },
  });
  assert.equal(intento.status, 404);
  paso('aislamiento: el nutriólogo de otro consultorio recibe 404 al consultar este paciente');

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

  // 10. Agendar desde el calendario (HU-11)
  await pagina.getByRole('link', { name: 'Agenda' }).click();
  await pagina
    .locator('.fc-timegrid-slot-lane[data-time="10:00:00"]')
    .first()
    .click({ position: { x: 120, y: 3 } });
  await pagina.getByRole('dialog').getByText('Agendar cita').waitFor();
  await seleccionarPaciente('Ana');
  await pagina.getByRole('button', { name: 'Agendar', exact: true }).click();
  await pagina.locator('.fc-event', { hasText: 'Ana López Ruiz' }).first().waitFor();
  paso('agenda: una cita agendada desde una franja libre aparece en el calendario');

  // 11. Confirmar la cita y ver su estado
  await pagina.locator('.fc-event', { hasText: 'Ana López Ruiz' }).first().click();
  await pagina.getByRole('dialog', { name: 'Cita' }).getByText('Programada').waitFor();
  await pagina.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await pagina.locator('.fc-event.evento-confirmada').first().waitFor();
  paso('agenda: confirmar la cita la pinta como confirmada');

  // 11b. Reprogramar arrastrando la cita una hora hacia abajo
  const eventoConfirmado = pagina.locator('.fc-event.evento-confirmada').first();
  const caja = await eventoConfirmado.boundingBox();
  const PIXELES_POR_HORA = 58;
  await pagina.mouse.move(caja.x + caja.width / 2, caja.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(caja.x + caja.width / 2, caja.y + 10 + PIXELES_POR_HORA, { steps: 12 });
  await pagina.mouse.up();
  await pagina.locator('.fc-event', { hasText: '11:00 – 11:45' }).first().waitFor();
  paso('agenda: arrastrar la cita una hora hacia abajo la reprograma a las 11:00');

  // 12. Iniciar consulta desde la cita (HU-10 + HU-11)
  await pagina.locator('.fc-event.evento-confirmada').first().click();
  await pagina.getByRole('button', { name: 'Iniciar consulta' }).click();
  await pagina
    .getByRole('dialog', { name: 'Nueva consulta' })
    .getByText(/Cita del/)
    .waitFor();
  await pagina.getByLabel('Peso (kg) *').fill('70');
  await pagina.getByLabel('Talla (cm) *').fill('165');
  await pagina.getByRole('button', { name: 'Guardar consulta' }).click();
  await pagina.getByRole('cell', { name: '25.7 Preobesidad', exact: true }).waitFor();
  await pagina.getByRole('link', { name: 'Agenda' }).click();
  await pagina.locator('.fc-event.evento-atendida').first().waitFor();
  paso('consulta desde la cita: la cita queda atendida y el expediente muestra el IMC 25.7');

  // 13. Empalme: el mensaje nombra al paciente con el que choca
  await pagina.reload();
  await pagina.getByRole('heading', { name: /\d de \w+ de \d{4}/ }).waitFor();
  assert.equal(await pagina.getByRole('dialog').count(), 0);
  paso('agenda: recargar después de agendar no vuelve a abrir el formulario');
  await pagina.getByRole('checkbox', { name: 'Fin de semana' }).check();
  await pagina.getByRole('columnheader', { name: /^Sáb \d+/ }).waitFor();
  await pagina.getByRole('columnheader', { name: /^Dom \d+/ }).waitFor();
  await pagina.getByRole('checkbox', { name: 'Fin de semana' }).uncheck();
  paso('agenda: la opción «Fin de semana» muestra y oculta sábado y domingo sin errores');
  await pagina.getByRole('link', { name: 'Inicio' }).click();
  await pagina.getByRole('button', { name: 'Nueva cita' }).click();
  await seleccionarPaciente('Ana');
  await pagina.getByRole('button', { name: 'Agendar', exact: true }).click();
  await pagina.getByRole('link', { name: 'Inicio' }).click();
  await pagina.getByRole('button', { name: 'Nueva cita' }).click();
  await seleccionarPaciente('Ana');
  await pagina.getByRole('button', { name: 'Agendar', exact: true }).click();
  await pagina
    .getByText(
      /El horario se empalma con la cita de Ana López Ruiz \(\d\d:\d\d – \d\d:\d\d\)\. Elige otro horario\./,
    )
    .waitFor();
  await pagina.getByRole('button', { name: 'Cancelar' }).click();
  paso('agenda: un empalme muestra a qué paciente corresponde y su horario (409)');

  // 14. El recordatorio llega a Mailpit (la tarea corre cada pocos segundos en este entorno de prueba)
  const correo = await esperarCorreo(CORREO_PACIENTE);
  assert.match(correo.Subject, /^Recordatorio de tu cita/);
  assert.equal(correo.From.Name, NOMBRE_CONSULTORIO_EDITADO);
  paso(
    `recordatorio: llegó a Mailpit con el asunto "${correo.Subject}", a nombre del consultorio editado`,
  );
  // La tarea sigue corriendo: pasado un ciclo completo no debe haber un segundo correo.
  await new Promise((resolver) => setTimeout(resolver, 20_000));
  const { messages: recibidos } = await (
    await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${CORREO_PACIENTE}`)}`)
  ).json();
  assert.equal(recibidos.length, 1);
  paso('recordatorio: se envió una sola vez aunque la tarea siguió ejecutándose');
  await pagina.getByRole('link', { name: 'Inicio' }).click();
  await pagina.getByText('Recordatorios enviados hoy').waitFor();
  paso('inicio: muestra los indicadores y las citas del día');

  // 15. Editar y dar de baja un paciente (HU-08)
  await pagina.getByRole('link', { name: 'Pacientes' }).click();
  await pagina.getByRole('button', { name: 'Nuevo paciente' }).click();
  await pagina.getByLabel('Nombre(s) *').fill('Daniel');
  await pagina.getByLabel('Primer apellido *').fill('Ramírez');
  await pagina.getByLabel('Fecha de nacimiento *').fill('2000-01-05');
  await pagina.getByLabel('Sexo *').selectOption('M');
  await pagina.getByText('El paciente leyó el aviso de privacidad').click();
  await pagina.getByRole('button', { name: 'Guardar paciente' }).click();
  await pagina.waitForURL('**/nutriologo/pacientes/*?tab=antecedentes');
  await pagina.getByRole('tab', { name: 'Datos generales' }).click();
  await pagina.getByLabel('Teléfono').fill('951 678 9012');
  await pagina.getByRole('button', { name: 'Guardar cambios' }).click();
  await pagina.getByText('Los cambios se guardaron correctamente.').waitFor();
  await pagina.getByRole('button', { name: 'Dar de baja' }).click();
  await pagina
    .getByRole('dialog', { name: 'Dar de baja al paciente' })
    .getByRole('button', { name: 'Dar de baja' })
    .click();
  await pagina.waitForURL('**/nutriologo/pacientes');
  await pagina.getByLabel('Buscar por nombre o apellidos').fill('Ramírez');
  await pagina.getByText('No se encontraron pacientes').waitFor();
  await pagina.getByLabel('Filtrar por estado').selectOption('BAJA');
  await pagina.getByRole('cell', { name: 'Daniel Ramírez', exact: true }).waitFor();
  paso('pacientes: editar el teléfono y dar de baja; el paciente solo aparece en "Dados de baja"');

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
