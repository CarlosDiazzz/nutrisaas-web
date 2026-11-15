import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// WCAG 2.1 AA (1.4.3): el texto normal necesita 4.5:1. axe lo marcó como defecto serio cuando --color-texto-suave
// (#6b7280) quedó en 4.44:1 sobre --color-fondo (HU-31).
const MINIMO_AA = 4.5;
const FONDOS = [
  'fondo',
  'superficie',
  'superficie-suave',
  'tabla-encabezado',
  'tabla-linea',
  'fondo-login',
  'neutro-fondo',
  'primario-claro',
];

const css = readFileSync(path.resolve(import.meta.dirname, '../../index.css'), 'utf8');
const color = (nombre) => css.match(new RegExp(`--color-${nombre}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

describe('contraste de los colores de texto (WCAG AA)', () => {
  it.each(FONDOS)('texto-suave sobre %s llega a 4.5:1', (fondo) => {
    expect(color(fondo), `falta el token ${fondo}`).toBeDefined();
    expect(contraste(color('texto-suave'), color(fondo))).toBeGreaterThanOrEqual(MINIMO_AA);
  });
});
