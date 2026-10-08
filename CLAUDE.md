# NutriSaaS Web

App web React (Vite, JavaScript) para nutriólogo y administrador de NutriSaaS.

@CONVENCIONES.md

## Comandos

- Desarrollo: `npm run dev`
- Lint: `npm run lint`
- Formato: `npm run format`
- Build: `npm run build`
- No hay pruebas automatizadas todavía.

## NUNCA hagas

- Axios dentro de componentes (solo `api/httpClient.js` y servicios vía `httpClient`)
- Token en `localStorage` o `sessionStorage`
- `import.meta.env` fuera de `config/env.js`
- Lógica de negocio en páginas
- Importar internos de otro feature (lo compartido sube a `shared/`)
- `console.log` en commits
