## Historia de usuario

HU-xx

## Descripción

<!-- Qué cambia y por qué -->

## Cómo probar

<!-- Pasos para validar el criterio de la historia -->

## Definición de Terminado

- [ ] Compila
- [ ] Pasa lint y pruebas
- [ ] Cumple el criterio de validación de la historia
- [ ] Respeta [CONVENCIONES.md](../CONVENCIONES.md)

## Reglas principales de este repositorio

- [ ] Flujo Página → Hook → Servicio → httpClient (ningún componente importa Axios)
- [ ] Token solo en memoria; `import.meta.env` solo en `config/env.js`
- [ ] Formularios con react-hook-form + zod, mensajes en español
- [ ] Sin secretos, sin `console.log`/`System.out.println`, sin código comentado
- [ ] Sin datos personales o clínicos en logs
