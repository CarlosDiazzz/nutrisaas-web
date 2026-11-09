import { describe, expect, it } from 'vitest';

import { caracteristicasDelPlan } from './planesSuscripcion';

describe('caracteristicasDelPlan', () => {
  it('Básico: 30 pacientes, 1 nutriólogo y lo que incluye', () => {
    expect(
      caracteristicasDelPlan({ nombre: 'Básico', maxPacientes: 30, maxNutriologos: 1 }),
    ).toEqual([
      'Hasta 30 pacientes activos',
      '1 nutriólogo',
      'Agenda, expediente y planes',
      'App móvil para pacientes',
    ]);
  });

  it('Clínica: sin límites', () => {
    expect(
      caracteristicasDelPlan({ nombre: 'Clínica', maxPacientes: null, maxNutriologos: null }),
    ).toEqual([
      'Pacientes ilimitados',
      'Nutriólogos ilimitados',
      'Todo del plan Profesional',
      'Soporte prioritario',
    ]);
  });

  it('un plan nuevo del catálogo muestra solo sus límites', () => {
    expect(
      caracteristicasDelPlan({ nombre: 'Equipo', maxPacientes: 500, maxNutriologos: 8 }),
    ).toEqual(['Hasta 500 pacientes activos', 'Hasta 8 nutriólogos']);
  });
});
