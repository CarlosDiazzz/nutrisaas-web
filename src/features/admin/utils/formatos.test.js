import { describe, expect, it } from 'vitest';

import {
  etiquetaDelMes,
  etiquetaDelMetodo,
  formatearCantidad,
  formatearPesosCompactos,
  limiteEnPalabras,
} from './formatos';

describe('formatos del administrador', () => {
  it('etiqueta cada mes de la gráfica en español, abreviado', () => {
    expect(etiquetaDelMes('2026-05')).toBe('may');
    expect(etiquetaDelMes('2026-10')).toBe('oct');
    expect(etiquetaDelMes('2027-01')).toBe('ene');
    expect(etiquetaDelMes('2026-12')).toBe('dic');
  });

  it('formatea pesos sin centavos y cantidades con separador de miles', () => {
    expect(formatearPesosCompactos(5689)).toBe('$5,689');
    expect(formatearPesosCompactos(1697)).toBe('$1,697');
    expect(formatearCantidad(1342)).toBe('1,342');
    expect(formatearCantidad(21)).toBe('21');
  });

  it('nombra los métodos de pago', () => {
    expect(etiquetaDelMetodo('TRANSFERENCIA')).toBe('Transferencia');
    expect(etiquetaDelMetodo('DEPOSITO')).toBe('Depósito');
    expect(etiquetaDelMetodo('RARO')).toBe('RARO');
  });

  it('dice los límites de un plan en palabras', () => {
    expect(limiteEnPalabras(150, 'pacientes')).toBe('hasta 150 pacientes');
    expect(limiteEnPalabras(null, 'pacientes')).toBe('pacientes ilimitados');
  });
});
