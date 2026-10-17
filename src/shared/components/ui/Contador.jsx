/**
 * Píldora "Subgrupo usados/distribuidos": verde cuando coinciden y ámbar si falta o sobra.
 * @param {object} props
 * @param {string} props.etiqueta
 * @param {number} props.usados
 * @param {number} props.distribuidos
 */
export default function Contador({ etiqueta, usados, distribuidos }) {
  const completo = Number(usados) === Number(distribuidos);
  return (
    <span
      className={`mr-1.5 inline-block rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${completo ? 'bg-ok-fondo text-ok-texto' : 'bg-aviso-fondo text-aviso-texto'}`}
    >
      {etiqueta} {Number(usados)}/{Number(distribuidos)}
    </span>
  );
}
