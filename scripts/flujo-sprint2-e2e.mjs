// Recorrido completo del Sprint 2 por la interfaz, contra el stack real (backend + base de datos + web).
// Uso: node scripts/flujo-sprint2-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082]
// Crea un consultorio nuevo con datos únicos (Ana y Jorge), así que se puede repetir sin limpiar la base.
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
const CORREO = `sprint2-e2e-${Date.now()}@prueba.mx`;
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

function nacimientoHaceAnios(anios, meses = 2) {
  const fecha = new Date();
  fecha.setFullYear(fecha.getFullYear() - anios);
  fecha.setMonth(fecha.getMonth() - meses);
  return fecha.toISOString().slice(0, 10);
}

// --- Datos de partida por API: consultorio, Ana y Jorge con su consulta, y las alergias de Ana.
const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'Consultorio Sprint 2 E2E',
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
  fechaNacimiento: nacimientoHaceAnios(31),
  sexo: 'F',
  consentimiento: true,
});
const jorge = await llamar('POST', '/api/pacientes', token, {
  nombre: 'Jorge',
  primerApellido: 'Santiago',
  segundoApellido: 'Cruz',
  fechaNacimiento: nacimientoHaceAnios(40),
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
paso('Datos de partida creados por API (Ana, Jorge, sus consultas y las alergias de Ana)');

const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 980 },
  locale: 'es-MX',
  acceptDownloads: true,
});
const pagina = await contexto.newPage();
pagina.setDefaultTimeout(20000);
const errores = [];
pagina.on('pageerror', (error) => errores.push(error.message));

const zona = (nombre) => pagina.getByRole('region', { name: nombre });

/** Agrega un alimento con el botón «Agregar» y ajusta sus equivalentes si no es 1. */
async function agregarAlimento(nombre, tiempo, equivalentes = 1) {
  await pagina.getByPlaceholder('Buscar alimento').fill(nombre);
  const boton = pagina.getByRole('button', { name: `Agregar ${nombre}`, exact: true });
  await boton.waitFor();
  await boton.click();
  await pagina.getByRole('menuitem', { name: tiempo, exact: true }).click();
  if (equivalentes !== 1) {
    await zona(tiempo)
      .getByRole('button', { name: `Cambiar equivalentes de ${nombre}` })
      .click();
    const campo = zona(tiempo).getByLabel(`Equivalentes de ${nombre}`);
    await campo.fill(String(equivalentes));
    await campo.press('Enter');
  }
  await zona(tiempo).getByText(nombre, { exact: true }).waitFor();
}

