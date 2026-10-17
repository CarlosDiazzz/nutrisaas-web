export const SEXOS = [
  { valor: 'F', etiqueta: 'Femenino' },
  { valor: 'M', etiqueta: 'Masculino' },
];

export const nombreDelSexo = (sexo) =>
  SEXOS.find((opcion) => opcion.valor === sexo)?.etiqueta ?? '';

export const TIPOS_ALERGIA = {
  ALERGIA: { etiqueta: 'Alergia', variante: 'error' },
  INTOLERANCIA: { etiqueta: 'Intolerancia', variante: 'aviso' },
};

/** "" → null: los campos opcionales vacíos viajan como nulos. */
export const vacioANulo = (texto) => (texto && texto.trim() ? texto.trim() : null);
