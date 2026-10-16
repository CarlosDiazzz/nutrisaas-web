/**
 * Campo pequeño de equivalentes para la cuadrícula. El 0 se ve atenuado. Las flechas ↑ ↓ ← → mueven el foco
 * a la celda vecina (se resuelve con los atributos `data-fila` y `data-columna`).
 * @param {object} props
 * @param {string} props.etiqueta Texto accesible ("Verduras, Desayuno").
 * @param {number|string} props.valor
 * @param {(valor: string) => void} props.onCambiar
 * @param {number} [props.fila]
 * @param {number} [props.columna]
 * @param {boolean} [props.soloLectura]
 */
export default function CeldaNumerica({
  etiqueta,
  valor,
  onCambiar,
  fila,
  columna,
  soloLectura = false,
}) {
  const esCero = Number(valor) === 0;

  const moverFoco = (evento) => {
    const desplazamientos = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const delta = desplazamientos[evento.key];
    if (!delta || fila === undefined) return;
    const vecina = evento.currentTarget
      .closest('table')
      ?.querySelector(`[data-fila="${fila + delta[0]}"][data-columna="${columna + delta[1]}"]`);
    if (vecina) {
      evento.preventDefault();
      vecina.focus();
      vecina.select();
    } else if (delta[1] === 0) {
      // En el borde de la tabla, ↑ ↓ no deben cambiar el valor.
      evento.preventDefault();
    }
  };

  return (
    <input
      type="number"
      aria-label={etiqueta}
      min={0}
      max={20}
      step={0.5}
      value={valor}
      readOnly={soloLectura}
      data-fila={fila}
      data-columna={columna}
      onChange={(evento) => onCambiar(evento.target.value)}
      onKeyDown={moverFoco}
      onFocus={(evento) => evento.target.select()}
      className={`h-[30px] w-[52px] rounded-[7px] border border-borde-input bg-superficie text-center text-[14px] outline-none focus:border-primario focus:ring-2 focus:ring-primario/25 ${esCero ? 'font-normal text-[#c3cbc7]' : 'font-semibold text-texto'}`}
    />
  );
}
