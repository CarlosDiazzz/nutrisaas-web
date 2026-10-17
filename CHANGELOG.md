# Changelog — NutriSaaS Web

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Las versiones siguen las iteraciones (Sprint) del proyecto.

## [0.2.0] — 2026-10-16 · Sprint 2: cálculos nutricionales y planes de alimentación

### Agregado
- **HU-17 · Alimentos SMAE.** Pantalla `/nutriologo/alimentos`: buscador con pausa de 300 ms, chips por grupo, subgrupo, paginación de 20 y columna «Fuente».
- **HU-22 · Importar alimentos.** Modal «Agregar alimento» con USDA, código de barras (Open Food Facts) y captura manual; porción sugerida editable con aviso de desviación; Editar y Desactivar en los alimentos del consultorio.
- **HU-14, HU-15, HU-16 · Requerimiento (paso 1).** Consulta base, las tres fórmulas del GEB, GET, déficit o superávit y macronutrientes con rangos AMDR; vista previa en vivo.
- **HU-18 · Distribución (paso 2).** Cuadrícula de equivalentes navegable con teclado, totales, energía por tiempo y adecuación en vivo; pestaña «Planes» en el expediente.
- **HU-19 · Menú (paso 3).** Constructor con arrastrar y soltar (`@dnd-kit`), botón «Agregar» accesible, edición de equivalentes, copiar un día a otros y guardado provisional con pausa de 800 ms.
- **HU-20 · Plantillas.** `/nutriologo/planes` con plantillas y planes de pacientes, «Usar con paciente», duplicar, eliminar y editor de plantilla; «Guardar como plantilla» desde un plan.
- **HU-21 · Vista previa y PDF (paso 4).** Hoja en HTML con la estructura del PDF, descarga con `blob`, activación con aviso del plan que se cierra y «Duplicar para editar».
- Componentes compartidos: `Stepper`, `FranjaPaciente`, `OpcionSeleccionable`, `FilaDato`, `CeldaNumerica`, `BarraProgreso`, `TarjetaAlimento`, `ZonaTiempoComida`, `Contador`, `ElementoMenu` y `SelectorDia`; variante `aviso` de `Alert`.
- Recorridos de Playwright contra el stack real (`flujo-sprint2-e2e`, `menu-e2e`, `pdf-e2e`) y `capturas-reales.mjs`.

### Pruebas
- 253 pruebas de Vitest (Testing Library y MSW) en 34 archivos; lint y build sin errores.

## [0.1.0] — 2026-10-11 · Sprint 1 (incluido en este primer lanzamiento a `main`)

### Agregado
- HU-05, HU-06 y HU-13: inicio de sesión, registro del consultorio y Mi consultorio.
- HU-07 a HU-10: pacientes, expediente, alergias y consultas.
- HU-11 y HU-12: agenda e inicio.
