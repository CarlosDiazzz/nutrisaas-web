import { describe, expect, it } from 'vitest';

import { describirAccion } from './acciones';

describe('describirAccion', () => {
  it.each([
    ['post', '/api/pacientes', 'registrar el paciente'],
    ['POST', '/api/pacientes', 'registrar el paciente'],
    ['put', '/api/pacientes/7', 'editar al paciente'],
    ['delete', '/api/pacientes/7', 'dar de baja al paciente'],
    ['put', '/api/pacientes/7/expediente', 'editar el expediente'],
    ['post', '/api/pacientes/7/alergias', 'modificar las alergias'],
    ['delete', '/api/pacientes/7/alergias/3', 'modificar las alergias'],
    ['post', '/api/pacientes/7/consultas', 'registrar la consulta'],
    ['post', '/api/pacientes/7/invitacion', 'invitar a la aplicación móvil'],
    ['post', '/api/pacientes/7/planes', 'crear el plan'],
    ['post', '/api/planes/9/activar', 'activar el plan'],
    ['put', '/api/planes/9/menu', 'modificar el plan'],
    ['post', '/api/citas', 'modificar la agenda'],
    ['patch', '/api/citas/4/estado', 'modificar la agenda'],
    ['post', '/api/catalogo/alimentos', 'modificar el catálogo de alimentos'],
    ['put', '/api/consultorio/horarios', 'guardar los datos del consultorio'],
    ['put', '/api/nutriologos/yo', 'guardar los datos del consultorio'],
  ])('%s %s → «No se puede %s»', (metodo, url, esperada) => {
    expect(describirAccion(metodo, url)).toBe(esperada);
  });

  it('ignora la cadena de consulta y usa un texto genérico para lo desconocido', () => {
    expect(describirAccion('post', '/api/pacientes?x=1')).toBe('registrar el paciente');
    expect(describirAccion('post', '/api/otra-cosa')).toBe('guardar los cambios');
    expect(describirAccion(undefined, undefined)).toBe('guardar los cambios');
  });
});
