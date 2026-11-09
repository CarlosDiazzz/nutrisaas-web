import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import { PLANES, SUSCRIPCION_AL_CORRIENTE } from './suscripcionDePrueba';

afterEach(cleanup);

// La suscripción la consultan el banner y los botones de escritura de casi toda pantalla: por defecto el consultorio
// está al corriente y ninguna prueba hace una petición de red. Las pruebas de suscripción lo reemplazan.
vi.mock('../shared/suscripcion/suscripcionService', () => ({
  suscripcionService: {
    obtener: vi.fn(() => Promise.resolve(SUSCRIPCION_AL_CORRIENTE)),
    planes: vi.fn(() => Promise.resolve(PLANES)),
    solicitarCambio: vi.fn(() => Promise.resolve()),
  },
}));
