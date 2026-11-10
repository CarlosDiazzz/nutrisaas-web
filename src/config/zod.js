import { z } from 'zod';

// La CSP de producción no permite eval: zod valida sin compilar funciones (jitless) y no sondea new Function.
// Este módulo se importa primero en main.jsx para que la opción esté puesta antes de crear cualquier esquema.
z.config({ jitless: true });
