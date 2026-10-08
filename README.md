# NutriSaaS — Web

App web (React + Vite, JavaScript) para nutriólogo y administrador de NutriSaaS (proyecto escolar ITO, Scrum).

Reglas de código: [CONVENCIONES.md](CONVENCIONES.md).

## Requisitos

- Node.js 20 o superior (probado con 24) y npm

## Cómo correrlo

```bash
cp .env.example .env   # ajusta VITE_API_URL si el backend no está en localhost:8080
npm ci
npm run dev            # http://localhost:5173
```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run build` | Build de producción en `dist/` |

## Estructura

Organizada por funcionalidad (`src/features/<feature>/{components,hooks,services,schemas,pages}`); lo compartido en `src/shared/`. Ver [CONVENCIONES.md](CONVENCIONES.md).

## Ramas

`main` (producción) · `develop` (integración) · `feature/HU-xx-descripcion-corta` · `fix/HU-xx-descripcion`.
Un pull request por historia de usuario hacia `develop`.
