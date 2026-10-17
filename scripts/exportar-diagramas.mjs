// Exporta diagramas Mermaid (.mmd) a PNG con Chromium (Playwright). Mermaid se carga desde cdn.jsdelivr.net.
// Uso: node scripts/exportar-diagramas.mjs <carpeta-con-.mmd> [escala]
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

const carpeta = process.argv[2];
const escala = Number(process.argv[3] ?? 2);
if (!carpeta) throw new Error('Indica la carpeta con los archivos .mmd');

const archivos = (await readdir(carpeta)).filter((nombre) => nombre.endsWith('.mmd'));
const navegador = await chromium.launch({ channel: 'chromium' });
try {
  for (const archivo of archivos) {
    const codigo = await readFile(path.join(carpeta, archivo), 'utf8');
    const contexto = await navegador.newContext({
      viewport: { width: 1600, height: 1000 },
      deviceScaleFactor: escala,
    });
    const pagina = await contexto.newPage();
    await pagina.setContent(
      '<!doctype html><meta charset="utf-8"><body style="margin:0;background:white;font-family:Inter,sans-serif"><div id="d" style="padding:16px;display:inline-block"></div>',
    );
    await pagina.addScriptTag({
      url: 'https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js',
    });
    await pagina.evaluate(async (texto) => {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose',
        sequence: { useMaxWidth: false },
        class: { useMaxWidth: false },
      });
      const { svg } = await window.mermaid.render('diagrama', texto);
      document.getElementById('d').innerHTML = svg;
    }, codigo);
    const destino = path.join(carpeta, archivo.replace(/\.mmd$/, '.png'));
    await pagina.locator('#d').screenshot({ path: destino });
    await contexto.close();
    process.stdout.write(`${destino}\n`);
  }
} finally {
  await navegador.close();
}
