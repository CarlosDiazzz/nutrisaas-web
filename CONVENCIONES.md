# Convenciones de código — NutriSaaS

Reglas que seguimos las tres personas del equipo y Claude Code. Si una regla estorba, se discute en el equipo y se cambia aquí; no se ignora en silencio.

## 1. Reglas generales (los 4 repositorios)

### 1.1 Principios

- **SOLID** como guía de diseño (hay ejemplos por repositorio).
- **KISS:** la solución más simple que cumpla la historia de usuario.
- **YAGNI:** no programar funciones "por si acaso" que no estén en una historia.
- **DRY con criterio:** extraer el código repetido a la **tercera** repetición, no antes. Una abstracción equivocada cuesta más que un poco de duplicación.
- **Separación de responsabilidades:** cada archivo, clase o función tiene una sola razón para cambiar.

### 1.2 Idioma y nombres

- El dominio se nombra en español y coincide con el modelo de datos: `Paciente`, `Cita`, `Consultorio`, `PlanAlimentacion`.
- Los sufijos técnicos van en inglés por convención del framework: `PacienteController`, `PacienteService`, `usePacientes`, `pacientesService`.
- Nombres que expliquen la intención. Booleanos con `es`/`tiene`/`puede`.
- Nada de números mágicos: constantes con nombre.

```java
// Correcto
private static final int DIAS_MAXIMOS_PARA_CANCELAR = 2;
boolean esActivo = paciente.esActivo();
double gasto = calcularGastoEnergeticoTotal(paciente);

// Incorrecto
if (dias > 2) { ... }
boolean activo = p.act;
double r = calc(p);
```

### 1.3 Funciones y archivos

- Funciones cortas (guía: ≤ 30 líneas) y con ≤ 3 parámetros; si se necesitan más, usar un objeto/record.
- Un archivo = una responsabilidad principal (un componente, un servicio, un controlador).
- Retornos tempranos en lugar de `if` anidados.
- Sin código comentado ni `console.log` / `System.out.println` en commits. Los comentarios explican el **por qué**, no el qué.

```js
// Correcto
function puedeCancelar(cita) {
  if (!cita) return false;
  if (cita.estaCancelada) return false;
  return cita.diasRestantes >= DIAS_MINIMOS_PARA_CANCELAR;
}

// Incorrecto
function puedeCancelar(cita) {
  if (cita) {
    if (!cita.estaCancelada) {
      if (cita.diasRestantes >= 2) {
        return true;
      }
    }
  }
  return false;
}
```

### 1.4 Errores

- Nunca tragar excepciones (`catch` vacío). Manejar, transformar o propagar.
- Mensajes de error al usuario en español y sin detalles técnicos.

```java
// Incorrecto
try { enviarCorreo(); } catch (Exception e) { }

// Correcto
try {
    enviarCorreo();
} catch (MailException e) {
    log.warn("No se pudo enviar el recordatorio de la cita {}", citaId, e);
    throw new ReglaDeNegocioException("No pudimos enviar el recordatorio. Intenta de nuevo.");
}
```

### 1.5 Seguridad (datos de salud = datos sensibles)

- Ningún secreto, contraseña o clave en el código; todo por variables de entorno. `.env` nunca se sube.
- No registrar en logs datos personales ni clínicos de pacientes (nombre, peso, diagnóstico, correo). Registrar IDs.
- Validar toda entrada en el backend aunque el frontend ya valide.
- El aislamiento por consultorio (multi-tenant) se garantiza en el backend; nunca se confía en el cliente.

```java
// Incorrecto
log.info("Paciente {} con diagnóstico {} registrado", paciente.getNombre(), paciente.getDiagnostico());

// Correcto
log.info("Paciente {} registrado", paciente.getId());
```

### 1.6 Git y flujo Scrum