try {
  // 1. Iniciar sesión
  await pagina.goto(`${BASE}/login`);
  await pagina.getByLabel('Correo electrónico').fill(CORREO);
  await pagina.getByLabel('Contraseña').fill(CONTRASENA);
  await pagina.getByRole('button', { name: 'Iniciar sesión' }).click();
  await pagina.waitForURL('**/nutriologo');
  paso('1. Inicio de sesión');

  // 2. Abrir a Ana
  await pagina.goto(`${BASE}/nutriologo/pacientes`);
  await pagina
    .getByPlaceholder(/Buscar/)
    .first()
    .fill('Ana');
  await pagina
    .getByRole('row', { name: /Ana López Ruiz/ })
    .getByRole('button', { name: 'Ver' })
    .click();
  await pagina.waitForURL(`**/pacientes/${ana.id}`);
  paso('2. Se abrió el expediente de Ana López Ruiz');

  // 3. Nuevo plan
  await pagina.getByRole('tab', { name: 'Planes' }).click();
  await pagina.getByRole('button', { name: 'Nuevo plan' }).click();
  await pagina.getByLabel('Nombre del plan *').fill('Plan febrero 2027');
  await pagina.getByRole('button', { name: 'Crear plan' }).click();
  await pagina.waitForURL(/\/planes\/\d+/);
  paso('3. «Nuevo plan» creó el borrador y abrió el editor');

  // 4. Requerimiento: Mifflin, factor 1.55, 1,600 kcal, P 20 % y L 30 %
  await pagina.getByText('2,141.3 kcal').waitFor();
  await pagina.getByRole('radio', { name: /Mifflin-St Jeor/ }).click();
  await pagina.getByLabel('Factor de actividad').fill('1.55');
  await pagina.getByLabel('Energía del plan (kcal/día)').fill('1600');
  await pagina.getByLabel('Porcentaje de proteínas').fill('20');
  await pagina.getByLabel('Porcentaje de lípidos').fill('30');
  await pagina.getByText('Déficit de 541.3 kcal respecto al GET.').waitFor();
  await pagina.getByText('80.0 g').waitFor();
  await pagina.getByText('53.3 g').waitFor();
  await pagina.getByText('200.0 g').waitFor();
  assert.ok(await pagina.getByText('GET = 1,381.5 × 1.55').isVisible());
  await pagina.getByRole('button', { name: /Guardar y continuar/ }).click();
  await pagina.getByRole('columnheader', { name: 'Desayuno' }).waitFor();
  paso('4. Requerimiento: GEB 1,381.5, GET 2,141.3, 80.0 / 53.3 / 200.0 g, déficit de 541.3 kcal');

  // 5. Distribución de la imagen
  const distribucion = [
    ['Verduras', 1, 0, 2, 0, 1],
    ['Frutas', 1, 1, 0, 0, 0],
    ['Cereales sin grasa', 2, 0, 3, 0, 2],
    ['Leguminosas', 0, 0, 1, 0, 0],
    ['AOA muy bajo aporte de grasa', 0, 0, 2, 0, 1],
    ['AOA moderado aporte de grasa', 1, 0, 0, 0, 1],
    ['Leche descremada', 1, 0, 0, 0.5, 0],
    ['Aceites y grasas sin proteína', 1, 0, 2, 0, 2],
    ['Aceites y grasas con proteína', 0, 1, 0, 1, 0],
  ];
  const tiempos = ['Desayuno', 'Colación matutina', 'Comida', 'Colación vespertina', 'Cena'];
  for (const [subgrupo, ...cantidades] of distribucion) {
    for (const [indice, cantidad] of cantidades.entries()) {
      if (cantidad > 0) {
        await pagina
          .getByRole('spinbutton', { name: `${subgrupo}, ${tiempos[indice]}` })
          .fill(String(cantidad));
      }
    }
  }
  await pagina.getByText('100.5 %').waitFor();
  await pagina.getByText('105.6 %').waitFor();
  assert.equal(await pagina.getByText('97.5 %').count(), 2);
  await pagina.getByText('La distribución cumple el objetivo energético.').waitFor();
  const filaEnergia = pagina.getByRole('row', { name: /Energía por tiempo/ });
  await filaEnergia.getByText('1607.5').waitFor();
  await pagina.getByRole('button', { name: /Continuar/ }).click();
  await pagina.getByPlaceholder('Buscar alimento').waitFor();
  paso('5. Distribución: 1,607.5 kcal y adecuación 100.5 / 105.6 / 97.5 / 97.5 %');

  // 6. Menú del lunes
  const lunes = [
    ['Huevo entero', 'Desayuno', 1],
    ['Tortilla de maíz', 'Desayuno', 2],
    ['Jitomate', 'Desayuno', 1],
    ['Papaya picada', 'Desayuno', 1],
    ['Aceite vegetal', 'Desayuno', 1],
    ['Leche descremada', 'Desayuno', 1],
    ['Manzana', 'Colación matutina', 1],
    ['Almendras', 'Colación matutina', 1],
    ['Pechuga de pollo sin piel', 'Comida', 2],
    ['Frijoles cocidos', 'Comida', 1],
    ['Tortilla de maíz', 'Comida', 3],
    ['Brócoli cocido', 'Comida', 2],
  ];
  for (const [alimento, tiempo, equivalentes] of lunes) {
    await agregarAlimento(alimento, tiempo, equivalentes);
  }
  await zona('Desayuno').getByText('Intolerancia: lactosa').waitFor();
  await zona('Colación matutina').getByText('Alergia: nuez').waitFor();
  await zona('Desayuno').getByText('Aceites 1/1').waitFor();
  await zona('Comida').getByText('Aceites 0/2').waitFor();
  await pagina.getByText('Guardado').waitFor();
  paso(
    '6. Menú del lunes: contadores completos en el desayuno, aceites 0/2 en la comida y avisos de lactosa y nuez',
  );

  // 7. Copiar a martes–viernes
  await pagina.getByRole('button', { name: /Copiar lunes a/ }).click();
  const copiar = pagina.getByRole('dialog', { name: 'Copiar lunes a…' });
  for (const dia of ['Martes', 'Miércoles', 'Jueves', 'Viernes']) {
    await copiar.getByLabel(dia).check({ force: true });
  }
  await copiar.getByRole('button', { name: 'Copiar' }).click();
  await copiar.waitFor({ state: 'detached' });
  await pagina.getByRole('button', { name: 'Viernes' }).click();
  await zona('Comida').getByText('Pechuga de pollo sin piel').waitFor();
  await zona('Desayuno').getByText('Intolerancia: lactosa').waitFor();
  paso('7. El lunes se copió a martes–viernes (con los avisos de alergia)');

  // 8. Activar
  await pagina.getByRole('button', { name: /Continuar/ }).click();
  await pagina
    .getByRole('article', { name: 'Vista previa del plan' })
    .getByText('Menú del viernes')
    .waitFor();
  await pagina.getByRole('button', { name: /Activar plan desde/ }).click();
  await pagina
    .getByRole('dialog', { name: 'Activar plan' })
    .getByRole('button', { name: 'Activar plan' })
    .click();
  await pagina.getByText('Programado').first().waitFor();
  paso('8. Plan activado (programado desde mañana): el editor queda en solo lectura');

  // 9. Descargar el PDF
  const [descarga] = await Promise.all([
    pagina.waitForEvent('download'),
    pagina.getByRole('button', { name: /Descargar PDF/ }).click(),
  ]);
  const bytes = await readFile(await descarga.path());
  assert.match(descarga.suggestedFilename(), /^plan-lopez-\d{4}-\d{2}-\d{2}\.pdf$/);
  assert.equal(bytes.subarray(0, 5).toString('latin1'), '%PDF-');
  assert.ok(bytes.length > 0);
  paso(`9. PDF descargado: ${descarga.suggestedFilename()} (${bytes.length} bytes)`);

  // 10. Guardar como plantilla
  await pagina.getByRole('button', { name: 'Guardar como plantilla' }).click();
  const modalPlantilla = pagina.getByRole('dialog', { name: 'Guardar como plantilla' });
  await modalPlantilla.getByLabel('Nombre de la plantilla *').fill('Reducción 1,600 kcal');
  await modalPlantilla.getByRole('button', { name: 'Guardar plantilla' }).click();
  await pagina.waitForURL('**/nutriologo/planes');
  await pagina.getByText('Reducción 1,600 kcal').first().waitFor();
  paso('10. El plan se guardó como plantilla «Reducción 1,600 kcal»');

  // 11. Usarla con Jorge
  await pagina.getByRole('button', { name: 'Usar Reducción 1,600 kcal con paciente' }).click();
  const usar = pagina.getByRole('dialog', { name: 'Usar con paciente' });
  await usar.getByLabel('Paciente *').fill('Jorge');
  await usar.getByRole('button', { name: 'Jorge Santiago Cruz' }).click();
  await usar.getByLabel('Nombre del plan *').fill('Plan de Jorge');
  await usar.getByRole('button', { name: 'Crear plan' }).click();
  await pagina.waitForURL(new RegExp(`/pacientes/${jorge.id}/planes/\\d+`));
  await pagina.getByRole('radio', { name: /Mifflin-St Jeor/ }).waitFor();
  // El requerimiento de Jorge usa su medición: GEB de Mifflin 1,698.8 kcal (80.0 kg, 175.0 cm, 40 años).
  await pagina.getByText('1,698.8 kcal').first().waitFor();
  await pagina.getByRole('button', { name: /Distribución de equivalentes/ }).click();
  await pagina.getByText('100.5 %').waitFor();
  await pagina.getByRole('button', { name: /Menú/ }).click();
  await zona('Comida').getByText('Pechuga de pollo sin piel').waitFor();
  paso(
    '11. La plantilla se usó con Jorge: mismo menú y misma distribución, con el requerimiento de su medición',
  );

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} catch (error) {
  await pagina.screenshot({ path: 'flujo-sprint2-error.png' });
  throw error;
} finally {
  await navegador.close();
}
