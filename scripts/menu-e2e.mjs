// Recorrido de extremo a extremo del constructor de menú (HU-19) contra el stack real.
// Uso: node scripts/menu-e2e.mjs [--base http://localhost:5173] [--api http://localhost:8082]
// Crea un consultorio nuevo con datos únicos, así que se puede repetir sin limpiar la base.
// Arrastra "Aguacate" a la Comida del lunes y comprueba que el contador de aceites pasa de 0/2 a 1/2.
import assert from 'node:assert/strict';

import { chromium } from 'playwright';

const argumentos = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const indice = argumentos.indexOf(nombre);
  return indice >= 0 ? argumentos[indice + 1] : porDefecto;
};
const BASE = valor('--base', 'http://localhost:5173');
const API = valor('--api', 'http://localhost:8082');
const CORREO = `menu-e2e-${Date.now()}@prueba.mx`;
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

// --- Datos de partida por API: consultorio, Ana con su consulta y un plan con la distribución de la pantalla.
const registro = await llamar('POST', '/api/auth/registro', null, {
  consultorio: 'Consultorio menú E2E',
  nombre: 'Laura',
  primerApellido: 'Méndez',
  email: CORREO,
  password: CONTRASENA,
});
const token = registro.tokenAcceso;
const nacimiento = new Date();
nacimiento.setFullYear(nacimiento.getFullYear() - 31);
nacimiento.setMonth(nacimiento.getMonth() - 2);
const ana = await llamar('POST', '/api/pacientes', token, {
  nombre: 'Ana',
  primerApellido: 'López',
  segundoApellido: 'Ruiz',
  fechaNacimiento: nacimiento.toISOString().slice(0, 10),
  sexo: 'F',
  consentimiento: true,
});
await llamar('POST', `/api/pacientes/${ana.id}/consultas`, token, { pesoKg: 68.5, tallaCm: 162.0 });
const plan = await llamar('POST', `/api/pacientes/${ana.id}/planes`, token, { nombre: 'Plan E2E' });
await llamar('PUT', `/api/planes/${plan.id}`, token, {
  nombre: 'Plan E2E',
  formulaGeb: 'MIFFLIN_ST_JEOR',
  factorActividad: 1.55,
  kcalObjetivo: 1600,
  proteinaPct: 20,
  lipidosPct: 30,
});
const grupos = await llamar('GET', '/api/catalogo/grupos', token);
const subgrupo = (nombre) => grupos.flatMap((g) => g.subgrupos).find((s) => s.nombre === nombre).id;
await llamar('PUT', `/api/planes/${plan.id}/distribucion`, token, {
  celdas: [
    {
      tiempoComida: 'COMIDA',
      subgrupoId: subgrupo('Aceites y grasas sin proteína'),
      equivalentes: 2,
    },
    { tiempoComida: 'COMIDA', subgrupoId: subgrupo('Verduras'), equivalentes: 2 },
  ],
});
paso('Datos de partida creados por API (Ana, su plan y su distribución)');

const navegador = await chromium.launch({ channel: 'chromium' });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 980 },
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
  await pagina.goto(`${BASE}/nutriologo/pacientes/${ana.id}/planes/${plan.id}?paso=3`);
  const comida = pagina.getByRole('region', { name: 'Comida' });
  await comida.getByText('Aceites 0/2').waitFor();
  paso('El menú abre en el paso 3 con el contador de aceites en 0/2');

  // Arrastre con el puntero: dnd-kit exige un desplazamiento mayor a 5 px antes de empezar.
  const tarjeta = pagina.getByText('Aguacate', { exact: true }).first();
  await tarjeta.scrollIntoViewIfNeeded();
  const origen = await tarjeta.boundingBox();
  const destino = await comida.boundingBox();
  await pagina.mouse.move(origen.x + origen.width / 2, origen.y + origen.height / 2);
  await pagina.mouse.down();
  await pagina.mouse.move(origen.x + origen.width / 2 + 20, origen.y + origen.height / 2 + 5, {
    steps: 5,
  });
  await pagina.mouse.move(destino.x + destino.width / 2, destino.y + destino.height / 2, {
    steps: 25,
  });
  await pagina.mouse.up();

  await comida.getByText('Aceites 1/2').waitFor();
  assert.ok(
    await comida.getByText('Aguacate', { exact: true }).isVisible(),
    'Aguacate quedó en la Comida',
  );
  paso('Al arrastrar Aguacate a la Comida del lunes, el contador de aceites pasa de 0/2 a 1/2');

  await pagina.getByText('Guardado').waitFor();
  await pagina.reload();
  await pagina.getByRole('region', { name: 'Comida' }).getByText('Aceites 1/2').waitFor();
  paso('El menú se guardó: tras recargar, el aguacate sigue en la Comida');

  // Alternativa accesible: el botón «Agregar» con teclado.
  await pagina.getByRole('button', { name: 'Agregar Aguacate' }).first().focus();
  await pagina.keyboard.press('Enter');
  await pagina.getByRole('menuitem', { name: 'Comida' }).click();
  await pagina.getByRole('region', { name: 'Comida' }).getByText('Aceites 2/2').waitFor();
  paso('El botón «Agregar» suma otro equivalente: aceites 2/2');

  assert.deepEqual(errores, [], `Errores de JavaScript en la página: ${errores.join(' | ')}`);
  paso('Sin errores de JavaScript');
} finally {
  await navegador.close();
}