- Ramas: `main` (producción), `develop` (integración), `feature/HU-xx-descripcion-corta`, `fix/HU-xx-descripcion`.
- Commits con **Conventional Commits en español**: `feat(pacientes): registrar paciente (HU-07)`, `fix(agenda): validar empalme de citas`, `chore`, `docs`, `test`, `refactor`.
- Un pull request por historia de usuario y por repositorio, hacia `develop`, con al menos una revisión aprobada.
- **Definición de Terminado:** compila, pasa lint y pruebas, respeta estas convenciones, cumple el criterio de validación de la historia y se revisó en PR.

## 3. Reglas de la web (nutrisaas-web)

### 3.1 Responsabilidades por tipo de archivo

| Tipo                  | Ubicación                | Responsabilidad                                                    | NO puede                                  |
| --------------------- | ------------------------ | ------------------------------------------------------------------ | ----------------------------------------- |
| Servicio              | `features/x/services/`   | Llamadas HTTP con `httpClient`; recibe parámetros y devuelve datos | Usar hooks, estado de React ni mostrar UI |
| Hook                  | `features/x/hooks/`      | Estado y lógica: react-query, transformaciones, manejo de errores  | Renderizar JSX ni usar Axios directamente |
| Esquema               | `features/x/schemas/`    | Validaciones zod de formularios                                    | Tener lógica de UI                        |
| Componente de feature | `features/x/components/` | UI de esa funcionalidad; recibe datos y callbacks por props        | Llamar servicios o Axios                  |
| Componente UI         | `shared/components/ui/`  | Piezas genéricas reutilizables (`Button`, `Input`)                 | Conocer el dominio (pacientes, citas)     |
| Página                | `features/x/pages/`      | Une hooks y componentes para una ruta                              | Contener lógica compleja ni llamadas HTTP |
| Layout                | `layouts/`               | Estructura visual compartida (menú, barra superior)                | Lógica de negocio                         |

- Flujo obligatorio: **Página → Hook → Servicio → httpClient**. Un componente nunca importa Axios.
- Un feature no importa archivos internos de otro feature; lo compartido sube a `shared/`.

```jsx
// Incorrecto: componente que llama a Axios
import axios from 'axios';
function PacienteLista() {
  useEffect(() => {
    axios.get('/api/pacientes');
  }, []);
}

// Correcto: la página usa un hook, el hook usa el servicio
function PacientesPage() {
  const { data, isLoading } = usePacientes();
  return <PacienteLista pacientes={data} cargando={isLoading} />;
}
```

### 3.2 SOLID aplicado a React

- **S:** un componente hace una cosa; si pasa de ~150 líneas o mezcla datos y presentación, se divide.
- **O:** componentes extensibles por props y composición (`children`, variantes), no por `if` agregados cada vez.
- **D:** los componentes dependen de props y hooks, no de cómo se obtienen los datos.

### 3.3 Reglas concretas

- Componentes funcionales, PascalCase, un componente por archivo (`PacienteCard.jsx`). Hooks empiezan con `use`. Servicios en camelCase (`pacientesService.js`).
- Estado del servidor con react-query (claves de consulta centralizadas por feature); estado local con `useState`; estado global solo para sesión.
- Formularios con react-hook-form + zod; mensajes de validación en español.
- Variables de entorno solo desde `src/config/env.js`.
- Token de sesión **en memoria**, nunca en `localStorage` ni `sessionStorage`.

```js
// Incorrecto
localStorage.setItem('token', token);
const url = import.meta.env.VITE_API_URL; // fuera de config/env.js

// Correcto
import { env } from '../config/env';
const url = env.apiUrl;
```

- Nunca `dangerouslySetInnerHTML` con datos del usuario.
- Estilos con Tailwind; las clases repetidas se encapsulan en un componente de `shared/components/ui`.
- Accesibilidad básica: `label` en cada input, `alt` en imágenes, botones con texto o `aria-label`.
- Documentar las props de componentes compartidos con JSDoc.
