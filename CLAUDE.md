# NutriSaaS Web

App web React (Vite, JavaScript) para nutriólogo y administrador de NutriSaaS.

@CONVENCIONES.md

## Comandos

- Desarrollo: `npm run dev`
- Lint: `npm run lint`
- Formato: `npm run format`
- Build: `npm run build`
- Pruebas: `npm run test` (Vitest + Testing Library)
- Cobertura: `npm run test:cobertura` (resumen en consola y reporte HTML en `coverage/`)
- Capturas de pantallas (Playwright, 1280×760 @2x): `node scripts/capturas.mjs [--base URL] [--salida carpeta] [pantalla…]`
- Catálogo de componentes en desarrollo: `/dev/componentes`

## NUNCA hagas

- Axios dentro de componentes (solo `api/httpClient.js` y servicios vía `httpClient`)
- Token en `localStorage` o `sessionStorage`
- `import.meta.env` fuera de `config/env.js`
- Lógica de negocio en páginas
- Importar internos de otro feature (lo compartido sube a `shared/`)
- `console.log` en commits
- Fusionar un PR con el CI en rojo (si falla, se arregla en la misma rama)
