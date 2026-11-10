const ANCHO = 560;
const ALTO = 250;
const MARGEN_SUPERIOR = 34;
const MARGEN_INFERIOR = 36;
const RADIO_SUPERIOR = 6;

/**
 * Gráfica de barras en SVG (la misma técnica de la gráfica de peso del expediente: sin librería).
 * Barras de color primario con radio superior de 6 px, el valor encima en 13 px / 700 y la etiqueta abajo.
 * @param {object} props
 * @param {{etiqueta: string, valor: number}[]} props.datos
 * @param {string} props.descripcion Texto accesible de toda la gráfica.
 */
export default function GraficaBarras({ datos, descripcion }) {
  const maximo = Math.max(1, ...datos.map((punto) => punto.valor));
  const altoUtil = ALTO - MARGEN_SUPERIOR - MARGEN_INFERIOR;
  const paso = ANCHO / datos.length;
  const anchoBarra = Math.min(72, paso * 0.56);

  return (
    <svg
      role="img"
      aria-label={descripcion}
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      className="h-auto w-full"
    >
      <title>{descripcion}</title>
      {datos.map((punto, indice) => {
        const alto = punto.valor === 0 ? 0 : Math.max(4, (punto.valor / maximo) * altoUtil);
        const x = paso * indice + (paso - anchoBarra) / 2;
        const y = ALTO - MARGEN_INFERIOR - alto;
        const radio = Math.min(RADIO_SUPERIOR, alto);
        return (
          <g key={punto.etiqueta + indice}>
            {alto > 0 && (
              <path
                d={`M ${x} ${y + alto} V ${y + radio} Q ${x} ${y} ${x + radio} ${y} H ${x + anchoBarra - radio} Q ${x + anchoBarra} ${y} ${x + anchoBarra} ${y + radio} V ${y + alto} Z`}
                className="fill-primario"
              />
            )}
            <text
              x={x + anchoBarra / 2}
              y={y - 8}
              textAnchor="middle"
              className="fill-texto text-[13px] font-bold"
            >
              {punto.valor}
            </text>
            <text
              x={x + anchoBarra / 2}
              y={ALTO - MARGEN_INFERIOR + 22}
              textAnchor="middle"
              className="fill-texto-suave text-[13px]"
            >
              {punto.etiqueta}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
